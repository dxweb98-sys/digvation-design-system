# Changelog

## [Unreleased]

## 2.3.0 - 2026-12-24

### Added
- `DNumberStepper`: quantity input with − and + buttons on `DDecimalInput` (string value, min/max, step, integer, arrow keys, press-and-hold repeat, 44 px touch targets). Built without a FigCraft reference: the master has no stepper component yet (DIG-305).
- `DSheet`: modal bottom sheet with title, description, scrollable body, sticky footer with safe-area padding and optional handle. Shares its root with `DDialog` (portal, scroll lock, focus trap and restore, Escape, backdrop, exit animation), which now also shares one `DialogHeader` (DIG-56).
- `useDInfiniteScroll`: load-more-on-scroll hook on the native IntersectionObserver (`enabled`, `onLoadMore`, `root`, `rootMargin`, `threshold`), with a duplicate-trigger guard and no-op fallback where the observer is missing (DIG-58).

### Changed
- `DDataTable` toolbar on phones: search and the filter button take a full row and header actions move to the row below, instead of squeezing search to about 80 px. From `sm` up the single-row layout is unchanged.
- `DDropdown`, `DNotificationPanel` and the `DDatePicker` time list now share one internal `MobileDrawer` on phones instead of three copies of the same markup, motion, safe-area padding and scroll lock. Behavior is unchanged except that pressing the backdrop calls `onClose` / `onOpenChange` once instead of twice (DIG-57).

## 2.2.0 - 2026-12-24

### Added
- `DCardLink`, `DListRow`, `DCardList`, `DFindingList`, `DAskBox`, `DAnswerPanel` for dashboard cards, plus `list` and `insight` skeletons on `DChartFrame` (DIG-315).
- `DChartCompare` (compare-period select with `labelled` and `placement`) and `DLineChart` `formatTooltipTitle`.

### Changed
- `DLineChart` geometry, axis labels and tooltip, and the Tren card (skeleton, empty, error) follow the FigCraft master.
- `DChartDataTable` shows up and down changes as a soft pill with an arrow.
- `DNumberTicker` starts counting when it scrolls into view.
- Compare option "Periode lalu" is now "Periode sebelumnya"; month-year picker and soft badge sizes match master.

### Changed
- `DChartFrame` header now has a bottom divider, and granularity moves out of the header into a toolbar row (`legend` on the left, granularity on the right). New slots `summary` (key figures under the header) and `footer` (row with top divider); toolbar, summary and footer show only in the data state. New `DChartKey` (dot or dashed-line legend row) and `DLineChart` `hideLegend` for a legend that lives in the frame. The `trend` skeleton mirrors this layout. Default chart error text is now "Grafik tidak bisa dimuat" with a localized hint line ("Periksa koneksi, lalu muat ulang." / "Check your connection, then reload.").
- `DFilterButton` cells follow the dashboard design: 38px icon cell, label with 14px side padding, 36px chevron cell, two 1x18 dividers (205x40 for "30 hari terakhir").
- `DChartFrame` empty and error now render as a soft panel (min height 200, 236 for `skeleton="trend"`) with the message and an optional second line (`emptyHint`, `errorHint`). The `gauge` skeleton follows the master: shorter title and period, a badge placeholder on the right and three stat bars. Default texts are unchanged.
- `DRangeDatePicker` summary and `DDateRangeFilter` separator use a plain hyphen instead of an em dash.
- Motion tokens: every built-in animation and transition now reads its duration and easing from CSS variables (`--motion-duration-fast|short|base|medium|enter|slow|sheet|slower|long|shimmer`, `--motion-stagger-step`, `--motion-ease-out|in|in-out|enter|exit`) instead of hard-coded values. Effective values are unchanged. `prefers-reduced-motion` collapses every token duration to 1ms in one place; per-component reduced-motion rules stay. Override with plain CSS; the tokens are intentionally not part of `ThemeTokens`.

