import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { PageBanner } from '../../components/PageBanner';
import { PAGE_GUTTER } from '../../theme/layout';
import { ShipmentGate } from '../shipments/components/ShipmentGate';
import { DispatchBoard } from './board/DispatchBoard';
import { BOARD_HEADING_ID, HEADING_SCROLL_MARGIN } from './sections';
import { ShipmentTable } from './table/ShipmentTable';

export default function AdminPage() {
  return (
    <Stack spacing={2.5} sx={{ maxWidth: 1920, mx: 'auto', px: PAGE_GUTTER, py: 2.5 }}>
      <PageBanner>
        Dispatcher Control Center • Assign shipments and monitor last-mile operations.
      </PageBanner>
      <ShipmentGate>
        <Box component="section" aria-labelledby={BOARD_HEADING_ID}>
          <Typography
            variant="h2"
            id={BOARD_HEADING_ID}
            sx={{ mb: 2, scrollMarginTop: HEADING_SCROLL_MARGIN }}
          >
            Split-Screen Drag-and-Drop Dispatch Board
          </Typography>
          <DispatchBoard />
        </Box>
        <ShipmentTable />
      </ShipmentGate>
    </Stack>
  );
}
