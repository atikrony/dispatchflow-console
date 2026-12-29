import Checkbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { useId } from 'react';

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
  const labelId = useId();
  return (
    <FormControl size="small" sx={{ minWidth: 148, flex: { xs: '1 1 148px', md: '0 0 auto' } }}>
      <InputLabel id={labelId}>{label}</InputLabel>
      <Select<T[]>
        multiple
        labelId={labelId}
        label={label}
        value={selected}
        onChange={(event) => onChange(event.target.value as T[])}
        renderValue={(values) => (values.length === 1 ? values[0] : `${values.length} selected`)}
        MenuProps={{ slotProps: { paper: { sx: { maxHeight: 360 } } } }}
      >
        {options.map((option) => (
          <MenuItem key={option} value={option} dense>
            <Checkbox size="small" edge="start" checked={selected.includes(option)} />
            <ListItemText primary={option} />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
