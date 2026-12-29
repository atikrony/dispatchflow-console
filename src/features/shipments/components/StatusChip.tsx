import CancelOutlined from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import type { ReactElement } from 'react';
import type { ShipmentStatus } from '../types';

const APPEARANCE: Record<
  ShipmentStatus,
  { icon: ReactElement; color: 'default' | 'info' | 'success' | 'error' }
> = {
  Unassigned: { icon: <Inventory2Outlined />, color: 'default' },
  'Out for Delivery': { icon: <LocalShippingOutlined />, color: 'info' },
  Delivered: { icon: <CheckCircleOutlined />, color: 'success' },
  Failed: { icon: <CancelOutlined />, color: 'error' },
};

/** The note is cut off when space is short, so the tooltip always carries the full text. */
export function StatusChip({ status, note }: { status: ShipmentStatus; note?: string }) {
  const { icon, color } = APPEARANCE[status];
  const chip = (
    <Chip
      size="small"
      variant="outlined"
      icon={icon}
      color={color}
      label={note ? `${status} (${note})` : status}
      sx={{ maxWidth: '100%' }}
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