### Fixed
- `DDataTable` toolbar keeps search, filter trigger and the header action on one row on narrow screens (the search field shrinks first) instead of pushing the action to a second row; the expanded filter area no longer overflows the card.
- `DFilterBar` stacks controls full width on mobile, uses two columns on tablet and keeps the wrapping inline layout from `lg`. `DRangeDatePicker` trigger now respects a narrow container.
- `DDialog` now unmounts when its exit animation actually ends (`animationend`) instead of after a fixed 220 ms, so exit timing follows the motion tokens (desktop no longer lingers, reduced motion closes at once). A 400 ms timer remains as a safety net when no animation runs.
- `DDialog` mobile polish: close button centred with the title block, long titles and descriptions wrap, and body/footer respect the bottom safe area.

### Added
- Dashboard period filter blocks (DIG-315): `DPillGroup` (single-choice pills, `aria-pressed`), `DFilterButton` (`[icon | label | chevron]` with two 18px dividers, blue when `active`, use as a `DDropdown` trigger) and `DFilterChip` (muted label, strong value, optional remove button, wraps instead of clipping). `DRangeDatePicker` gains "7 hari terakhir" and "30 hari terakhir" quick ranges (today inclusive) and an optional `onReset` that adds an "Atur ulang" button to the calendar footer. Pills and chips follow the dashboard design (selected pill: brand border and tint; chip: brand tint with a white remove circle). `DLineChart` gains `compareLabel` for a static legend ("Periode ini / {compareLabel}") when the comparison is a page-level filter.
- `DChartDataTable`: per-period data table for inside `DChartFrame` (muted header, hairline rows, `positive`/`negative`/`muted` cell tones, accessible name). The docs Tren demo toggles to a "Data per hari" card with it.
- `DPhoneInput`, `normalizePhoneNumber` and `PHONE_COUNTRIES`: phone field built on `DInput` (same label, hint, error, size and disabled behaviour). The consumer value is the digits-only national number; the country code is chosen from a small native list (Indonesia +62, Malaysia +60, Singapore +65, Australia +61, replace via `countries`) or shown as a fixed prefix when only one country is given. A leading `0` is never allowed and a pasted country code is removed, never duplicated.
- `DNumberTicker` and `useAnimatedNumber`: numbers count up on first appearance and on every value change, starting from the number currently shown (a new value retargets the running animation, no queue). Assistive tech always reads the final formatted value; `prefers-reduced-motion` shows it immediately. `DStatCard` ticks any numeric `value` (optional `formatValue`), `DDonutChart` a numeric `total.value` with `total.format`, and `DBarList` ticks its values (donut and bar list only with `animate`).
- `DDataTable` `animate` and `DBarList` `animate` stagger rows in (first 8 only, `--motion-stagger-step` apart). Default off.
- `DChartFrame` and `DStatCard` fade in when loading ends instead of swapping instantly (same outer size, no layout shift).
- `DGaugeChart`: a 180 degree SVG gauge for percentage progress (`value`, `max` default 100, `tone`, `centerLabel`, `caption`, `thickness`, `roundedCaps`, `size` default 220, `animate`, `loading`, `empty`). Exposed as `role="meter"` with `aria-valuenow/min/max/valuetext`, so the centre text is not the only source of the value. Values above `max` are clamped, a value of 0 draws only the track, and an invalid `max` or `value` shows the empty state. Colours come from tokens; `animate` sweeps the arc on mount and follows later value changes with the same transition (`--motion-duration-long`), disabled under `prefers-reduced-motion`. Pure SVG, no new dependency.

## 2.1.0 - 2026-12-24

