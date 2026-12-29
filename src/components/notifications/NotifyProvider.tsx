import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Snackbar, { type SnackbarCloseReason } from '@mui/material/Snackbar';
import { useCallback, useState, type ReactNode, type SyntheticEvent } from 'react';
import { useAppSelector } from '../../app/hooks';
import { selectUser } from '../../features/auth/authSlice';
import { NotifyContext, type Notification, type Notify } from './notifyContext';

/**
 * Shows one message at a time; a new message replaces the current one. A message and its undo
 * belong to the session they came from, so both disappear when the user changes.
 */
export function NotifyProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<(Notification & { key: number }) | null>(null);
  const [open, setOpen] = useState(false);

  const uid = useAppSelector((state) => selectUser(state)?.uid);
  const [shownToUid, setShownToUid] = useState(uid);
  if (uid !== shownToUid) {
    setShownToUid(uid);
    setCurrent(null);
    setOpen(false);
  }

  const notify = useCallback<Notify>((notification) => {
    setCurrent((previous) => ({ ...notification, key: (previous?.key ?? 0) + 1 }));
    setOpen(true);
  }, []);

  const handleClose = (_event: SyntheticEvent | Event, reason?: SnackbarCloseReason) => {
    if (reason !== 'clickaway') setOpen(false);
  };

  const undo = current?.undo;

  return (
    <NotifyContext value={notify}>
      {children}
      <Snackbar
        key={current?.key}
        open={open}
        onClose={handleClose}
        autoHideDuration={undo ? 8000 : 5000}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          variant="filled"
          severity={current?.severity ?? 'success'}
          onClose={undo ? undefined : handleClose}
          sx={{ alignItems: 'center', '& .MuiAlert-action': { pt: 0 } }}
          action={
            undo && (
              <Button
                color="inherit"
                size="small"
                onClick={() => {
                  undo();
                  setOpen(false);
                }}
              >
                Undo
              </Button>
            )
          }
        >
          {current?.message}
        </Alert>
      </Snackbar>
    </NotifyContext>
  );
}
