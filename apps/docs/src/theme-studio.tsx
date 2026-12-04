import { useMemo, useState } from 'react';
import {
  DBadge,
  DButton,
  DInput,
  DSelect,
  defaultThemeTokens,
  themeTokensToCss,
  type ThemeMode,
  type ThemeRadius,
  type ThemeTokens,
} from '@digvation/ui';

type TokenKey = keyof ThemeTokens;
type ColorToken = [TokenKey, string];

const colorGroups: Array<{ title: string; tokens: ColorToken[] }> = [
  {
    title: 'Brand',
    tokens: [
      ['brand', 'Brand'],
      ['brandHover', 'Brand hover'],
      ['brandActive', 'Brand active'],
      ['brandForeground', 'On brand'],
      ['focus', 'Focus'],
    ],
  },
  {
    title: 'Surfaces',
    tokens: [
      ['background', 'Background'],
      ['surface', 'Surface'],
      ['surfaceMuted', 'Surface muted'],
      ['text', 'Text'],
      ['textMuted', 'Muted text'],
      ['border', 'Border'],
    ],
  },
  {
    title: 'Secondary',
    tokens: [
      ['secondary', 'Secondary'],
      ['secondaryHover', 'Secondary hover'],
      ['secondaryActive', 'Secondary active'],
      ['secondaryForeground', 'On secondary'],
    ],
  },
  {
    title: 'Status',
    tokens: [
      ['info', 'Info'],
      ['success', 'Success'],
      ['warning', 'Warning'],
      ['danger', 'Danger'],
    ],
  },
  {
    title: 'Accents',
    tokens: [
      ['accentYellow', 'Yellow'],
      ['accentMint', 'Mint'],
      ['accentSky', 'Sky'],
      ['accentLavender', 'Lavender'],
      ['accentCoral', 'Coral'],
    ],
  },
];

const shapeTokens: ColorToken[] = [
  ['radiusControl', 'Control radius'],
  ['radiusCard', 'Card radius'],
  ['radiusPanel', 'Panel radius'],
];

const effectTokens: ColorToken[] = [
  ['shadowSm', 'Shadow sm'],
  ['shadowMd', 'Shadow md'],
  ['shadowLg', 'Shadow lg'],
];

function hslToHex(hue: number, saturation: number, lightness: number) {
  const h = ((hue % 360) + 360) % 360;
  const s = Math.min(100, Math.max(0, saturation)) / 100;
  const l = Math.min(100, Math.max(0, lightness)) / 100;
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const x = chroma * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - chroma / 2;
  let red = 0;
  let green = 0;
  let blue = 0;

  if (h < 60) [red, green, blue] = [chroma, x, 0];
  else if (h < 120) [red, green, blue] = [x, chroma, 0];
  else if (h < 180) [red, green, blue] = [0, chroma, x];
  else if (h < 240) [red, green, blue] = [0, x, chroma];
  else if (h < 300) [red, green, blue] = [x, 0, chroma];
  else [red, green, blue] = [chroma, 0, x];

  return `#${[red, green, blue]
    .map((channel) => Math.round((channel + m) * 255).toString(16).padStart(2, '0'))
    .join('')}`;
}

/** Native color inputs only accept hex, while tokens may be hex, rgb() or hsl(). */
function toHexColor(value: string) {
  const normalized = value.trim();
  if (/^#[0-9a-f]{6}$/i.test(normalized)) return normalized;
  if (/^#[0-9a-f]{3}$/i.test(normalized)) {
    return `#${normalized.slice(1).split('').map((character) => character + character).join('')}`;
  }

  const hsl = normalized.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/i);
  if (hsl) return hslToHex(Number(hsl[1]), Number(hsl[2]), Number(hsl[3]));

  const rgb = normalized.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  if (rgb) {
    return `#${[rgb[1], rgb[2], rgb[3]]
      .map((channel) => Math.min(255, Number(channel)).toString(16).padStart(2, '0'))
      .join('')}`;
  }

  return '#2563eb';
}

function buildThemeCss(tokens: ThemeTokens, mode: ThemeMode, radius: ThemeRadius) {
  const merged = { ...defaultThemeTokens, ...tokens };
  const declarations = themeTokensToCss(merged)
    .split('\n')
    .map((line) => `  ${line}`)
    .join('\n');

  return `/*
 * Digvation theme exported from the docs Theme Studio.
 * Mode exported: ${mode}. Radius preset: ${radius}.
 * Paste into packages/ui/src/styles.css (or your app theme file).
 */
:root {
${declarations}
  --radius-menu-item: max(6px, calc(var(--radius-panel) - 6px));
}
`;
}

