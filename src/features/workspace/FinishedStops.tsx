import Box from '@mui/material/Box';
import { useAppSelector } from '../../app/hooks';
import { selectShipmentById } from '../shipments/selectors';
import { StopCard } from './StopCard';
import { STOP_LIST } from './stopList';
import type { StopActions } from './useStopActions';

/** Delivered and failed stops. They follow the active ones and can no longer be dragged. */
export function FinishedStops({ stopIds, actions }: { stopIds: string[]; actions: StopActions }) {
  return (
    <Box component="ol" aria-label="Finished stops" sx={STOP_LIST}>
      {stopIds.map((id) => (
        <FinishedStop key={id} trackingId={id} actions={actions} />
      ))}
    </Box>
  );
}

function FinishedStop({ trackingId, actions }: { trackingId: string; actions: StopActions }) {
  const shipment = useAppSelector((state) => selectShipmentById(state, trackingId));
  if (!shipment) return null;
  return (
    <li>
      <StopCard
        shipment={shipment}
        onDeliver={() => actions.deliver(trackingId)}
        onFail={() => actions.fail(trackingId)}
        onReopen={() => actions.reopen(trackingId)}
      />
    </li>
  );
}
