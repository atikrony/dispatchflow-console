import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from '@dnd-kit/core';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import DragIndicator from '@mui/icons-material/DragIndicator';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { memo } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { formatName } from '../../lib/format';
import { leadingEdgeCollision, stepThroughList } from '../../lib/verticalSorting';
import { selectShipmentById } from '../shipments/selectors';
import { routeReordered } from '../shipments/shipmentsSlice';
import { RouteLine, RouteStop } from './RouteStop';
import { StopCard } from './StopCard';
import type { StopActions } from './useStopActions';

interface ActiveRouteProps {
  driverId: string;
  stopIds: string[];
  actions: StopActions;
}

const MODIFIERS = [restrictToVerticalAxis, restrictToParentElement];

/** The stops still to visit. Dragging one rewrites routeOrder for the whole route. */
export function ActiveRoute({ driverId, stopIds, actions }: ActiveRouteProps) {
  const dispatch = useAppDispatch();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: stepThroughList }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || over.id === active.id) return;
    const from = stopIds.indexOf(String(active.id));
    const to = stopIds.indexOf(String(over.id));
    if (from === -1 || to === -1) return;
    dispatch(routeReordered({ driverId, orderedIds: arrayMove(stopIds, from, to) }));
  };

  const position = (id: string | number) =>
    `position ${stopIds.indexOf(String(id)) + 1} of ${stopIds.length}`;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${active.id} from ${position(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${active.id} is over ${position(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `${active.id} dropped at ${position(over.id)}.` : `${active.id} was not moved.`,
    onDragCancel: ({ active }) => `Move cancelled. ${active.id} is back where it was.`,
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={leadingEdgeCollision}
      modifiers={MODIFIERS}
      onDragEnd={handleDragEnd}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            'Press space to pick up a stop, use the up and down arrows to move it, and press space again to drop it. Press escape to cancel.',
        },
      }}
    >
      <SortableContext items={stopIds} strategy={verticalListSortingStrategy}>
        <RouteLine label="Stops still to visit">
          {stopIds.map((id, index) => (
            <SortableStop key={id} trackingId={id} isNext={index === 0} actions={actions} />
          ))}
        </RouteLine>
      </SortableContext>
    </DndContext>
  );
}

const SortableStop = memo(function SortableStop({
  trackingId,
  isNext,
  actions,
}: {
  trackingId: string;
  isNext: boolean;
  actions: StopActions;
}) {
  const shipment = useAppSelector((state) => selectShipmentById(state, trackingId));
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: trackingId });

  if (!shipment) return null;

  return (
    <Box
      component="li"
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      sx={{ position: 'relative', zIndex: isDragging ? 1 : 'auto' }}
    >
      <RouteStop status={shipment.status} position={shipment.routeOrder} isNext={isNext}>
        <StopCard
          shipment={shipment}
          isDragging={isDragging}
          onDeliver={() => actions.deliver(trackingId)}
          onFail={() => actions.fail(trackingId)}
          onReopen={() => actions.reopen(trackingId)}
          handle={
            <ButtonBase
              ref={setActivatorNodeRef}
              {...attributes}
              {...listeners}
              aria-label={`Move ${trackingId}, ${formatName(shipment.recipient)}, stop ${shipment.routeOrder}`}
              sx={{
                width: { xs: 36, sm: 44 },
                flexShrink: 0,
                color: 'text.secondary',
                cursor: isDragging ? 'grabbing' : 'grab',
                touchAction: 'none',
                borderRadius: 1,
                '&:hover': { color: 'text.primary', bgcolor: 'action.hover' },
              }}
            >
              <DragIndicator />
            </ButtonBase>
          }
        />
      </RouteStop>
    </Box>
  );
});
