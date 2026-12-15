import {
  GENERATION_SWITCH_KEYS,
  hasAnyGenerationSwitch,
  type GenerationSwitches,
} from '../src/generation-options.ts';
import {
  GENERATED_SUFFIX,
  parseUiMessage,
  type DetectedStrokeVariable,
  type IconValidation,
  type InvalidReason,
  type PluginMessage,
} from '../src/messages.ts';
import {
  cleanTypedName,
  ICON_NAME_PREFIX,
  iconNameRemarks,
  suggestIconName,
} from '../src/naming.ts';
import { FILLED_TAG, parseTags, TAGS_MAX, TAGS_MIN } from '../src/tag-format.ts';
import { DEFAULT_STROKE_WEIGHTS, type StrokeConfig } from '../src/tokens.ts';

const REASON_LABELS: Record<InvalidReason, string> = {
  'not-a-component': 'La sélection doit être un Component, ComponentSet, Frame ou Groupe',
  'already-generated': `Ce composant est déjà généré (contient ${GENERATED_SUFFIX})`,
  'no-24x24-variant': 'Le ComponentSet doit contenir un variant de 24×24px',
  'not-24x24': 'Le composant doit faire exactement 24×24px',
  'no-strokes': 'Le composant ne contient pas de strokes (lines/paths)',
  empty: 'Le composant est vide (aucun enfant à générer)',
};

function requireElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing element #${id}`);
  }
  return element as T;
}

function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function sendToPlugin(message: PluginMessage): void {
  parent.postMessage({ pluginMessage: message }, '*');
}

function log(message: string): void {
  if (!__DEBUG__) {
    return;
  }
  console.log('[UI]', message);
  const debugConsole = document.getElementById('debug-console');
  if (debugConsole) {
    debugConsole.innerHTML += `${message}<br>`;
    debugConsole.scrollTop = debugConsole.scrollHeight;
    debugConsole.classList.add('visible');
  }
}

// ---------------------------------------------------------------------------
// State machine
// ---------------------------------------------------------------------------

function showState(stateId: string): void {
  const states = document.querySelectorAll('.state');
  for (const state of states) {
    state.classList.remove('active');
  }
  document.getElementById(stateId)?.classList.add('active');
}

// ---------------------------------------------------------------------------
// Message handling (sandbox → UI)
// ---------------------------------------------------------------------------

window.onmessage = (event: MessageEvent) => {
  const raw = (event.data as { pluginMessage?: unknown } | null | undefined)?.pluginMessage;
  const message = parseUiMessage(raw);
  if (!message) {
    log('Received unknown message from plugin');
    return;
  }
  log(`Received message from plugin: ${message.type}`);

  switch (message.type) {
    case 'options':
      applySwitches(message.options);
      break;
    case 'validation-result':
      showValidationResult(message.result);
      break;
    case 'validation-results':
      showValidationResults(message.summary);
      break;
    case 'progress':
      showProgress(message);
      break;
    case 'complete':
      showComplete(message.message);
      break;
    case 'error':
      showError(message.message);
      break;
    case 'stroke-config':
      fillStrokeInputs(message.config);
      break;
    case 'stroke-config-saved':
      if (message.success) {
        showState('state-initial');
      } else {
        showVariablesStatus('error', 'Échec de la sauvegarde de la configuration');
      }
      break;
    case 'stroke-config-reset':
      fillStrokeInputs(message.config);
      showVariablesStatus(
        message.success ? 'success' : 'error',
        message.success
          ? 'Configuration réinitialisée'
          : 'Échec de la réinitialisation de la configuration',
      );
      break;
    case 'stroke-variables-detected':
      handleVariablesDetected(message.variables);
      break;
    case 'stroke-variables-applied':
      if (message.success) {
        fillStrokeInputs(message.config);
        const strong = document.createElement('strong');
        strong.textContent = '✓ Variables appliquées avec succès';
        const fragment = document.createDocumentFragment();
        fragment.append(strong, document.createElement('br'), 'Les valeurs ont été mises à jour');
        showVariablesStatus('success', fragment);
      } else {
        showVariablesStatus(
          'error',
          'Échec de l’application des variables — la configuration n’a pas été sauvegardée',
        );
      }
      break;
    case 'stroke-variables-error':
      showVariablesStatus('error', message.message);
      break;
  }
};

// ---------------------------------------------------------------------------
// Validation rendering
// ---------------------------------------------------------------------------

