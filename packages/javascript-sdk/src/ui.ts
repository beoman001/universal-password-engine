import type { EvaluationResult, StrengthLabel } from '@universal-password-engine/core';

export interface UpeTheme {
  fontFamily?: string;
  background?: string;
  textColor?: string;
  mutedColor?: string;
  borderColor?: string;
  radius?: string;
  veryWeakColor?: string;
  weakColor?: string;
  fairColor?: string;
  strongColor?: string;
  veryStrongColor?: string;
}

const STYLE_TAG_ID = 'upe-sdk-default-styles';

export const DEFAULT_SDK_CSS = `
.upe-widget {
  margin-top: 0.5rem;
  font-family: var(--upe-font, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
  font-size: 0.875rem;
  line-height: 1.45;
  color: var(--upe-fg, #18181b);
  background: var(--upe-bg, transparent);
}
.upe-meter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.375rem;
  font-size: 0.8125rem;
  gap: 0.5rem;
}
.upe-strength-label {
  font-weight: 600;
}
.upe-privacy-note {
  color: var(--upe-muted, #52525b);
  font-size: 0.75rem;
}
.upe-meter-track {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.25rem;
  height: 0.375rem;
  margin-bottom: 0.625rem;
}
.upe-meter-segment {
  border-radius: 9999px;
  background: var(--upe-border, #e4e4e7);
  transition: background-color 180ms ease;
}
.upe-meter-segment[data-active="true"][data-tier="very-weak"] { background: var(--upe-c-very-weak, #dc2626); }
.upe-meter-segment[data-active="true"][data-tier="weak"] { background: var(--upe-c-weak, #ea580c); }
.upe-meter-segment[data-active="true"][data-tier="fair"] { background: var(--upe-c-fair, #ca8a04); }
.upe-meter-segment[data-active="true"][data-tier="strong"] { background: var(--upe-c-strong, #0d9488); }
.upe-meter-segment[data-active="true"][data-tier="very-strong"] { background: var(--upe-c-very-strong, #059669); }
.upe-requirements {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.25rem;
}
.upe-requirement {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  font-size: 0.8125rem;
  color: var(--upe-muted, #52525b);
}
.upe-requirement[data-passed="true"] {
  color: var(--upe-c-very-strong, #047857);
}
.upe-requirement-icon {
  flex: 0 0 auto;
  font-weight: 700;
  width: 1rem;
  text-align: center;
}
.upe-feedback {
  margin-top: 0.5rem;
  padding: 0.5rem 0.625rem;
  border-radius: var(--upe-radius, 0.5rem);
  border: 1px solid var(--upe-border, #e4e4e7);
  font-size: 0.8125rem;
  background: var(--upe-surface, #fafafa);
}
.upe-feedback-warning {
  margin: 0 0 0.25rem;
  font-weight: 600;
  color: var(--upe-c-very-weak, #b91c1c);
}
.upe-suggestions {
  margin: 0;
  padding-left: 1.125rem;
  color: var(--upe-muted, #3f3f46);
}
@media (prefers-reduced-motion: reduce) {
  .upe-meter-segment {
    transition: none;
  }
}
`;

export function injectDefaultStyles(nonce?: string): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_TAG_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_TAG_ID;
  if (nonce) {
    style.setAttribute('nonce', nonce);
  }
  style.textContent = DEFAULT_SDK_CSS;
  document.head.appendChild(style);
}

export function applyThemeVariables(el: HTMLElement, theme?: UpeTheme): void {
  if (!theme) return;
  if (theme.fontFamily) el.style.setProperty('--upe-font', theme.fontFamily);
  if (theme.background) el.style.setProperty('--upe-bg', theme.background);
  if (theme.textColor) el.style.setProperty('--upe-fg', theme.textColor);
  if (theme.mutedColor) el.style.setProperty('--upe-muted', theme.mutedColor);
  if (theme.borderColor) el.style.setProperty('--upe-border', theme.borderColor);
  if (theme.radius) el.style.setProperty('--upe-radius', theme.radius);
  if (theme.veryWeakColor) el.style.setProperty('--upe-c-very-weak', theme.veryWeakColor);
  if (theme.weakColor) el.style.setProperty('--upe-c-weak', theme.weakColor);
  if (theme.fairColor) el.style.setProperty('--upe-c-fair', theme.fairColor);
  if (theme.strongColor) el.style.setProperty('--upe-c-strong', theme.strongColor);
  if (theme.veryStrongColor) el.style.setProperty('--upe-c-very-strong', theme.veryStrongColor);
}

export interface RenderedElements {
  root: HTMLDivElement;
  statusText: HTMLSpanElement;
  segments: HTMLDivElement[];
  list: HTMLUListElement;
  feedbackBox: HTMLDivElement;
  warningText: HTMLParagraphElement;
  suggestionList: HTMLUListElement;
  liveRegion: HTMLDivElement;
}

