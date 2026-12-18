import { describe, expect, it } from 'vitest';
import {
  createStorybookPrCommentMessage,
  evaluateStorybookPrBuild,
  hasStorybookPreviewLabel,
  isPullRequestFilesListTruncated,
  isStorybookRelevantPath,
  resolveStorybookPrBuildOutcome,
  resolveStorybookPrTruncatedDecision,
} from './storybook-pr.ts';

describe('isStorybookRelevantPath', () => {
  it('returns true for docs workspace files', () => {
    expect(isStorybookRelevantPath('apps/docs/src/main.tsx')).toBe(true);
  });

  it('returns true for package files', () => {
    expect(isStorybookRelevantPath('packages/tokens/tokens/t1-primitive/color.tokens.json')).toBe(
      true,
    );
  });

  it('returns true for any workspace package path', () => {
    expect(isStorybookRelevantPath('packages/components/src/button.ts')).toBe(true);
  });

  it('returns true for root dependency lockfiles', () => {
    expect(isStorybookRelevantPath('yarn.lock')).toBe(true);
  });

  it('returns true for storybook cleanup workflow file', () => {
    expect(isStorybookRelevantPath('.github/workflows/cleanup-storybook-pr.yml')).toBe(true);
  });

  it('returns false for unrelated files', () => {
    expect(isStorybookRelevantPath('docs/figma/readme.md')).toBe(false);
  });
});

describe('hasStorybookPreviewLabel', () => {
  it('returns true when labels contain the preview label', () => {
    expect(hasStorybookPreviewLabel(['bug', 'preview'])).toBe(true);
  });

  it('returns false when labels do not contain the preview label', () => {
    expect(hasStorybookPreviewLabel(['bug', 'dev'])).toBe(false);
  });

  it('returns false when labels are undefined', () => {
    expect(hasStorybookPreviewLabel(undefined)).toBe(false);
  });
});

describe('evaluateStorybookPrBuild', () => {
  it('skips when pull request is draft', () => {
    expect(
      evaluateStorybookPrBuild({
        changedFiles: ['apps/docs/src/main.tsx'],
        hasPreviewLabel: false,
        isDraft: true,
      }),
    ).toEqual({
      changedFilesCount: 1,
      reason: 'draft-pr',
      relevantFiles: ['apps/docs/src/main.tsx'],
      shouldBuild: false,
    });
  });

  it('skips when no relevant files changed', () => {
    expect(
      evaluateStorybookPrBuild({
        changedFiles: ['README.md', 'docs/figma/readme.md'],
        hasPreviewLabel: false,
        isDraft: false,
      }),
    ).toEqual({
      changedFilesCount: 2,
      reason: 'no-relevant-change',
      relevantFiles: [],
      shouldBuild: false,
    });
  });

  it('builds when relevant files changed and pr is ready', () => {
    expect(
      evaluateStorybookPrBuild({
        changedFiles: ['README.md', 'apps/docs/src/main.tsx'],
        hasPreviewLabel: false,
        isDraft: false,
      }),
    ).toEqual({
      changedFilesCount: 2,
      reason: 'relevant-change',
      relevantFiles: ['apps/docs/src/main.tsx'],
      shouldBuild: true,
    });
  });

  it('builds when preview label is present even if pull request is draft', () => {
    expect(
      evaluateStorybookPrBuild({
        changedFiles: ['apps/docs/src/main.tsx'],
        hasPreviewLabel: true,
        isDraft: true,
      }),
    ).toEqual({
      changedFilesCount: 1,
      reason: 'preview-label',
      relevantFiles: ['apps/docs/src/main.tsx'],
      shouldBuild: true,
    });
  });

  it('builds when preview label is present even if no relevant file changed', () => {
    expect(
      evaluateStorybookPrBuild({
        changedFiles: ['README.md', 'docs/figma/readme.md'],
        hasPreviewLabel: true,
        isDraft: false,
      }),
    ).toEqual({
      changedFilesCount: 2,
      reason: 'preview-label',
      relevantFiles: [],
      shouldBuild: true,
    });
  });
});