function showValidationResult(result: IconValidation): void {
  const list = requireElement('validation-list');
  showState('state-validation');

  const item = createElement('div', `validation-item ${result.valid ? 'success' : 'error'}`);
  item.appendChild(createElement('div', 'icon', result.valid ? '✓' : '✕'));
  const content = createElement('div', 'validation-content');
  if (result.valid) {
    content.appendChild(createElement('div', 'validation-label', result.name || 'Composant'));
    content.appendChild(
      createElement(
        'div',
        'validation-desc',
        `${result.type || 'Component'} • 24×24px • Contient des strokes`,
      ),
    );
    appendIconFields(content, result);
  } else {
    content.appendChild(createElement('div', 'validation-label', 'Erreur de validation'));
    const reason = result.reason ?? 'not-a-component';
    const details = result.currentSize ? ` (actuel: ${result.currentSize})` : '';
    content.appendChild(
      createElement('div', 'validation-desc', `${REASON_LABELS[reason]}${details}`),
    );
  }
  item.appendChild(content);
  list.replaceChildren(item);

  if (result.valid) {
    setGenerateLabel('Générer les icônes');
  } else {
    blockGenerate('Corrigez la sélection');
  }
}

function showValidationResults(summary: {
  total: number;
  validCount: number;
  invalidCount: number;
  icons: readonly IconValidation[];
}): void {
  const list = requireElement('validation-list');
  showState('state-validation');

  const header = createElement('div', 'multi-validation-header');
  const validLabel = document.createElement('strong');
  validLabel.textContent = `${summary.validCount} valides`;
  header.append(
    `${summary.total} icônes sélectionnées • `,
    validLabel,
    ` • ${summary.invalidCount} invalides`,
  );

  const rows = createElement('div', 'multi-validation-list');
  for (const [index, icon] of summary.icons.entries()) {
    const item = createElement('div', `multi-validation-item ${icon.valid ? 'success' : 'error'}`);
    item.appendChild(createElement('div', 'multi-validation-icon', icon.valid ? '✓' : '✕'));
    const content = createElement('div', 'multi-validation-content');
    content.appendChild(
      createElement('div', 'multi-validation-name', icon.name || `Icône ${index + 1}`),
    );
    if (icon.valid) {
      content.appendChild(
        createElement('span', 'multi-validation-type', `${icon.type || 'Component'} • 24×24px`),
      );
      appendIconFields(content, icon);
    } else {
      content.appendChild(
        createElement('span', 'multi-validation-error', reasonLabel(icon.reason)),
      );
    }
    item.appendChild(content);
    rows.appendChild(item);
  }

  list.replaceChildren(header, rows);

  if (summary.validCount > 0) {
    const plural = summary.validCount > 1 ? 's' : '';
    setGenerateLabel(`Générer ${summary.validCount} icône${plural}`);
  } else {
    blockGenerate('Aucune icône valide');
  }
}

// ---------------------------------------------------------------------------
// Generate button and generation switches
// ---------------------------------------------------------------------------

/** Label of the generate button when the selection is valid; `null` when it is invalid. */
let generateLabel: string | null = null;

function switchInput(key: keyof GenerationSwitches): HTMLInputElement {
  return requireElement<HTMLInputElement>(`opt-${key}`);
}

function readSwitches(): GenerationSwitches {
  return {
    designerOutline: switchInput('designerOutline').checked,
    designerFilled: switchInput('designerFilled').checked,
    devOutline: switchInput('devOutline').checked,
    devFilled: switchInput('devFilled').checked,
  };
}

function applySwitches(switches: GenerationSwitches): void {
  for (const key of GENERATION_SWITCH_KEYS) {
    switchInput(key).checked = switches[key];
  }
  refreshGenerateButton();
}

function setGenerateLabel(label: string): void {
  generateLabel = label;
  refreshGenerateButton();
}

function blockGenerate(label: string): void {
  generateLabel = null;
  const generateButton = requireElement<HTMLButtonElement>('btn-generate');
  generateButton.disabled = true;
  generateButton.textContent = label;
}

function refreshGenerateButton(): void {
  if (generateLabel === null) {
    return;
  }
  const generateButton = requireElement<HTMLButtonElement>('btn-generate');
  const enabled = hasAnyGenerationSwitch(readSwitches());
  generateButton.disabled = !enabled;
  generateButton.textContent = enabled ? generateLabel : 'Activez au moins une option';
}

