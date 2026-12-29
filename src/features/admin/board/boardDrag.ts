import {
  closestCenter,
  KeyboardCode,
  pointerWithin,
  rectIntersection,
  type CollisionDetection,
  type KeyboardCoordinateGetter,
} from '@dnd-kit/core';
import { stepThroughList } from '../../../lib/verticalSorting';

export type ColumnId = 'pool' | 'queue';

export const isColumnId = (id: unknown): id is ColumnId => id === 'pool' || id === 'queue';

/** The parcel being dragged and the column it would land in if it were dropped now. */
export interface DragPreview {
  trackingId: string;
  source: ColumnId;
  target: ColumnId;
  /** Place in the queue where a parcel coming from the pool was inserted. */
  queueIndex: number;
}

/**
 * Column contents while dragging, worked out from the live store lists. Nothing is copied at
 * drag start, so changes that arrive from another tab mid-drag are never overwritten.
 */
export function previewColumns(poolIds: string[], queueIds: string[], drag: DragPreview | null) {
  if (!drag || drag.source === drag.target) return { poolIds, queueIds };

  if (drag.target === 'queue') {
    const queue = queueIds.filter((id) => id !== drag.trackingId);
    queue.splice(Math.min(drag.queueIndex, queue.length), 0, drag.trackingId);
    return { poolIds: poolIds.filter((id) => id !== drag.trackingId), queueIds: queue };
  }

  return {
    poolIds: [...poolIds.filter((id) => id !== drag.trackingId), drag.trackingId].sort((a, b) =>
      a.localeCompare(b, 'en', { numeric: true }),
    ),
    queueIds: queueIds.filter((id) => id !== drag.trackingId),
  };
}

/**
 * Finds the column first, then the nearest card inside the queue. Column boxes never move or
 * resize during a drag, so a parcel cannot flicker between the two. Outside both columns
 * there is no target, and dropping there cancels the move.
 */
export const boardCollision: CollisionDetection = (args) => {
  const columns = args.droppableContainers.filter(({ id }) => isColumnId(id));
  const inColumns = { ...args, droppableContainers: columns };
  const column = args.pointerCoordinates
    ? pointerWithin(inColumns)[0]
    : rectIntersection(inColumns)[0];
  if (!column) return [];
  if (column.id === 'pool') return [column];

  const cards = args.droppableContainers.filter(
    ({ data }) => data.current?.columnId === 'queue',
  );
  const nearest = closestCenter({ ...args, droppableContainers: cards })[0];
  return nearest ? [nearest] : [column];
};

/** Left and right switch columns, up and down move within the queue. */
export const boardKeyboardCoordinates: KeyboardCoordinateGetter = (event, args) => {
  const { active, droppableRects, over, collisionRect } = args.context;
  if (event.code === KeyboardCode.Left || event.code === KeyboardCode.Right) {
    event.preventDefault();
    const target: ColumnId = event.code === KeyboardCode.Left ? 'pool' : 'queue';
    const rect = droppableRects.get(target);
    if (!rect || !collisionRect) return undefined;
    return { x: rect.left + (rect.width - collisionRect.width) / 2, y: rect.top + 16 };
  }
  const isOverPool = over ? over.id === 'pool' : active?.data.current?.columnId === 'pool';
  if (isOverPool) {
    event.preventDefault();
    return undefined;
  }
  return stepThroughList(event, args);
};
