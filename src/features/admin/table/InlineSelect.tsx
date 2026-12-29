import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import type { ReactNode } from 'react';

interface InlineSelectProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; content: ReactNode; disabled?: boolean }[];
  display: ReactNode;
  onChange: (value: T) => void;
}

/** A table cell value that can be changed in place. */
export function InlineSelect<T extends string>({
  label,
  value,
  options,
  display,
  onChange,
}: InlineSelectProps<T>) {
  return (
    <Select<T>
      variant="outlined"
      size="small"
      fullWidth
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      renderValue={() => display}
      slotProps={{ input: { 'aria-label': label } }}
      sx={{
        height: 36,
        '& .MuiSelect-select.MuiSelect-select': {
          py: 0,
          pl: 0.75,
          pr: 3.5,
          display: 'flex',
          alignItems: 'center',
        },
        '& .MuiSelect-icon': { right: 2 },
        '&:not(:hover):not(.Mui-focused) .MuiOutlinedInput-notchedOutline': {
          borderColor: 'divider',
        },
        '& .MuiChip-root': { cursor: 'inherit' },
      }}
    >
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value} disabled={option.disabled}>
          {option.content}
        </MenuItem>
      ))}
    </Select>
  );
}
