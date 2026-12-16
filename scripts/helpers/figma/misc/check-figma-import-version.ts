import { compare } from 'semver';
import { doesGitBranchExistOnRemote } from '../../git/does-git-branch-exist-on-remote.ts';
import { Logger } from '../../log/logger.ts';
import { getLastFigmaFileVersion } from '../api/version-history/helpers/get-last-figma-file-version.ts';
import type { FigmaFileVersion } from '../api/version-history/types/figma-file-version.ts';

export interface CheckFigmaImportVersionOptions {
  readonly currentVersion: string;
  readonly importVersion: string;
  readonly branchName: string;
  readonly figmaApiToken: string;
  readonly figmaFileKey: string;
  readonly logger: Logger;
}

/**
 * Checks whether a Figma import should be skipped or performed for the requested import version.
 *
 * @param options - Options used to compare versions, inspect the remote branch, query Figma file versions, and log the decision.
 * @return A promise that resolves to true when the import should be skipped, or false when the import should proceed.
 * @throws If the import version is not greater than the current version, no Figma file version is found, or the latest Figma file version does not match the requested import version.
 */
export async function checkFigmaImportVersion({
  currentVersion,
  importVersion,
  branchName,
  figmaApiToken,
  figmaFileKey,
  logger,
}: CheckFigmaImportVersionOptions): Promise<boolean> {
  const compareResult: number = compare(currentVersion, importVersion);

  if (compareResult === 0) {
    logger.info(
      `Skipping import of new assets from Figma because the import version "${importVersion}" is equal to the current version.`,
    );
    return true;
  }

  if (compareResult === 1) {
    throw new Error(
      `The import version "${importVersion}" must be greater than the current version "${currentVersion}".`,
    );
  }

  if (await doesGitBranchExistOnRemote({ branchName })) {
    logger.info(
      `Skipping import of new assets from Figma because the branch ${JSON.stringify(branchName)} with the import version "${importVersion}" already exists on the remote.`,
    );
    return true;
  }

  const lastVersion: FigmaFileVersion | undefined = await getLastFigmaFileVersion({
    figmaApiToken,
    figmaFileKey,
  });

  if (lastVersion === undefined) {
    throw new Error('No version found.');
  }

  if (compare(lastVersion.label!, importVersion) !== 0) {
    throw new Error(
      `Last file version "${lastVersion.label!}" differ from the received import version "${importVersion}".`,
    );
  }

  logger.info(`Importing new assets from Figma with version "${importVersion}".`);

  return false;
}
