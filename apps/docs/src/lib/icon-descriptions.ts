const METADATA_FILE_EXTENSION = '.metadata.json';

interface MetadataModule {
  readonly description?: string;
}

/*
  NOTE:
    The modules are loaded through their "default" export because Vite only generates JSON
    named exports for the keys present in each file: importing a "description" named export
    directly would throw a SyntaxError for every file without that key.
*/
const METADATA_MODULES = import.meta.glob<MetadataModule>(
  '../../../../packages/assets/images/svg/assets/svg/*/figma/*.metadata.json',
  { eager: true, import: 'default' },
);

function iconNameFromMetadataPath(path: string): string {
  const start: number = path.lastIndexOf('/') + 1;
  return path.slice(start, -METADATA_FILE_EXTENSION.length);
}

export function iconDescriptionsFromMetadataModules(
  metadataModules: Readonly<Record<string, MetadataModule>>,
): Readonly<Record<string, string>> {
  const descriptions: Record<string, string> = {};

  for (const [path, metadata] of Object.entries(metadataModules)) {
    const description: string | undefined = metadata.description;

    if (description === undefined || description === '') {
      continue;
    }

    descriptions[iconNameFromMetadataPath(path)] = description;
  }

  return descriptions;
}

export const ICON_DESCRIPTIONS: Readonly<Record<string, string>> =
  iconDescriptionsFromMetadataModules(METADATA_MODULES);
