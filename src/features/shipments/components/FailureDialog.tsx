import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useId, useState, type FormEvent } from 'react';
import { formatName } from '../../../lib/format';
import type { Shipment } from '../types';

const COMMON_REASONS = ['Customer unavailable', 'Gate locked', 'Wrong address', 'Parcel refused'];
const MAX_LENGTH = 120;

interface FailureDialogProps {
  /** The stop being reported; null closes the dialog. */
  shipment: Shipment | null;
  onCancel: () => void;
  onSave: (reason: string) => void;
}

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
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle id={titleId}>Report failed delivery</DialogTitle>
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
      <DialogContent sx={{ pt: 0 }}>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
          {shipment.trackingId} for {formatName(shipment.recipient)}
        </Typography>
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mb: 2 }}>
          {COMMON_REASONS.map((common) => (
            <Chip
              key={common}
              label={common}
              variant={reason === common ? 'filled' : 'outlined'}
              color={reason === common ? 'primary' : 'default'}
              aria-pressed={reason === common}
              onClick={() => setReason(common)}
            />
          ))}
        </Stack>
        <TextField
          label="What happened?"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={isMissing}
          helperText={
            isMissing
              ? 'Pick a reason or write one, so dispatch knows what happened.'
              : `${reason.length} of ${MAX_LENGTH} characters`
          }
          slotProps={{ htmlInput: { maxLength: MAX_LENGTH } }}
          multiline
          minRows={2}
          required
          fullWidth
          autoFocus
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" color="error">
          Save failure note
        </Button>
      </DialogActions>
    </form>
  );
}