function TokenInput({
  label,
  token,
  tokens,
  setTokens,
  kind = 'text',
}: {
  label: string;
  token: TokenKey;
  tokens: ThemeTokens;
  setTokens: (next: ThemeTokens) => void;
  kind?: 'color' | 'text';
}) {
  const resolved = String(tokens[token] ?? defaultThemeTokens[token] ?? '');
  const fallback = String(defaultThemeTokens[token] ?? '');

  return (
    <div className="studio-token">
      <span className="studio-token-label">{label}</span>
      <div className="studio-token-control">
        {kind === 'color' ? (
          <input
            aria-label={`${label} color picker`}
            className="studio-swatch"
            type="color"
            value={toHexColor(resolved)}
            onChange={(event) => setTokens({ ...tokens, [token]: event.target.value })}
          />
        ) : null}
        <DInput
          aria-label={`${label} value`}
          size="sm"
          clearable={false}
          containerClassName="studio-token-input"
          value={resolved}
          placeholder={fallback}
          onChange={(value) => setTokens({ ...tokens, [token]: value || undefined })}
        />
      </div>
    </div>
  );
}

export function ThemeStudio({
  tokens,
  setTokens,
  mode,
  setMode,
  radius,
  setRadius,
}: {
  tokens: ThemeTokens;
  setTokens: (next: ThemeTokens) => void;
  mode: ThemeMode;
  setMode: (next: ThemeMode) => void;
  radius: ThemeRadius;
  setRadius: (next: ThemeRadius) => void;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const css = useMemo(() => buildThemeCss(tokens, mode, radius), [mode, radius, tokens]);

  const copyCss = () => {
    void navigator.clipboard?.writeText(css);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const downloadCss = () => {
    const blob = new Blob([css], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'digvation-theme.css';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {open ? (
        <aside className="theme-studio-panel" aria-label="Theme Studio">
          <div className="theme-studio-head">
            <div>
              <strong>Theme Studio</strong>
              <span>Changes apply live to the whole docs UI.</span>
            </div>
            <DBadge variant="success" dot>Live</DBadge>
          </div>

          <div className="studio-field-row">
            <DSelect
              label="Mode"
              value={mode}
              clearable={false}
              options={[
                { label: 'Light', value: 'light' },
                { label: 'Dark', value: 'dark' },
              ]}
              onChange={(value) => setMode((value ?? 'light') as ThemeMode)}
            />
            <DSelect
              label="Radius preset"
              value={radius}
              clearable={false}
              options={[
                { label: 'Compact', value: 'compact' },
                { label: 'Default', value: 'default' },
                { label: 'Rounded', value: 'rounded' },
              ]}
              onChange={(value) => setRadius((value ?? 'default') as ThemeRadius)}
            />
          </div>

          {colorGroups.map((group) => (
            <section className="studio-section" key={group.title}>
              <h4>{group.title}</h4>
              <div className="studio-token-grid">
                {group.tokens.map(([token, label]) => (
                  <TokenInput key={token} label={label} token={token} tokens={tokens} setTokens={setTokens} kind="color" />
                ))}
              </div>
            </section>
          ))}

          <section className="studio-section">
            <h4>Shape</h4>
            <div className="studio-token-grid">
              {shapeTokens.map(([token, label]) => (
                <TokenInput key={token} label={label} token={token} tokens={tokens} setTokens={setTokens} />
              ))}
            </div>
          </section>

          <section className="studio-section">
            <h4>Typography</h4>
            <div className="studio-token-grid">
              <TokenInput label="Font stack" token="fontSans" tokens={tokens} setTokens={setTokens} />
            </div>
          </section>

          <section className="studio-section">
            <h4>Elevation</h4>
            <div className="studio-token-grid">
              {effectTokens.map(([token, label]) => (
                <TokenInput key={token} label={label} token={token} tokens={tokens} setTokens={setTokens} />
              ))}
            </div>
          </section>

          <div className="studio-actions">
            <DButton variant="outline" size="sm" onClick={() => setTokens({})}>Reset tokens</DButton>
            <DButton variant="outline" size="sm" onClick={copyCss}>{copied ? 'Copied' : 'Copy CSS'}</DButton>
            <DButton size="sm" onClick={downloadCss}>Download CSS</DButton>
          </div>

          <p className="studio-note">
            Paste the exported CSS into <code>packages/ui/src/styles.css</code>. The docs dev server watches
            that file, so the new defaults show up immediately for every consumer.
          </p>
        </aside>
      ) : null}

      <DButton className="theme-studio-toggle" variant={open ? 'secondary' : 'primary'} onClick={() => setOpen(!open)}>
        {open ? 'Close Theme Studio' : 'Theme Studio'}
      </DButton>
    </>
  );
}
