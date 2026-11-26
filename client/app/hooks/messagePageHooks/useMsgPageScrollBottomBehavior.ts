import { useLayoutEffect, type RefObject } from "react";
import type { GetGroupData } from "../../../types/api";
import { useScrollToBottom } from "../useScrollToBottom";

export function useMsgPageScrollBottomBehavior(groupData: GetGroupData | null, initLoading: boolean, mainDivRef: RefObject<HTMLDivElement | null>) {
  const { atBottom, scrollToBottom } = useScrollToBottom(mainDivRef);
  // Scroll to Bottom after receiving data on load
  useLayoutEffect(() => {
    if (initLoading === false) {
      scrollToBottom();
    }
  }, [initLoading]);

  // Scroll To Bottom again after receiving data if user is already at the bottom
  useLayoutEffect(() => {
    if (atBottom) scrollToBottom();
  }, [groupData]);

  return { atBottom, scrollToBottom };
}