describe('resolveStorybookPrBuildOutcome', () => {
  it('returns skipped when build should not run', () => {
    expect(
      resolveStorybookPrBuildOutcome({
        buildStepOutcome: 'skipped',
        shouldBuild: false,
      }),
    ).toBe('skipped');
  });

  it('returns success when build step succeeded', () => {
    expect(
      resolveStorybookPrBuildOutcome({
        buildStepOutcome: 'success',
        shouldBuild: true,
      }),
    ).toBe('success');
  });

  it('returns failure when build step did not succeed', () => {
    expect(
      resolveStorybookPrBuildOutcome({
        buildStepOutcome: 'failure',
        deployStepOutcome: 'skipped',
        shouldBuild: true,
      }),
    ).toBe('failure');
  });

  it('returns failure when deployment step did not succeed', () => {
    expect(
      resolveStorybookPrBuildOutcome({
        buildStepOutcome: 'success',
        deployStepOutcome: 'failure',
        shouldBuild: true,
      }),
    ).toBe('failure');
  });
});

describe('createStorybookPrCommentMessage', () => {
  it('builds success message with artifact', () => {
    const message = createStorybookPrCommentMessage({
      artifactName: 'storybook-pr-42',
      artifactRetentionDays: 3,
      changedFilesCount: 7,
      deploymentUrl: 'https://infomaniak.github.io/design-system/storybook/mr/42/',
      outcome: 'success',
      reason: 'relevant-change',
      relevantFilesCount: 1,
      relevantFilesPreview: ['apps/docs/src/main.tsx'],
      runUrl: 'https://github.com/owner/repo/actions/runs/1234',
    });

    expect(message).toContain('✅ Storybook build successful');
    expect(message).toContain('storybook-pr-42');
    expect(message).toContain('retention: 3 days');
    expect(message).toContain('https://github.com/owner/repo/actions/runs/1234');
    expect(message).toContain('https://infomaniak.github.io/design-system/storybook/mr/42/');
  });

  it('builds success message without artifact when upload is skipped', () => {
    const message = createStorybookPrCommentMessage({
      changedFilesCount: 2,
      deploymentUrl: 'https://infomaniak.github.io/design-system/storybook/mr/42/',
      outcome: 'success',
      reason: 'relevant-change',
      relevantFilesCount: 1,
      relevantFilesPreview: ['apps/docs/src/main.tsx'],
      runUrl: 'https://github.com/owner/repo/actions/runs/1234',
    });

    expect(message).toContain('✅ Storybook build successful');
    expect(message).toContain('Artifact**: not uploaded (deploy succeeded)');
  });

  it('builds skipped message for draft pull request', () => {
    const message = createStorybookPrCommentMessage({
      changedFilesCount: 3,
      outcome: 'skipped',
      reason: 'draft-pr',
      relevantFilesCount: 1,
      relevantFilesPreview: ['apps/docs/src/main.tsx'],
      runUrl: 'https://github.com/owner/repo/actions/runs/1234',
    });

    expect(message).toContain('⏭️ Storybook build skipped');
    expect(message).toContain('pull request is still in draft');
  });

  it('builds success message for preview label decision', () => {
    const message = createStorybookPrCommentMessage({
      changedFilesCount: 1,
      deploymentUrl: 'https://infomaniak.github.io/design-system/storybook/mr/42/',
      outcome: 'success',
      reason: 'preview-label',
      relevantFilesCount: 0,
      relevantFilesPreview: [],
      runUrl: 'https://github.com/owner/repo/actions/runs/1234',
    });

    expect(message).toContain('✅ Storybook build successful');
    expect(message).toContain("'preview' label present");
  });

  it('builds failure message', () => {
    const message = createStorybookPrCommentMessage({
      changedFilesCount: 5,
      outcome: 'failure',
      reason: 'relevant-change',
      relevantFilesCount: 1,
      relevantFilesPreview: ['apps/docs/src/main.tsx'],
      runUrl: 'https://github.com/owner/repo/actions/runs/1234',
    });

    expect(message).toContain('❌ Storybook build failed');
    expect(message).toContain('check the workflow logs');
  });
});

describe('isPullRequestFilesListTruncated', () => {
  it('is false below the GitHub API pull request files limit', () => {
    expect(isPullRequestFilesListTruncated(2999)).toBe(false);
  });

  it('is true at the GitHub API pull request files limit', () => {
    expect(isPullRequestFilesListTruncated(3000)).toBe(true);
  });

  it('is true beyond the GitHub API pull request files limit', () => {
    expect(isPullRequestFilesListTruncated(3001)).toBe(true);
  });
});

