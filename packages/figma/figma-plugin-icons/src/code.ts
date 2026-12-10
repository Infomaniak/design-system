import {
  DEFAULT_GENERATION_SWITCHES,
  hasAnyGenerationSwitch,
  loadGenerationSwitches,
  pickGenerationSwitches,
  saveGenerationSwitches,
  type GenerationOptions,
  type GenerationSwitches,
} from './generation-options.ts';
import { describeError, generateIconSet, selectValidIcons } from './generation.ts';
import { parsePluginMessage } from './messages.ts';
import {
  loadStrokeConfig,
  resetStrokeConfig,
  saveStrokeConfig,
  type KeyValueStore,
} from './stroke-config.ts';
import { applyStrokeVariables, detectStrokeVariables } from './stroke-variables.ts';
import { DEFAULT_STROKE_WEIGHTS, type StrokeConfig } from './tokens.ts';
import { describeSelectedIcon, validateSelection } from './validation.ts';

let strokeConfig: StrokeConfig = { ...DEFAULT_STROKE_WEIGHTS };
let generationSwitches: GenerationSwitches = { ...DEFAULT_GENERATION_SWITCHES };

const clientStorage: KeyValueStore = {
  get: (key) => figma.clientStorage.getAsync(key),
  set: (key, value) => figma.clientStorage.setAsync(key, value),
};

async function initialize(): Promise<void> {
  generationSwitches = await loadGenerationSwitches(clientStorage);
  figma.ui.postMessage({ type: 'options', options: generationSwitches });
  strokeConfig = await loadStrokeConfig(clientStorage);
  log('Stroke config loaded, ready');
}

void initialize();

figma.showUI(__html__, { width: 400, height: 500 });
log('UI shown');

function handleValidate(): void {
  const selection = figma.currentPage.selection;
  log(`Validating ${selection.length} selected item(s)`);

  if (selection.length > 1) {
    const { icons, validCount } = validateSelection(selection);
    figma.ui.postMessage({
      type: 'validation-results',
      summary: {
        total: selection.length,
        validCount,
        invalidCount: selection.length - validCount,
        icons,
      },
    });
    return;
  }

  if (selection.length !== 1) {
    figma.ui.postMessage({
      type: 'validation-result',
      result: { name: '', type: '', valid: false, reason: 'not-a-component' },
    });
    return;
  }

  figma.ui.postMessage({ type: 'validation-result', result: describeSelectedIcon(selection[0]) });
}

/**
 * Let the plugin process pending UI messages between generation steps, so a
 * cancel request (which closes the plugin) is handled during a long generation.
 */
function yieldToUi(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function handleGenerate(options: GenerationOptions): Promise<void> {
  generationSwitches = pickGenerationSwitches(options);
  void saveGenerationSwitches(clientStorage, generationSwitches);

  if (!hasAnyGenerationSwitch(options)) {
    figma.ui.postMessage({ type: 'error', message: 'Activez au moins une version à générer' });
    return;
  }

  const selection = figma.currentPage.selection;
  const validIcons = selectValidIcons(selection);

  if (validIcons.length === 0) {
    figma.ui.postMessage({ type: 'error', message: 'Aucune icône valide sélectionnée' });
    return;
  }

  log(`Generating ${validIcons.length} icon(s)...`);

  try {
    const created: SceneNode[] = [];
    for (const [index, icon] of validIcons.entries()) {
      created.push(
        ...(await generateIconSet(icon, {
          index: index + 1,
          total: validIcons.length,
          strokeConfig,
          generation: options,
          onProgress: (update) => figma.ui.postMessage({ type: 'progress', ...update }),
          yieldToUi,
        })),
      );
      log(`Icon ${index + 1}/${validIcons.length} complete`);
    }
    if (created.length > 0) {
      figma.currentPage.selection = created;
    }
    figma.ui.postMessage({ type: 'complete', message: `${validIcons.length} icône(s) traitée(s)` });
  } catch (error) {
    log(`ERROR in handleGenerate: ${describeError(error)}`);
    figma.ui.postMessage({ type: 'error', message: `Erreur: ${describeError(error)}` });
  }
}

figma.ui.onmessage = (event: unknown) => {
  const message = parsePluginMessage(event);
  if (!message) {
    log('Received unknown message');
    return;
  }
  log(`Received message: ${message.type}`);

  switch (message.type) {
    case 'validate':
      handleValidate();
      break;
    case 'generate':
      void handleGenerate(message.options);
      break;
    case 'get-options':
      figma.ui.postMessage({ type: 'options', options: generationSwitches });
      break;
    case 'cancel':
      figma.closePlugin('Génération annulée');
      break;
    case 'close':
      figma.closePlugin();
      break;
    case 'get-stroke-config':
      figma.ui.postMessage({ type: 'stroke-config', config: strokeConfig });
      break;
    case 'save-stroke-config':
      void saveStrokeConfig(clientStorage, message.config).then((success) => {
        if (success) {
          strokeConfig = message.config;
        }
        figma.ui.postMessage({ type: 'stroke-config-saved', success });
      });
      break;
    case 'reset-stroke-config':
      void resetStrokeConfig(clientStorage).then(({ config, saved }) => {
        strokeConfig = config;
        figma.ui.postMessage({ type: 'stroke-config-reset', success: saved, config });
      });
      break;
    case 'detect-stroke-variables':
      void detectStrokeVariables()
        .then((variables) => {
          figma.ui.postMessage({ type: 'stroke-variables-detected', variables });
        })
        .catch((error) => {
          figma.ui.postMessage({
            type: 'stroke-variables-error',
            message: `Erreur lors de la recherche des variables: ${describeError(error)}`,
          });
        });
      break;
    case 'apply-stroke-variables':
      void applyStrokeVariables(message.variables, strokeConfig)
        .then((config) =>
          saveStrokeConfig(clientStorage, config).then((success) => ({ config, success })),
        )
        .then(({ config, success }) => {
          if (success) {
            strokeConfig = config;
          }
          figma.ui.postMessage({ type: 'stroke-variables-applied', success, config: strokeConfig });
        });
      break;
  }
};

function log(message: string): void {
  if (__DEBUG__) {
    console.log('[Icon Plugin]', message);
  }
}
