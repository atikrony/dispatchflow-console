import {
  KeyboardCode,
  type Active,
  type CollisionDetection,
  type KeyboardCoordinateGetter,
  type UniqueIdentifier,
} from '@dnd-kit/core';

const itemsAround = (active: Active): UniqueIdentifier[] =>
  active.data.current?.sortable?.items ?? [];

/**
 * Finds where a dragged item would land from its leading edge: the bottom edge on the way down,
 * the top edge on the way up. A neighbour gives way once that edge passes its middle.
 *
 * dnd-kit's closestCenter compares middles instead. In a list that keeps items inside its
 * bounds, the middle of a tall item never gets close enough to a short first or last item.
 */
export const leadingEdgeCollision: CollisionDetection = ({
  active,
  collisionRect,
  droppableRects,
}) => {
  const items = itemsAround(active);
  const start = droppableRects.get(active.id);
  if (!start) return [];

  const isMovingDown = collisionRect.top > start.top;
  const from = items.indexOf(active.id);
  const neighbours = isMovingDown ? items.slice(from + 1) : items.slice(0, from).reverse();
  let landing = active.id;

  for (const id of neighbours) {
    const rect = droppableRects.get(id);
    if (!rect) break;
    const middle = rect.top + rect.height / 2;
    const hasPassed = isMovingDown ? collisionRect.bottom > middle : collisionRect.top < middle;
    if (!hasPassed) break;
    landing = id;
  }
  return [{ id: landing }];
};

/**
 * Moves the dragged item exactly one place per arrow press, to the edge it would rest against
 * after the drop. dnd-kit's own getter skips places when item heights differ.
 */
export const stepThroughList: KeyboardCoordinateGetter = (event, { context }) => {
  const step = event.code === KeyboardCode.Down ? 1 : event.code === KeyboardCode.Up ? -1 : 0;
  const { active, over, droppableRects, collisionRect } = context;
  if (step === 0 || !active || !collisionRect) return undefined;
  event.preventDefault();

  const items = itemsAround(active);
  const from = items.indexOf(active.id);
  const to = items.indexOf(over?.id ?? active.id) + step;
  const rect = items[to] === undefined ? undefined : droppableRects.get(items[to]);
  if (!rect) return undefined;

  return {
    x: collisionRect.left,
    y: to > from ? rect.bottom - collisionRect.height : rect.top,
  };
};
