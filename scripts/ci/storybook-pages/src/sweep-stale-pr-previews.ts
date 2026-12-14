export type PullRequestStateValue = 'open' | 'closed' | 'not-found';

export interface FilterStalePreviewNumbersOptions {
  readonly previewNumbers: readonly string[];
  readonly pullRequestStates: Readonly<Record<string, PullRequestStateValue>>;
}

export interface FetchPullRequestStatesOptions {
  readonly pullRequestNumbers: readonly string[];
  readonly chunkSize: number;
  readonly fetchState: (pullRequestNumber: string) => Promise<PullRequestStateValue>;
}

export interface PushWithRetryOptions {
  readonly maxAttempts: number;
  readonly push: () => Promise<void>;
  readonly syncRemote: () => Promise<void>;
}

export function parsePrPreviewDirectoryNames(lsTreeStdout: string): readonly string[] {
  return lsTreeStdout
    .split('\n')
    .map((line: string): string => line.trim())
    .filter((line: string): boolean => /^\d+$/.test(line))
    .sort((first: string, second: string): number => Number(first) - Number(second));
}

export function chunkItems<TItem>(
  items: readonly TItem[],
  chunkSize: number,
): readonly (readonly TItem[])[] {
  if (chunkSize < 1) {
    throw new Error('chunkSize must be at least 1.');
  }

  const chunks: TItem[][] = [];

  for (let index: number = 0; index < items.length; index += chunkSize) {
    chunks.push([...items.slice(index, index + chunkSize)]);
  }

  return chunks;
}

export function filterStalePreviewNumbers({
  previewNumbers,
  pullRequestStates,
}: FilterStalePreviewNumbersOptions): readonly string[] {
  return previewNumbers.filter(
    (pullRequestNumber: string): boolean => pullRequestStates[pullRequestNumber] === 'closed',
  );
}

export function createSweepCommitMessage(prNumbers: readonly string[]): string {
  if (prNumbers.length === 0) {
    return 'chore(ci): sweep stale storybook previews';
  }

  return `chore(ci): sweep stale storybook previews for closed prs ${prNumbers
    .map((pullRequestNumber: string): string => `#${pullRequestNumber}`)
    .join(', ')}`;
}

export async function fetchPullRequestStates({
  pullRequestNumbers,
  chunkSize,
  fetchState,
}: FetchPullRequestStatesOptions): Promise<Record<string, PullRequestStateValue>> {
  const states: Record<string, PullRequestStateValue> = {};

  for (const chunk of chunkItems(pullRequestNumbers, chunkSize)) {
    const chunkStates: readonly PullRequestStateValue[] = await Promise.all(
      chunk.map((pullRequestNumber: string): Promise<PullRequestStateValue> =>
        fetchState(pullRequestNumber),
      ),
    );

    for (const [index, state] of chunkStates.entries()) {
      states[chunk[index]!] = state;
    }
  }

  return states;
}

export async function pushWithRetry({
  maxAttempts,
  push,
  syncRemote,
}: PushWithRetryOptions): Promise<void> {
  for (let attempt: number = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await push();

      return;
    } catch (error: unknown) {
      if (attempt === maxAttempts) {
        throw error;
      }

      await syncRemote();
    }
  }
}
