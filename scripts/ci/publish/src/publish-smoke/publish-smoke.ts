import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { Logger } from '../../../../helpers/log/logger.ts';
import { execCommand, execCommandInherit } from '../../../../helpers/misc/exec-command.ts';
import type { PackageJsonWithPath } from '../../../../helpers/publish/discover/discover-package-json-files.ts';

export interface PublishSmokeOptions {
  readonly packagesToBuild: readonly PackageJsonWithPath[];
  readonly rootDirectory: string;
  readonly logger: Logger;
}

const SMOKE_PACKAGE_MANAGERS: readonly ['npm', 'yarn', 'pnpm'] = ['npm', 'yarn', 'pnpm'];

/**
 * Per-package post-installation assertion: after importing the package, the exported component
 * class must register its custom element. Packages absent from this map are only checked for
 * install + import.
 */
const EXPECTED_COMPONENT_REGISTRATIONS: Readonly<
  Record<string, { readonly exportName: string; readonly tagName: string }>
> = {
  '@infomaniak-design-system/components': { exportName: 'EsdsIconComponent', tagName: 'esds-icon' },
};

/**
 * Smoke-tests the built artifacts the same way consumers will use them: `npm pack` the package,
 * install the tarball with every supported package manager in a clean project, import it, and
 * assert the components actually work. This is what made `0.8.1` unreleasable silently: its
 * `patch:` dependency spec broke every install outside of Yarn.
 */
export async function runPublishSmoke({
  packagesToBuild,
  rootDirectory,
  logger,
}: PublishSmokeOptions): Promise<void> {
  for (const [packagePath, { name }] of packagesToBuild) {
    const distDirectory: string = join(dirname(packagePath), 'dist');
    const packageJsonPath: string = join(distDirectory, 'package.json');
    const publishedPackageJson: PublishedPackageJson = JSON.parse(
      await readFile(packageJsonPath, 'utf-8'),
    ) as PublishedPackageJson;

    const entry: string | undefined = publishedPackageJson.exports?.['.']?.import;

    if (entry === undefined || !entry.endsWith('.js')) {
      logger.info(`SKIP: publish smoke for ${name} (no importable entry).`);
      continue;
    }

    await smokeInstallPackage({ name, distDirectory, rootDirectory, logger });
  }
}

async function smokeInstallPackage({
  name,
  distDirectory,
  rootDirectory,
  logger,
}: {
  readonly name: string;
  readonly distDirectory: string;
  readonly rootDirectory: string;
  readonly logger: Logger;
}): Promise<void> {
  const temporaryDirectory: string = await mkdtemp(join(tmpdir(), 'publish-smoke-'));

  try {
    const tarballFilename: string = await packTarball(distDirectory, temporaryDirectory, logger);
    const happyDomEntry: string = createRequire(join(rootDirectory, 'package.json')).resolve(
      'happy-dom',
    );

    for (const packageManager of SMOKE_PACKAGE_MANAGERS) {
      await smokeInstallWithPackageManager({
        packageManager,
        tarballFilename,
        temporaryDirectory,
        happyDomEntry,
        packageName: name,
        logger,
      });
    }

    logger.info(
      `DONE: publish smoke for ${name} (installed and imported with ${SMOKE_PACKAGE_MANAGERS.join(', ')}).`,
    );
  } finally {
    await rm(temporaryDirectory, { force: true, recursive: true });
  }
}

async function packTarball(
  distDirectory: string,
  destinationDirectory: string,
  logger: Logger,
): Promise<string> {
  const output: string = await execCommand(logger, 'npm', [
    'pack',
    distDirectory,
    '--pack-destination',
    destinationDirectory,
    '--json',
  ]);

  const [packed]: readonly { readonly filename: string }[] = JSON.parse(output) as readonly {
    readonly filename: string;
  }[];

  return packed.filename;
}

