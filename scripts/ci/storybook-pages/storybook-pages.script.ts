import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { getCliArgValue } from '../../helpers/ci/get-cli-arg-value.ts';
import { writeGithubOutput } from '../../helpers/ci/write-github-output.ts';

import { loadOptionallyEnvFile } from '../../helpers/env/env-file/load-optionally-env-file.ts';
import { getEnvVariable } from '../../helpers/env/get-env-variable.ts';
import { doGitStagedChangesExist } from '../../helpers/git/do-git-staged-changes-exist.ts';
import { doesGitBranchExistOnRemote } from '../../helpers/git/does-git-branch-exist-on-remote.ts';
import { gitCommit } from '../../helpers/git/git-commit.ts';
import { gitPush } from '../../helpers/git/git-push.ts';
import { setUpGitConfig } from '../../helpers/git/set-up-git-config.ts';
import { githubRequest } from '../../helpers/github/api/github-request.ts';
import { DEFAULT_LOG_LEVEL } from '../../helpers/log/log-level/defaults/default-log-level.ts';
import { Logger } from '../../helpers/log/logger.ts';
import {
  execCommand,
  ExecCommandError,
  execCommandInherit,
} from '../../helpers/misc/exec-command.ts';
import {
  createCleanupCommitMessage,
  isStorybookPrCleanupTargetDirectory,
} from './src/cleanup-storybook-pr.ts';
import { normalizeStorybookIframeHtml } from './src/normalize-storybook-html.ts';
import {
  resolveStorybookPagesContext,
  type StorybookPagesContext,
} from './src/storybook-pages-context.ts';
import {
  createSweepCommitMessage,
  fetchPullRequestStates,
  filterStalePreviewNumbers,
  parsePrPreviewDirectoryNames,
  pushWithRetry,
  type PullRequestStateValue,
} from './src/sweep-stale-pr-previews.ts';

type StorybookPagesScriptMode = 'prepare' | 'postbuild' | 'cleanup-pr' | 'sweep-stale-prs';
const GH_PAGES_JUNK_DIRECTORIES: readonly string[] = [
  '.yarn',
  'node_modules',
  'apps/doc/node_modules',
  'apps/docs/node_modules',
];

const logger = Logger.root({ logLevel: DEFAULT_LOG_LEVEL });

const GH_PAGES_PUSH_MAX_ATTEMPTS: number = 3;
const GH_PAGES_PUSH_RETRY_DELAY_MS: number = 5000;
const PR_STATE_CHUNK_SIZE: number = 10;

interface PullRequestApiResponse {
  readonly state: string;
}

function getMode(): StorybookPagesScriptMode {
  const mode: string | undefined =
    getCliArgValue(process.argv, '--mode') ?? process.env['STORYBOOK_PAGES_MODE'];

  if (
    mode !== 'prepare' &&
    mode !== 'postbuild' &&
    mode !== 'cleanup-pr' &&
    mode !== 'sweep-stale-prs'
  ) {
    throw new Error(
      'Invalid mode. Expected --mode=prepare, --mode=postbuild, --mode=cleanup-pr or --mode=sweep-stale-prs.',
    );
  }

  return mode;
}

async function runPrepareMode(): Promise<void> {
  const eventName: string = process.env['GITHUB_EVENT_NAME'] ?? '';
  const ref: string = process.env['GITHUB_REF'] ?? '';
  const repository: string = process.env['GITHUB_REPOSITORY'] ?? '';
  const repositoryOwner: string = process.env['GITHUB_REPOSITORY_OWNER'] ?? '';

  const context: StorybookPagesContext =
    eventName === '' || ref === '' || repository === '' || repositoryOwner === ''
      ? { shouldDeploy: false }
      : resolveStorybookPagesContext({
          eventName,
          ref,
          repository,
          repositoryOwner,
        });

  await writeGithubOutput({ logger, name: 'should_deploy', value: String(context.shouldDeploy) });

  if (!context.shouldDeploy) {
    await writeGithubOutput({ logger, name: 'target', value: '' });
    await writeGithubOutput({ logger, name: 'destination_dir', value: '' });
    await writeGithubOutput({ logger, name: 'public_url', value: '' });
    await writeGithubOutput({ logger, name: 'environment_name', value: '' });
    logger.warn('Storybook pages deployment context not available for this event/ref.');
    return;
  }

  await writeGithubOutput({ logger, name: 'target', value: context.target });
  await writeGithubOutput({ logger, name: 'destination_dir', value: context.destinationDir });
  await writeGithubOutput({ logger, name: 'public_url', value: context.publicUrl });
  await writeGithubOutput({ logger, name: 'environment_name', value: context.environmentName });

  logger.info('Storybook pages context:', context);
}

