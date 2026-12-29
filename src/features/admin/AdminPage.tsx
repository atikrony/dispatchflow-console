import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ShipmentGate } from '../shipments/components/ShipmentGate';
import { DispatchBoard } from './board/DispatchBoard';
import { ResetDataButton } from './ResetDataButton';
import { ShipmentTable } from './table/ShipmentTable';

export default function AdminPage() {
  return (
    <Container maxWidth={false} sx={{ maxWidth: 1840, py: { xs: 2, sm: 3 } }}>
      <ShipmentGate>
        <Stack spacing={4}>
          <Box component="section" aria-labelledby="board-heading">
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                columnGap: 2,
                mb: 1.5,
              }}
            >
              <div>
                <Typography variant="h1" id="board-heading">
                  Dispatch board
                </Typography>
                <Typography color="textSecondary">
                  Drag a parcel into the queue to send it out for delivery.
                </Typography>
              </div>
              <ResetDataButton />
            </Box>
            <DispatchBoard />
          </Box>
          <Box component="section" aria-labelledby="table-heading">
            <Typography variant="h1" component="h2" id="table-heading" sx={{ mb: 1.5 }}>
              Master shipment table
            </Typography>
            <ShipmentTable />
          </Box>
        </Stack>
      </ShipmentGate>
    </Container>
  );
}
