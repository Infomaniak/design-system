import { GITHUB_API_PULL_REQUEST_FILES_LIMIT } from '../../../helpers/github/constants/github-api.constants.ts';

const STORYBOOK_RELEVANT_PREFIXES: readonly string[] = [
  'apps/docs/',
  'packages/',
  'scripts/ci/storybook-pr/',
];

const STORYBOOK_RELEVANT_FILES: ReadonlySet<string> = new Set<string>([
  'package.json',
  'yarn.lock',
  '.yarnrc.yml',
  'tsconfig.json',
  'vitest.config.ts',
  '.github/workflows/build-storybook.yml',
  '.github/workflows/build-on-pr.yml',
  '.github/workflows/cleanup-storybook-pr.yml',
  '.github/workflows/pr-ready-for-review.yml',
]);

export const STORYBOOK_PR_COMMENT_MARKER: string = '<!-- storybook-build-status -->';

export const STORYBOOK_PREVIEW_LABEL: string = 'preview';

/** How many relevant file paths the PR comment previews (the rest is counted, not listed). */
export const RELEVANT_FILES_PREVIEW_SIZE: number = 5;

export type StorybookPrBuildReason =
  'draft-pr' | 'no-relevant-change' | 'preview-label' | 'relevant-change';

export interface EvaluateStorybookPrBuildInput {
  readonly isDraft: boolean;
  readonly changedFiles: readonly string[];
  readonly hasPreviewLabel: boolean;
}

export interface StorybookPrBuildDecision {
  readonly shouldBuild: boolean;
  readonly reason: StorybookPrBuildReason;
  readonly changedFilesCount: number;
  readonly relevantFiles: readonly string[];
}

export type StorybookPrBuildOutcome = 'success' | 'failure' | 'skipped';

export interface ResolveStorybookPrBuildOutcomeInput {
  readonly shouldBuild: boolean;
  readonly buildStepOutcome: string;
  readonly deployStepOutcome?: string;
}

export interface CreateStorybookPrCommentMessageInput {
  readonly outcome: StorybookPrBuildOutcome;
  readonly reason: StorybookPrBuildReason;
  readonly changedFilesCount: number;
  /** Total number of relevant files, used for the "_...and N more_" line. */
  readonly relevantFilesCount: number;
  /** First relevant file paths, bounded to `RELEVANT_FILES_PREVIEW_SIZE`. */
  readonly relevantFilesPreview: readonly string[];
  readonly runUrl: string;
  /** True when the GitHub API truncated the changed files list (see `GITHUB_API_PULL_REQUEST_FILES_LIMIT`). */
  readonly relevantFilesTruncated?: boolean;
  readonly artifactName?: string;
  readonly artifactRetentionDays?: number;
  readonly deploymentUrl?: string;
}

function normalizePath(filePath: string): string {
  return filePath.trim().replaceAll('\\', '/');
}

export function isStorybookRelevantPath(filePath: string): boolean {
  const normalizedPath: string = normalizePath(filePath);

  if (STORYBOOK_RELEVANT_FILES.has(normalizedPath)) {
    return true;
  }

  return STORYBOOK_RELEVANT_PREFIXES.some((prefix: string): boolean => {
    return normalizedPath.startsWith(prefix);
  });
}

export function hasStorybookPreviewLabel(labels: readonly string[] | undefined): boolean {
  return labels?.includes(STORYBOOK_PREVIEW_LABEL) ?? false;
}

export function evaluateStorybookPrBuild({
  changedFiles,
  hasPreviewLabel,
  isDraft,
}: EvaluateStorybookPrBuildInput): StorybookPrBuildDecision {
  const relevantFiles: readonly string[] = changedFiles.filter(isStorybookRelevantPath);

  // An explicit 'preview' label opts the pull request into Storybook builds,
  // bypassing both the draft and the relevant-files decision.
  if (hasPreviewLabel) {
    return {
      shouldBuild: true,
      reason: 'preview-label',
      changedFilesCount: changedFiles.length,
      relevantFiles,
    };
  }

  if (isDraft) {
    return {
      shouldBuild: false,
      reason: 'draft-pr',
      changedFilesCount: changedFiles.length,
      relevantFiles,
    };
  }

  if (relevantFiles.length === 0) {
    return {
      shouldBuild: false,
      reason: 'no-relevant-change',
      changedFilesCount: changedFiles.length,
      relevantFiles,
    };
  }

  return {
    shouldBuild: true,
    reason: 'relevant-change',
    changedFilesCount: changedFiles.length,
    relevantFiles,
  };
}

export function isPullRequestFilesListTruncated(filesCount: number): boolean {
  return filesCount >= GITHUB_API_PULL_REQUEST_FILES_LIMIT;
}