for (const key of GENERATION_SWITCH_KEYS) {
  switchInput(key).addEventListener('change', refreshGenerateButton);
}

// ---------------------------------------------------------------------------
// Name and tags fields (one of each per valid icon, keyed by source node id)
// ---------------------------------------------------------------------------

function appendIconFields(container: HTMLElement, icon: IconValidation): void {
  if (!icon.id) {
    return;
  }
  container.append(
    createNameField(icon.id, icon.suggestedName ?? ''),
    ...createTagsField(icon.id, icon.suggestedTags ?? ''),
  );
}

function createNameField(id: string, suggested: string): HTMLElement {
  const field = createElement('div', 'name-field');
  const wrap = createElement('div', 'name-input-wrap');
  const input = createElement('input', 'name-input');
  input.type = 'text';
  input.spellcheck = false;
  input.dataset['id'] = id;
  input.value = suggested;
  input.setAttribute('aria-label', 'Nom de l’icône');
  wrap.append(createElement('span', 'name-prefix', ICON_NAME_PREFIX), input);
  const hint = createElement('div', 'name-hint');
  hint.hidden = true;
  field.append(wrap, hint);

  input.addEventListener('input', () => checkNameField(input, hint));
  checkNameField(input, hint);
  return field;
}

/** Show a suggestion when the typed name does not follow the naming convention. */
function checkNameField(input: HTMLInputElement, hint: HTMLElement): void {
  const value = cleanTypedName(input.value);
  const suggestion = suggestIconName(value);
  const remarks = iconNameRemarks(suggestion || value);

  hint.replaceChildren();
  hint.hidden = false;
  if (!value) {
    hint.textContent = 'Nom vide : le nom du calque source sera utilisé.';
  } else if (suggestion && suggestion !== value) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = suggestion;
    button.onclick = () => {
      input.value = suggestion;
      checkNameField(input, hint);
    };
    hint.append('Suggestion (convention objet-aspect-direction-élément) : ', button);
    for (const remark of remarks) {
      hint.append(document.createElement('br'), remark);
    }
  } else if (remarks.length > 0) {
    hint.textContent = remarks.join(' ');
  } else {
    hint.hidden = true;
  }
}

function createTagsField(id: string, tags: string): HTMLElement[] {
  const label = createElement('div', 'tags-label', 'Tags ');
  label.appendChild(
    createElement('span', 'tags-prefix', `(${FILLED_TAG} ajouté sur les versions filled)`),
  );
  const area = createElement('textarea', 'tags-input');
  area.rows = 3;
  area.spellcheck = false;
  area.dataset['id'] = id;
  area.value = tags;
  area.setAttribute('aria-label', 'Tags');
  const meta = createElement('div', 'tags-meta');

  area.addEventListener('input', () => checkTagsField(area, meta));
  checkTagsField(area, meta);
  return [label, area, meta];
}

function checkTagsField(area: HTMLTextAreaElement, meta: HTMLElement): void {
  const count = parseTags(area.value).length;
  let hint = '';
  if (count < TAGS_MIN) {
    hint = ` — ajoutez-en pour arriver à ${TAGS_MIN} minimum`;
  } else if (count > TAGS_MAX) {
    hint = ` — ${TAGS_MAX} maximum conseillé`;
  }
  meta.textContent = `${count} tag${count > 1 ? 's' : ''}${hint}`;
  meta.className = `tags-meta${hint ? ' warn' : ''}`;
}

/** Collect the values typed in the fields of a class, keyed by source node id. */
function collectFieldValues(selector: string): Record<string, string> {
  const values: Record<string, string> = {};
  for (const field of document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(selector)) {
    const id = field.dataset['id'];
    if (id) {
      values[id] = field.value.trim();
    }
  }
  return values;
}

function reasonLabel(reason: InvalidReason | null): string {
  return REASON_LABELS[reason ?? 'not-a-component'];
}

function showError(message: string): void {
  const item = createElement('div', 'validation-item error');
  item.appendChild(createElement('div', 'icon', '✕'));
  const content = createElement('div', 'validation-content');
  content.appendChild(createElement('div', 'validation-label', 'Erreur'));
  content.appendChild(createElement('div', 'validation-desc', message));
  item.appendChild(content);
  requireElement('validation-list').replaceChildren(item);
  blockGenerate('Corrigez la sélection');
  showState('state-validation');
}

