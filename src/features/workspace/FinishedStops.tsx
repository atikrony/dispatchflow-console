import { useAppSelector } from '../../app/hooks';
import { selectShipmentById } from '../shipments/selectors';
import { RouteLine, RouteStop } from './RouteStop';
import { StopCard } from './StopCard';
import type { StopActions } from './useStopActions';

export function FinishedStops({ stopIds, actions }: { stopIds: string[]; actions: StopActions }) {
  return (
    <RouteLine label="Finished stops">
      {stopIds.map((id) => (
        <FinishedStop key={id} trackingId={id} actions={actions} />
      ))}
    </RouteLine>
  );
}

function FinishedStop({ trackingId, actions }: { trackingId: string; actions: StopActions }) {
  const shipment = useAppSelector((state) => selectShipmentById(state, trackingId));
  if (!shipment) return null;
  return (
    <li>
      <RouteStop status={shipment.status} position={shipment.routeOrder} isNext={false}>
        <StopCard
          shipment={shipment}
          onDeliver={() => actions.deliver(trackingId)}
          onFail={() => actions.fail(trackingId)}
          onReopen={() => actions.reopen(trackingId)}
        />
      </RouteStop>
    </li>
  );
}
