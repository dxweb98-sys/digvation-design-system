# Changelog

## [Unreleased]

### Added

- Added `DFilterBar`, a layout-only wrapper for filter controls in page headers or the `DDataTable` `filters` slot. It owns no filter state and ships no controls.
- Added regression tests for the `DDataTable` action menu and toolbar and for the `DDatePicker` date-time Apply/Cancel footer.

### Changed

- Deprecated `DSelectFilter`, `DStatusFilter` and `DDateRangeFilter` in favor of composing `DSelect` / `DRangeDatePicker` inside `DFilterBar`. They remain exported until the next major release.
- `DDataTable` filter panel now expands to its content height instead of clipping at 220px.
- Components now share one icon set (`internal/icons`, backed by `lucide-react`) instead of ten copies of inline `ClearIcon` and other duplicated SVGs; `sameValue` and `eventWithValue` helpers are shared too.
- `lucide-react` is a regular dependency of `@digvation/ui`, so consuming projects do not install an icon pack. Icons are also available via the new `@digvation/ui/icons` entry (additive).
- `DDataTable` toolbar keeps the filter trigger and `headerActions` on one row on narrow screens and wraps them only when space runs out.
- `DDialog` close button has a larger touch target on mobile (40px) and keeps 32px from `sm` up.
- `DDataTable` action menu has horizontal hover inset (`px-1.5`) and the `DDatePicker` date-time footer stays fixed below the scrolling body (both already shipped; now documented and tested).

### Fixed

- README now documents `@digvation/ui@2.0.0` and `^2.0.0` instead of 1.0.0.

## 2.0.0 - 2026-12-05

### Breaking

- `DCombobox` now represents searchable multi-selection and uses array values. Migrate existing single-value usage to `DAutocomplete`; see [the v2.0 migration guide](./docs/MIGRATION_V2.0.md).

### Added

- Added `DAutocomplete` as the single-value searchable/async control, with shared async option handling for `DCombobox`.

## 1.2.0 - 2026-12-04

Backward-compatible interaction, table pagination, theming documentation, and styling refinements for `@digvation/ui`.

### Added

- Added `DDataTable` `pageSizeOptions` so the pagination footer can offer project-specific page sizes such as `10`, `20`, and `50` instead of the fixed `10/25/50/100` set.
- Added a live Theme Studio to the documentation app for editing semantic tokens, persisting overrides in `localStorage`, and copying or downloading the generated CSS.
- Added pointer cursors to interactive design-system controls through component-scoped styles.

### Changed

- Migrated component styles to the Tailwind v4 CSS-variable shorthand (`bg-(--color-surface)`) with consistent formatting across the UI package.
- The documentation dev server now aliases `@digvation/ui` to the package source for hot module reload.
- `CHANGELOG.md` and the theming guide now document the live redesign workflow.

### Fixed

- Interactive elements that previously kept the default cursor now show a pointer, while disabled controls keep their `cursor-not-allowed` styling.
- Updated component boundary and date/time picker tests for the new class syntax and the date-time popover flow.

## 1.1.0 - 2026-09-07

Backward-compatible form, localization, date/time, documentation, and interaction refinements for `@digvation/ui`.

### Added

- Added `DTimePicker` with `hour` and `hour-minute` variants, configurable minute steps, shared field sizing, clear/error/hint behavior, and floating-overlay scroll policy.
- Added `DDatePicker` `date-hour` and `date-time` variants while preserving the existing `date` value/behavior contract. Date-time variants emit local ISO-like values in `YYYY-MM-DDTHH:mm` format.
- Added flexible `DForm`, `DFormField`, `useDFormField`, and `DValidationMessage` primitives with reusable sync/async validation rules for required/accepted values, email/URL, length/value bounds, integers, patterns, cross-field equality, option membership, dates, times, and project-owned custom rules.
- Added `DLocalizationProvider`, `useDLocalization`, and `createDTranslator` with Indonesian defaults, built-in English messages, runtime locale switching, message overrides, and an adapter hook for project i18n libraries.
- Added interactive documentation for validation, localization, every `DDatePicker` variant, and both `DTimePicker` variants.

### Changed

- Built-in copy and accessibility labels in form, filter, table, pagination, dialog, loading, notification, connection, and export surfaces now resolve through the design-system localization context while consumer-provided labels/messages still take precedence.
- Calendar month/weekday names and `DDataTable` number/date formatting now follow the active locale via `Intl` APIs.
- `DTimePicker` uses a compact popup for the hour-only variant, default documentation shows the full `00`–`59` minute range, and `DSelect` gives its clear and chevron controls more default breathing room.

## 1.0.0 - 2026-09-05

First stable production release of `@digvation/ui`. The `D*` public component API, semantic theming contract, package exports, floating-overlay behavior, and repository/release workflow are now treated as stable consumer contracts.

### Added

