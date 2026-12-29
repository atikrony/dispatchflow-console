import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Box from '@mui/material/Box';
import { memo } from 'react';
import { useAppSelector } from '../../../app/hooks';
import { selectShipmentById } from '../../shipments/selectors';
import type { ColumnId } from './boardDrag';
import { ParcelCard } from './ParcelCard';

interface SortableParcelProps {
  trackingId: string;
  columnId: ColumnId;
  position?: number;
  onMove: (trackingId: string, from: ColumnId) => void;
}

export const SortableParcel = memo(function SortableParcel({
  trackingId,
  columnId,
  position,
  onMove,
}: SortableParcelProps) {
  const shipment = useAppSelector((state) => selectShipmentById(state, trackingId));
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: trackingId, data: { columnId } });

  if (!shipment) return null;

  // The whole card can be dragged with a mouse or a long press; the keyboard uses the handle.
  const { onKeyDown, ...pointerListeners } = listeners ?? {};

  return (
    <Box
      component="li"
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      sx={{ opacity: isDragging ? 0.4 : 1, touchAction: 'manipulation' }}
      {...pointerListeners}
    >
      <ParcelCard
        shipment={shipment}
        columnId={columnId}
        position={position}
        onMove={() => onMove(trackingId, columnId)}
        handleProps={{
          ...attributes,
          ref: setActivatorNodeRef,
          onKeyDown: onKeyDown as React.KeyboardEventHandler<HTMLButtonElement> | undefined,
        }}
      />
    </Box>
  );
});
