import { useLayoutEffect, useRef, type RefObject } from 'react';

export const DROP_MS = 180;
export const DROP_EASING = 'cubic-bezier(0.2, 0, 0, 1)';

/**
 * Glides a list item from where it was released into its slot. For lists that move the item
 * itself; without this it would jump there on release.
 */
export function useDropGlide(node: RefObject<HTMLElement | null>, isDragging: boolean) {
  const releasedTop = useRef<number | null>(null);

  // Runs after every render: each pointer move renders the dragged item once.
  useLayoutEffect(() => {
    const element = node.current;
    if (!element) return;
    if (isDragging) {
      releasedTop.current = element.getBoundingClientRect().top;
      return;
    }
    if (releasedTop.current === null) return;
    const distance = releasedTop.current - element.getBoundingClientRect().top;
    releasedTop.current = null;
    if (Math.abs(distance) < 1) return;
    element.animate(
      [
        { transform: `translateY(${distance}px)`, zIndex: 1 },
        { transform: 'none', zIndex: 1 },
      ],
      { duration: DROP_MS, easing: DROP_EASING },
    );
  });
}
