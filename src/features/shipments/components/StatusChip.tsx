import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import type { ShipmentStatus } from '../types';

const OUTCOME_COLORS: Partial<Record<ShipmentStatus, object>> = {
  Delivered: { bgcolor: 'tint.green.fill', color: 'tint.green.text' },
  Failed: { bgcolor: 'tint.red.fill', color: 'tint.red.text' },
};

/** The note is cut off when space is short, so the tooltip always carries the full text. */
export function StatusChip({ status, note }: { status: ShipmentStatus; note?: string }) {
  const chip = (
    <Chip
      size="small"
      label={note ? `${status} (${note})` : status}
      sx={{ maxWidth: '100%', ...OUTCOME_COLORS[status] }}
    />
  );
  return note ? (
    <Tooltip title={`${status}: ${note}`} describeChild>
      {chip}
    </Tooltip>
  ) : (
    chip
  );
}
