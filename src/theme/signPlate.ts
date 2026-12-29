import type { SystemStyleObject } from '@mui/system';
import type { Theme } from '@mui/material/styles';

/** A road-sign plate: solid colour with the white keyline printed just inside the edge. */
export const signPlate = (color = 'sign.panel'): SystemStyleObject<Theme> => ({
  bgcolor: color,
  backgroundImage: 'none',
  color: '#fff',
  borderRadius: 1.5,
  position: 'relative',
  '&::after': {
    content: '""',
    position: 'absolute',
    inset: 4,
    border: '1.5px solid rgb(255 255 255 / 0.85)',
    borderRadius: 1,
    pointerEvents: 'none',
  },
});