describe('resolveStorybookPrTruncatedDecision', () => {
  const noRelevantChange = {
    changedFilesCount: 4000,
    relevantFiles: [],
    reason: 'no-relevant-change',
    shouldBuild: false,
  } as const;

  it('returns the decision unchanged when the file list is complete', () => {
    expect(resolveStorybookPrTruncatedDecision(noRelevantChange, false)).toEqual(noRelevantChange);
  });

  it('builds when the file list is truncated and no relevant change was detected (fail-open)', () => {
    expect(resolveStorybookPrTruncatedDecision(noRelevantChange, true)).toEqual({
      ...noRelevantChange,
      reason: 'relevant-change',
      shouldBuild: true,
    });
  });

  it('keeps the draft policy even when the file list is truncated', () => {
    const draftPr = {
      changedFilesCount: 4000,
      relevantFiles: ['apps/docs/src/main.tsx'],
      reason: 'draft-pr',
      shouldBuild: false,
    } as const;

    expect(resolveStorybookPrTruncatedDecision(draftPr, true)).toEqual(draftPr);
  });

  it('keeps an already relevant decision when the file list is truncated', () => {
    const relevantChange = {
      changedFilesCount: 4000,
      relevantFiles: ['apps/docs/src/main.tsx'],
      reason: 'relevant-change',
      shouldBuild: true,
    } as const;

    expect(resolveStorybookPrTruncatedDecision(relevantChange, true)).toEqual(relevantChange);
  });
});

describe('createStorybookPrCommentMessage (bounded relevant files)', () => {
  it('renders the relevant files preview and the remaining count', () => {
    const message = createStorybookPrCommentMessage({
      changedFilesCount: 1845,
      outcome: 'skipped',
      reason: 'draft-pr',
      relevantFilesCount: 7,
      relevantFilesPreview: ['apps/docs/src/main.tsx', 'packages/components/src/index.ts'],
      runUrl: 'https://github.com/owner/repo/actions/runs/1234',
    });

    expect(message).toContain('`apps/docs/src/main.tsx`');
    expect(message).toContain('`packages/components/src/index.ts`');
    expect(message).toContain('_...and 5 more_');
  });

  it('does not add a remaining count when every relevant file is previewed', () => {
    const message = createStorybookPrCommentMessage({
      changedFilesCount: 1,
      outcome: 'skipped',
      reason: 'draft-pr',
      relevantFilesCount: 1,
      relevantFilesPreview: ['apps/docs/src/main.tsx'],
      runUrl: 'https://github.com/owner/repo/actions/runs/1234',
    });

    expect(message).toContain('`apps/docs/src/main.tsx`');
    expect(message).not.toContain('_...and');
  });

  it('renders none when no relevant file changed', () => {
    const message = createStorybookPrCommentMessage({
      changedFilesCount: 12,
      outcome: 'skipped',
      reason: 'draft-pr',
      relevantFilesCount: 0,
      relevantFilesPreview: [],
      runUrl: 'https://github.com/owner/repo/actions/runs/1234',
    });

    expect(message).toContain('_none_');
  });

  it('warns when the file list was truncated by the GitHub API limit', () => {
    const message = createStorybookPrCommentMessage({
      changedFilesCount: 3200,
      outcome: 'skipped',
      reason: 'relevant-change',
      relevantFilesCount: 42,
      relevantFilesPreview: ['apps/docs/src/main.tsx'],
      relevantFilesTruncated: true,
      runUrl: 'https://github.com/owner/repo/actions/runs/1234',
    });

    expect(message).toContain('truncated');
  });

  it('warns when the file list is truncated and no relevant file was detected (fail-open)', () => {
    const message = createStorybookPrCommentMessage({
      changedFilesCount: 3200,
      outcome: 'success',
      reason: 'relevant-change',
      relevantFilesCount: 0,
      relevantFilesPreview: [],
      relevantFilesTruncated: true,
      runUrl: 'https://github.com/owner/repo/actions/runs/1234',
    });

    expect(message).toContain('truncated');
    expect(message).toContain('_none_');
    expect(message.indexOf('truncated')).toBeLessThan(message.indexOf('_none_'));
  });

  it('does not warn when the file list is complete', () => {
    const message = createStorybookPrCommentMessage({
      changedFilesCount: 12,
      outcome: 'skipped',
      reason: 'draft-pr',
      relevantFilesCount: 2,
      relevantFilesPreview: ['apps/docs/src/main.tsx'],
      runUrl: 'https://github.com/owner/repo/actions/runs/1234',
    });

    expect(message).not.toContain('truncated');
  });
});
