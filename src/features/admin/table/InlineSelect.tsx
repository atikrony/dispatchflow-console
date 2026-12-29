import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import type { SystemStyleObject } from '@mui/system';
import type { Theme } from '@mui/material/styles';
import type { ReactNode } from 'react';

interface InlineSelectProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; content: ReactNode; disabled?: boolean }[];
  display: ReactNode;
  /** `box` always looks like a field; `chip` shows only its value until hovered or focused. */
  look: 'box' | 'chip';
  onChange: (value: T) => void;
}

const BOX: SystemStyleObject<Theme> = {
  width: 90,
  height: 28,
  fontSize: '0.75rem',
  '& .MuiSelect-select.MuiSelect-select': { py: 0, pl: 1.25, pr: 3 },
  '& .MuiSelect-icon': { right: 3, fontSize: 20 },
};

const CHIP: SystemStyleObject<Theme> = {
  maxWidth: 'calc(100% - 10px)',
  '& .MuiSelect-select.MuiSelect-select.MuiSelect-select': {
    display: 'flex',
    p: 0,
    '&:focus': { bgcolor: 'transparent' },
    '&:focus-visible .MuiChip-root': { outline: '2px solid', outlineColor: 'primary.main' },
  },
  '& .MuiChip-root': { cursor: 'inherit' },
  '& .MuiSelect-icon': { right: -18, fontSize: 18, opacity: 0, transition: 'opacity 120ms' },
  '&:hover .MuiSelect-icon, &.Mui-focused .MuiSelect-icon': { opacity: 1 },
  '@media (hover: none)': { '& .MuiSelect-icon': { opacity: 1 } },
};

/** A table cell value that can be changed in place. */
export function InlineSelect<T extends string>({
  label,
  value,
  options,
  display,
  look,
  onChange,
}: InlineSelectProps<T>) {
  const isBox = look === 'box';
  return (
    <Select<T>
      {...(isBox ? { variant: 'outlined' } : { variant: 'standard', disableUnderline: true })}
      size="small"
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      renderValue={() => display}
      slotProps={{ input: { 'aria-label': label } }}
      sx={isBox ? BOX : CHIP}
    >
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value} disabled={option.disabled}>
          {option.content}
        </MenuItem>
      ))}
    </Select>
  );
}
