import {
  DndContext,
  DragOverlay,
  getClientRect,
  KeyboardSensor,
  MeasuringStrategy,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type MeasuringConfiguration,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import Grid from '@mui/material/Grid';
import { useCallback, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { useNotify } from '../../../components/notifications/notifyContext';
import {
  selectDriver,
  selectPoolIds,
  selectQueueIds,
  selectShipmentById,
  selectStatusCounts,
} from '../../shipments/selectors';
import {
  routeReordered,
  shipmentAssigned,
  shipmentUnassigned,
} from '../../shipments/shipmentsSlice';
import {
  boardCollision,
  boardKeyboardCoordinates,
  isColumnId,
  previewColumns,
  type ColumnId,
  type DragPreview,
} from './boardDrag';
import { BoardColumn } from './BoardColumn';
import { ParcelCard } from './ParcelCard';
import { SortableParcel } from './SortableParcel';

/**
 * dnd-kit measures the dragged card once, when it appears, and adds the pointer's movement to
 * that. On a slow device the pointer has already moved by then, so the distance would count
 * twice and the parcel would land too far down. The card's wrapper, measured without its
 * translation, is always where the drag started.
 */
const MEASURING: MeasuringConfiguration = {
  droppable: { strategy: MeasuringStrategy.Always },
  dragOverlay: {
    measure: (card) => getClientRect(card.parentElement ?? card, { ignoreTransform: true }),
  },
};

/** The pool is always sorted by tracking id, so its cards don't make room for a dragged one. */
const keepInPlace = () => null;

export function DispatchBoard() {
  const dispatch = useAppDispatch();
  const notify = useNotify();
  const driver = useAppSelector(selectDriver);
  const counts = useAppSelector(selectStatusCounts);
  const storedPoolIds = useAppSelector(selectPoolIds);
  const storedQueueIds = useAppSelector(selectQueueIds);
  const [drag, setDrag] = useState<DragPreview | null>(null);
  const draggedShipment = useAppSelector((state) =>
    drag ? selectShipmentById(state, drag.trackingId) : undefined,
  );

  const { poolIds, queueIds } = previewColumns(storedPoolIds, storedQueueIds, drag);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: boardKeyboardCoordinates }),
  );

  const columnOf = (id: string): ColumnId | null => {
    if (isColumnId(id)) return id;
    if (queueIds.includes(id)) return 'queue';
    return poolIds.includes(id) ? 'pool' : null;
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    const trackingId = String(active.id);
    const source: ColumnId = storedQueueIds.includes(trackingId) ? 'queue' : 'pool';
    setDrag({ trackingId, source, target: source, queueIndex: 0 });
  };

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!drag) return;
    const target = over ? columnOf(String(over.id)) : drag.source;
    if (!target || target === drag.target) return;

    let queueIndex = storedQueueIds.length;
    if (over && target === 'queue' && !isColumnId(over.id)) {
      const draggedTop = active.rect.current.translated?.top ?? 0;
      const isBelow = draggedTop > over.rect.top + over.rect.height / 2;
      queueIndex = storedQueueIds.indexOf(String(over.id)) + (isBelow ? 1 : 0);
    }
    setDrag({ ...drag, target, queueIndex });
  };

  const handleDragEnd = ({ over }: DragEndEvent) => {
    setDrag(null);
    if (!drag || !over) return;
    const { trackingId, source, target } = drag;

    // Another tab changed this parcel mid-drag, for example the driver delivered it.
    const storedSourceIds = source === 'queue' ? storedQueueIds : storedPoolIds;
    if (!storedSourceIds.includes(trackingId)) return;

    if (target === 'pool') {
      if (source === 'queue') dispatch(shipmentUnassigned(trackingId));
      return;
    }

    const from = queueIds.indexOf(trackingId);
    const overIndex = queueIds.indexOf(String(over.id));
    const to = overIndex === -1 ? from : overIndex;
    if (source === 'pool') {
      dispatch(shipmentAssigned({ trackingId, index: to }));
    } else if (from !== -1 && from !== to) {
      dispatch(
        routeReordered({ driverId: driver.id, orderedIds: arrayMove(queueIds, from, to) }),
      );
    }
  };

  const handleMove = useCallback(
    (trackingId: string, from: ColumnId) => {
      if (from === 'pool') {
        dispatch(shipmentAssigned({ trackingId }));
        notify({ message: `${trackingId} assigned to ${driver.email}` });
      } else {
        dispatch(shipmentUnassigned(trackingId));
        notify({ message: `${trackingId} returned to the pool` });
      }
    },
    [dispatch, notify, driver.email],
  );

  const describe = (overId: string | number | undefined) => {
    const column = overId === undefined ? null : columnOf(String(overId));
    if (!column) return null;
    if (column === 'pool') return 'the unassigned pool';
    const index = queueIds.indexOf(String(overId));
    return `the driver queue${index === -1 ? '' : `, position ${index + 1}`}`;
  };
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${active.id}.`,
    onDragOver: ({ active, over }) =>
      `${active.id} is over ${describe(over?.id) ?? 'no column'}.`,
    onDragEnd: ({ active, over }) => {
      const place = describe(over?.id);
      return place ? `${active.id} dropped in ${place}.` : `${active.id} was not moved.`;
    },
    onDragCancel: ({ active }) => `Move cancelled. ${active.id} is back where it was.`,
  };

  const finishedSummary = `${counts.Delivered} delivered, ${counts.Failed} failed`;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={boardCollision}
      measuring={MEASURING}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDrag(null)}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            'Press space to pick up a parcel. Right arrow moves it to the driver queue, left arrow to the pool, up and down change its place in the queue. Press space to drop it or escape to cancel.',
        },
      }}
    >
      <Grid container spacing={2}>
        <BoardColumn
          id="pool"
          title="Unassigned shipments pool"
          subtitle="Waiting for a driver"
          count={poolIds.length}
          emptyText="Every parcel has a driver. Drag one back here to unassign it."
          isTarget={drag?.source === 'queue' && drag.target === 'pool'}
          isDragActive={drag !== null}
        >
          <SortableContext items={poolIds} strategy={keepInPlace}>
            {poolIds.map((id) => (
              <SortableParcel key={id} trackingId={id} columnId="pool" onMove={handleMove} />
            ))}
          </SortableContext>
        </BoardColumn>

        <BoardColumn
          id="queue"
          title="Active driver queue"
          subtitle={`${driver.email} (${finishedSummary})`}
          count={queueIds.length}
          emptyText="No parcels out for delivery. Drag one here from the pool to assign it."
          isTarget={drag?.target === 'queue'}
          isDragActive={drag !== null}
        >
          <SortableContext items={queueIds} strategy={verticalListSortingStrategy}>
            {queueIds.map((id, index) => (
              <SortableParcel
                key={id}
                trackingId={id}
                columnId="queue"
                position={index + 1}
                onMove={handleMove}
              />
            ))}
          </SortableContext>
        </BoardColumn>
      </Grid>

      <DragOverlay>
        {drag && draggedShipment && (
          <ParcelCard shipment={draggedShipment} columnId={drag.target} isOverlay />
        )}
      </DragOverlay>
    </DndContext>
  );
}
