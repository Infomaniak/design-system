import { rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isFigmaWebhookV2FileVersionUpdateEvent } from '../../../../../../../scripts/helpers/figma/api/webhooks/types/event/built-in/file-version-update/figma-webhook-v2-file-version-update-event.ts';
import type { FigmaWebhookV2Event } from '../../../../../../../scripts/helpers/figma/api/webhooks/types/event/figma-webhook-v2-event.ts';
import { getEnvFigmaApiToken } from '../../../../../../../scripts/helpers/figma/env/get-env-figma-api-token.ts';
import { getEnvFigmaIconFileKey } from '../../../../../../../scripts/helpers/figma/env/get-env-figma-icon-file-key.ts';
import { getEnvFigmaWebhookEvent } from '../../../../../../../scripts/helpers/figma/env/get-env-figma-webhook-event.ts';
import { checkFigmaImportVersion } from '../../../../../../../scripts/helpers/figma/misc/check-figma-import-version.ts';
import type { PackageJson } from '../../../../../../../scripts/helpers/file/package-json/package-json.ts';
import { readPackageJsonFile } from '../../../../../../../scripts/helpers/file/package-json/read-package-json-file.ts';
import { writeJsonFileSafe } from '../../../../../../../scripts/helpers/file/write-json-file-safe.ts';
import { getEnvCiDsUpdateAndPrAuthToken } from '../../../../../../../scripts/helpers/github/env/get-env-ci-ds-update-and-pr-auth-token.ts';
import { Logger } from '../../../../../../../scripts/helpers/log/logger.ts';
import { execCommandInherit } from '../../../../../../../scripts/helpers/misc/exec-command.ts';
import { runScript } from '../../../../../../../scripts/helpers/misc/run-script/run-script.ts';
import { createImportSvgPullRequests } from '../../../../shared/create-import-svgs-pull-request.ts';
import {
  FIGMA_ICONS_SUB_DIRECTORY_PATH,
  importAndBuildFigmaIcons,
} from './src/import/import-and-build-figma-icons.ts';

const ROOT_DIR: string = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const OUTPUT_DIR: string = join(ROOT_DIR, 'dist');
const OUTPUT_ASSETS_DIR: string = join(OUTPUT_DIR, 'assets');
const WORKSPACE_ROOT_DIR: string = join(ROOT_DIR, '../../../..');

await runScript('import-icons', async (logger: Logger): Promise<void> => {
  await rm(OUTPUT_DIR, { force: true, recursive: true });

  const figmaApiToken: string = getEnvFigmaApiToken();
  const figmaIconFileKey: string = getEnvFigmaIconFileKey();
  const figmaWebhookEvent: FigmaWebhookV2Event = getEnvFigmaWebhookEvent();
  const updateRepositoryAndCreatePullRequestAuthToken: string = getEnvCiDsUpdateAndPrAuthToken();

  if (!isFigmaWebhookV2FileVersionUpdateEvent(figmaWebhookEvent)) {
    throw new Error('Invalid Figma webhook event.');
  }

  const importVersion: string = figmaWebhookEvent.label;
  const branchName: string = `feat/import-icons--${importVersion}`;

  const packageJson: PackageJson = await readPackageJsonFile(join(ROOT_DIR, 'package.json'));

  const skip: boolean = await checkFigmaImportVersion({
    currentVersion: packageJson.version,
    importVersion,
    branchName,
    figmaApiToken,
    figmaFileKey: figmaIconFileKey,
    logger,
  });

  if (skip) {
    return;
  }

  const hasNewAssets: boolean = await importAndBuildFigmaIcons({
    figmaAPIToken: getEnvFigmaApiToken(),
    figmaSourceFileKey: figmaIconFileKey,
    outputDirectory: OUTPUT_ASSETS_DIR,
    version: importVersion,
    logger,
  });

  if (!hasNewAssets) {
    throw new Error('No new assets have been imported from Figma.');
  }

  // update package.json version
  await writeJsonFileSafe(join(OUTPUT_DIR, 'package.json'), {
    ...packageJson,
    version: importVersion,
  });

  // ensure package.json is properly formatted
  await execCommandInherit(logger, 'yarn', ['install'], {
    cwd: WORKSPACE_ROOT_DIR,
  });

  await createImportSvgPullRequests({
    mode: 'icons',
    outputDirectory: OUTPUT_DIR,
    packageRootDirectory: ROOT_DIR,
    workspaceRootDirectory: WORKSPACE_ROOT_DIR,
    importedSubDirectories: [join('assets', FIGMA_ICONS_SUB_DIRECTORY_PATH)],
    version: importVersion,
    branchName,
    updateRepositoryAndCreatePullRequestAuthToken,
    logger,
  });
});