async function runPostbuildMode(): Promise<void> {
  const distDir: string = process.env['STORYBOOK_DIST_DIR'] ?? 'apps/docs/storybook-static';
  const iframePath: string = join(distDir, 'iframe.html');

  const before: string = await readFile(iframePath, { encoding: 'utf8' });
  const after: string = normalizeStorybookIframeHtml(before);

  if (before === after) {
    logger.info(`No iframe normalization required: ${iframePath}`);
    return;
  }

  await writeFile(iframePath, after, { encoding: 'utf8' });
  logger.info(`Applied iframe normalization for subpath hosting: ${iframePath}`);
}

interface PushGhPagesDeletionsWithRetryOptions {
  readonly commitMessage: string;
  readonly logger: Logger;
  readonly targetDirectories: readonly string[];
}

async function pushGhPagesDeletionsWithRetry({
  commitMessage,
  logger,
  targetDirectories,
}: PushGhPagesDeletionsWithRetryOptions): Promise<void> {
  return pushWithRetry({
    delayBeforeRetryMs: GH_PAGES_PUSH_RETRY_DELAY_MS,
    maxAttempts: GH_PAGES_PUSH_MAX_ATTEMPTS,
    push: async (): Promise<void> => {
      await gitPush({ branchName: 'gh-pages', logger });
    },
    syncRemote: async (): Promise<void> => {
      logger.warn(
        'gh-pages push rejected. Reapplying deletions on the remote tip before retrying.',
      );
      await execCommandInherit(logger, 'git', ['fetch', 'origin', 'gh-pages']);
      // Rebasing a deletion commit onto a deployment that re-published (or
      // touched) the deleted files raises modify/delete conflicts. Recreating
      // the deletion commit on the fetched tip cannot conflict: re-deleting a
      // directory the remote already removed is a no-op, and re-deleting one a
      // concurrent deploy re-published is exactly what we want.
      await execCommandInherit(logger, 'git', ['reset', '--hard', 'origin/gh-pages']);
      for (const targetDirectory of targetDirectories) {
        await execCommandInherit(logger, 'rm', ['-rf', targetDirectory]);
      }

      // Remove accidentally published dependency directories from gh-pages.
      await execCommandInherit(logger, 'rm', ['-rf', ...GH_PAGES_JUNK_DIRECTORIES]);
      await execCommandInherit(logger, 'git', ['add', '-u']);

      if (await doGitStagedChangesExist()) {
        await gitCommit({ logger, message: commitMessage });
      }
    },
  });
}

async function runCleanupPrMode(): Promise<void> {
  const pullRequestNumber: string = process.env['PR_NUMBER'] ?? '';
  const targetDirectory: string = process.env['TARGET_DIR'] ?? '';

  if (pullRequestNumber === '' || targetDirectory === '') {
    throw new Error('Missing required PR_NUMBER or TARGET_DIR for cleanup-pr mode.');
  }

  if (!isStorybookPrCleanupTargetDirectory(targetDirectory)) {
    throw new Error(
      `Invalid TARGET_DIR for cleanup-pr mode: ${JSON.stringify(targetDirectory)}. Expected "storybook/mr/<number>".`,
    );
  }

  // If gh-pages branch does not exist yet, cleanup is a no-op.
  const doesGhPagesBranchExist: boolean = await doesGitBranchExistOnRemote({
    branchName: 'gh-pages',
  });

  if (!doesGhPagesBranchExist) {
    logger.info('No gh-pages branch found. Nothing to clean.');
    return;
  }

  await execCommandInherit(logger, 'git', ['fetch', 'origin', 'gh-pages']);
  await execCommandInherit(logger, 'git', ['checkout', 'gh-pages']);

  const targetDirectoryExists: boolean = await execCommand(logger, 'test', ['-d', targetDirectory])
    .then((): boolean => true)
    .catch((error: unknown): boolean => {
      if (error instanceof ExecCommandError) {
        return false;
      }

      throw error;
    });

  if (targetDirectoryExists) {
    await execCommandInherit(logger, 'rm', ['-rf', targetDirectory]);
    await execCommandInherit(logger, 'rmdir', [
      '--ignore-fail-on-non-empty',
      '-p',
      dirname(targetDirectory),
    ]);
  } else {
    logger.info(`Directory ${JSON.stringify(targetDirectory)} does not exist.`);
  }

  // Remove accidentally published dependency directories from gh-pages.
  await execCommandInherit(logger, 'rm', ['-rf', ...GH_PAGES_JUNK_DIRECTORIES]);

  await execCommandInherit(logger, 'git', ['add', '-u']);

  const hasChanges: boolean = await doGitStagedChangesExist();

  if (!hasChanges) {
    logger.info('No changes to commit after cleanup.');
    return;
  }

  await setUpGitConfig({ logger });
  await gitCommit({
    logger,
    message: createCleanupCommitMessage(pullRequestNumber),
  });
  await pushGhPagesDeletionsWithRetry({
    commitMessage: createCleanupCommitMessage(pullRequestNumber),
    logger,
    targetDirectories: [targetDirectory],
  });
}

