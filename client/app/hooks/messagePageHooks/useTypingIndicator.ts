import { useEffect, type RefObject } from "react";
import type { GetGroupData } from "../../../types/api";
import type { Socket } from "socket.io-client";
import type { EffectDebounce } from "~/components/helpers/Debounce";

export function useTypingIndicator(groupData: GetGroupData | null, messageValue: string, isTypingRef: RefObject<boolean>, typingDebounceRef: RefObject<EffectDebounce>, mainSocket: Socket | null) {
  // Typing Info
  useEffect(() => {
    if (!mainSocket || !groupData) return;
    if (!isTypingRef.current) {
      mainSocket.emit('group:type_start', { groupId: groupData.meta.id });
      isTypingRef.current = true;
    }

    typingDebounceRef.current.start(() => {
      mainSocket.emit('group:type_stop', { groupId: groupData.meta.id }, () => {
        isTypingRef.current = false;
      });
    })
    return () => typingDebounceRef.current.stop();
  }, [messageValue]);
}