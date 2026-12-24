# Project-owned theming and style isolation

`@digvation/ui` is a component library, not an application stylesheet. Consumer projects own page layout, body styles, routing shell, brand identity and application-level CSS.

At the same time, the design system must remain visually complete when a consumer does **not** provide a custom theme. The package therefore ships a full Digvation fallback palette, radii, shadows and typography tokens. Project theming is an override, not a requirement.

## Live redesign loop

The documentation app is the visual editor for the design system:

```bash
npm run dev
```

This starts Vite, watches `packages/ui/src/styles.css`, and aliases `@digvation/ui` to `packages/ui/src` during development. Component and token edits therefore hot-reload in the docs UI without packing or reinstalling the package.

Open **Theme Studio** in the bottom-right corner to edit every color, radius, font and shadow token against the whole documentation UI. The panel:

- applies changes live through `DThemeProvider`
- remembers the last edited theme in `localStorage`
- exports the complete token set as `digvation-theme.css`

To make a redesign permanent, paste the exported CSS into `packages/ui/src/styles.css` (or map the values in the consuming project). The running dev server picks it up immediately, and `npm run build` ships the same values to consumers.

## The contract

```text
consumer project has no theme mapping
→ component uses Digvation default tokens

consumer project maps primary / secondary / surface / status colors
→ component keeps the same Digvation structure and behavior
→ only semantic identity follows the project
```

A consumer should never need to theme the library just to make `DButton`, `DSelect`, calendar cells or menu items look correct.

## Isolation guarantee

The distributed `@digvation/ui/styles.css` intentionally omits Tailwind Preflight. The package must not ship application-wide element resets such as `* { box-sizing }`, `body { ... }`, or `button, input { ... }` that could change a consumer application's layout or shell.

Instead, the package uses a **component-scoped normalization boundary** (`data-ds-component`). Inside that boundary only, Digvation controls normalize browser-native button appearance, box sizing and inherited form typography. Portal surfaces such as dropdowns carry the same boundary. This gives components a deterministic baseline without touching unrelated project elements.

## Default theme

Without `DThemeProvider`, components use the built-in fallback values from `styles.css`, including:

- primary / primary hover / active / foreground
- secondary / secondary hover / active / foreground
- background, surface and muted surface
- text, muted text and border
- info, success, warning and danger
- control, card and panel radii
- shadows
- Digvation fallback font stack

### Concentric popup radius

Selection/menu surfaces use one geometry contract rather than hard-coded unrelated rounded classes:

```css
--radius-panel: 16px;
--radius-menu-item: max(6px, calc(var(--radius-panel) - 6px));
```

The standard popup content inset is `6px`, so the inner option radius follows the outer panel radius visually. For the defaults that means:

```text
outer popup radius  = 16px
content inset        = 6px
inner option radius  = 10px
```

If a project changes `--radius-panel`, `--radius-menu-item` follows automatically. Triggers and search fields use `--radius-control`, while list options/menu items inside floating surfaces use `--radius-menu-item`.

## Recommended integration: project variables are the source of truth

Assume the application already owns tokens:

```css
:root {
  --pos-primary: #6d28d9;
  --pos-primary-hover: #5b21b6;
  --pos-secondary: #f1f5f9;
  --pos-secondary-foreground: #0f172a;
  --pos-background: #f8fafc;
  --pos-surface: #ffffff;
  --pos-text: #0f172a;
  --pos-muted: #64748b;
  --pos-border: #e2e8f0;
  --pos-success: #16a34a;
  --pos-warning: #d97706;
  --pos-danger: #dc2626;
}
```

Map them once:

```tsx
import {
  DThemeProvider,
  createCssVariableTheme,
} from '@digvation/ui';

const uiTheme = createCssVariableTheme({
  primary: '--pos-primary',
  primaryHover: '--pos-primary-hover',
  secondary: '--pos-secondary',
  onSecondary: '--pos-secondary-foreground',
  background: '--pos-background',
  surface: '--pos-surface',
  text: '--pos-text',
  textMuted: '--pos-muted',
  border: '--pos-border',
  success: '--pos-success',
  warning: '--pos-warning',
  danger: '--pos-danger',
});

<DThemeProvider tokens={uiTheme}>
  <App />
</DThemeProvider>
```

The provider defaults to `mode="inherit"` and `radius="inherit"`, so it does not force light/dark mode or radius attributes onto the project. It only maps Digvation semantic tokens to the variables already owned by the project. Portal-based components still see the same mapped variables because the aliases are installed on `document.documentElement`.

## Direct semantic mapping

Projects without CSS variables can provide CSS values directly:

```tsx
import { DThemeProvider, createProjectThemeTokens } from '@digvation/ui';

const uiTheme = createProjectThemeTokens({
  primary: '#2563eb',
  primaryHover: '#1d4ed8',
  primaryActive: '#1e40af',
  onPrimary: '#ffffff',
  secondary: '#eef2ff',
  onSecondary: '#1e1b4b',
  background: '#f8fafc',
  surface: '#ffffff',
  text: '#0f172a',
  border: '#e2e8f0',
});
```

Any omitted value keeps the Digvation default.

## Import order

The recommended order is:

```ts
import '@digvation/ui/styles.css';
import './app.css';
```

The design-system fallback tokens live in a low-priority theme layer, so normal project token declarations can override them. Component utility styling remains explicit and component-scoped; project identity should be changed through semantic tokens rather than broad rules such as `button { ... }`.

## Token semantics

- `primary` maps to the main project action color.
- `secondary` maps to secondary buttons and quiet actions.
- `background` is used for focus ring offsets and component-aware background states; it does not style `body`.
- `surface` / `surfaceMuted` are component panels and muted controls.
- `text` / `textMuted` are component foreground colors.
- `border` is the neutral component border.
- `success`, `warning`, `danger`, `info` drive semantic states.
- radius and shadow values are optional; omit them to keep the package defaults.

Do not hard-code project identities inside component source files. Add or map a semantic token instead.

## Motion tokens

Built-in animations and transitions read their timing from CSS variables on `:root`:

| Variable | Default | Used for |
| --- | --- | --- |
| `--motion-duration-fast` | 150ms | hover, colour and small fade transitions, dropdown/notification enter |
| `--motion-duration-short` | 180ms | toast enter, modal and backdrop exit |
| `--motion-duration-base` | 200ms | toggle, accordion, search expand, progress width |
| `--motion-duration-medium` | 220ms | sheet exit |
| `--motion-duration-enter` | 240ms | modal and backdrop enter |
| `--motion-duration-slow` | 300ms | filter panel collapse, chart fade |
| `--motion-duration-sheet` | 320ms | mobile sheet enter, stat card entrance |
| `--motion-duration-slower` | 500ms | splash fade, bar grow |
| `--motion-duration-long` | 700ms | chart line draw |
| `--motion-duration-shimmer` | 1400ms | skeleton shimmer loop |
| `--motion-stagger-step` | 60ms | delay between `DStatCardGroup` cards |
| `--motion-ease-out` / `-in` / `-in-out` | `ease-*` | general easing |
| `--motion-ease-enter` / `-exit` | `cubic-bezier(0.22, 1, 0.36, 1)` / `cubic-bezier(0.4, 0, 1, 1)` | overlays and sheets |

Override them with plain CSS, for example `:root { --motion-duration-base: 160ms; }`. They are not part of `ThemeTokens` on purpose: under `prefers-reduced-motion: reduce` the package sets every duration to `1ms` (and the stagger to `0ms`), and values written inline by the theme provider would beat that rule. If you override a duration, also set it inside your own `@media (prefers-reduced-motion: reduce)` block.