export function resolveStorybookPrTruncatedDecision(
  decision: StorybookPrBuildDecision,
  truncated: boolean,
): StorybookPrBuildDecision {
  if (!truncated || decision.reason !== 'no-relevant-change') {
    return decision;
  }

  // The file list is unreliable beyond the GitHub API limit: fail open toward
  // building rather than silently skipping a needed build.
  return { ...decision, reason: 'relevant-change', shouldBuild: true };
}

export function resolveStorybookPrBuildOutcome({
  shouldBuild,
  buildStepOutcome,
  deployStepOutcome,
}: ResolveStorybookPrBuildOutcomeInput): StorybookPrBuildOutcome {
  if (!shouldBuild) {
    return 'skipped';
  }

  if (buildStepOutcome !== 'success') {
    return 'failure';
  }

  if (deployStepOutcome !== undefined && deployStepOutcome !== 'success') {
    return 'failure';
  }

  return 'success';
}

function getReasonLabel(reason: StorybookPrBuildReason): string {
  if (reason === 'draft-pr') {
    return 'pull request is still in draft';
  }

  if (reason === 'no-relevant-change') {
    return 'no Storybook-related file changed';
  }

  if (reason === 'preview-label') {
    return `'${STORYBOOK_PREVIEW_LABEL}' label present`;
  }

  return 'relevant files changed';
}

function renderRelevantFiles({
  count,
  preview,
  truncated,
}: {
  readonly count: number;
  readonly preview: readonly string[];
  readonly truncated: boolean;
}): string {
  const previewLines: readonly string[] = preview
    .slice(0, RELEVANT_FILES_PREVIEW_SIZE)
    .map((filePath: string): string => {
      return `- \`${filePath}\``;
    });

  const truncationWarning: string = `_⚠️ File list truncated at ${String(
    GITHUB_API_PULL_REQUEST_FILES_LIMIT,
  )} entries by the GitHub API: relevance detection may be incomplete._`;

  if (previewLines.length === 0) {
    return truncated ? `${truncationWarning}\n_none_` : '_none_';
  }

  const lines: string[] = [...previewLines];

  if (count > previewLines.length) {
    lines.push(`- _...and ${String(count - previewLines.length)} more_`);
  }

  const rendered: string = lines.join('\n');

  return truncated ? `${truncationWarning}\n${rendered}` : rendered;
}

export function createStorybookPrCommentMessage({
  artifactName,
  artifactRetentionDays,
  changedFilesCount,
  deploymentUrl,
  outcome,
  reason,
  relevantFilesCount,
  relevantFilesPreview,
  relevantFilesTruncated,
  runUrl,
}: CreateStorybookPrCommentMessageInput): string {
  const reasonLabel: string = getReasonLabel(reason);
  const relevantFilesMarkdown: string = renderRelevantFiles({
    count: relevantFilesCount,
    preview: relevantFilesPreview,
    truncated: relevantFilesTruncated ?? false,
  });
  const deploymentLine: string =
    deploymentUrl === undefined || deploymentUrl === ''
      ? '- **Deployment**: not available'
      : `- **Deployment**: [Open Storybook](${deploymentUrl})`;
  const hasArtifact: boolean = artifactName !== undefined && artifactName.trim() !== '';
  const artifactLine: string = hasArtifact
    ? `- **Artifact**: \`${artifactName}\` (retention: ${artifactRetentionDays ?? 3} days)`
    : '- **Artifact**: not uploaded (deploy succeeded)';

  if (outcome === 'success') {
    return [
      STORYBOOK_PR_COMMENT_MARKER,
      '## ✅ Storybook build successful',
      '',
      `- **Decision**: ${reasonLabel}`,
      `- **Changed files inspected**: ${changedFilesCount}`,
      `- **Workflow run**: [View details](${runUrl})`,
      artifactLine,
      deploymentLine,
      '',
      '### Relevant files',
      relevantFilesMarkdown,
    ].join('\n');
  }

  if (outcome === 'failure') {
    return [
      STORYBOOK_PR_COMMENT_MARKER,
      '## ❌ Storybook build failed',
      '',
      `- **Decision**: ${reasonLabel}`,
      `- **Changed files inspected**: ${changedFilesCount}`,
      `- **Workflow run**: [View logs](${runUrl})`,
      '',
      'Please check the workflow logs and fix the build before merge.',
      '',
      '### Relevant files',
      relevantFilesMarkdown,
    ].join('\n');
  }

  return [
    STORYBOOK_PR_COMMENT_MARKER,
    '## ⏭️ Storybook build skipped',
    '',
    `- **Reason**: ${reasonLabel}`,
    `- **Changed files inspected**: ${changedFilesCount}`,
    `- **Workflow run**: [View details](${runUrl})`,
    '',
    'Storybook build was intentionally skipped for this PR event.',
    '',
    '### Relevant files',
    relevantFilesMarkdown,
  ].join('\n');
}
