import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ExecCommandError } from '../misc/exec-command.ts';
import { doGitStagedChangesExist } from './do-git-staged-changes-exist.ts';
describe('doGitStagedChangesExist', () => {
  it('should return false when there are no staged changes', async () => {
    const repositoryDirectory: string = await createTemporaryGitRepository();

    try {
      await writeFile(join(repositoryDirectory, 'a.txt'), 'a content');
      runGit(repositoryDirectory, ['add', '-A']);
      runGit(repositoryDirectory, ['commit', '-m', 'commit 1: create a']);

      // An unstaged modification must not count as staged.
      await writeFile(join(repositoryDirectory, 'a.txt'), 'a content v2');

      expect(await doGitStagedChangesExist({ cwd: repositoryDirectory })).toBe(false);
    } finally {
      await rm(repositoryDirectory, { recursive: true, force: true });
    }
  });

  it('should return true when there are staged changes', async () => {
    const repositoryDirectory: string = await createTemporaryGitRepository();

    try {
      await writeFile(join(repositoryDirectory, 'a.txt'), 'a content');
      runGit(repositoryDirectory, ['add', '-A']);

      expect(await doGitStagedChangesExist({ cwd: repositoryDirectory })).toBe(true);
    } finally {
      await rm(repositoryDirectory, { recursive: true, force: true });
    }
  });

  it('should return true when a deletion is staged', async () => {
    const repositoryDirectory: string = await createTemporaryGitRepository();

    try {
      await writeFile(join(repositoryDirectory, 'a.txt'), 'a content');
      runGit(repositoryDirectory, ['add', '-A']);
      runGit(repositoryDirectory, ['commit', '-m', 'commit 1: create a']);

      await rm(join(repositoryDirectory, 'a.txt'));
      runGit(repositoryDirectory, ['add', '-A']);

      expect(await doGitStagedChangesExist({ cwd: repositoryDirectory })).toBe(true);
    } finally {
      await rm(repositoryDirectory, { recursive: true, force: true });
    }
  });

  it('should propagate command failures', async () => {
    const plainDirectory: string = await mkdtemp(join(tmpdir(), 'not-a-git-repository-'));

    try {
      // Outside a git repository, `git diff --staged` fails with an exit code
      // other than 0 and 1: the helper must reject instead of returning a
      // misleading boolean.
      const error: unknown = await doGitStagedChangesExist({ cwd: plainDirectory }).then(
        (): unknown => undefined,
        (thrownError: unknown): unknown => thrownError,
      );

      expect(error).toBeInstanceOf(ExecCommandError);
      expect((error as ExecCommandError).exitCode).not.toBe(1);
    } finally {
      await rm(plainDirectory, { recursive: true, force: true });
    }
  });
});

function runGit(repositoryDirectory: string, args: readonly string[]): void {
  execFileSync('git', ['-C', repositoryDirectory, ...args], { stdio: 'pipe' });
}

async function createTemporaryGitRepository(): Promise<string> {
  const repositoryDirectory: string = await mkdtemp(
    join(tmpdir(), 'do-git-staged-changes-exist-test-'),
  );

  runGit(repositoryDirectory, ['init']);
  runGit(repositoryDirectory, ['config', 'user.email', 'test@test.local']);
  runGit(repositoryDirectory, ['config', 'user.name', 'Test']);

  return repositoryDirectory;
}