async function runSweepStalePrsMode(): Promise<void> {
  const repository: string = getEnvVariable('GITHUB_REPOSITORY');
  const token: string = getEnvVariable('GITHUB_TOKEN');

  // If gh-pages branch does not exist yet, the sweep is a no-op.
  const doesGhPagesBranchExist: boolean = await doesGitBranchExistOnRemote({
    branchName: 'gh-pages',
  });

  if (!doesGhPagesBranchExist) {
    logger.info('No gh-pages branch found. Nothing to sweep.');
    return;
  }

  await execCommandInherit(logger, 'git', ['fetch', 'origin', 'gh-pages']);
  await execCommandInherit(logger, 'git', ['checkout', 'gh-pages']);

  let previewNumbers: readonly string[];
  try {
    const lsTreeStdout: string = await execCommand(logger, 'git', [
      'ls-tree',
      '--name-only',
      'HEAD:storybook/mr',
    ]);
    previewNumbers = parsePrPreviewDirectoryNames(lsTreeStdout);
  } catch (error: unknown) {
    if (error instanceof ExecCommandError) {
      logger.info('No storybook/mr directory on gh-pages. Nothing to sweep.');
      return;
    }

    throw error;
  }

  if (previewNumbers.length === 0) {
    logger.info('No storybook preview directory found on gh-pages.');
    return;
  }

  logger.info(
    `Found ${String(previewNumbers.length)} storybook preview directory(ies): ${previewNumbers.join(', ')}`,
  );

  const pullRequestStates: Record<string, PullRequestStateValue> = await fetchPullRequestStates({
    chunkSize: PR_STATE_CHUNK_SIZE,
    fetchState: async (pullRequestNumber: string): Promise<PullRequestStateValue> => {
      const pullRequest: PullRequestApiResponse | undefined = await githubRequest<
        PullRequestApiResponse | undefined
      >({
        method: 'GET',
        path: `/repos/${repository}/pulls/${pullRequestNumber}`,
        token,
        allowNotFound: true,
      });

      if (pullRequest === undefined) {
        return 'not-found';
      }

      return pullRequest.state === 'closed' ? 'closed' : 'open';
    },
    pullRequestNumbers: previewNumbers,
  });

  const notFoundPreviewNumbers: readonly string[] = previewNumbers.filter(
    (pullRequestNumber: string): boolean => pullRequestStates[pullRequestNumber] === 'not-found',
  );

  if (notFoundPreviewNumbers.length > 0) {
    logger.warn(
      `Kept ${String(notFoundPreviewNumbers.length)} preview(s) with no matching pull request: ${notFoundPreviewNumbers.join(', ')}`,
    );
  }

  const stalePreviewNumbers: readonly string[] = filterStalePreviewNumbers({
    previewNumbers,
    pullRequestStates,
  });

  if (stalePreviewNumbers.length === 0) {
    logger.info('No stale storybook preview to sweep.');
  } else {
    logger.info(`Sweeping stale previews for closed prs: ${stalePreviewNumbers.join(', ')}`);

    for (const pullRequestNumber of stalePreviewNumbers) {
      await execCommandInherit(logger, 'rm', ['-rf', `storybook/mr/${pullRequestNumber}`]);
    }
  }

  // Remove accidentally published dependency directories from gh-pages.
  await execCommandInherit(logger, 'rm', ['-rf', ...GH_PAGES_JUNK_DIRECTORIES]);

  await execCommandInherit(logger, 'git', ['add', '-u']);

  const hasChanges: boolean = await doGitStagedChangesExist();

  if (!hasChanges) {
    logger.info('No changes to commit after sweep.');
    return;
  }

  await setUpGitConfig({ logger });
  await gitCommit({
    logger,
    message: createSweepCommitMessage(stalePreviewNumbers),
  });
  await pushGhPagesDeletionsWithRetry({
    commitMessage: createSweepCommitMessage(stalePreviewNumbers),
    logger,
    targetDirectories: stalePreviewNumbers.map(
      (pullRequestNumber: string): string => `storybook/mr/${pullRequestNumber}`,
    ),
  });

  if (stalePreviewNumbers.length > 0) {
    logger.info(`Swept ${String(stalePreviewNumbers.length)} stale storybook preview(s).`);
  }
}

export async function storybookPagesScript(): Promise<void> {
  return logger.asyncTask('storybook-pages.script', async (): Promise<void> => {
    loadOptionallyEnvFile(logger);

    const mode: StorybookPagesScriptMode = getMode();

    if (mode === 'prepare') {
      await runPrepareMode();
      return;
    }

    if (mode === 'cleanup-pr') {
      await runCleanupPrMode();
      return;
    }

    if (mode === 'sweep-stale-prs') {
      await runSweepStalePrsMode();
      return;
    }

    await runPostbuildMode();
  });
}

try {
  await storybookPagesScript();
} catch (error: unknown) {
  logger.fatal(error);
}
