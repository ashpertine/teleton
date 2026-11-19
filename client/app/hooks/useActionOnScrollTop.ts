import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";


// TODO: complete this function
export function useActionOnScrollTop(divRef: RefObject<HTMLDivElement | null>, callback: (...args: unknown[]) => Promise<unknown>) {
  const observerRef = useRef(new IntersectionObserver((entires: IntersectionObserverEntry[], observer) => {

  }));
  const callbackRef = useRef(callback);

  useLayoutEffect(() => {
    callbackRef.current = callback;
  });
  
  useEffect(() => {
    observerRef.current.observe(divRef!.current!);

    return () => observerRef.current.disconnect();
  })
}