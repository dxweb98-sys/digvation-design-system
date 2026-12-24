import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  DAccordion,
  DAccordionItem,
  DAlert,
  DAutocomplete,
  DAvatar,
  DBadge,
  DBarList,
  DChartFrame,
  type ChartCompare,
  type ChartGranularity,
  DDonutChart,
  DGaugeChart,
  DNumberTicker,
  DLineChart,
  DStatCard,
  DStatCardGroup,
  formatCompactCurrency,
  formatFullCurrency,
  DBreadcrumb,
  DBreadcrumbItem,
  DBreadcrumbLink,
  DBreadcrumbList,
  DBreadcrumbSeparator,
  DButton,
  DCard,
  DCardContent,
  DCardFooter,
  DCardHeader,
  DCheckbox,
  DCombobox,
  DConfirmDialog,
  DConnectionError,
  DCurrencyInput,
  DNumberStepper,
  DPhoneInput,
  useDInfiniteScroll,
  PHONE_COUNTRIES,
  DDataTable,
  DDatePicker,
  DFilterBar,
  DChartKey,
  DChartCompare,
  CHART_COMPARE_OPTIONS,
  DCardLink,
  DListRow,
  DCardList,
  DFindingList,
  DAskBox,
  DAnswerPanel,
  DChartDataTable,
  DPillGroup,
  DFilterButton,
  DFilterChip,
  DDecimalInput,
  DDialog,
  DSheet,
  DDropdown,
  DEmptyState,
  DExportButton,
  DInfoNote,
  DInput,
  DLoadingIndicator,
  DLoadingOverlay,
  DNotificationPanel,
  DPagination,
  DProgress,
  DRadio,
  DRangeDatePicker,
  DTimePicker,
  DSearchInput,
  DSelect,
  DSeparator,
  DSkeleton,
  DTableSkeleton,
  DCardSkeleton,
  DFormSkeleton,
  DSpinner,
  DSplashScreen,
  DTabs,
  DTabsContent,
  DTabsList,
  DTabsTrigger,
  DTextarea,
  DThemeProvider,
  DToastProvider,
  DToggle,
  DTooltip,
  defaultThemeTokens,
  type ThemeMode,
  type ThemeRadius,
  type ThemeTokens,
} from "@digvation/ui";
import { ComponentDocsTabs } from "./component-lab";
import { ThemeStudio } from "./theme-studio";
import { ValidationLocalizationExamples } from "./validation-localization-examples";
import uiPackage from "../../../packages/ui/package.json";

const THEME_STORAGE_KEY = "digvation.docs.theme.v1";

type StoredTheme = {
  tokens?: ThemeTokens;
  mode?: ThemeMode;
  radius?: ThemeRadius;
};

function readStoredTheme(): StoredTheme {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredTheme) : {};
  } catch {
    return {};
  }
}

type NavItem = { id: string; label: string; group: string };

const navItems: NavItem[] = [
  { id: "getting-started", label: "Getting Started", group: "Guide" },
  { id: "theming", label: "Theming", group: "Guide" },
  { id: "validation", label: "Form Validation", group: "Guide" },
  { id: "localization", label: "Localization", group: "Guide" },
  { id: "button", label: "DButton", group: "Actions" },
  { id: "input", label: "DInput", group: "Forms" },
  { id: "phone-input", label: "DPhoneInput", group: "Forms" },
  { id: "textarea", label: "DTextarea", group: "Forms" },
  { id: "select", label: "DSelect", group: "Forms" },
  { id: "autocomplete", label: "DAutocomplete", group: "Forms" },
  { id: "combobox", label: "DCombobox", group: "Forms" },
  { id: "search-input", label: "DSearchInput", group: "Forms" },
  {
    id: "checkbox-radio-toggle",
    label: "DCheckbox / DRadio / DToggle",
    group: "Forms",
  },
  { id: "date-picker", label: "DDatePicker", group: "Forms" },
  { id: "time-picker", label: "DTimePicker", group: "Forms" },
  { id: "range-date-picker", label: "DRangeDatePicker", group: "Forms" },
  { id: "filters", label: "Filters", group: "Forms" },
  { id: "period-filter", label: "Period filter", group: "Forms" },
  {
    id: "badge-alert-note",
    label: "DBadge / DAlert / DInfoNote",
    group: "Feedback",
  },
  { id: "toast", label: "Toast", group: "Feedback" },
  { id: "stat-card", label: "DStatCard", group: "Display" },
  { id: "chart-donut", label: "DDonutChart", group: "Display" },
  { id: "number-ticker", label: "DNumberTicker", group: "Display" },
  { id: "chart-gauge", label: "DGaugeChart", group: "Display" },
  { id: "chart-line", label: "DLineChart", group: "Display" },
  { id: "chart-bar-list", label: "DBarList", group: "Display" },
  { id: "dashboard-cards", label: "Kartu dasbor", group: "Display" },
  { id: "progress-loading", label: "DProgress / Loading", group: "Feedback" },
  { id: "infinite-scroll", label: "useDInfiniteScroll", group: "Display" },
  { id: "number-stepper", label: "DNumberStepper", group: "Forms" },
  { id: "skeleton", label: "DSkeleton", group: "Feedback" },
  { id: "card", label: "DCard", group: "Display" },
  { id: "avatar", label: "DAvatar", group: "Display" },
  { id: "empty-state", label: "DEmptyState", group: "Display" },
  { id: "data-table", label: "DDataTable", group: "Display" },
  { id: "tabs", label: "DTabs", group: "Navigation" },
  { id: "accordion", label: "DAccordion", group: "Navigation" },
  { id: "breadcrumb", label: "DBreadcrumb", group: "Navigation" },
  { id: "pagination", label: "DPagination", group: "Navigation" },
  { id: "dropdown", label: "DDropdown", group: "Overlay" },
  { id: "tooltip", label: "DTooltip", group: "Overlay" },
  { id: "dialog", label: "DDialog", group: "Overlay" },
  { id: "sheet", label: "DSheet", group: "Overlay" },
  { id: "notification", label: "DNotificationPanel", group: "Overlay" },
  { id: "export", label: "DExportButton", group: "Actions" },
  { id: "utilities", label: "DSeparator / DSpinner", group: "Display" },
  { id: "full-screen", label: "Full-screen states", group: "Feedback" },
];

function Code({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="code-block">
      <DButton
        className="copy-button"
        variant="ghost"
        size="sm"
        onClick={() => {
          void navigator.clipboard?.writeText(children);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1200);
        }}
      >
        {copied ? "Copied" : "Copy"}
      </DButton>
      <pre>
        <code>{children}</code>
      </pre>
    </div>
  );
}

function inferApiName(title: string) {
  const match = title.match(/^D([A-Za-z0-9]+)/);
  return match ? `${match[1]}Props` : undefined;
}

function DocSection({
  id,
  title,
  description,
  preview,
  code,
  props,
  apiName,
}: {
  id: string;
  title: string;
  description: string;
  preview: ReactNode;
  code?: string;
  props?: string[];
  apiName?: string;
}) {
  return (
    <section id={id} className="doc-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Component</p>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        {props?.length ? (
          <div className="prop-chips">
            {props.map((prop) => (
              <span key={prop}>{prop}</span>
            ))}
          </div>
        ) : null}
      </div>
      <ComponentDocsTabs
        interfaceName={apiName ?? inferApiName(title)}
        preview={preview}
        code={code}
      />
    </section>
  );
}

