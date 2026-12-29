import Bolt from '@mui/icons-material/Bolt';
import WineBarOutlined from '@mui/icons-material/WineBarOutlined';
import Chip from '@mui/material/Chip';
import type { ShipmentPriority } from '../types';

export function PriorityChip({ priority }: { priority: ShipmentPriority }) {
  switch (priority) {
    case 'Express':
      return (
        <Chip
          size="small"
          icon={<Bolt color="inherit" />}
          label="Express"
          sx={{ bgcolor: 'sign.marker', color: 'sign.onMarker' }}
        />
      );
    case 'Fragile':
      return (
        <Chip
          size="small"
          variant="outlined"
          color="warning"
          icon={<WineBarOutlined />}
          label="Fragile"
        />
      );
    case 'Standard':
      return <Chip size="small" label="Standard" />;
  }
}
