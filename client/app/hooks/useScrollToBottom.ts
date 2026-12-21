import { useCallback, useEffect, useState, type RefObject } from "react";


export function useScrollToBottom(divRef: RefObject<HTMLDivElement | null>) {
  const [atBottom, setAtBottom] = useState<boolean>(true);

  function scrollToBottom() {
    if (divRef.current) {
      divRef.current.scrollTop = divRef.current.scrollHeight - divRef.current.clientHeight;
    }
  }

  const checkIsBottom = useCallback(() => {
    if (divRef.current) {
      const threshold = 2;
      const scrolled = divRef.current.scrollHeight - divRef.current.offsetHeight;
      const res = divRef.current && divRef.current.scrollTop <= (scrolled + threshold) && divRef.current.scrollTop >= (scrolled - threshold);
      setAtBottom(res);
    }

  }, [divRef.current]);

  useEffect(() => {
    divRef.current?.addEventListener('scroll', checkIsBottom);
    return () => {
      divRef.current?.removeEventListener('scroll', checkIsBottom);
    }
  }, [checkIsBottom])

  return { atBottom, scrollToBottom };
}
