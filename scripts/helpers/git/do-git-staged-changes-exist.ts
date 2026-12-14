import type { SpawnOptions } from 'node:child_process';
import { Logger } from '../log/logger.ts';
import { execCommand, ExecCommandError } from '../misc/exec-command.ts';

/**
 * Checks if there are staged changes ready to be committed.
 */
export async function doGitStagedChangesExist(spawnOptions?: SpawnOptions): Promise<boolean> {
  // DOC: https://git-scm.com/docs/git-diff
  // `git diff --quiet` exits with 1 when there are differences, 0 otherwise.
  return execCommand(Logger.never(), 'git', ['diff', '--staged', '--quiet'], spawnOptions)
    .then((): boolean => false)
    .catch((error: unknown): boolean => {
      if (error instanceof ExecCommandError && error.exitCode === 1) {
        return true;
      }

      throw error;
    });
}
