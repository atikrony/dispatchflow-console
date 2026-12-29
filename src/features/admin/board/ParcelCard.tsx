import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowForward from '@mui/icons-material/ArrowForward';
import DragIndicator from '@mui/icons-material/DragIndicator';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import type { ComponentPropsWithRef } from 'react';
import { TruncatedText } from '../../../components/TruncatedText';
import { formatAddress, formatMoney, formatName } from '../../../lib/format';
import { PriorityChip } from '../../shipments/components/PriorityChip';
import type { Shipment } from '../../shipments/types';
import type { ColumnId } from './boardDrag';

interface ParcelCardProps {
  shipment: Shipment;
  columnId: ColumnId;
  /** 1-based place on the route, shown in the queue. */
  position?: number;
  isOverlay?: boolean;
  handleProps?: ComponentPropsWithRef<'button'>;
  onMove?: () => void;
}

/** One parcel on the dispatch board. The arrow button does the same as dragging it across. */
export function ParcelCard({
  shipment,
  columnId,
  position,
  isOverlay = false,
  handleProps,
  onMove,
}: ParcelCardProps) {
  const { trackingId, recipient } = shipment;
  const isInPool = columnId === 'pool';
  const moveLabel = isInPool
    ? `Assign ${trackingId} to the driver`
    : `Return ${trackingId} to the pool`;

  return (
    <Paper
      variant={isOverlay ? 'elevation' : 'outlined'}
      elevation={isOverlay ? 8 : 0}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        pr: 0.5,
        height: { xs: 96, sm: 64 },
        border: '1px solid',
        borderColor: isOverlay ? 'primary.main' : 'divider',
        cursor: isOverlay ? 'grabbing' : 'grab',
        userSelect: 'none',
        WebkitTouchCallout: 'none',
        '&:hover': { borderColor: 'primary.main' },
      }}
    >
      <ButtonBase
        {...handleProps}
        aria-label={`Move ${trackingId}, ${formatName(recipient)}`}
        sx={{
          alignSelf: 'stretch',
          width: 32,
          flexShrink: 0,
          color: 'text.secondary',
          cursor: 'inherit',
        }}
      >
        <DragIndicator fontSize="small" />
      </ButtonBase>
      {position !== undefined && (
        <Box
          aria-hidden
          sx={{
            display: 'grid',
            placeItems: 'center',
            width: 28,
            height: 28,
            flexShrink: 0,
            borderRadius: '50%',
            bgcolor: 'sign.panel',
            color: '#fff',
            typography: 'subtitle2',
          }}
        >
          {position}
        </Box>
      )}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { sm: 'center' },
          gap: { xs: 0.25, sm: 1 },
        }}
      >
        <Box sx={{ flex: { sm: 1 }, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography variant="body2" color="textSecondary" sx={{ flexShrink: 0 }}>
              {trackingId}
            </Typography>
            <TruncatedText variant="h3" component="h4">
              {formatName(recipient)}
            </TruncatedText>
          </Box>
          <TruncatedText variant="body2" color="textSecondary">
            {formatAddress(recipient.address)}
          </TruncatedText>
        </Box>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'row-reverse', sm: 'row' },
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: 1,
            flexShrink: 0,
          }}
        >
          <Typography variant="subtitle2" sx={{ display: { md: 'none', lg: 'block' } }}>
            {formatMoney(shipment.codAmount)}
          </Typography>
          <PriorityChip priority={shipment.priority} />
        </Box>
      </Box>
      <Tooltip title={moveLabel}>
        <IconButton aria-label={moveLabel} onClick={onMove} size="small" color="primary">
          {isInPool ? <ArrowForward /> : <ArrowBack />}
        </IconButton>
      </Tooltip>
    </Paper>
  );
}