// ---------------------------------------------------------------------------
// Progress / completion rendering
// ---------------------------------------------------------------------------

function showProgress(message: { step: number; total: number; message: string }): void {
  showState('state-progress');
  const percent = Math.round((message.step / message.total) * 100);
  requireElement('progress-fill').style.width = `${percent}%`;
  requireElement('progress-text').textContent = `${percent}%`;
  requireElement('progress-status').textContent = message.message || 'En cours...';
}

function showComplete(message: string): void {
  showState('state-complete');
  const item = createElement('div', 'report-item');
  item.append(createElement('span', 'report-icon', '✓'), ` ${message}`);
  requireElement('report-content').replaceChildren(item);
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

function fillStrokeInputs(config: StrokeConfig): void {
  for (const size of [16, 20, 24, 32, 40] as const) {
    requireElement<HTMLInputElement>(`stroke-${size}`).value = String(
      config[size] ?? DEFAULT_STROKE_WEIGHTS[size],
    );
  }
}

function readStrokeInputs(): StrokeConfig {
  const config = {} as StrokeConfig;
  for (const size of [16, 20, 24, 32, 40] as const) {
    const value = Number.parseFloat(requireElement<HTMLInputElement>(`stroke-${size}`).value);
    config[size] = Number.isFinite(value) ? value : DEFAULT_STROKE_WEIGHTS[size];
  }
  return config;
}

function showVariablesStatus(state: '' | 'success' | 'error', content: string | Node): void {
  const status = requireElement('variables-status');
  status.style.display = 'block';
  status.className = `variables-status${state ? ` ${state}` : ''}`;
  status.replaceChildren(content);
}

function handleVariablesDetected(variables: readonly DetectedStrokeVariable[]): void {
  const status = requireElement('variables-status');
  status.style.display = 'block';

  if (variables.length > 0) {
    status.className = 'variables-status';
    const label = document.createElement('strong');
    label.textContent = `${variables.length} variable(s) détectée(s)`;
    status.replaceChildren(label);
    for (const variable of variables) {
      status.appendChild(document.createElement('br'));
      status.append(`${variable.name} → Taille ${variable.size}`);
    }
    // Auto-apply the detected variables.
    sendToPlugin({ type: 'apply-stroke-variables', variables });
  } else {
    status.className = 'variables-status error';
    status.textContent = 'Aucune variable stroke trouvée dans les librairies';
  }
}

// ---------------------------------------------------------------------------
// Buttons
// ---------------------------------------------------------------------------

function analyze(): void {
  showState('state-loading');
  sendToPlugin({ type: 'validate' });
}

requireElement<HTMLButtonElement>('btn-analyze').onclick = analyze;
requireElement<HTMLButtonElement>('btn-regenerate').onclick = analyze;

requireElement<HTMLButtonElement>('btn-generate').onclick = () => {
  const options = {
    ...readSwitches(),
    names: collectFieldValues('.name-input'),
    tags: collectFieldValues('.tags-input'),
  };
  showState('state-progress');
  sendToPlugin({ type: 'generate', options });
};

requireElement<HTMLButtonElement>('btn-cancel').onclick = () => {
  sendToPlugin({ type: 'cancel' });
};

requireElement<HTMLButtonElement>('btn-close').onclick = () => {
  sendToPlugin({ type: 'close' });
};

requireElement<HTMLButtonElement>('btn-restart').onclick = () => {
  showState('state-initial');
};

requireElement<HTMLButtonElement>('btn-settings').onclick = () => {
  showState('state-settings');
  sendToPlugin({ type: 'get-stroke-config' });
};

requireElement<HTMLButtonElement>('btn-settings-back').onclick = () => {
  showState('state-initial');
};

requireElement<HTMLButtonElement>('btn-save-config').onclick = () => {
  sendToPlugin({ type: 'save-stroke-config', config: readStrokeInputs() });
};

requireElement<HTMLButtonElement>('btn-reset-config').onclick = () => {
  showVariablesStatus('', 'Réinitialisation en cours...');
  sendToPlugin({ type: 'reset-stroke-config' });
};

requireElement<HTMLButtonElement>('btn-detect-variables').onclick = () => {
  showVariablesStatus('', 'Recherche des variables en cours...');
  sendToPlugin({ type: 'detect-stroke-variables' });
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

log('UI fully loaded and ready');

// The startup `options` message may arrive before this script runs: ask again.
sendToPlugin({ type: 'get-options' });
