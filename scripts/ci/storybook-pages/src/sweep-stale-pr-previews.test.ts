import { describe, expect, it } from 'vitest';
import {
  chunkItems,
  createSweepCommitMessage,
  fetchPullRequestStates,
  filterStalePreviewNumbers,
  parsePrPreviewDirectoryNames,
  pushWithRetry,
  type PullRequestStateValue,
} from './sweep-stale-pr-previews.ts';

describe('parsePrPreviewDirectoryNames', () => {
  it('extracts pr numbers from git ls-tree output', () => {
    const lsTreeStdout: string = ['399\n', '576\n', '45\n', '\n'].join('');

    expect(parsePrPreviewDirectoryNames(lsTreeStdout)).toEqual(['45', '399', '576']);
  });

  it('sorts numerically instead of lexicographically', () => {
    const lsTreeStdout: string = ['10\n', '2\n', '1\n'].join('');

    expect(parsePrPreviewDirectoryNames(lsTreeStdout)).toEqual(['1', '2', '10']);
  });

  it('ignores non-numeric directory names', () => {
    const lsTreeStdout: string = ['399\n', 'main\n', 'mr\n', '..\n', '-3\n', '12abc\n'].join('');

    expect(parsePrPreviewDirectoryNames(lsTreeStdout)).toEqual(['399']);
  });

  it('returns an empty list for empty output', () => {
    expect(parsePrPreviewDirectoryNames('')).toEqual([]);
  });
});

describe('chunkItems', () => {
  it('splits items into chunks of the requested size', () => {
    expect(chunkItems(['a', 'b', 'c', 'd', 'e'], 2)).toEqual([['a', 'b'], ['c', 'd'], ['e']]);
  });

  it('returns a single chunk when the size exceeds the item count', () => {
    expect(chunkItems(['a', 'b'], 5)).toEqual([['a', 'b']]);
  });

  it('returns no chunk for empty items', () => {
    expect(chunkItems([], 3)).toEqual([]);
  });

  it('rejects a chunk size below one', () => {
    expect((): readonly (readonly string[])[] => chunkItems(['a'], 0)).toThrow(
      'chunkSize must be at least 1',
    );
  });
});

describe('filterStalePreviewNumbers', () => {
  it('keeps only previews whose pull request is closed', () => {
    const pullRequestStates: Readonly<Record<string, PullRequestStateValue>> = {
      '45': 'closed',
      '576': 'open',
      '999': 'not-found',
    };

    expect(
      filterStalePreviewNumbers({ previewNumbers: ['45', '576', '999'], pullRequestStates }),
    ).toEqual(['45']);
  });

  it('keeps previews with unknown state to avoid removing live previews', () => {
    const pullRequestStates: Readonly<Record<string, PullRequestStateValue>> = { '45': 'closed' };

    expect(filterStalePreviewNumbers({ previewNumbers: ['45', '576'], pullRequestStates })).toEqual(
      ['45'],
    );
  });
});

describe('createSweepCommitMessage', () => {
  it('lists the swept pr numbers', () => {
    expect(createSweepCommitMessage(['45', '399'])).toBe(
      'chore(ci): sweep stale storybook previews for closed prs #45, #399',
    );
  });

  it('omits the pr list when empty', () => {
    expect(createSweepCommitMessage([])).toBe('chore(ci): sweep stale storybook previews');
  });
});

describe('fetchPullRequestStates', () => {
  it('queries states in chunks and aggregates them', async () => {
    const queriedNumbers: string[] = [];

    const result: Record<string, PullRequestStateValue> = await fetchPullRequestStates({
      chunkSize: 2,
      fetchState: async (pullRequestNumber: string): Promise<PullRequestStateValue> => {
        queriedNumbers.push(pullRequestNumber);

        return pullRequestNumber === '45' ? 'closed' : 'open';
      },
      pullRequestNumbers: ['45', '576', '577'],
    });

    expect(result).toEqual({ '45': 'closed', '576': 'open', '577': 'open' });
    expect(queriedNumbers).toEqual(['45', '576', '577']);
  });

  it('returns an empty record when there is no preview', async () => {
    const result: Record<string, PullRequestStateValue> = await fetchPullRequestStates({
      chunkSize: 2,
      fetchState: async (): Promise<PullRequestStateValue> => 'open',
      pullRequestNumbers: [],
    });

    expect(result).toEqual({});
  });

  it('propagates fetch errors', async () => {
    await expect(
      fetchPullRequestStates({
        chunkSize: 2,
        fetchState: async (): Promise<PullRequestStateValue> => {
          throw new Error('GitHub API down');
        },
        pullRequestNumbers: ['45'],
      }),
    ).rejects.toThrow('GitHub API down');
  });
});

