# Migrating to v2.0.0

This major release changes `DCombobox` from a single-value searchable control to a searchable multi-selection control. Existing single-selection usage should move to `DAutocomplete`.

```tsx
import { DAutocomplete, DCombobox, type ComboboxValue } from "@digvation/ui";
```

## Single-value search: `DCombobox` to `DAutocomplete`

Before:

```tsx
const [customerId, setCustomerId] = useState<string | number | null>(null);

<DCombobox
  label="Customer"
  value={customerId}
  onChange={setCustomerId}
  options={customers}
/>;
```

After:

```tsx
const [customerId, setCustomerId] = useState<string | number | null>(null);

<DAutocomplete
  label="Customer"
  value={customerId}
  onChange={setCustomerId}
  options={customers}
/>;
```

`DAutocomplete` retains the single-value API and supports `fetchOptions`, `refetchKey`, `onFetchError`, `allowCreate`, `renderOption`, and `debounceMs`.

## Multi-value search: use array values

`DCombobox` now returns all selected values as an array:

```tsx
const [teamIds, setTeamIds] = useState<ComboboxValue[]>([]);

<DCombobox
  label="Team members"
  value={teamIds}
  onChange={setTeamIds}
  options={teamMembers}
/>;
```

For remote options, `DCombobox` continues to support `fetchOptions`, `refetchKey`, and `onFetchError`.

## Legacy `BaseAutocomplete`

Migrate `BaseAutocomplete` to `DAutocomplete`. `DSelect` remains the simple single-selection control; its searchable compatibility props are retained but are not the preferred API for new searchable controls.
