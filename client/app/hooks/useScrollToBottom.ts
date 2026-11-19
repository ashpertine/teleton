import { useCallback, useEffect, useState, type RefObject } from "react";


export function useScrollToBottom(divRef: RefObject<HTMLDivElement | null>) {
  const [atBottom, setAtBottom] = useState(false);

  function scrollToBottom() {
    if (divRef.current)
      divRef.current.scrollTop = divRef.current.scrollHeight;
  }
  
  const checkIsBottom = useCallback(() => {
    if (divRef.current) {
      setAtBottom(divRef.current && divRef.current.scrollTop === (divRef.current.scrollHeight - divRef.current.offsetHeight));
    }
  }, [divRef.current]);

  useEffect(() => {
    divRef.current?.addEventListener('scroll', checkIsBottom);
    return () => {
      divRef.current?.removeEventListener('scroll', checkIsBottom);
    }
  }, [checkIsBottom])

  return {atBottom, scrollToBottom};
}