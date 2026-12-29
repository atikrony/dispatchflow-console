import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useAppSelector } from '../../app/hooks';
import { selectUser } from '../auth/authSlice';
import { FailureDialog } from '../shipments/components/FailureDialog';
import { ShipmentGate } from '../shipments/components/ShipmentGate';
import { selectMyActiveStopIds, selectMyFinishedStopIds } from '../shipments/selectors';
import { ActiveRoute } from './ActiveRoute';
import { FinishedStops } from './FinishedStops';
import { RouteKpis } from './RouteKpis';
import { useFocusAfterMove, useStopActions } from './useStopActions';

export default function WorkspacePage() {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 3 } }}>
      <Typography variant="h1" sx={{ mb: 2 }}>
        Today’s route
      </Typography>
      <ShipmentGate>
        <DriverRoute />
      </ShipmentGate>
    </Container>
  );
}

function DriverRoute() {
  const user = useAppSelector(selectUser);
  const activeIds = useAppSelector(selectMyActiveStopIds);
  const finishedIds = useAppSelector(selectMyFinishedStopIds);
  const [activeHeadingRef, onStopMoved] = useFocusAfterMove(activeIds);
  const { actions, failingStop, saveFailure, cancelFailure } = useStopActions(onStopMoved);

  if (!user) return null;

  return (
    <Stack spacing={{ xs: 3, sm: 4 }}>
      <RouteKpis />

      <Box component="section" aria-labelledby="active-heading">
        <Typography
          variant="h2"
          id="active-heading"
          ref={activeHeadingRef}
          tabIndex={-1}
          sx={{ outline: 'none' }}
        >
          Stops to visit
        </Typography>
        {activeIds.length > 0 ? (
          <>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
              Drag a stop by its handle to change the order.
            </Typography>
            <ActiveRoute driverId={user.uid} stopIds={activeIds} actions={actions} />
          </>
        ) : (
          <Alert severity="info" sx={{ mt: 1.5 }}>
            {finishedIds.length > 0
              ? 'Every stop on your route is finished. New parcels appear here when dispatch assigns them.'
              : 'Your route is empty. Parcels appear here when dispatch assigns them.'}
          </Alert>
        )}
      </Box>

      {finishedIds.length > 0 && (
        <Box component="section" aria-labelledby="finished-heading">
          <Typography variant="h2" id="finished-heading" sx={{ mb: 2 }}>
            Finished stops
          </Typography>
          <FinishedStops stopIds={finishedIds} actions={actions} />
        </Box>
      )}

      <FailureDialog shipment={failingStop} onCancel={cancelFailure} onSave={saveFailure} />
    </Stack>
  );
}
