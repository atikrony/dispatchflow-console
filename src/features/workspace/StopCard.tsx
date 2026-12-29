import ExpandMore from '@mui/icons-material/ExpandMore';
import Replay from '@mui/icons-material/Replay';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useId, useState, type ReactNode } from 'react';
import { TruncatedText } from '../../components/TruncatedText';
import { formatAddress, formatMoney, formatName } from '../../lib/format';
import { CodAmount } from '../shipments/components/CodAmount';
import { ManifestTable } from '../shipments/components/ManifestTable';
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

/** White numbers stay readable on these in light and dark mode. */
const MARKER_COLOR = { green: '#16A34A', red: '#DC2626' };

const HANDLE_WIDTH = { xs: 32, sm: 44 };
const BUTTON_HEIGHT = { xs: 38, md: 31 };

/** A finished stop is tinted by its outcome; one still to visit is a plain card. */
const outcomeOf = ({ status, codAmount, driverNote }: Shipment) => {
  if (status === 'Delivered') {
    return {
      tint: 'green',
      summary: `Delivered ✓ • COD Collected (${formatMoney(codAmount)})`,
    } as const;
  }
  if (status === 'Failed') return { tint: 'red', summary: `Failed ✕ • ${driverNote}` } as const;
  return null;
};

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
  const { recipient, status, trackingId, priority, routeOrder } = shipment;
  const name = formatName(recipient);
  const outcome = outcomeOf(shipment);

  return (
    <Paper
      variant="outlined"
      component="article"
      aria-label={`${trackingId}, ${name}`}
      sx={{
        overflow: 'hidden',
        boxShadow: isDragging ? 8 : '0 1px 2px rgb(0 0 0 / 0.05)',
        borderColor: isDragging ? 'primary.main' : 'divider',
        ...(outcome && {
          bgcolor: `tint.${outcome.tint}.surface`,
          borderColor: `tint.${outcome.tint}.edge`,
          borderLeftWidth: 4,
        }),
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: { xs: 'wrap', md: 'nowrap' },
          alignItems: 'center',
          columnGap: 1.75,
          rowGap: 1.25,
          minHeight: 70,
          py: 1.25,
          pr: 1.75,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', flex: '1 1 0', minWidth: { xs: '100%', md: 0 } }}>
          <Box
            sx={{
              width: HANDLE_WIDTH,
              flexShrink: 0,
              alignSelf: 'stretch',
              display: 'grid',
              // The coloured edge of a finished stop is 3px wider than a plain border.
              ml: outcome ? '-3px' : 0,
            }}
          >
            {handle}
          </Box>
          <Box
            aria-hidden
            sx={{
              display: 'grid',
              placeItems: 'center',
              width: 28,
              height: 28,
              flexShrink: 0,
              mr: { xs: 1.25, sm: 1.75 },
              borderRadius: '50%',
              bgcolor: outcome ? MARKER_COLOR[outcome.tint] : 'brand.main',
              color: '#fff',
              fontSize: '0.75rem',
              fontWeight: 500,
            }}
          >
            {routeOrder}
          </Box>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Stack
              direction="row"
              sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 1.25, rowGap: 0.25 }}
            >
              <TruncatedText variant="subtitle2" component="h3" sx={{ maxWidth: '100%' }}>
                {`${trackingId} • ${name}`}
              </TruncatedText>
              {outcome ? (
                <StatusChip status={status} />
              ) : (
                <>
                  <Chip
                    size="small"
                    variant="outlined"
                    label={priority}
                    sx={{ height: 21, bgcolor: 'background.default', borderColor: 'divider' }}
                  />
                  <Typography variant="subtitle2" component="p">
                    COD: <CodAmount shipment={shipment} />
                  </Typography>
                </>
              )}
            </Stack>
            <Stack
              direction="row"
              sx={{
                flexWrap: { xs: 'wrap', sm: 'nowrap' },
                columnGap: 0.5,
                mt: 0.25,
                color: 'text.secondary',
                typography: 'body2',
              }}
            >
              <TruncatedText>{formatAddress(recipient.address)}</TruncatedText>
              {!outcome && (
                <Box component="span" sx={{ flexShrink: 0 }}>
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                    •{' '}
                  </Box>
                  Phone:{' '}
                  <Link
                    href={`tel:${recipient.phone.replace(/[^+\d]/g, '')}`}
                    color="inherit"
                    underline="hover"
                    aria-label={`Call ${name} on ${recipient.phone}`}
                  >
                    {recipient.phone}
                  </Link>
                </Box>
              )}
            </Stack>
          </Box>
        </Box>

        <Stack
          direction="row"
          sx={{
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 1.25,
            ml: 'auto',
            pl: { xs: 1.75, md: 0 },
            minWidth: 0,
          }}
        >
          {outcome && (
            <Typography
              variant="body2"
              sx={{ fontWeight: 500, color: `tint.${outcome.tint}.text`, overflowWrap: 'anywhere' }}
            >
              {outcome.summary}
            </Typography>
          )}
          <Button
            variant="outlined"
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
            sx={{ height: BUTTON_HEIGHT, px: 1.25, bgcolor: 'background.paper', borderColor: 'divider' }}
          >
            Manifest ({shipment.items.length})
          </Button>
          {outcome ? (
            <Tooltip title="Put back on route">
              <IconButton size="small" aria-label="Put back on route" onClick={onReopen}>
                <Replay fontSize="small" />
              </IconButton>
            </Tooltip>
          ) : (
            <>
              <Button
                variant="contained"
                color="success"
                onClick={onDeliver}
                sx={{ height: BUTTON_HEIGHT, px: 1.75 }}
              >
                Deliver
              </Button>
              <Button
                variant="outlined"
                color="error"
                onClick={onFail}
                sx={{
                  height: BUTTON_HEIGHT,
                  minWidth: 0,
                  px: 1.75,
                  bgcolor: 'background.paper',
                  borderColor: 'error.main',
                }}
              >
                Fail
              </Button>
            </>
          )}
        </Stack>
      </Box>

      <Collapse in={isExpanded} id={manifestId} unmountOnExit>
        <Box
          sx={{
            pl: { xs: 1.75, sm: 10.25 },
            pr: 1.75,
            py: 1.75,
            borderTop: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.default',
          }}
        >
          <ManifestTable shipment={shipment} />
        </Box>
      </Collapse>
    </Paper>
  );
}