async function smokeInstallWithPackageManager({
  packageManager,
  tarballFilename,
  temporaryDirectory,
  happyDomEntry,
  packageName,
  logger,
}: {
  readonly packageManager: 'npm' | 'yarn' | 'pnpm';
  readonly tarballFilename: string;
  readonly temporaryDirectory: string;
  readonly happyDomEntry: string;
  readonly packageName: string;
  readonly logger: Logger;
}): Promise<void> {
  const projectDirectory: string = join(temporaryDirectory, packageManager);
  const tarballPath: string = join(projectDirectory, tarballFilename);

  await mkdir(projectDirectory, { recursive: true });

  await writeFile(
    join(projectDirectory, 'package.json'),
    JSON.stringify({ name: 'publish-smoke', private: true, type: 'module' }, null, 2),
  );

  // Yarn 4 defaults to its PnP linker, under which a bare `node` cannot resolve modules: pin the
  // node-modules linker, which is what artifact consumers run in practice (same resolution
  // semantics as npm and pnpm).
  if (packageManager === 'yarn') {
    await writeFile(join(projectDirectory, '.yarnrc.yml'), 'nodeLinker: node-modules\n');
  }

  await cp(join(temporaryDirectory, tarballFilename), tarballPath);

  const installArgs: Record<'npm' | 'yarn' | 'pnpm', string[]> = {
    npm: ['install', `./${tarballFilename}`, '--no-audit', '--no-fund', '--loglevel=error'],
    yarn: ['add', `./${tarballFilename}`],
    pnpm: ['add', `./${tarballFilename}`],
  };

  await execCommandInherit(logger, packageManager, installArgs[packageManager], {
    cwd: projectDirectory,
  });

  await smokeImportPackage({ projectDirectory, packageName, happyDomEntry, logger });
}

async function smokeImportPackage({
  projectDirectory,
  packageName,
  happyDomEntry,
  logger,
}: {
  readonly projectDirectory: string;
  readonly packageName: string;
  readonly happyDomEntry: string;
  readonly logger: Logger;
}): Promise<void> {
  const expectedRegistration = EXPECTED_COMPONENT_REGISTRATIONS[packageName];
  const checkScriptPath: string = join(projectDirectory, 'import-check.mjs');

  await writeFile(
    checkScriptPath,
    generateImportCheckScript({
      happyDomEntry,
      packageName,
      exportName: expectedRegistration?.exportName,
      tagName: expectedRegistration?.tagName,
    }),
  );

  await execCommandInherit(logger, 'node', [checkScriptPath], { cwd: projectDirectory });
}

function generateImportCheckScript({
  happyDomEntry,
  packageName,
  exportName,
  tagName,
}: {
  readonly happyDomEntry: string;
  readonly packageName: string;
  readonly exportName?: string;
  readonly tagName?: string;
}): string {
  return `// Generated by the publish smoke test: installs must be importable with a real DOM global scope.
import { pathToFileURL } from 'node:url';

const { Window } = await import(pathToFileURL(${JSON.stringify(happyDomEntry)}).href);
const window = new Window({ url: 'https://localhost/' });
Object.assign(globalThis, {
  window,
  document: window.document,
  customElements: window.customElements,
  HTMLElement: window.HTMLElement,
  Element: window.Element,
  Node: window.Node,
  DOMParser: window.DOMParser,
  CSSStyleSheet: window.CSSStyleSheet,
});

const imported = await import(${JSON.stringify(packageName)});
${generateRegistrationCheck(exportName, tagName)}
console.log('smoke OK: ${packageName} imported${tagName ? ` and "${tagName}" registered` : ''}.');
`;
}

function generateRegistrationCheck(exportName?: string, tagName?: string): string {
  if (exportName === undefined || tagName === undefined) {
    return '';
  }

  return `
const componentClass = imported[${JSON.stringify(exportName)}];
if (typeof componentClass?.define !== 'function') {
  console.error(\`Export ${exportName} is missing or has no define(): cannot register the component.\`);
  process.exit(1);
}
componentClass.define();
if (window.customElements.get(${JSON.stringify(tagName)}) === undefined) {
  console.error(\`Custom element "${tagName}" is not registered after import.\`);
  process.exit(1);
}
`;
}

interface PublishedPackageJson {
  readonly exports?: Readonly<Record<string, { readonly import?: string }>>;
}
