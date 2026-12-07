const METADATA_FILE_EXTENSION = '.metadata.json';

const METADATA_DESCRIPTIONS = import.meta.glob<string | undefined>(
  '../../../../packages/assets/images/svg/assets/svg/*/figma/*.metadata.json',
  { eager: true, import: 'description' },
);

function iconNameFromMetadataPath(path: string): string {
  const start: number = path.lastIndexOf('/') + 1;
  return path.slice(start, -METADATA_FILE_EXTENSION.length);
}

export function iconDescriptionsFromMetadataModules(
  metadataModules: Readonly<Record<string, string | undefined>>,
): Readonly<Record<string, string>> {
  const descriptions: Record<string, string> = {};

  for (const [path, description] of Object.entries(metadataModules)) {
    if (description === undefined || description === '') {
      continue;
    }

    descriptions[iconNameFromMetadataPath(path)] = description;
  }

  return descriptions;
}

export const ICON_DESCRIPTIONS: Readonly<Record<string, string>> =
  iconDescriptionsFromMetadataModules(METADATA_DESCRIPTIONS);
