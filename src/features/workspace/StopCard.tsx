import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import ExpandMore from '@mui/icons-material/ExpandMore';
import HighlightOff from '@mui/icons-material/HighlightOff';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import Replay from '@mui/icons-material/Replay';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useId, useState, type ReactNode } from 'react';
import { TruncatedText } from '../../components/TruncatedText';
import { formatAddress, formatMoney, formatName } from '../../lib/format';
import { ManifestTable } from '../shipments/components/ManifestTable';
import { PriorityChip } from '../shipments/components/PriorityChip';
import { StatusChip } from '../shipments/components/StatusChip';
import type { Shipment } from '../shipments/types';

interface StopCardProps {
  shipment: Shipment;
  /** Drag handle; only stops that can still be moved have one. */
  handle?: ReactNode;
  isDragging?: boolean;
  onDeliver: () => void;
  onFail: () => void;
  onReopen: () => void;
}

const COD_LABEL = {
  Unassigned: 'COD',
  'Out for Delivery': 'Collect',
  Delivered: 'Collected',
  Failed: 'Not collected',
} as const;

export function StopCard({
  shipment,
  handle,
  isDragging = false,
  onDeliver,
  onFail,
  onReopen,
}: StopCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const manifestId = useId();
  const { recipient, status, trackingId } = shipment;
  const name = formatName(recipient);
  const isActive = status === 'Out for Delivery';

  return (
    <Paper
      variant={isDragging ? 'elevation' : 'outlined'}
      elevation={isDragging ? 8 : 0}
      component="article"
      aria-label={`${trackingId}, ${name}`}
      sx={{
        display: 'flex',
        minWidth: 0,
        border: '1px solid',
        borderColor: isDragging ? 'primary.main' : 'divider',
      }}
    >
      {handle}
      <Box sx={{ flex: 1, minWidth: 0, p: { xs: 1.5, sm: 2 }, pl: handle ? 0 : undefined }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) auto' },
            gap: { xs: 1.5, md: 3 },
            alignItems: 'center',
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" sx={{ alignItems: 'baseline', gap: 1.5 }}>
              <TruncatedText variant="h3" component="h3">
                {name}
              </TruncatedText>
              <Typography variant="body2" color="textSecondary" noWrap sx={{ flexShrink: 0 }}>
                {trackingId}
              </Typography>
            </Stack>
            <TruncatedText variant="body1">{formatAddress(recipient.address)}</TruncatedText>
            <Stack
              direction="row"
              sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 2, rowGap: 0.25 }}
            >
              <Link
                href={`tel:${recipient.phone.replace(/[^+\d]/g, '')}`}
                variant="body2"
                aria-label={`Call ${name} on ${recipient.phone}`}
                sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
              >
                <PhoneOutlined fontSize="inherit" />
                {recipient.phone}
              </Link>
              <TruncatedText variant="body2" color="textSecondary">
                {recipient.company}
              </TruncatedText>
            </Stack>
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.75, mt: 1 }}>
              <PriorityChip priority={shipment.priority} />
              <StatusChip status={status} note={shipment.driverNote} />
            </Stack>
          </Box>

          <Stack
            sx={{
              gap: 1,
              alignItems: { xs: 'stretch', md: 'flex-end' },
            }}
          >
            <Typography component="p" sx={{ typography: 'h2' }}>
              <Typography component="span" variant="body2" color="textSecondary" sx={{ mr: 1 }}>
                {COD_LABEL[status]}
              </Typography>
              {formatMoney(shipment.codAmount)}
            </Typography>
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
              <Button
                color="inherit"
                onClick={() => setIsExpanded((expanded) => !expanded)}
                aria-expanded={isExpanded}
                aria-controls={manifestId}
                endIcon={
                  <ExpandMore
                    sx={{
                      transform: isExpanded ? 'rotate(180deg)' : 'none',
                      transition: 'transform 150ms',
                    }}
                  />
                }
              >
                Manifest ({shipment.items.length})
              </Button>
              {isActive ? (
                <>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<HighlightOff />}
                    onClick={onFail}
                    sx={{ flexGrow: { xs: 1, md: 0 } }}
                  >
                    Mark failed
                  </Button>
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<CheckCircleOutlined />}
                    onClick={onDeliver}
                    sx={{ flexGrow: { xs: 1, md: 0 } }}
                  >
                    Mark delivered
                  </Button>
                </>
              ) : (
                <Button color="primary" startIcon={<Replay />} onClick={onReopen}>
                  Put back on route
                </Button>
              )}
            </Stack>
          </Stack>
        </Box>

        <Collapse in={isExpanded} id={manifestId} unmountOnExit>
          <Box sx={{ pt: 1.5 }}>
            <ManifestTable shipment={shipment} />
          </Box>
        </Collapse>
      </Box>
    </Paper>
  );
}
