import RestartAlt from '@mui/icons-material/RestartAlt';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { useId, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { useNotify } from '../../components/notifications/notifyContext';
import { seedShipments } from '../shipments/shipmentsSlice';

/**
 * Replaces every record with a fresh copy from DummyJSON. Current data stays if that fails or
 * is cancelled.
 */
export function ResetDataButton() {
  const dispatch = useAppDispatch();
  const notify = useNotify();
  const titleId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const isLoading = useAppSelector((state) => state.shipments.seedStatus === 'loading');

  const abortRequest = useRef<(() => void) | null>(null);

  const handleReset = async () => {
    const request = dispatch(seedShipments({ force: true }));
    abortRequest.current = () => request.abort();
    const result = await request;

    if (seedShipments.fulfilled.match(result)) {
      notify({ message: 'Demo data reset' });
    } else if (result.meta.aborted) {
      return;
    } else {
      notify({
        message: `Your data is unchanged. ${result.error.message ?? 'The reset failed.'}`,
        severity: 'error',
      });
    }
    setIsOpen(false);
  };

  const handleCancel = () => {
    abortRequest.current?.();
    setIsOpen(false);
  };

  return (
    <>
      <Button startIcon={<RestartAlt />} onClick={() => setIsOpen(true)}>
        Reset demo data
      </Button>
      <Dialog open={isOpen} onClose={handleCancel} aria-labelledby={titleId}>
        <DialogTitle id={titleId}>Reset demo data?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Assignments, route order, priorities, statuses and driver notes go back to their
            starting values for both roles.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={handleCancel}>
            Cancel
          </Button>
          <Button variant="contained" loading={isLoading} onClick={() => void handleReset()}>
            Reset demo data
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