function ThemePlayground({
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
  const colors: Array<[keyof ThemeTokens, string]> = [
    ["brand", "Brand"],
    ["brandHover", "Brand hover"],
    ["brandActive", "Brand active"],
    ["focus", "Focus"],
    ["background", "Background"],
    ["surface", "Surface"],
    ["surfaceMuted", "Surface muted"],
    ["text", "Text"],
    ["textMuted", "Muted text"],
    ["border", "Border"],
    ["info", "Info"],
    ["success", "Success"],
    ["warning", "Warning"],
    ["danger", "Danger"],
  ];
  const css = `:root {\n${Object.entries(tokens)
    .map(([key, value]) => {
      const map: Record<string, string> = {
        brand: "--color-brand",
        brandHover: "--color-brand-hover",
        brandActive: "--color-brand-active",
        focus: "--color-focus",
        background: "--color-background",
        surface: "--color-surface",
        surfaceMuted: "--color-surface-muted",
        text: "--color-text",
        textMuted: "--color-text-muted",
        border: "--color-border",
        info: "--color-info",
        success: "--color-success",
        warning: "--color-warning",
        danger: "--color-danger",
      };
      return map[key] ? `  ${map[key]}: ${value};` : "";
    })
    .filter(Boolean)
    .join("\n")}\n}`;

  return (
    <div className="theme-grid">
      <div className="theme-controls">
        <div className="field-row">
          <DSelect
            label="Mode"
            value={mode}
            clearable={false}
            options={[
              { label: "Light", value: "light" },
              { label: "Dark", value: "dark" },
            ]}
            onChange={(value) => setMode((value ?? "light") as ThemeMode)}
          />
          <DSelect
            label="Radius"
            value={radius}
            clearable={false}
            options={[
              { label: "Compact", value: "compact" },
              { label: "Default", value: "default" },
              { label: "Rounded", value: "rounded" },
            ]}
            onChange={(value) => setRadius((value ?? "default") as ThemeRadius)}
          />
        </div>
        <div className="color-grid">
          {colors.map(([key, label]) => {
            const resolved = String(
              tokens[key] ?? defaultThemeTokens[key] ?? "",
            );
            const pickerValue = resolved.startsWith("#") ? resolved : "#2563eb";
            return (
              <div className="theme-token-field" key={key}>
                <span className="theme-token-label">{label}</span>
                <div className="color-control">
                  <input
                    className="native-color-picker"
                    aria-label={`${label} color picker`}
                    type="color"
                    value={pickerValue}
                    onChange={(event) =>
                      setTokens({ ...tokens, [key]: event.target.value })
                    }
                  />
                  <DInput
                    size="sm"
                    clearable={false}
                    value={String(tokens[key] ?? "")}
                    placeholder={String(defaultThemeTokens[key])}
                    containerClassName="theme-token-input"
                    onChange={(value) =>
                      setTokens({ ...tokens, [key]: value || undefined })
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="inline-actions">
          <DButton variant="outline" size="sm" onClick={() => setTokens({})}>
            Reset colors
          </DButton>
        </div>
      </div>
      <div>
        <Code>{css}</Code>
        <p className="tiny-note">
          Documentation dogfoods @digvation/ui. Native color input tetap dipakai
          hanya karena belum ada DColorPicker.
        </p>
      </div>
    </div>
  );
}

function FormExamples() {
  const [text, setText] = useState("Digvation");
  const [currency, setCurrency] = useState("1250000");
  const [decimal, setDecimal] = useState("12.5");
  const [area, setArea] = useState("Catatan project...");
  const [select, setSelect] = useState<string | number | null>("active");
  const [combo, setCombo] = useState<Array<string | number>>(["react"]);
  const [autocomplete, setAutocomplete] = useState<string | number | null>(
    "react",
  );
  const [search, setSearch] = useState("");
  const [toggle, setToggle] = useState(true);
  const [checked, setChecked] = useState(true);
  const [radio, setRadio] = useState("a");
  const [date, setDate] = useState("2026-09-04");
  const [dateHour, setDateHour] = useState("2026-09-04T09:00");
  const [dateTime, setDateTime] = useState("2026-09-04T09:15");
  const [time, setTime] = useState("09:15");
  const [range, setRange] = useState({
    start: "2026-09-01",
    end: "2026-09-30",
  });
  const [status, setStatus] = useState("active");
  const [filter, setFilter] = useState<string | number | null>("all");
  return (
    <>
      <DocSection
        id="input"
        title="DInput"
        description="Canonical input dengan label, hint/error, clear, password visibility, number handling, currency/percentage formatting, adornment, dan callback value + event."
        props={[
          "label",
          "format",
          "clearable",
          "size",
          "onChange(value,event)",
          "onNativeChange",
          "prefix",
          "suffix",
        ]}
        preview={
          <div className="preview-grid">
            <DInput label="Project name" value={text} onChange={setText} />
            <DCurrencyInput
              label="Budget"
              value={currency}
              onValueChange={setCurrency}
            />
            <DDecimalInput
              label="Quantity"
              value={decimal}
              onValueChange={setDecimal}
            />
            <DInput label="Password" type="password" defaultValue="secret123" />
          </div>
        }
        code={`const [value, setValue] = useState('');\n\n<DInput\n  label="Project name"\n  value={value}\n  clearable\n  onChange={(value) => setValue(value)}\n/>`}
      />
      <DocSection
        id="textarea"
        title="DTextarea"
        description="Textarea dengan value callback, native callback, clear button, error/hint, dan controlled state."
        props={[
          "label",
          "value",
          "onChange(value,event)",
          "clearable",
          "error",
          "hint",
        ]}
        preview={
          <DTextarea
            label="Description"
            value={area}
            onChange={setArea}
            hint="Bisa di-clear tanpa handler tambahan."
          />
        }
        code={`<DTextarea label="Description" value={description} onChange={setDescription} clearable />`}
      />
      <DocSection
        id="select"
        title="DSelect"
        description="Static/simple select dengan optional search, async compatibility, keyboard navigation, loading, clear, dan selected option resolution."
        props={[
          "options",
          "value",
          "onChange",
          "searchable",
          "fetchOptions",
          "clearable",
          "loading",
        ]}
        preview={
          <DSelect
            label="Status"
            value={select}
            onChange={setSelect}
            searchable
            options={[
              { label: "Active", value: "active" },
              { label: "Draft", value: "draft" },
              { label: "Archived", value: "archived" },
            ]}
          />
        }
        code={`<DSelect label="Status" value={status} onChange={setStatus} options={options} />`}
      />
      <DocSection
        id="autocomplete"
        title="DAutocomplete"
        description="Single-value searchable input dengan allow-create, async debounce, custom option, clear dan selected resolution. Di mobile field pencarian pindah ke drawer supaya query dan hasil terlihat bersamaan."
        props={[
          "options",
          "fetchOptions",
          "allowCreate",
          "onCreateOption",
          "renderOption",
          "debounceMs",
          "refetchKey",
        ]}
        preview={
          <DAutocomplete
            label="Technology"
            value={autocomplete}
            onChange={setAutocomplete}
            allowCreate
            options={[
              { label: "React", value: "react" },
              { label: "Next.js", value: "next" },
              { label: "TypeScript", value: "ts" },
            ]}
          />
        }
        code={`<DAutocomplete value={technology} onChange={setTechnology} allowCreate options={options} />`}
      />
      <DocSection
        id="combobox"
        title="DCombobox"
        description="Multi-select searchable dengan chips yang bisa dihapus, search di drawer saat mobile, allow-create, async options, clear, maxItems dan custom option."
        props={[
          "options",
          "fetchOptions",
          "allowCreate",
          "onCreateOption",
          "renderOption",
          "debounceMs",
          "maxItems",
          "refetchKey",
        ]}
        preview={
          <DCombobox
            label="Tech stack"
            value={combo}
            onChange={setCombo}
            allowCreate
            options={[
              { label: "React", value: "react" },
              { label: "Next.js", value: "next" },
              { label: "TypeScript", value: "ts" },
              { label: "Tailwind CSS", value: "tailwind" },
            ]}
          />
        }
        code={`<DCombobox label="Tech stack" value={stack} onChange={setStack} allowCreate options={options} />`}
      />
      <DocSection
        id="search-input"
        title="DSearchInput"
        description="Search field dengan local state + debounce, desktop expand/collapse, dan immediate clear."
        props={[
          "value",
          "onChange",
          "debounceMs",
          "placeholder",
          "align",
          "expandedWidth",
        ]}
        preview={
          <DSearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search components..."
          />
        }
        code={`<DSearchInput value={query} onChange={setQuery} debounceMs={300} placeholder="Search..." />`}
      />
      <DocSection
        id="checkbox-radio-toggle"
        title="DCheckbox, DRadio & DToggle"
        apiName="CheckboxProps"
        description="Primitive pilihan yang controlled-friendly dan memakai semantic brand token."
        preview={
          <div className="row-wrap">
            <label className="control-label">
              <DCheckbox
                checked={checked}
                onChange={(event) => setChecked(event.target.checked)}
              />{" "}
              DCheckbox
            </label>
            <label className="control-label">
              <DRadio
                name="demo"
                checked={radio === "a"}
                onChange={() => setRadio("a")}
              />{" "}
              Option A
            </label>
            <label className="control-label">
              <DRadio
                name="demo"
                checked={radio === "b"}
                onChange={() => setRadio("b")}
              />{" "}
              Option B
            </label>
            <DToggle
              label="Notifications"
              checked={toggle}
              onChange={setToggle}
            />
          </div>
        }
        code={`<DCheckbox checked={checked} onChange={handleCheck} />\n<DRadio name="status" checked={selected} onChange={handleRadio} />\n<DToggle checked={enabled} onChange={setEnabled} />`}
      />
      <DocSection
        id="date-picker"
        title="DDatePicker"
        description="Date picker dengan date-only default, date-hour, dan date-time. Ketiga variant tetap memakai controlled string value dan shared floating engine."
        props={[
          "value",
          "onChange",
          "variant",
          "minuteStep",
          "minDate",
          "maxDate",
          "clearable",
          "size",
          "scrollBehavior",
          "isDateDisabled",
          "showMonthYearPicker",
        ]}
        preview={
          <div className="preview-grid">
            <DDatePicker label="Date only" value={date} onChange={setDate} />
            <DDatePicker
              label="Date + hour"
              variant="date-hour"
              value={dateHour}
              onChange={setDateHour}
            />
            <DDatePicker
              label="Date + time"
              variant="date-time"
              value={dateTime}
              onChange={setDateTime}
            />
            <DDatePicker
              label="Weekdays only, 2026"
              hint="Click the month title to jump by month or year"
              minDate="2026-01-01"
              maxDate="2027-06-30"
              isDateDisabled={(day) => day.getDay() === 0 || day.getDay() === 6}
              value={date}
              onChange={setDate}
            />
          </div>
        }
        code={`<DDatePicker value={date} onChange={setDate} />\n<DDatePicker minDate="2026-01-01" maxDate="2027-06-30" isDateDisabled={(day) => day.getDay() === 0 || day.getDay() === 6} />\n<DDatePicker variant="date-hour" value={dateHour} onChange={setDateHour} />\n<DDatePicker variant="date-time" value={dateTime} onChange={setDateTime} />`}
      />
      <DocSection
        id="time-picker"
        title="DTimePicker"
        description="Standalone time picker untuk jam saja atau jam + menit dengan canonical HH:mm value. Default menit menampilkan rentang valid 00–59."
        props={[
          "value",
          "onChange",
          "variant",
          "minuteStep",
          "clearable",
          "size",
          "scrollBehavior",
        ]}
        preview={
          <div className="preview-grid">
            <DTimePicker label="Start time" value={time} onChange={setTime} />
            <DTimePicker
              label="Start hour"
              value={time}
              onChange={setTime}
              variant="hour"
            />
          </div>
        }
        code={`<DTimePicker label="Start time" value={time} onChange={setTime} />\n<DTimePicker label="Start hour" variant="hour" value={time} onChange={setTime} />`}
      />
      <DocSection
        id="range-date-picker"
        title="DRangeDatePicker"
        description="Range calendar dengan quick-range selection, compact popup, apply/cancel dan close-on-scroll default."
        props={["value", "onChange", "clearable", "size", "scrollBehavior", "minDate", "maxDate", "isDateDisabled", "disallowDisabledInRange", "showMonthYearPicker"]}
        preview={
          <div className="preview-grid">
            <DRangeDatePicker
              label="Report period"
              value={range}
              onChange={(next) =>
                setRange({ start: next.start ?? "", end: next.end ?? "" })
              }
            />
            <DRangeDatePicker
              label="Limited to 2026, no weekends in range"
              minDate="2026-01-01"
              maxDate="2026-12-31"
              isDateDisabled={(day) => day.getDay() === 0 || day.getDay() === 6}
              disallowDisabledInRange
              value={range}
              onChange={(next) =>
                setRange({ start: next.start ?? "", end: next.end ?? "" })
              }
            />
          </div>
        }
        code={`<DRangeDatePicker label="Report period" value={range} onChange={setRange} />\n<DRangeDatePicker minDate="2026-01-01" maxDate="2026-12-31" isDateDisabled={isWeekend} disallowDisabledInRange />`}
      />
      <DocSection
        id="filters"
        title="Filter bar"
        apiName="FilterBarProps"
        description="Wadah layout saja untuk filter di header page atau slot filters DDataTable. Isinya kontrol D* milik consumer. Mobile menumpuk penuh, tablet 2 kolom, desktop sebaris."
        preview={
          <DFilterBar aria-label="Filters">
            <DSelect
              label="Category"
              value={filter}
              onChange={setFilter}
              options={[
                { label: "All", value: "all" },
                { label: "Product", value: "product" },
                { label: "Service", value: "service" },
              ]}
            />
            <DRangeDatePicker
              label="Period"
              value={range}
              onChange={(next) =>
                setRange({ start: next.start ?? "", end: next.end ?? "" })
              }
            />
          </DFilterBar>
        }
        code={`<DFilterBar aria-label="Filters">\n  <DSelect label="Category" options={options} value={category} onChange={setCategory} />\n  <DRangeDatePicker label="Period" value={range} onChange={setRange} />\n</DFilterBar>`}
      />
      <DocSection
        id="period-filter"
        title="Period filter"
        apiName="FilterButtonProps"
        description="DFilterButton membuka popover lewat DDropdown, DPillGroup untuk pilihan tunggal, DFilterChip untuk filter yang sedang aktif. DRangeDatePicker punya rentang 7 dan 30 hari terakhir dan, lewat onReset, tombol Atur ulang di footer kalender. Chip dan Atur ulang hanya muncul saat filter bukan bawaan. Semantik tanggal dan pembanding tetap milik consumer."
        preview={<PeriodFilterDemo />}
        code={`<DDropdown contentRole="dialog" trigger={() => <DFilterButton label="Filter" active={!!compare} />}>\n  <DPillGroup aria-label="Periode" options={periods} value={period} onChange={setPeriod} />\n</DDropdown>\n{compare ? <DFilterChip label="Bandingkan" value="Tahun lalu" onRemove={() => setCompare(null)} /> : null}\n<DLineChart aria-label="Tren" series={series} compareLabel="Periode sebelumnya" />`}
      />
    </>
  );
}

const IDR = { currency: "IDR", locale: "id-ID" } as const;
const compactIdr = (n: number) => formatCompactCurrency(n, IDR);
const fullIdr = (n: number) => formatFullCurrency(n, IDR);
const DAYS = ["24 Nov", "27 Nov", "1 Des", "5 Des", "9 Des", "14 Des", "19 Des", "23 Des"];
const NOW = [180000, 0, 950000, 310000, 0, 1240000, 420000, 280000];
const PREV = [395000, 570000, 475000, 760000, 255000, 650000, 330000, 535000];

type PreviewMode = "data" | "loading" | "empty" | "error";

/** Puts the data/loading/empty/error switch inside the preview, above the component it drives. */
function StateDemo({ children }: { children: (mode: PreviewMode) => ReactNode }) {
  const [mode, setMode] = useState<PreviewMode>("data");
  return (
    <div className="stack">
      <div className="row-wrap" role="group" aria-label="Preview state">
        {(["data", "loading", "empty", "error"] as const).map((m) => (
          <DButton key={m} size="sm" variant={mode === m ? "primary" : "outline"} aria-pressed={mode === m} onClick={() => setMode(m)}>
            {m}
          </DButton>
        ))}
      </div>
      {children(mode)}
    </div>
  );
}

const GRANULARITY_PERIOD: Record<ChartGranularity, string> = { day: "Per hari", week: "Per minggu", month: "Per bulan" };

/** Trend card: tabs in the header, comparison chip in the legend row under the chart. */
function PeriodFilterDemo() {
  const [period, setPeriod] = useState("30d");
  const [compare, setCompare] = useState<string | null>("Tahun lalu");
  const periods = [
    { value: "today", label: "Hari ini" },
    { value: "7d", label: "7 hari terakhir" },
    { value: "30d", label: "30 hari terakhir" },
    { value: "month", label: "Bulan ini" },
    { value: "lastMonth", label: "Bulan lalu" },
    { value: "year", label: "Tahun ini" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <DDropdown contentRole="dialog" minWidth={280} trigger={() => <DFilterButton label={periods.find((p) => p.value === period)?.label} active={period !== "30d" || !!compare} />}>
        <div className="flex flex-col gap-3 p-3">
          <DPillGroup aria-label="Periode" options={periods} value={period} onChange={setPeriod} />
          <DButton variant="outline" onClick={() => setCompare(compare ? null : "Tahun lalu")}>{compare ? "Hapus pembanding" : "Bandingkan tahun lalu"}</DButton>
        </div>
      </DDropdown>
            {period !== "30d" || compare ? <DFilterChip label="Periode" value={periods.find((p) => p.value === period)?.label} /> : null}
      {compare ? <DFilterChip label="Bandingkan" value={compare} onRemove={() => setCompare(null)} /> : null}
      {period !== "30d" || compare ? <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-xs font-medium text-(--color-brand)" onClick={() => { setPeriod("30d"); setCompare(null); }}>Atur ulang</button> : null}
    </div>
  );
}

function InfiniteScrollDemo() {
  const [count, setCount] = useState(12);
  const [loading, setLoading] = useState(false);
  const [auto, setAuto] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const done = count >= 48;
  const loadMore = () => {
    setLoading(true);
    window.setTimeout(() => {
      setCount((c) => Math.min(48, c + 12));
      setLoading(false);
    }, 600);
  };
  const { sentinelRef } = useDInfiniteScroll({ enabled: auto && !loading && !done, onLoadMore: loadMore, root: rootRef, rootMargin: "80px 0px" });
  return (
    <div className="stack">
      <div className="row-wrap">
        <DToggle checked={auto} onChange={setAuto} label="Muat otomatis saat mendekati akhir" />
        <span className="text-xs text-(--color-text-muted)">{count} dari 48 baris</span>
      </div>
      <div ref={rootRef} tabIndex={0} aria-label="Daftar dengan muat lanjutan" className="max-h-64 max-w-sm overflow-y-auto rounded-xl border border-(--color-border)">
        <ul className="m-0 list-none p-0">
          {Array.from({ length: count }, (_, i) => (
            <li key={i} className="border-b border-(--color-border) px-4 py-3 text-sm last:border-b-0">Baris {i + 1}</li>
          ))}
        </ul>
        <div ref={sentinelRef} aria-hidden="true" className="h-px" />
        <div className="flex justify-center p-3" role="status" aria-live="polite">
          {done ? <span className="text-xs text-(--color-text-muted)">Semua baris sudah ditampilkan</span> : loading ? <span className="text-xs text-(--color-text-muted)">Memuat…</span> : auto ? null : <DButton size="sm" variant="outline" onClick={loadMore}>Muat lebih banyak</DButton>}
        </div>
      </div>
    </div>
  );
}

function SheetDemo() {
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  return (
    <div className="row-wrap">
      <DButton onClick={() => { setLong(false); setOpen(true); }}>Buka sheet</DButton>
      <DButton variant="outline" onClick={() => { setLong(true); setOpen(true); }}>Sheet dengan isi panjang</DButton>
      <DSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Filter transaksi"
        description="Pilih rentang dan status."
        footer={<div className="flex justify-end gap-2"><DButton variant="outline" onClick={() => setOpen(false)}>Batal</DButton><DButton onClick={() => setOpen(false)}>Terapkan</DButton></div>}
      >
        {long ? Array.from({ length: 30 }, (_, i) => <p key={i} className="m-0 border-b border-(--color-border) py-3 text-sm">Opsi {i + 1}</p>) : <p className="m-0 text-sm text-(--color-text-muted)">Isi sheet. Naik dari bawah, menutup dengan Escape, ketuk latar, atau tombol tutup.</p>}
      </DSheet>
    </div>
  );
}

function StepperDemo() {
  const [qty, setQty] = useState("1");
  const [weight, setWeight] = useState("0.5");
  return (
    <div className="row-wrap items-start">
      <DNumberStepper label="Jumlah" aria-label="Jumlah" value={qty} onValueChange={setQty} integer min={1} max={10} />
      <DNumberStepper label="Berat (kg)" aria-label="Berat" value={weight} onValueChange={setWeight} step={0.25} />
      <DNumberStepper label="Nonaktif" aria-label="Nonaktif" value="3" onValueChange={() => {}} disabled />
    </div>
  );
}

function PhoneDemo() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("+62");
  return (
    <div className="grid max-w-sm gap-4">
      <DPhoneInput label="Nomor telepon" value={phone} onValueChange={setPhone} countryCode={code} onCountryCodeChange={setCode} hint="Ketik atau tempel 0811..., +62811... atau 62 811-..." />
      <DPhoneInput label="Hanya Indonesia" value={phone} onValueChange={setPhone} countries={PHONE_COUNTRIES.slice(0, 1)} />
      <DPhoneInput size="sm" label="Ukuran kecil" value={phone} onValueChange={setPhone} />
      <DPhoneInput label="Dengan error" value="" onValueChange={() => {}} error="Nomor wajib diisi" />
      <DPhoneInput label="Nonaktif" value="81122334455" onValueChange={() => {}} disabled />
      <p className="m-0 text-xs text-(--color-text-muted)">Nilai consumer: <code>{code} + {phone || "(kosong)"}</code></p>
    </div>
  );
}

function TickerDemo() {
  const [value, setValue] = useState(3402150);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <DStatCard className="max-w-xs" label="Pendapatan" value={value} formatValue={fullIdr} />
      <DButton onClick={() => setValue(Math.round(500000 + Math.random() * 5000000))}>Ubah nilai</DButton>
      <DGaugeChart aria-label="Penyelesaian" size={160} value={value % 100} animate />
    </div>
  );
}

function DailyDataDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const diff = (up: boolean, text: string) => ({ text, tone: up ? ("positive" as const) : ("negative" as const) });
  const rows = [
    { id: "14", date: "Sabtu, 14 Des", revenue: "Rp 1.320.000", count: "64", prev: "Rp 640.000", diff: diff(true, "106%") },
    { id: "13", date: "Jumat, 13 Des", revenue: "Rp 910.000", count: "48", prev: "Rp 720.000", diff: diff(true, "26%") },
    { id: "11", date: "Rabu, 11 Des", revenue: "Rp 690.000", count: "37", prev: "Rp 560.000", diff: diff(true, "23%") },
    { id: "10", date: "Selasa, 10 Des", revenue: "Rp 450.000", count: "26", prev: "Rp 590.000", diff: diff(false, "24%") },
  ];
  return (
    <DDialog
      open={open}
      onClose={onClose}
      size="lg"
      title="Data per hari"
      description="24 Nov – 23 Des 2026 · dibanding 25 Okt – 23 Nov"
      footer={<div className="row-wrap right"><DButton variant="outline" onClick={onClose}>Tutup</DButton></div>}
    >
      <DChartDataTable
        aria-label="Data per hari"
        columns={[
          { id: "date", label: "Tanggal", width: 150 },
          { id: "revenue", label: "Pendapatan", width: 120 },
          { id: "count", label: "Transaksi", width: 90 },
          { id: "prev", label: "Periode sebelumnya", width: 140 },
          { id: "diff", label: "Selisih" },
        ]}
        rows={rows.map(({ id, prev, ...cells }) => ({ id, cells: { ...cells, prev: { text: prev, tone: "muted" as const } } }))}
      />
    </DDialog>
  );
}

function TrendCardDemo({ mode }: { mode: "data" | "loading" | "empty" | "error" }) {
  const [granularity, setGranularity] = useState<ChartGranularity>("day");
  const [showData, setShowData] = useState(false);
  const [compare, setCompare] = useState<ChartCompare>("previous_period");
  const stat = (label: string, value: number, note: string) => (
    <div className="flex flex-col gap-1"><span className="text-xs leading-[15px] text-(--color-text-muted)">{label}</span><span className="text-xl font-semibold leading-6 text-(--color-text)"><DNumberTicker value={value} format={fullIdr} /></span><span className="text-xs leading-[15px] text-(--color-text-muted)">{note}</span></div>
  );
  return (
    <DChartFrame
      className="w-full max-w-[660px]"
      action={<DCardLink href="#chart-line">Lihat semua</DCardLink>}
      footerDivider={false}
      title="Tren pendapatan"
      period={`${GRANULARITY_PERIOD[granularity]} · 24 Nov – 23 Des 2026`}
      granularity={granularity}
      onGranularityChange={setGranularity}
      loading={mode === "loading"}
      skeleton="trend"
      error={mode === "error" ? true : undefined}
      empty={mode === "empty" ? "Belum ada transaksi di periode ini" : undefined}
      emptyHint="Pilih periode yang lebih panjang untuk melihat tren."
      summary={<div className="inline-flex max-w-full flex-wrap items-center gap-6 self-start rounded-[10px] bg-[color-mix(in_srgb,var(--color-surface-muted)_55%,var(--color-surface))] px-5 py-3.5">{stat("Rata-rata per hari", 820000, "30 hari")}<span aria-hidden="true" className="h-11 w-px bg-(--color-border)" />{stat("Hari terbaik", 1320000, "Sabtu, 14 Des")}</div>}
      legend={<div className="flex flex-wrap items-center gap-4"><DChartKey items={[{ label: "Periode ini" }]} /><DChartCompare labelled placement="bottom" value={compare} options={CHART_COMPARE_OPTIONS} onChange={setCompare} /></div>}
      footer={<button type="button" onClick={() => setShowData(true)} className="cursor-pointer flex w-full items-center justify-between border-0 bg-transparent p-0 text-xs font-medium text-(--color-brand)">Lihat data per hari <svg aria-hidden="true" width="8" height="4" viewBox="0 0 8 4" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 .5 4 3.5 7 .5" /></svg></button>}
    >
      <DailyDataDialog open={showData} onClose={() => setShowData(false)} />
      <DLineChart
        aria-label="Tren pendapatan"
        animate
        hideLegend
        compare={compare}
        formatValue={(n) => compactIdr(n).replace(/^Rp\s?/, "")}
        formatTooltipValue={compactIdr}
        formatTooltipTitle={(label, i) => (i === 5 ? `Sabtu, ${label}` : label)}
        compareLabel="Periode sebelumnya"
        series={[
          { id: "now", label: "Periode ini", points: DAYS.map((label, i) => ({ label, value: NOW[i] })) },
          { id: "prev", label: "Periode lalu", points: DAYS.map((label, i) => ({ label, value: PREV[i] })) },
        ]}
      />
    </DChartFrame>
  );
}

const TXN = [
  { id: "1", title: "Hair coloring", status: "Selesai", detail: "Nadia · 09:42", value: "Rp 1.200.000", tone: "success" as const },
  { id: "2", title: "Potong rambut", status: "Berjalan", detail: "Rina · 10:15", value: "Rp 150.000", tone: "info" as const },
  { id: "3", title: "Creambath", status: "Selesai", detail: "Sari · 10:50", value: "Rp 375.000", tone: "success" as const },
  { id: "4", title: "Manicure", status: "Dibatalkan", detail: "Dewi · 11:20", value: "Rp 120.000", tone: "danger" as const },
  { id: "5", title: "Smoothing", status: "Selesai", detail: "Maya · 12:05", value: "Rp 850.000", tone: "success" as const },
];

function DashboardCardsDemo({ mode }: { mode: PreviewMode }) {
  const [q, setQ] = useState("");
  const [answered, setAnswered] = useState(false);
  const base = { loading: mode === "loading", error: mode === "error" ? true : undefined, className: "w-full max-w-sm" } as const;
  const emptyOf = (message: string, hint: string) => (mode === "empty" ? { empty: message, emptyHint: hint } : {});
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <DChartFrame
        title="Transaksi terakhir"
        period="128 transaksi · Terbaru"
        action={<DCardLink href="#dashboard-cards">Lihat semua</DCardLink>}
        skeleton="list"
        {...base}
        {...emptyOf("Belum ada transaksi", "Transaksi terbaru akan muncul di sini.")}
      >
        <DCardList aria-label="Transaksi terakhir" maxHeight={296}>
          {TXN.map((t) => (
            <DListRow key={t.id} icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /></svg>} title={t.title} status={<DBadge variant={t.tone} tone="soft" dot>{t.status}</DBadge>} detail={t.detail} value={t.value} />
          ))}
        </DCardList>
      </DChartFrame>
      <DChartFrame
        title="Karyawan teratas"
        period="Berdasarkan penjualan bulan ini"
        action={<DCardLink href="#dashboard-cards">Lihat semua</DCardLink>}
        skeleton="list"
        {...base}
        {...emptyOf("Belum ada penjualan bulan ini", "Peringkat muncul setelah karyawan mencatat transaksi.")}
      >
        <DCardList aria-label="Karyawan teratas">
          {["Nadia", "Rina", "Sari", "Dewi", "Maya"].map((name, i) => (
            <DListRow key={name} rank={String(i + 1).padStart(2, "0")} title={name} detail={`${24 - i * 3} transaksi`} value={`Rp ${(4.2 - i * 0.6).toFixed(1).replace(".", ",")} jt`} />
          ))}
        </DCardList>
      </DChartFrame>
      <DChartFrame
        title="Ringkasan bisnis"
        period="Dibanding bulan lalu"
        action={<DCardLink href="#dashboard-cards">Lihat semua</DCardLink>}
        skeleton="insight"
        {...base}
        {...emptyOf("Belum cukup data untuk ringkasan", "Ringkasan muncul setelah ada transaksi di dua bulan.")}
        className="w-full max-w-sm md:col-span-2"
      >
        <div className="flex flex-col gap-5">
          <DFindingList
            aria-label="Temuan"
            items={[
              { id: "a", tone: "positive", text: "Pendapatan naik 12,4% dibanding bulan lalu." },
              { id: "b", tone: "positive", text: "Jumlah transaksi naik 8,0% dibanding bulan lalu." },
              { id: "c", tone: "neutral", text: "Tunai paling sering dipakai, 62% dari total pembayaran." },
            ]}
          />
          <DAskBox
            label="Tanya bisnis Anda"
            value={q}
            onValueChange={(v) => { setQ(v); setAnswered(false); }}
            onSubmit={() => setAnswered(true)}
            placeholder="Tanya sesuatu tentang bisnis Anda"
            submitLabel="Kirim pertanyaan"
            suggestions={["Layanan paling laku bulan ini", "Hari paling ramai", "Pelanggan lama tidak datang"]}
            onSuggestion={(s) => { setQ(s); setAnswered(true); }}
            note="Jawaban dihitung dari data transaksi Anda."
          />
          {answered ? (
            <DAnswerPanel
              summary="Hair coloring paling laku bulan ini."
              detail="39% dari total pendapatan, Rp 1,2 jt dari 4 kali."
              next="Berikutnya: Potong rambut (Rp 900 rb) dan Creambath (Rp 375 rb)."
              action={<DCardLink href="#dashboard-cards">Lihat semua</DCardLink>}
            />
          ) : null}
        </div>
      </DChartFrame>
    </div>
  );
}

function StatChartExamples() {
  return (
    <>
      <DocSection
        id="stat-card"
        title="DStatCard"
        apiName="StatCardProps"
        description="Kartu angka text-first. Ikon, aksen, tren dan catatan opsional dan mati secara default."
        preview={
          <StateDemo>
            {(mode) => (
            <DStatCardGroup animate>
              <DStatCard
                label="Pendapatan"
                value={mode === "empty" ? 0 : 3402150}
                formatValue={fullIdr}
                loading={mode === "loading"}
                empty={mode === "empty"}
                delta={{ direction: "up", text: "12%" }}
                note={mode === "empty" ? "Belum ada transaksi di periode ini." : "dari periode lalu"}
                trend={[3, 5, 4, 8, 7, 11, 9, 13]}
                trendCompare={[4, 4, 5, 6, 6, 7, 8, 8]}
              />
              <DStatCard tone="emphasis" label="Pendapatan" value={3402150} formatValue={fullIdr} loading={mode === "loading"} delta={{ direction: "up", text: "12%" }} note="dari periode lalu" trend={[3, 5, 4, 8, 7, 11, 9, 13]} trendCompare={[4, 4, 5, 6, 6, 7, 8, 8]} />
              <DStatCard label="Biaya" value={1120000} formatValue={fullIdr} loading={mode === "loading"} delta={{ direction: "up", text: "8%", sentiment: "negative" }} note="dari periode lalu" />
              <DStatCard label="Pesanan" value={128} loading={mode === "loading"} delta={{ direction: "flat", text: "0%" }} note="dari periode lalu" icon={<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>} accent="mint" onClick={() => undefined} />
            </DStatCardGroup>
            )}
          </StateDemo>
        }
        code={`<DStatCardGroup>\n  <DStatCard label="Pendapatan" value="Rp 3.402.150" delta={{ direction: "up", text: "12%" }} note="dari periode lalu" />\n  <DStatCard tone="emphasis" label="Pendapatan" value="Rp 3.402.150" />\n</DStatCardGroup>`}
      />
      <DocSection
        id="chart-donut"
        title="DDonutChart"
        apiName="DonutChartProps"
        description="Cincin tebal bersegmen, legenda di bawah dengan petunjuk gulir."
        preview={
          <StateDemo>
            {(mode) => (
            <DChartFrame title="Komposisi pembayaran" period="24 Nov – 23 Des 2026" loading={mode === "loading"} skeleton="composition" error={mode === "error"} className="max-w-sm">
              <DDonutChart
                aria-label="Komposisi pembayaran"
                animate
                empty={mode === "empty" ? "Belum ada pembayaran." : undefined}
                segments={
                  mode === "empty"
                    ? []
                    : [
                        { id: "cash", label: "Tunai", value: 2902600, valueLabel: compactIdr(2902600), fullValueLabel: fullIdr(2902600) },
                        { id: "bank", label: "Transfer bank", value: 400000, tone: "yellow", valueLabel: compactIdr(400000), fullValueLabel: fullIdr(400000) },
                        { id: "qris", label: "QRIS", value: 99550, tone: "coral", valueLabel: compactIdr(99550), fullValueLabel: fullIdr(99550) },
                        { id: "edc", label: "Kartu debit", value: 64000, tone: "mint", valueLabel: compactIdr(64000), fullValueLabel: fullIdr(64000) },
                        { id: "ewallet", label: "E-wallet", value: 31000, tone: "lavender", valueLabel: compactIdr(31000), fullValueLabel: fullIdr(31000) },
                        { id: "voucher", label: "Voucher", value: 0, tone: "sky", valueLabel: compactIdr(0) },
                      ]
                }
                total={{ label: "Total", value: 3497150, format: compactIdr }}
              />
            </DChartFrame>
            )}
          </StateDemo>
        }
        code={`<DDonutChart aria-label="Komposisi pembayaran" segments={segments} total={{ label: "Total", value: formatCompactCurrency(total, { currency, locale }) }} />`}
      />
      <DocSection
        id="phone-input"
        title="DPhoneInput"
        apiName="PhoneInputProps"
        description="Nomor telepon: kode negara (pilihan kecil, bisa diganti lewat countries) dan nomor nasional digits-only. Nilai consumer hanya nomor nasional, misalnya 81122334455; angka 0 di depan tidak diizinkan dan kode negara yang ditempel dibuang."
        preview={<PhoneDemo />}
        code={`<DPhoneInput\n  label="Nomor telepon"\n  value={phone}\n  onValueChange={setPhone}\n  countryCode={code}\n  onCountryCodeChange={setCode}\n/>`}
      />
      <DocSection
        id="number-ticker"
        title="DNumberTicker"
        apiName="NumberTickerProps"
        description="Angka menghitung naik saat muncul dan setiap nilainya berubah (mulai dari angka yang tampil). Teks akhir selalu dibaca screen reader; reduced motion langsung menampilkan nilai akhir."
        preview={<TickerDemo />}
        code={`<DNumberTicker value={3402150} format={formatFullCurrency} />\n<DStatCard label="Pendapatan" value={3402150} formatValue={fmt} />`}
      />
      <DocSection
        id="chart-gauge"
        title="DGaugeChart"
        apiName="GaugeChartProps"
        description="Busur 180 derajat untuk capaian persentase. Teks tengah, keterangan, nada warna, memuat dan kosong. Kartu, header dan ringkasan di bawahnya milik aplikasi."
        preview={
          <StateDemo>
            {(mode) => (
            <div className="flex flex-wrap items-start gap-6">
              <DChartFrame title="Penyelesaian transaksi" period="Penjualan selesai hari ini" loading={mode === "loading"} skeleton="gauge" error={mode === "error" ? "Data tidak bisa dimuat" : undefined} errorHint="Periksa koneksi, lalu muat ulang." empty={mode === "empty" ? "Belum ada transaksi hari ini" : undefined} emptyHint="Angka muncul setelah ada penjualan pertama." className="w-full max-w-sm">
                <DGaugeChart
                  aria-label="Penyelesaian transaksi"
                  animate
                  value={96}
                  max={128}
                  caption={<><DNumberTicker value={96} /> / 128 selesai</>}
                  valueText="75%, 96 / 128 selesai"
                />
                <dl className="m-0 mt-4 grid grid-cols-3 gap-2 border-t border-(--color-border) pt-4 text-xs text-(--color-text-muted)">
                  <div><dt>Selesai</dt><dd className="m-0 mt-1 text-sm text-(--color-text)"><DNumberTicker value={96} /></dd></div>
                  <div><dt>Berjalan</dt><dd className="m-0 mt-1 text-sm text-(--color-text)"><DNumberTicker value={20} /></dd></div>
                  <div><dt>Dibatalkan</dt><dd className="m-0 mt-1 text-sm text-(--color-text)"><DNumberTicker value={12} /></dd></div>
                </dl>
              </DChartFrame>
              <div className="flex flex-wrap items-end gap-6">
                <DGaugeChart aria-label="Stok tersedia" size={140} thickness="regular" tone="success" value={42} />
                <DGaugeChart aria-label="Anggaran terpakai" size={140} thickness="regular" tone="warning" value={180} max={150} caption="melebihi batas" roundedCaps={false} />
                <DGaugeChart aria-label="Kosong" size={140} thickness="regular" tone="danger" value={0} />
              </div>
            </div>
            )}
          </StateDemo>
        }
        code={`<DGaugeChart aria-label="Penyelesaian transaksi" value={96} max={128} caption="96 / 128 selesai" animate />`}
      />
      <DocSection
        id="chart-line"
        title="DLineChart"
        apiName="LineChartProps"
        description="Kurva monotone, seri pembanding putus-putus, tooltip menempel di titik aktif."
        preview={
          <StateDemo>
            {(mode) => (
            <TrendCardDemo mode={mode} />
            )}
          </StateDemo>
        }
        code={`<DChartFrame title="Tren pendapatan" period="Per hari" granularity={granularity} onGranularityChange={setGranularity}\n  summary={<Stats />} legend={<><DChartKey items={[{ label: "Periode ini" }]} /><DChartCompare labelled placement="bottom" value={compare} options={CHART_COMPARE_OPTIONS} onChange={setCompare} /></>}\n  footer={<a href="#data">Lihat data per hari</a>}>\n  <DLineChart aria-label="Tren pendapatan" hideLegend compare={compare} series={series} />\n</DChartFrame>`}
      />
      <DocSection
        id="dashboard-cards"
        title="Kartu dasbor"
        description="DChartFrame dengan DCardList/DListRow, DFindingList dan DAskBox/DAnswerPanel, plus DCardLink untuk tautan di kepala kartu."
        preview={<StateDemo>{(mode) => <DashboardCardsDemo mode={mode} />}</StateDemo>}
        code={`<DChartFrame title="Transaksi terakhir" period="128 transaksi · Terbaru" action={<DCardLink href="/transaksi">Lihat semua</DCardLink>}>\n  <DCardList aria-label="Transaksi terakhir">\n    <DListRow icon={<ReceiptIcon />} title="Hair coloring" status={<DBadge variant="success" tone="soft" dot>Selesai</DBadge>} detail="Nadia · 09:42" value="Rp 1.200.000" />\n  </DCardList>\n</DChartFrame>`}
      />
      <DocSection
        id="chart-bar-list"
        title="DBarList"
        apiName="BarListProps"
        description="Blok sorotan peringkat 1, satu bar porsi bertumpuk, lalu daftar peringkat 2 dst. yang bisa digulir."
        preview={
          <StateDemo>
            {(mode) => (
            <DChartFrame title="Layanan terlaris" period="Berdasarkan pendapatan · 24 Nov – 23 Des 2026" loading={mode === "loading"} skeleton="services" error={mode === "error"} className="max-w-sm">
              <DBarList
                aria-label="Layanan terlaris"
                animate
                empty={mode === "empty" ? "Belum ada layanan terjual." : undefined}
                valueFormat={compactIdr}
                maxHeight={150}
                items={
                  mode === "data" || mode === "error"
                    ? [
                        { id: "color", label: "Hair coloring", value: 1200000, secondaryLabel: "4 kali", delta: { direction: "up", text: "18%" } },
                        { id: "cut", label: "Potong rambut", value: 900000, secondaryLabel: "9 kali" },
                        { id: "cream", label: "Creambath", value: 375000, secondaryLabel: "5 kali" },
                        { id: "mani", label: "Manicure", value: 240000, secondaryLabel: "3 kali" },
                        { id: "pedi", label: "Pedicure", value: 200000, secondaryLabel: "2 kali" },
                        { id: "spa", label: "Hair spa", value: 150000, secondaryLabel: "1 kali" },
                      ]
                    : []
                }
              />
            </DChartFrame>
            )}
          </StateDemo>
        }
        code={`<DBarList aria-label="Layanan terlaris" items={items /* rank 1 may carry delta: { direction: "up", text: "18%" } */} valueFormat={compact} maxHeight={150} />`}
      />
    </>
  );
}

function OverlayExamples() {
  const [dialog, setDialog] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [panel, setPanel] = useState(false);
  const notificationAnchorRef = useRef<HTMLButtonElement>(null);
  const [overlay, setOverlay] = useState(false);
  const [error, setError] = useState(false);
  const [splash, setSplash] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: "1",
      title: "Build complete",
      message: "Design system package is ready.",
      type: "success" as const,
      read: false,
      createdAt: "Just now",
    },
    {
      id: "2",
      title: "Theme updated",
      message: "Brand token changed to the current project color.",
      type: "info" as const,
      read: true,
      createdAt: "5m ago",
    },
  ]);
  return (
    <>
      <DocSection
        id="dropdown"
        title="DDropdown"
        description="Shared positioning engine untuk menus dan floating surfaces, termasuk placement, matchWidth, Escape/outside close dan scroll behavior."
        props={[
          "trigger",
          "placement",
          "matchWidth",
          "open",
          "onOpenChange",
          "closeOnItemClick",
          "scrollBehavior",
        ]}
        preview={
          <DDropdown
            closeOnItemClick
            trigger={({ open }) => (
              <DButton variant="outline">
                Menu {open ? "Open" : "Closed"}
              </DButton>
            )}
          >
            <div className="menu-demo">
              <DButton variant="ghost" fullWidth>
                Edit project
              </DButton>
              <DButton variant="ghost" fullWidth>
                Duplicate
              </DButton>
              <DButton variant="ghost" fullWidth className="danger-item">
                Delete
              </DButton>
            </div>
          </DDropdown>
        }
        code={`<DDropdown placement="bottom-start" closeOnItemClick trigger={() => <DButton>Menu</DButton>}>...</DDropdown>`}
      />
      <DocSection
        id="tooltip"
        title="DTooltip"
        description="Accessible hover/focus helper dengan semantic tooltip color dan placement."
        preview={
          <div className="row-wrap">
            <DTooltip content="Helpful contextual information">
              <DButton variant="outline">Hover or focus me</DButton>
            </DTooltip>
            <DTooltip content="Right placement" placement="right">
              <DBadge>Info</DBadge>
            </DTooltip>
          </div>
        }
        code={`<DTooltip content="Helpful information" placement="top"><DButton>Hover me</DButton></DTooltip>`}
      />
      <DocSection
        id="sheet"
        title="DSheet"
        apiName="SheetProps"
        description="Bottom sheet modal di semua lebar layar: portal, kunci scroll, fokus masuk/kembali, Escape, latar, dan animasi keluar memakai fondasi yang sama dengan DDialog. Pakai DDialog untuk keputusan di tengah layar dan DDropdown untuk menu kecil di samping pemicunya. Handle hanya tampilan, sheet tidak bisa diseret."
        preview={<SheetDemo />}
        code={`<DSheet open={open} onClose={close} title="Filter" footer={<DButton onClick={apply}>Terapkan</DButton>}>\n  ...\n</DSheet>`}
      />
      <DocSection
        id="dialog"
        title="DDialog & DConfirmDialog"
        apiName="DialogProps"
        description="Desktop modal + mobile bottom-sheet dengan body lock, Escape, overlay close, focus containment, footer dan size. Unmount mengikuti akhir animasi keluar (animationend) dengan timer 400 ms sebagai pengaman."
        preview={
          <div className="row-wrap">
            <DButton onClick={() => setDialog(true)}>Open dialog</DButton>
            <DButton variant="danger" onClick={() => setConfirm(true)}>
              Delete item
            </DButton>
            <DDialog
              open={dialog}
              onClose={() => setDialog(false)}
              title="Project settings"
              description="Example reusable dialog."
              footer={
                <div className="row-wrap right">
                  <DButton variant="outline" onClick={() => setDialog(false)}>
                    Cancel
                  </DButton>
                  <DButton onClick={() => setDialog(false)}>Save</DButton>
                </div>
              }
            >
              <DInput label="Project" value="Digvation" onChange={() => {}} />
            </DDialog>
            <DConfirmDialog
              open={confirm}
              onClose={() => setConfirm(false)}
              onConfirm={() => setConfirm(false)}
              title="Delete component?"
              message="This preview demonstrates destructive confirmation."
            />
          </div>
        }
        code={`<DDialog open={open} onClose={() => setOpen(false)} title="Project settings">...</DDialog>`}
      />
      <DocSection
        id="notification"
        title="DNotificationPanel"
        description="Anchored notification panel dengan unread state, mark-read, mark-all, dismiss, compact rows dan configurable scroll behavior."
        props={[
          "anchorRef",
          "notifications",
          "open",
          "onClose",
          "onMarkRead",
          "onMarkAllRead",
          "onDismiss",
          "scrollBehavior",
        ]}
        preview={
          <div className="notification-demo">
            <DButton
              ref={notificationAnchorRef}
              variant="outline"
              onClick={() => setPanel(!panel)}
            >
              Notifications ({notifications.filter((item) => !item.read).length}
              )
            </DButton>
            <DNotificationPanel
              anchorRef={notificationAnchorRef}
              open={panel}
              onClose={() => setPanel(false)}
              notifications={notifications}
              onMarkRead={(id) =>
                setNotifications((items) =>
                  items.map((item) =>
                    item.id === id ? { ...item, read: true } : item,
                  ),
                )
              }
              onMarkAllRead={() =>
                setNotifications((items) =>
                  items.map((item) => ({ ...item, read: true })),
                )
              }
              onDismiss={(id) =>
                setNotifications((items) =>
                  items.filter((item) => item.id !== id),
                )
              }
            />
          </div>
        }
        code={`<DNotificationPanel anchorRef={notificationButtonRef} open={open} notifications={notifications} onMarkRead={markRead} onMarkAllRead={markAllRead} onDismiss={dismiss} onClose={() => setOpen(false)} />`}
      />
      <DocSection
        id="full-screen"
        title="Full-screen states"
        apiName="LoadingOverlayProps"
        description="DConnectionError, DLoadingOverlay dan DSplashScreen untuk application-level states."
        preview={
          <div className="row-wrap">
            <DButton variant="outline" onClick={() => setOverlay(true)}>
              Loading overlay
            </DButton>
            <DButton variant="outline" onClick={() => setError(true)}>
              Connection error
            </DButton>
            <DButton variant="outline" onClick={() => setSplash(true)}>
              Splash screen
            </DButton>
            {overlay ? (
              <>
                <DLoadingOverlay label="Loading preview..." />
                <DButton
                  className="overlay-exit"
                  variant="danger"
                  onClick={() => setOverlay(false)}
                >
                  Close preview
                </DButton>
              </>
            ) : null}
            {error ? (
              <DConnectionError
                onRetry={() => setError(false)}
                title="Preview connection error"
                message="Press retry to close this preview."
              />
            ) : null}
            {splash ? (
              <DSplashScreen
                minDuration={700}
                title="DIGVATION."
                subtitle="Design System"
                mark="D."
                onFinish={() => setSplash(false)}
              />
            ) : null}
          </div>
        }
      />
    </>
  );
}

type DemoRow = {
  id: number;
  name: string;
  status: string;
  amount: number;
  createdAt: string;
};
const rows: DemoRow[] = [
  {
    id: 1,
    name: "Website Revamp",
    status: "Active",
    amount: 12500000,
    createdAt: "2026-09-01",
  },
  {
    id: 2,
    name: "Inventory App",
    status: "Draft",
    amount: 8400000,
    createdAt: "2026-08-24",
  },
  {
    id: 3,
    name: "Design System",
    status: "Active",
    amount: 15600000,
    createdAt: "2026-09-04",
  },
];

function DisplayExamples() {
  const [page, setPage] = useState(3);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState("name");
  const [dir, setDir] = useState<"asc" | "desc">("asc");
  const [query, setQuery] = useState("");
  const [tableFilter, setTableFilter] = useState<string | number | null>("all");
  const [tableRange, setTableRange] = useState({ start: "", end: "" });
  return (
    <>
      <DocSection
        id="badge-alert-note"
        title="DBadge, DAlert & DInfoNote"
        apiName="BadgeProps"
        description="Semantic feedback components share primary/success/warning/danger tokens."
        preview={
          <div className="stack">
            <div className="row-wrap">
              <DBadge variant="primary" dot>
                Primary
              </DBadge>
              <DBadge variant="secondary">Secondary</DBadge>
              <DBadge variant="info">Info</DBadge>
              <DBadge variant="success">Success</DBadge>
              <DBadge variant="warning">Warning</DBadge>
              <DBadge variant="danger">Danger</DBadge>
              <DBadge variant="outline">Outline</DBadge>
            </div>
            <div className="row-wrap" aria-label="Soft status tones">
              <DBadge variant="success" tone="soft" dot>Aktif</DBadge>
              <DBadge variant="warning" tone="soft" dot>Draf</DBadge>
              <DBadge variant="danger" tone="soft" dot>Dibatalkan</DBadge>
              <DBadge variant="info" tone="soft" dot>Dipesan</DBadge>
              <DBadge variant="default" tone="soft" dot>Nonaktif</DBadge>
            </div>
            <DAlert variant="success" title="Saved">
              Project configuration has been updated.
            </DAlert>
            <DInfoNote variant="tip" title="Design token">
              Override semantic variables instead of editing component classes.
            </DInfoNote>
          </div>
        }
        code={`<DBadge variant="success" tone="soft" dot>Aktif</DBadge>\n<DBadge variant="success" dot>Active</DBadge>\n<DAlert variant="success" title="Saved">Updated.</DAlert>`}
      />
      <DocSection
        id="number-stepper"
        title="DNumberStepper"
        apiName="NumberStepperProps"
        description="Input jumlah dengan tombol − dan +, dibangun di atas DDecimalInput. Nilai tetap string desimal. Mengetik, panah atas/bawah, dan tahan tombol (ulang otomatis) semuanya melangkah. Tombol nonaktif di batas min/max, area sentuh 44 px."
        preview={<StepperDemo />}
        code={`<DNumberStepper aria-label="Jumlah" value={qty} onValueChange={setQty} integer min={1} max={10} />`}
      />
      <DocSection
        id="infinite-scroll"
        title="useDInfiniteScroll"
        description="Hook untuk muat lanjutan saat sentinel mendekati akhir daftar (IntersectionObserver bawaan browser). Data dan paginasi tetap milik consumer."
        preview={<InfiniteScrollDemo />}
        code={`const { sentinelRef } = useDInfiniteScroll({\n  enabled: hasNextPage && !isFetchingNextPage,\n  onLoadMore: fetchNextPage,\n  root: scrollRef, // opsional, default viewport\n  rootMargin: "200px 0px",\n});\n\n{items.map(...)}\n<div ref={sentinelRef} aria-hidden="true" />\n// Sediakan juga tombol "Muat lebih banyak" sebagai cadangan manual.`}
      />
      <DocSection
        id="progress-loading"
        title="DProgress & Loading"
        apiName="ProgressProps"
        description="Determinate/indeterminate progress plus inline loading indicator."
        preview={
          <div className="stack">
            <DProgress value={68} label="Build progress" />
            <DProgress label="Indeterminate" />
            <DLoadingIndicator label="Loading data..." />
          </div>
        }
        code={`<DProgress value={68} />\n<DLoadingIndicator label="Loading data..." />`}
      />
      <DocSection
        id="skeleton"
        title="DSkeleton"
        description="Composable skeleton primitive untuk loading layouts."
        preview={
          <div className="stack">
            <DSkeleton width="45%" height={16} />
            <DSkeleton width="75%" height={12} />
            <DCardSkeleton />
            <DTableSkeleton rows={2} cols={3} />
            <DFormSkeleton fields={2} />
          </div>
        }
        code={`<DSkeleton width="45%" height={16} />\n<DCardSkeleton />`}
      />
      <DocSection
        id="card"
        title="DCard"
        description="Card surface dengan Header, Content dan Footer; radius dan border mengikuti theme tokens."
        preview={
          <DCard className="demo-card">
            <DCardHeader>
              <strong>Project overview</strong>
            </DCardHeader>
            <DCardContent>
              <p className="muted">Canonical surface for grouped content.</p>
              <div className="metric">
                24 <span>components ready</span>
              </div>
            </DCardContent>
            <DCardFooter>
              <DButton variant="outline" size="sm">
                View details
              </DButton>
            </DCardFooter>
          </DCard>
        }
        code={`<DCard><DCardHeader>Project overview</DCardHeader><DCardContent>...</DCardContent></DCard>`}
      />
      <DocSection
        id="avatar"
        title="DAvatar"
        description="User/team avatar dengan initials fallback, image, size, dan presence status."
        props={["src", "name", "fallback", "size", "status"]}
        preview={
          <div className="row-wrap">
            <DAvatar name="Dimas Pratama" status="online" />
            <DAvatar name="UI Team" size="lg" status="busy" />
            <DAvatar fallback="DS" size="xl" status="away" />
          </div>
        }
        code={`<DAvatar name="Dimas Pratama" status="online" />`}
      />
      <DocSection
        id="empty-state"
        title="DEmptyState"
        description="Consistent no-data/no-result state dengan optional icon dan action."
        preview={
          <DEmptyState
            title="No components found"
            description="Try changing your search or create a new component."
            action={<DButton size="sm">Create component</DButton>}
          />
        }
        code={`<DEmptyState title="No data" description="There is nothing here yet." action={<DButton>Create</DButton>} />`}
      />
      <DocSection
        id="data-table"
        title="DDataTable"
        description="Search, filters, sorting, responsive cards, formatting, action menu, pagination/page-size, row click, loading dan animate (baris muncul berurutan, 8 baris pertama)."
        props={[
          "columns",
          "data",
          "searchable",
          "onSearchChange",
          "onSort",
          "pagination",
          "onPageSizeChange",
          "pageSizeOptions",
          "actions",
          "filters",
        ]}
        preview={
          <DDataTable<DemoRow>
            animate
            data={rows.filter((row) =>
              row.name.toLowerCase().includes(query.toLowerCase()),
            )}
            columns={[
              { key: "name", label: "Project", sortable: true },
              {
                key: "status",
                label: "Status",
                render: (row) => (
                  <DBadge
                    variant={row.status === "Active" ? "success" : "default"}
                  >
                    {row.status}
                  </DBadge>
                ),
              },
              {
                key: "amount",
                label: "Budget",
                type: "currency",
                align: "right",
              },
              { key: "createdAt", label: "Created", type: "date" },
            ]}
            searchable
            searchValue={query}
            onSearchChange={setQuery}
            headerActions={<DButton>Tambah proyek</DButton>}
            filters={
              <DFilterBar aria-label="Filter proyek">
                <DSelect
                  label="Kategori"
                  value={tableFilter}
                  onChange={setTableFilter}
                  options={[
                    { label: "Semua", value: "all" },
                    { label: "Produk", value: "product" },
                    { label: "Layanan", value: "service" },
                  ]}
                />
                <DSelect
                  label="Status"
                  value={tableFilter}
                  onChange={setTableFilter}
                  options={[
                    { label: "Semua", value: "all" },
                    { label: "Aktif", value: "product" },
                    { label: "Arsip", value: "service" },
                  ]}
                />
                <DRangeDatePicker
                  label="Periode"
                  value={tableRange}
                  onChange={(next) =>
                    setTableRange({ start: next.start ?? "", end: next.end ?? "" })
                  }
                />
              </DFilterBar>
            }
            sortBy={sortBy}
            sortDirection={dir}
            onSort={(key, next) => {
              setSortBy(key);
              setDir(next);
            }}
            pagination={{ page, pageSize, total: 3 }}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
            pageSizeOptions={[10, 20, 50, 100]}
            actions={[
              { label: "Open", onClick: () => {} },
              { label: "Delete", variant: "danger", onClick: () => {} },
            ]}
          />
        }
        code={`<DDataTable
  columns={columns}
  data={rows}
  searchable
  onSearchChange={setQuery}
  pagination={{ page, pageSize, total }}
  onPageChange={setPage}
  onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
  pageSizeOptions={[10, 20, 50, 100]}
  actions={actions}
/>`}
      />
      <DocSection
        id="tabs"
        title="DTabs"
        description="Section navigation dengan controlled/uncontrolled state dan accessible tab roles."
        preview={
          <DTabs defaultValue="preview">
            <DTabsList>
              <DTabsTrigger value="preview">Preview</DTabsTrigger>
              <DTabsTrigger value="usage">Usage</DTabsTrigger>
              <DTabsTrigger value="api">API</DTabsTrigger>
            </DTabsList>
            <DTabsContent value="preview" className="tab-panel">
              Live component preview.
            </DTabsContent>
            <DTabsContent value="usage" className="tab-panel">
              Copy-paste usage examples.
            </DTabsContent>
            <DTabsContent value="api" className="tab-panel">
              Props and behavior.
            </DTabsContent>
          </DTabs>
        }
        code={`<DTabs defaultValue="overview"><DTabsList><DTabsTrigger value="overview">Overview</DTabsTrigger></DTabsList><DTabsContent value="overview">...</DTabsContent></DTabs>`}
      />
      <DocSection
        id="accordion"
        title="DAccordion"
        description="Disclosure component dengan empat visual variants: borderless, separator, card dan separated bordered items."
        props={["type", "value", "defaultValue", "onValueChange", "variant"]}
        preview={
          <div className="preview-grid">
            <DAccordion variant="separator" defaultValue={["one"]}>
              <DAccordionItem value="one" title="Separator variant">
                Item memakai separator tipis tanpa outer card.
              </DAccordionItem>
              <DAccordionItem value="two" title="Another item">
                Tetap clean dan compact.
              </DAccordionItem>
            </DAccordion>
            <DAccordion variant="card">
              <DAccordionItem value="one" title="Card variant">
                Satu outer border dengan divider internal.
              </DAccordionItem>
              <DAccordionItem value="two" title="Second item">
                Cocok untuk grouped settings.
              </DAccordionItem>
            </DAccordion>
          </div>
        }
        code={`<DAccordion variant="separator">...</DAccordion>\n<DAccordion variant="card">...</DAccordion>\n<DAccordion variant="separated">...</DAccordion>`}
      />
      <DocSection
        id="breadcrumb"
        title="DBreadcrumb"
        description="Composable breadcrumb primitives for application hierarchy."
        preview={
          <DBreadcrumb>
            <DBreadcrumbList>
              <DBreadcrumbItem>
                <DBreadcrumbLink href="#">Projects</DBreadcrumbLink>
                <DBreadcrumbSeparator />
              </DBreadcrumbItem>
              <DBreadcrumbItem>
                <DBreadcrumbLink href="#">Digvation</DBreadcrumbLink>
                <DBreadcrumbSeparator />
              </DBreadcrumbItem>
              <DBreadcrumbItem>
                <DBreadcrumbLink href="#" active>
                  Design System
                </DBreadcrumbLink>
              </DBreadcrumbItem>
            </DBreadcrumbList>
          </DBreadcrumb>
        }
        code={`<DBreadcrumb><DBreadcrumbList>...</DBreadcrumbList></DBreadcrumb>`}
      />
      <DocSection
        id="pagination"
        title="DPagination"
        description="Standalone pagination untuk views di luar DDataTable."
        preview={<DPagination page={page} totalPages={12} onChange={setPage} />}
        code={`<DPagination page={page} totalPages={12} onChange={setPage} />`}
      />
      <DocSection
        id="utilities"
        title="DSeparator & DSpinner"
        apiName="SeparatorProps"
        description="Small primitives untuk consistency pada layouts dan loading states."
        preview={
          <div className="stack">
            <div className="row-wrap">
              <span>Left</span>
              <DSeparator orientation="vertical" className="h-6" />
              <span>Right</span>
            </div>
            <DSeparator />
            <div className="row-wrap">
              <DSpinner size="sm" />
              <DSpinner />
              <DSpinner size="lg" />
            </div>
          </div>
        }
        code={`<DSeparator />\n<DSpinner size="md" />`}
      />
    </>
  );
}

function ActionExamples() {
  return (
    <>
      <DocSection
        id="button"
        title="DButton"
        description="Action primitive dengan semantic variants, sizes, loading, icons, disabled state dan fullWidth."
        props={[
          "variant",
          "size",
          "loading",
          "leftIcon",
          "rightIcon",
          "fullWidth",
        ]}
        preview={
          <div className="row-wrap">
            <DButton>Primary</DButton>
            <DButton variant="secondary">Secondary</DButton>
            <DButton variant="outline">Outline</DButton>
            <DButton variant="ghost">Ghost</DButton>
            <DButton variant="danger">Danger</DButton>
          </div>
        }
        code={`<DButton variant="primary">Save</DButton>\n<DButton variant="outline">Cancel</DButton>`}
      />
      <DocSection
        id="export"
        title="DExportButton"
        description="Shared export dropdown. onExport boleh menghasilkan Blob, Promise<Blob>, atau memulai server-side processing."
        preview={
          <DExportButton
            filename="design-system-demo"
            onExport={() => {}}
            onProcessing={() =>
              alert("Preview: export processing callback called.")
            }
          />
        }
        code={`<DExportButton filename="report" onExport={(format) => api.export(format)} />`}
      />
    </>
  );
}

function ToastExample() {
  return (
    <DocSection
      id="toast"
      title="Toast"
      apiName="ToastProviderProps"
      description="App-scoped DToastProvider + useToast queue dengan semantic status colors."
      props={[
        "DToastProvider",
        "useToast",
        "showToast",
        "dismissToast",
        "limit",
        "defaultDuration",
      ]}
      preview={
        <div className="stack">
          <DAlert variant="info" title="Usage">
            Wrap application root with DToastProvider, then call useToast()
            inside feature code.
          </DAlert>
          <div className="toast-mock">
            <span className="toast-dot success" />
            <div>
              <strong>Saved successfully</strong>
              <p>Example of the toast visual language.</p>
            </div>
          </div>
        </div>
      }
      code={`const { showToast } = useToast();\nshowToast({ title: 'Saved', variant: 'success' });`}
    />
  );
}

export function App() {
  const [storedTheme] = useState(readStoredTheme);
  const [query, setQuery] = useState("");
  const [navOpen, setNavOpen] = useState(false);
  const [mode, setMode] = useState<ThemeMode>(storedTheme.mode ?? "light");
  const [radius, setRadius] = useState<ThemeRadius>(
    storedTheme.radius ?? "default",
  );
  const [tokens, setTokens] = useState<ThemeTokens>(storedTheme.tokens ?? {});
  const filtered = useMemo(
    () =>
      navItems.filter(
        (item) =>
          item.label.toLowerCase().includes(query.toLowerCase()) ||
          item.group.toLowerCase().includes(query.toLowerCase()),
      ),
    [query],
  );
  const groups = useMemo(
    () => Array.from(new Set(filtered.map((item) => item.group))),
    [filtered],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        THEME_STORAGE_KEY,
        JSON.stringify({ tokens, mode, radius }),
      );
    } catch {
      // Theme persistence is a convenience; ignore private-mode/storage failures.
    }
  }, [tokens, mode, radius]);

  useEffect(() => {
    if (!navOpen) return;
    if (!window.matchMedia("(max-width: 960px)").matches) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [navOpen]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 960px)");
    const handleChange = () => {
      if (!media.matches) setNavOpen(false);
    };
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  return (
    <DThemeProvider tokens={tokens} mode={mode} radius={radius}>
      <DToastProvider>
        <div className="docs-app">
          <button
            type="button"
            className="mobile-nav-toggle"
            aria-label="Open navigation"
            aria-expanded={navOpen}
            aria-controls="docs-sidebar"
            onClick={() => setNavOpen(true)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <aside
            id="docs-sidebar"
            className={`sidebar${navOpen ? " is-open" : ""}`}
          >
            <div className="sidebar-head">
              <a
                className="brand"
                href="#top"
                onClick={() => setNavOpen(false)}
              >
                <span>D.</span>
                <div>
                  <strong>Digvation</strong>
                  <small>Design System</small>
                </div>
              </a>
              <button
                type="button"
                className="sidebar-close"
                aria-label="Close navigation"
                onClick={() => setNavOpen(false)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="m18 6-12 12M6 6l12 12" />
                </svg>
              </button>
            </div>
            <DInput
              containerClassName="nav-search-field"
              type="search"
              size="sm"
              clearable
              value={query}
              onChange={setQuery}
              placeholder="Search docs..."
            />
            <nav>
              {groups.map((group) => (
                <div className="nav-group" key={group}>
                  <p>{group}</p>
                  {filtered
                    .filter((item) => item.group === group)
                    .map((item) => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={() => setNavOpen(false)}
                      >
                        {item.label}
                      </a>
                    ))}
                </div>
              ))}
            </nav>
            <div className="sidebar-footer">
              <DBadge variant="success" dot>
                {uiPackage.version}
              </DBadge>
              <span>{navItems.length - 2} documented surfaces</span>
            </div>
          </aside>
          <button
            type="button"
            className="sidebar-backdrop"
            data-state={navOpen ? "open" : "closed"}
            aria-label="Close navigation"
            aria-hidden={!navOpen}
            tabIndex={navOpen ? 0 : -1}
            onClick={() => setNavOpen(false)}
          />
          <main>
            <header id="top" className="hero">
              <div>
                <DBadge variant="primary">Reusable React UI</DBadge>
                <h1>
                  One design system.
                  <br />
                  <span>Different project identities.</span>
                </h1>
                <p>
                  Canonical reusable components with Digvation defaults,
                  project-owned semantic theming, and documentation where
                  Preview, Code, Props and Functions live in the same
                  playground.
                </p>
                <div className="hero-actions">
                  <a className="hero-button" href="#getting-started">
                    Get started
                  </a>
                  <a className="hero-link" href="#theming">
                    Customize theme →
                  </a>
                </div>
              </div>
              <div className="hero-card">
                <div className="hero-card-top">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="hero-card-body">
                  <DInput
                    label="Project"
                    value="New Product"
                    onChange={() => {}}
                  />
                  <DSelect
                    label="Status"
                    value="active"
                    onChange={() => {}}
                    options={[{ label: "Active", value: "active" }]}
                  />
                  <DButton fullWidth>Create project</DButton>
                </div>
              </div>
            </header>
            <section id="getting-started" className="guide-section">
              <p className="eyebrow">Guide</p>
              <h2>Getting Started</h2>
              <p className="lead">
                The repository is an npm workspace: the component package lives
                in <code>packages/ui</code>, while this documentation app lives
                in <code>apps/docs</code>.
              </p>
              <div className="guide-grid">
                <DCard>
                  <DCardHeader>
                    <strong>Run documentation</strong>
                  </DCardHeader>
                  <DCardContent>
                    <Code>{`npm install\nnpm run dev`}</Code>
                  </DCardContent>
                </DCard>
                <DCard>
                  <DCardHeader>
                    <strong>Use in another project</strong>
                  </DCardHeader>
                  <DCardContent>
                    <Code>{`npm run pack:ui\nnpm install ../digvation-design-system/release/digvation-ui-1.0.0.tgz`}</Code>
                  </DCardContent>
                </DCard>
              </div>
              <h3>Application setup</h3>
              <Code>{`import '@digvation/ui/styles.css';\nimport { DButton } from '@digvation/ui';`}</Code>
              <DAlert title="React requirement">
                React and React DOM remain peer dependencies.
              </DAlert>
            </section>
            <section id="theming" className="guide-section">
              <p className="eyebrow">Guide</p>
              <h2>Theming</h2>
              <p className="lead">
                Digvation defaults are always present. Projects only override
                semantic identity tokens such as primary, secondary, surfaces
                and status colors.
              </p>
              <DInfoNote variant="tip" title="Live redesign">
                Open Theme Studio in the bottom-right corner to edit every token
                and watch the whole documentation UI update instantly. Export
                the generated CSS when you want to make it the new default.
              </DInfoNote>
              <ThemePlayground
                tokens={tokens}
                setTokens={setTokens}
                mode={mode}
                setMode={setMode}
                radius={radius}
                setRadius={setRadius}
              />
              <DInfoNote variant="info" title="Portal-safe theming">
                DThemeProvider applies variables to the document root so portal
                surfaces inherit the same project theme.
              </DInfoNote>
            </section>
            <ValidationLocalizationExamples />
            <ActionExamples />
            <FormExamples />
            <DisplayExamples />
            <StatChartExamples />
            <ToastExample />
            <OverlayExamples />
            <footer className="docs-footer">
              <strong>Digvation Design System</strong>
              <span>
                Canonical components · themeable tokens · reusable package
              </span>
            </footer>
          </main>
        </div>
        <ThemeStudio
          tokens={tokens}
          setTokens={setTokens}
          mode={mode}
          setMode={setMode}
          radius={radius}
          setRadius={setRadius}
        />
      </DToastProvider>
    </DThemeProvider>
  );
}
