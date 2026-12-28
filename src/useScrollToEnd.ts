import { useLayoutEffect, useRef } from 'react';

/** Keeps a sideways-scrolling chart at its newest entry whenever `key` or the available width changes. */
export function useScrollToEnd(key: string) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const scrollToEnd = () => { element.scrollLeft = element.scrollWidth; };
    scrollToEnd();
    const observer = new ResizeObserver(scrollToEnd);
    observer.observe(element);
    return () => observer.disconnect();
  }, [key]);
  return ref;
}
