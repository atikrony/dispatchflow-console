import Checkbox from '@mui/material/Checkbox';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';

interface MultiSelectFilterProps<T extends string> {
  label: string;
  options: readonly T[];
  selected: T[];
  onChange: (selected: T[]) => void;
}

export function MultiSelectFilter<T extends string>({
  label,
  options,
  selected,
  onChange,
}: MultiSelectFilterProps<T>) {
  return (
    <Select<T[]>
      multiple
      displayEmpty
      size="small"
      value={selected}
      onChange={(event) => onChange(event.target.value as T[])}
      renderValue={(values) => (values.length === 0 ? label : `${label} (${values.length})`)}
      slotProps={{ input: { 'aria-label': label } }}
      MenuProps={{ slotProps: { paper: { sx: { maxHeight: 360 } } } }}
      sx={{
        flex: { xs: '1 1 100px', md: '0 0 121px' },
        height: 34,
        fontSize: '0.8438rem',
        color: selected.length === 0 ? 'text.secondary' : 'text.primary',
        '& .MuiSelect-select.MuiSelect-select': { pl: 1.5 },
      }}
    >
      {options.map((option) => (
        <MenuItem key={option} value={option} dense>
          <Checkbox size="small" edge="start" checked={selected.includes(option)} />
          <ListItemText primary={option} />
        </MenuItem>
      ))}
    </Select>
  );
}
