export const GITHUB_API_PAGE_SIZE = 100;
export const GITHUB_API_MAX_PAGES = 100;

/**
 * The pull request files endpoint silently returns at most 3000 files
 * (documented GitHub limitation): beyond it, the list is truncated.
 */
export const GITHUB_API_PULL_REQUEST_FILES_LIMIT = 3000;
