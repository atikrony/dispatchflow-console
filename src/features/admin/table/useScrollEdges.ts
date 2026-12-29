import { useCallback, useState } from 'react';

/**
 * As wide as the visible part of the scroll container. Container query units can't be used for
 * this: they include the vertical scrollbar, so content that wide would scroll sideways.
 */
export const VISIBLE_WIDTH = 'var(--visible-width, 100%)';

/**
 * Tells whether content is hidden past the left or right edge of a scroll container, so
 * pinned columns only cast a shadow when something is actually underneath them.
 */
export function useScrollEdges() {
  const [edges, setEdges] = useState({ left: false, right: false });

  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    const update = () => {
      const left = element.scrollLeft > 0;
      const right = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
      setEdges((current) =>
        current.left === left && current.right === right ? current : { left, right },
      );
    };
    update();
    const observer = new ResizeObserver((entries) => {
      const container = entries.find(({ target }) => target === element);
      if (container) {
        element.style.setProperty('--visible-width', `${container.contentRect.width}px`);
      }
      update();
    });
    observer.observe(element);
    // The content can change width while the container stays the same.
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    element.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener('scroll', update);
    };
  }, []);

  return { ref, edges };
}
