import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import { useId, useState, type FormEvent } from 'react';
import type { Shipment } from '../types';

const MAX_LENGTH = 120;

interface FailureDialogProps {
  /** The stop being reported; null closes the dialog. */
  shipment: Shipment | null;
  onCancel: () => void;
  onSave: (reason: string) => void;
}

/** Opens in the bottom right corner without dimming the page, so the route stays readable. */
export function FailureDialog({ shipment, onCancel, onSave }: FailureDialogProps) {
  const titleId = useId();
  // Keeps the last stop on screen while the closing animation runs.
  const [shown, setShown] = useState(shipment);
  if (shipment && shipment !== shown) setShown(shipment);

  return (
    <Dialog
      open={shipment !== null}
      onClose={onCancel}
      aria-labelledby={titleId}
      slotProps={{
        backdrop: { invisible: true },
        container: { sx: { alignItems: 'flex-end', justifyContent: 'flex-end' } },
        paper: {
          elevation: 8,
          sx: { width: { xs: '100%', sm: 302 }, m: { xs: 1.5, sm: 1.75 }, borderRadius: '8px' },
        },
      }}
    >
      <DialogTitle id={titleId} sx={{ px: 1.75, pt: 1.75, pb: 1.25 }}>
        Report Failed Delivery ({shown?.trackingId})
      </DialogTitle>
      {shown && (
        <FailureForm
          key={shown.trackingId}
          shipment={shown}
          onCancel={onCancel}
          onSave={onSave}
        />
      )}
    </Dialog>
  );
}

function FailureForm({
  shipment,
  onCancel,
  onSave,
}: Omit<FailureDialogProps, 'shipment'> & { shipment: Shipment }) {
  const [reason, setReason] = useState(shipment.driverNote);
  const [showError, setShowError] = useState(false);
  const isMissing = showError && !reason.trim();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (reason.trim()) onSave(reason.trim());
    else setShowError(true);
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      <DialogContent sx={{ px: 1.75, py: 0 }}>
        <TextField
          placeholder="Reason for delivery failure (e.g. customer unavailable, gate locked...)"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={isMissing}
          helperText={isMissing && 'Write a reason, so dispatch knows what happened.'}
          slotProps={{
            htmlInput: { maxLength: MAX_LENGTH, 'aria-label': 'Reason for delivery failure' },
            input: { sx: { px: 1.25, py: 1, fontSize: '0.75rem', lineHeight: 1.5 } },
          }}
          multiline
          minRows={2}
          maxRows={5}
          required
          fullWidth
          autoFocus
        />
      </DialogContent>
      <DialogActions sx={{ px: 1.75, py: 1.5 }}>
        <Button
          variant="outlined"
          color="inherit"
          onClick={onCancel}
          sx={{ borderColor: 'divider' }}
        >
          Cancel
        </Button>
        <Button type="submit" variant="contained" color="error">
          Save Failure Note
        </Button>
      </DialogActions>
    </form>
  );
}