describe('pushWithRetry', () => {
  it('pushes once on success without syncing', async () => {
    let pushCount: number = 0;
    let syncCount: number = 0;

    await pushWithRetry({
      maxAttempts: 3,
      push: async (): Promise<void> => {
        pushCount += 1;
      },
      syncRemote: async (): Promise<void> => {
        syncCount += 1;
      },
    });

    expect(pushCount).toBe(1);
    expect(syncCount).toBe(0);
  });

  it('syncs the remote and retries after a failed push', async () => {
    const pushAttempts: number[] = [];
    const syncAttempts: number[] = [];

    await pushWithRetry({
      maxAttempts: 3,
      push: async (): Promise<void> => {
        pushAttempts.push(pushAttempts.length + 1);
        if (pushAttempts.length < 3) {
          throw new Error('remote rejected');
        }
      },
      syncRemote: async (): Promise<void> => {
        syncAttempts.push(syncAttempts.length + 1);
      },
    });

    expect(pushAttempts).toEqual([1, 2, 3]);
    expect(syncAttempts).toEqual([1, 2]);
  });

  it('throws the last error when all attempts fail', async () => {
    let pushCount: number = 0;
    let syncCount: number = 0;

    await expect(
      pushWithRetry({
        maxAttempts: 2,
        push: async (): Promise<void> => {
          pushCount += 1;
          throw new Error(`remote rejected (attempt ${String(pushCount)})`);
        },
        syncRemote: async (): Promise<void> => {
          syncCount += 1;
        },
      }),
    ).rejects.toThrow('remote rejected (attempt 2)');

    expect(pushCount).toBe(2);
    expect(syncCount).toBe(1);
  });

  it('does not retry when only one attempt is allowed', async () => {
    let syncCount: number = 0;

    await expect(
      pushWithRetry({
        maxAttempts: 1,
        push: async (): Promise<void> => {
          throw new Error('remote rejected');
        },
        syncRemote: async (): Promise<void> => {
          syncCount += 1;
        },
      }),
    ).rejects.toThrow('remote rejected');

    expect(syncCount).toBe(0);
  });

  it('rejects a max attempts value below one', async () => {
    await expect(
      pushWithRetry({
        maxAttempts: 0,
        push: async (): Promise<void> => {
          throw new Error('should never be called');
        },
        syncRemote: async (): Promise<void> => {
          throw new Error('should never be called');
        },
      }),
    ).rejects.toThrow('maxAttempts must be at least 1');
  });

  it('waits between attempts when a delay is configured', async () => {
    const events: string[] = [];

    await pushWithRetry({
      delay: async (durationMs: number): Promise<void> => {
        events.push(`delay(${String(durationMs)})`);
      },
      delayBeforeRetryMs: 5000,
      maxAttempts: 2,
      push: async (): Promise<void> => {
        events.push('push');
        if (events.filter((event: string): boolean => event === 'push').length < 2) {
          throw new Error('remote rejected');
        }
      },
      syncRemote: async (): Promise<void> => {
        events.push('sync');
      },
    });

    expect(events).toEqual(['push', 'sync', 'delay(5000)', 'push']);
  });

  it('does not delay before the first attempt', async () => {
    const events: string[] = [];

    await pushWithRetry({
      delay: async (durationMs: number): Promise<void> => {
        events.push(`delay(${String(durationMs)})`);
      },
      delayBeforeRetryMs: 5000,
      maxAttempts: 3,
      push: async (): Promise<void> => {
        events.push('push');
      },
      syncRemote: async (): Promise<void> => {
        events.push('sync');
      },
    });

    expect(events).toEqual(['push']);
  });
});
