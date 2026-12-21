import { useLayoutEffect, useRef, type RefObject } from "react";

export type PreviousScrollMeta = {
  scrollTop: number,
  height: number,
}

export function useActionOnScrollTop(
  data: unknown[]| undefined,
  mainDivRef: RefObject<HTMLDivElement | null>,
  divRef: RefObject<HTMLDivElement | null>,
  previousScroll: RefObject<PreviousScrollMeta | null>, // scroll metadata from the previous render for preserving scroll position
  isLoadingRef: RefObject<boolean>,
  canLoadMore: boolean,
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
        if (isLoadingRef.current || !canLoadMore) continue;
        if (!entry.isIntersecting) continue;
        isLoadingRef.current = true;
        previousScroll.current = { scrollTop: mainDiv.scrollTop, height: mainDiv.scrollHeight };
        await callbackRef.current();
        isLoadingRef.current = false;
      }
    });

    observer.observe(el);

    return () => observer.disconnect();
  }, [data]); 

  useLayoutEffect(() => {
    if(!previousScroll.current || !mainDivRef.current) return;

    mainDivRef.current.scrollTop = previousScroll.current.scrollTop + (mainDivRef.current.scrollHeight - previousScroll.current.height);
    previousScroll.current = null;
  }, [data]);
}