### Added
- `DStatCard`: delta is a tinted pill (up green, down red, flat grey with a dash) with a vector triangle; optional bottom mini trend (`trend`, 2+ points) with gradient area, two faint guide lines, a fading vertical guide and an end dot with halo, plus an optional dashed previous-period line (`trendCompare`). The curve reuses the chart monotone helper. Decorative (`aria-hidden`).
- `DChartFrame`: `skeleton` (`trend | composition | services`) renders a card-shaped loading placeholder with the same outer size and structure, neutral greys, no text, one shimmer sweep (static under `prefers-reduced-motion`), `aria-busy` and a hidden "Memuat" label.
- `DChartFrame`: quiet text tabs in the header (`granularity`, `onGranularityChange`, `granularityOptions`; Harian | Mingguan | Bulanan, no box, active tab = soft brand tint).
- `DLineChart`: `compare` (`none | previous_period | previous_year`), `onCompareChange` and `compareOptions`. With `onCompareChange` a legend row appears under the chart (`● Periode ini  Bandingkan dengan [chip ▾]`); the chip is a keyboard-operable listbox that opens above it. `compare="none"` hides the dashed series, its legend sample and the tooltip difference line.
- Trend deltas (`DStatCard`, `DLineChart` tooltip, `DBarList` rank 1) use a small vector triangle (or a grey dash when flat) that is `aria-hidden`; the direction is also in the accessible text ("naik 12% dari periode lalu").
- Localization: `chart.compare*`, `chart.granularity*`, `chart.topLabel`, `chart.ofTotal`, `chart.fromPreviousPeriod`, `statCard.up|down|flat`.
- `DDatePicker` and `DRangeDatePicker`: clicking the month header (plain text, button semantics, `aria-label` "Pilih bulan dan tahun", `aria-expanded`) opens a month grid whose title is the year as plain text; arrows move one year, clicking the year opens a 12-year grid (e.g. 2020 – 2031, arrows move 12 years), picking returns one level up, Escape goes back one level. In the range picker each month header opens its own selector and the right month follows the left. Optional `showMonthYearPicker` (default `true`).
- `DDatePicker` and `DRangeDatePicker`: `isDateDisabled` predicate. `DRangeDatePicker` also gets `minDate`, `maxDate` and `disallowDisabledInRange`. Quick ranges are clamped to min/max and disabled when nothing is left ("All time" is disabled when limits are set). Months and years are disabled from min/max only; navigation arrows disable at the limits.
- Localization: `datePicker.selectMonthYear`, `selectYear`, `previousYear`, `nextYear`, `previousYears`, `nextYears`, `backToMonths`.
- Added `DBadge` `tone="soft"` for `default`, `success`, `warning`, `danger` and `info`: tinted surface, dark text and a coloured dot. Adds semantic tokens `--color-{success,warning,danger,info,neutral}-soft` and `-soft-text` (>= 4.5:1) plus `--color-neutral-dot`, with dark-mode values and `ThemeTokens` mappings. Default `tone="tint"` is unchanged.
- Added `DStatCard` and `DStatCardGroup`: text-first KPI card (`default`/`emphasis` tones, delta with sentiment, optional icon/accent/trend/note, loading skeleton, empty line, button/link semantics) and a responsive 1/2/4-column group with opt-in staggered entrance.
- Added pure-SVG chart components `DDonutChart`, `DLineChart` and `DBarList`, shared `DChartFrame`, `DChartTooltip` and `DChartLegend` (legend/list scroll hint), and `formatCompactCurrency` / `formatFullCurrency` (rb/jt/M/T for `id`, K/M/B/T otherwise). Loading, empty and error states, keyboard access, hidden data table, and opt-in motion that respects `prefers-reduced-motion`. No new dependency.
- Added `chart.*` localization messages.
- Added `DFilterBar`, a layout-only wrapper for filter controls in page headers or the `DDataTable` `filters` slot. It owns no filter state and ships no controls.
- Added regression tests for the `DDataTable` action menu and toolbar and for the `DDatePicker` date-time Apply/Cancel footer.

### Changed
- `DBarList` follows the approved "Layanan terlaris" card: highlight block for rank 1 (label, name, `N kali · X% dari total`, revenue, optional `delta`), one stacked share bar in the donut accent colours, then a scrollable list for ranks 2+ (rank, dot, name, count, revenue, percent). The `max` prop was removed (unreleased API).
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
