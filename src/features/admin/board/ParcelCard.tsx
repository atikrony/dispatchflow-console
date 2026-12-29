import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowForward from '@mui/icons-material/ArrowForward';
import DragIndicator from '@mui/icons-material/DragIndicator';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import type { SystemStyleObject } from '@mui/system';
import type { Theme } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';
import type { ComponentPropsWithRef } from 'react';
import { TruncatedText } from '../../../components/TruncatedText';
import { formatAddress, formatName } from '../../../lib/format';
import { PriorityChip } from '../../shipments/components/PriorityChip';
import type { Shipment } from '../../shipments/types';
import type { ColumnId } from './boardDrag';

interface ParcelCardProps {
  shipment: Shipment;
  columnId: ColumnId;
  isOverlay?: boolean;
  handleProps?: ComponentPropsWithRef<'button'>;
  onMove?: () => void;
}

const ARROW_VISIBLE = { width: 30, opacity: 1 };

/** The arrow slides in on hover or keyboard focus. Touch screens have no hover, so it stays. */
const ARROW_ON_DEMAND: SystemStyleObject<Theme> = {
  '& .move-arrow': {
    width: 0,
    opacity: 0,
    flexShrink: 0,
    overflow: 'hidden',
    transition: 'width 120ms, opacity 120ms',
  },
  '&:hover .move-arrow, &:focus-within .move-arrow': ARROW_VISIBLE,
  '@media (hover: none)': { '& .move-arrow': ARROW_VISIBLE },
};

/** One parcel on the dispatch board. The arrow button does the same as dragging it across. */
export function ParcelCard({
  shipment,
  columnId,
  isOverlay = false,
  handleProps,
  onMove,
}: ParcelCardProps) {
  const { trackingId, recipient } = shipment;
  const isInPool = columnId === 'pool';
  const title = `${trackingId} ${formatName(recipient)}`;
  const moveLabel = isInPool
    ? `Assign ${trackingId} to the driver`
    : `Return ${trackingId} to the pool`;

  return (
    <Paper
      elevation={isOverlay ? 8 : 1}
      sx={[
        {
          display: 'flex',
          alignItems: 'center',
          height: 57,
          pl: 0.5,
          pr: 1.5,
          cursor: isOverlay ? 'grabbing' : 'grab',
          userSelect: 'none',
          WebkitTouchCallout: 'none',
          '&:hover': { boxShadow: isOverlay ? 8 : 3 },
        },
        // Shadows don't show on dark surfaces, so an edge separates the card instead.
        (theme) =>
          theme.applyStyles('dark', {
            border: `1px solid ${(theme.vars ?? theme).palette.divider}`,
          }),
        ARROW_ON_DEMAND,
      ]}
    >
      <ButtonBase
        {...handleProps}
        aria-label={`Move ${trackingId}, ${formatName(recipient)}`}
        sx={{
          alignSelf: 'stretch',
          width: 34,
          mr: 0.25,
          flexShrink: 0,
          color: 'text.secondary',
          cursor: 'inherit',
        }}
      >
        <DragIndicator sx={{ fontSize: 21 }} />
      </ButtonBase>
      <Box sx={{ flex: 1, minWidth: 0, pr: 1 }}>
        <TruncatedText variant="subtitle2" component="h4">
          {isInPool ? title : `${title} • ${shipment.status}`}
        </TruncatedText>
        <TruncatedText variant="body2" color="textSecondary">
          {formatAddress(recipient.address)}
        </TruncatedText>
      </Box>
      {isInPool && <PriorityChip priority={shipment.priority} />}
      <Box className="move-arrow">
        <Tooltip title={moveLabel}>
          <IconButton aria-label={moveLabel} onClick={onMove} size="small" color="primary">
            {isInPool ? <ArrowForward fontSize="small" /> : <ArrowBack fontSize="small" />}
          </IconButton>
        </Tooltip>
      </Box>
    </Paper>
  );
}
