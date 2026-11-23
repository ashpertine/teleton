import { useLayoutEffect, useRef, type RefObject } from "react";

export type PreviousScrollMeta = {
  height: number, // scrollHeight
  offset: number, // offsetTop
}

// TODO: complete this function
export function useActionOnScrollTop(
  mainDivRef: RefObject<HTMLDivElement | null>,
  divRef: RefObject<HTMLDivElement | null>,
  previousScroll: RefObject<PreviousScrollMeta | null>, // scroll metadata from the previous render for preserving scroll position
  isLoadingRef: RefObject<boolean>,
  data: unknown[]| undefined,
  callback: (...args: unknown[]) => Promise<unknown>
) {
  const callbackRef = useRef(callback);

  useLayoutEffect(() => {
    callbackRef.current = callback;
  });

  useLayoutEffect(() => {
    const el = divRef.current;
    const mainDiv = mainDivRef.current;
    if (!el || !mainDiv) return;

    const observer = new IntersectionObserver(async (entries: IntersectionObserverEntry[], observer) => {
      for (const entry of entries) {
        if (isLoadingRef.current) continue;
        if (!entry.isIntersecting) continue;
        isLoadingRef.current = true;
        previousScroll.current = { height: mainDiv.scrollHeight, offset: mainDiv.offsetTop };
        await callbackRef.current();
        isLoadingRef.current = false;
      }
    });

    observer.observe(el);

    return () => observer.disconnect();
  }, [data]);

   useLayoutEffect(() => {
      if(!previousScroll.current || !mainDivRef.current) return;
      
      mainDivRef.current.scrollTop = mainDivRef.current.scrollHeight - (previousScroll.current.height + previousScroll.current.offset);
      previousScroll.current = null;
    }, [data]
  )
}