- Stable canonical `D*` React component API for Digvation projects.
- Configurable floating `scrollBehavior`: `reposition`, `close`, or `lock`.
- Async option refresh/error hooks for `DCombobox` and compatibility async `DSelect` via `refetchKey`, `onFetchError`, and `asyncErrorMessage`.
- Project-owned theming helpers: `createProjectThemeTokens()` and `createCssVariableTheme()`.
- Full Digvation fallback theme when consumers do not provide project tokens.
- Generated component API documentation with integrated `Preview`, `Code`, `Props`, and `Functions` playground tabs.
- Accordion visual variants: `default`, `separator`, `card`, and `separated`.
- Repository contribution, architecture, release/versioning, Git flow, CI, documentation-dogfooding, and pull-request standards.

### Changed

- `DCurrencyInput` keeps thousands grouping visible while editing while preserving a canonical raw decimal-text value.
- `DInput format="currency"` applies thousands grouping as the user types while preserving its raw-digit callback contract.
- `DCombobox` protects against stale async responses and exposes stronger combobox ARIA/keyboard semantics.
- `DSelect`, `DCombobox`, `DDatePicker`, `DRangeDatePicker`, `DNotificationPanel`, and `DSelectFilter` share the floating-position engine and configurable scroll policy.
- New autocomplete/API-driven selection flows should prefer `DCombobox`; `DSelect` retains searchable/async compatibility behavior.
- Distributed styles no longer include Tailwind Preflight or application-level global resets. Component normalization is scoped to Digvation component boundaries.
- Project semantic tokens may override primary, secondary, surfaces, text, borders, and status colors without changing component structure or behavior.
- Documentation controls dogfood public Digvation components where equivalents exist.
- `DDialog` header spacing and `DNotificationPanel` row spacing were compacted for a cleaner production baseline.

### Fixed

- `DInput type="password"` typing, deletion, controlled/uncontrolled state, visibility toggling, value preservation, and focus behavior.
- Currency formatting caret/focus stability while separators are inserted.
- Floating overlays no longer detach from hidden/scrolled-away anchors and close when the anchor is no longer meaningfully visible.
- `DSelect` selected and active-option highlighting no longer leave the previous/default option visually selected.
- Dropdown/search/option radii now follow a concentric panel geometry contract.
- Browser-native control chrome no longer leaks into `DSearchInput`, `DDataTable`, `DTabs`, `DAccordion`, `DPagination`, `DDialog`, and `DNotificationPanel`.
- Dialog scroll locking avoids page/sidebar horizontal layout shift.

### Testing

- Password controlled/uncontrolled typing, deletion, retyping, and visibility regressions.
- Live currency grouping/raw-value regressions.
- Async combobox stale-response, refetch, and error-state regressions.
- Floating `reposition`, `close`, `lock`, detached-anchor, nested-scroll, and overlay regressions.
- Component-boundary/style-isolation regressions.
- Dialog, notification, select, pagination, theme, toast, and composite-control regressions.

### Stable API policy

Starting with `1.0.0`:

- PATCH releases are backward-compatible fixes.
- MINOR releases add backward-compatible features/components.
- MAJOR releases contain breaking public API or behavior changes.
- Public `D*` names, exported types, semantic token contracts, and documented behavior are compatibility-sensitive.

## 0.2.0

Design-system API and overlay reliability release.

### Breaking API

- All public React components now use a canonical `D` prefix (`DButton`, `DInput`, `DSelect`, `DDialog`, `DDataTable`, etc.).
- Unprefixed component aliases are intentionally not exported; there is still only one implementation per component.

### Overlay and interaction fixes

- Reworked `DDropdown` around one shared internal floating-position hook.
- Floating content is measured in a layout effect and remains hidden until positioned, removing first-open jump/teleport.
- Floating panels update on scroll, resize, and element resize, support viewport collision handling, alignment, top/bottom flipping, and optional trigger-width matching.
- `DNotificationPanel` renders through a portal and accepts `anchorRef`, preventing parent overflow clipping.
- `DDialog` compensates scrollbar width while locking background scroll and keeps the lock during its exit animation, avoiding page/sidebar horizontal shift.
- `DAccordion` uses a consistent SVG chevron, `aria-expanded`/`aria-controls`, a persistent content region, and smooth grid-row/opacity disclosure animation.
- Removed text-character chevrons/arrows from DDataTable/DPagination control surfaces.

### Variants and theming

- `DButton`: added `soft`, `info`, `warning`, and `link`; retained `primary`, `secondary`, `outline`, `ghost`, `success`, `danger`.
- `DBadge`: added `secondary` and `info`.
- `DAlert`: added `neutral` and dedicated `--color-info` usage.
- `DInfoNote`: added `neutral` and `danger` while retaining `tip` compatibility.
- `DCard`: added `default`, `outlined`, `elevated`, and `interactive` variants.
- Added `--color-brand-hover`, `--color-brand-active`, `--color-info`, and semantic `--shadow-sm/md/lg` tokens.

### Regression coverage

- Added overlay regressions for first-open dropdown positioning, accordion disclosure semantics, notification portal anchoring, and dialog scrollbar compensation.
