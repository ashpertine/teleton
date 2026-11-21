import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";


// TODO: complete this function
export function useActionOnScrollTop(
  mainDiv: RefObject<HTMLDivElement | null>,
  divRef: RefObject<HTMLDivElement | null>,
  isLoading: boolean,
  callback: (...args: unknown[]) => Promise<unknown>
) {
  const callbackRef = useRef(callback);

  useLayoutEffect(() => {
    callbackRef.current = callback;
  });

  useLayoutEffect(() => {
    const el = divRef!.current;
    if (!el) return;

    const observer = new IntersectionObserver(async (entries: IntersectionObserverEntry[], observer) => {
      for (const entry of entries) {
        if (isLoading) continue;
        if (!entry.isIntersecting) continue;
        isLoading = true;
        await callbackRef.current();
        isLoading = false;
      }
    });

    observer.observe(el);

    return () => observer.disconnect();
  }, [divRef.current]);
}
