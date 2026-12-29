import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useAppSelector } from '../../app/hooks';
import { PageBanner } from '../../components/PageBanner';
import { PAGE_GUTTER, WORKSPACE_WIDTH } from '../../theme/layout';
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
    <Stack
      spacing={2.5}
      sx={{ maxWidth: WORKSPACE_WIDTH, mx: 'auto', px: PAGE_GUTTER, py: 2.5 }}
    >
      <PageBanner>
        Driver Workspace • Drag stops to sequence your route, view manifests, and update delivery
        status.
      </PageBanner>
      <ShipmentGate>
        <DriverRoute />
      </ShipmentGate>
    </Stack>
  );
}

function DriverRoute() {
  const user = useAppSelector(selectUser);
  const activeIds = useAppSelector(selectMyActiveStopIds);
  const finishedIds = useAppSelector(selectMyFinishedStopIds);
  const [headingRef, onStopMoved] = useFocusAfterMove(activeIds);
  const { actions, failingStop, saveFailure, cancelFailure } = useStopActions(onStopMoved);

  if (!user) return null;

  return (
    <>
      <RouteKpis />
      <Box component="section" aria-labelledby="route-heading">
        <Typography
          variant="h2"
          id="route-heading"
          ref={headingRef}
          tabIndex={-1}
          sx={{ outline: 'none' }}
        >
          My Assigned Route Sequence (Drag & Drop to Reorder)
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 0.25, mb: 2.25 }}>
          Synced live with Redux Store
        </Typography>
        {activeIds.length > 0 ? (
          <ActiveRoute driverId={user.uid} stopIds={activeIds} actions={actions} />
        ) : (
          <Alert severity="info" sx={{ mb: 1.75 }}>
            {finishedIds.length > 0
              ? 'Every stop on your route is finished. New parcels appear here when dispatch assigns them.'
              : 'Your route is empty. Parcels appear here when dispatch assigns them.'}
          </Alert>
        )}
        {finishedIds.length > 0 && <FinishedStops stopIds={finishedIds} actions={actions} />}
      </Box>
      <FailureDialog shipment={failingStop} onCancel={cancelFailure} onSave={saveFailure} />
    </>
  );
}