export function buildWidgetDom(
  idPrefix: string,
  showRequirements: boolean,
  showSuggestions: boolean,
  showPrivacyBadge: boolean,
  className?: string
): RenderedElements {
  const root = document.createElement('div');
  root.className = className ? `upe-widget ${className}` : 'upe-widget';
  root.id = `${idPrefix}-widget`;
  root.setAttribute('data-upe-widget', 'true');

  const header = document.createElement('div');
  header.className = 'upe-meter-header';

  const statusText = document.createElement('span');
  statusText.className = 'upe-strength-label';
  statusText.id = `${idPrefix}-strength`;
  statusText.textContent = 'Password strength: waiting for input';
  header.appendChild(statusText);

  if (showPrivacyBadge) {
    const privacy = document.createElement('span');
    privacy.className = 'upe-privacy-note';
    privacy.textContent = 'Checked locally';
    header.appendChild(privacy);
  }

  root.appendChild(header);

  const track = document.createElement('div');
  track.className = 'upe-meter-track';
  track.setAttribute('role', 'presentation');
  track.setAttribute('aria-hidden', 'true');

  const segments: HTMLDivElement[] = [];
  for (let i = 0; i < 5; i += 1) {
    const seg = document.createElement('div');
    seg.className = 'upe-meter-segment';
    seg.setAttribute('data-active', 'false');
    track.appendChild(seg);
    segments.push(seg);
  }
  root.appendChild(track);

  const list = document.createElement('ul');
  list.className = 'upe-requirements';
  list.setAttribute('aria-label', 'Password requirements');
  if (!showRequirements) {
    list.hidden = true;
  }
  root.appendChild(list);

  const feedbackBox = document.createElement('div');
  feedbackBox.className = 'upe-feedback';
  feedbackBox.hidden = true;

  const warningText = document.createElement('p');
  warningText.className = 'upe-feedback-warning';
  warningText.hidden = true;
  feedbackBox.appendChild(warningText);

  const suggestionList = document.createElement('ul');
  suggestionList.className = 'upe-suggestions';
  feedbackBox.appendChild(suggestionList);

  if (!showSuggestions) {
    feedbackBox.hidden = true;
  }
  root.appendChild(feedbackBox);

  const liveRegion = document.createElement('div');
  liveRegion.className = 'upe-sr-only';
  liveRegion.setAttribute('aria-live', 'polite');
  liveRegion.setAttribute('aria-atomic', 'true');
  liveRegion.style.cssText =
    'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;';
  root.appendChild(liveRegion);

  return {
    root,
    statusText,
    segments,
    list,
    feedbackBox,
    warningText,
    suggestionList,
    liveRegion,
  };
}

function tierLabel(label: StrengthLabel): string {
  switch (label) {
    case 'very-weak':
      return 'Very weak';
    case 'weak':
      return 'Weak';
    case 'fair':
      return 'Fair';
    case 'strong':
      return 'Strong';
    case 'very-strong':
      return 'Very strong';
  }
}

export function renderEvaluation(
  dom: RenderedElements,
  result: EvaluationResult,
  showRequirements: boolean,
  showSuggestions: boolean
): void {
  if (result.empty) {
    dom.statusText.textContent = 'Password strength: waiting for input';
    dom.liveRegion.textContent = '';
  } else {
    const label = tierLabel(result.strengthLabel);
    const statusSuffix = result.valid ? 'meets policy' : 'does not yet meet policy';
    dom.statusText.textContent = `Strength: ${label} (${statusSuffix})`;
    dom.liveRegion.textContent = `Password strength ${label}. ${statusSuffix}.`;
  }

  for (let i = 0; i < dom.segments.length; i += 1) {
    const seg = dom.segments[i];
    if (!seg) continue;
    const active = i < result.meterLevel;
    seg.setAttribute('data-active', active ? 'true' : 'false');
    seg.setAttribute('data-tier', result.strengthLabel);
  }

  if (showRequirements) {
    dom.list.hidden = false;
    dom.list.textContent = '';
    for (const rule of result.rules) {
      const item = document.createElement('li');
      item.className = 'upe-requirement';
      item.setAttribute('data-passed', rule.passed ? 'true' : 'false');

      const icon = document.createElement('span');
      icon.className = 'upe-requirement-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = rule.passed ? '✓' : rule.required ? '✗' : '•';

      const text = document.createElement('span');
      const statusWord = rule.passed ? 'Met: ' : rule.required ? 'Required: ' : 'Recommended: ';
      const srPrefix = document.createElement('span');
      srPrefix.textContent = statusWord;
      srPrefix.style.cssText =
        'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;';

      text.appendChild(srPrefix);
      text.appendChild(document.createTextNode(rule.label));

      item.appendChild(icon);
      item.appendChild(text);
      dom.list.appendChild(item);
    }
  } else {
    dom.list.hidden = true;
  }

  if (showSuggestions && !result.empty) {
    const hasWarning = Boolean(result.feedback.warning);
    const hasSuggestions = result.feedback.suggestions.length > 0;
    dom.feedbackBox.hidden = !(hasWarning || hasSuggestions);

    if (hasWarning && result.feedback.warning) {
      dom.warningText.hidden = false;
      dom.warningText.textContent = result.feedback.warning;
    } else {
      dom.warningText.hidden = true;
      dom.warningText.textContent = '';
    }

    dom.suggestionList.textContent = '';
    for (const s of result.feedback.suggestions) {
      const li = document.createElement('li');
      li.textContent = s;
      dom.suggestionList.appendChild(li);
    }
  } else {
    dom.feedbackBox.hidden = true;
  }
}
