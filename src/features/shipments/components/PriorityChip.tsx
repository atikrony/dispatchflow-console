import Chip from '@mui/material/Chip';
import type { ShipmentPriority } from '../types';

/** Fragile parcels stand out, because they are the ones that need different handling. */
export function PriorityChip({ priority }: { priority: ShipmentPriority }) {
  return (
    <Chip
      size="small"
      label={priority}
      sx={
        priority === 'Fragile'
          ? { bgcolor: 'tint.amber.surface', color: 'tint.amber.text' }
          : undefined
      }
    />
  );
}
