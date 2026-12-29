import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import type { ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { selectShipmentCount } from '../selectors';
import { seedShipments } from '../shipmentsSlice';

/** Renders its children once there are shipments; before that, loading or error feedback. */
export function ShipmentGate({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const hasShipments = useAppSelector((state) => selectShipmentCount(state) > 0);
  const seedStatus = useAppSelector((state) => state.shipments.seedStatus);
  const seedError = useAppSelector((state) => state.shipments.seedError);

  if (hasShipments) return children;

  if (seedStatus === 'error') {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" onClick={() => void dispatch(seedShipments())}>
            Try again
          </Button>
        }
      >
        <AlertTitle>Shipments could not be loaded</AlertTitle>
        {seedError}
      </Alert>
    );
  }

  return (
    <Stack spacing={2} role="status" aria-label="Loading shipments">
      <Skeleton variant="rounded" height={96} />
      <Skeleton variant="rounded" height={280} />
      <Skeleton variant="rounded" height={280} />
    </Stack>
  );
}
