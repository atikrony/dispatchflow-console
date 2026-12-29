import { useCallback, useState } from 'react';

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
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener('scroll', update);
    };
  }, []);

  return { ref, edges };
}
