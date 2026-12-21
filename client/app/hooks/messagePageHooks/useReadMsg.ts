import { useLayoutEffect, type RefObject } from "react";
import type { GetGroupData } from "../../../types/api";
import type { Socket } from "socket.io-client";
import { useOutletContext } from "react-router";
import type { UserContext } from "~/routes/routeGuards/common";

export function useReadMsg(groupData: GetGroupData | null, msgsToReadRef: RefObject<Set<number>>, mainDivRef: RefObject<HTMLDivElement | null>, mainSocket: Socket | null) {
  const { user } = useOutletContext<UserContext>();
  useLayoutEffect(() => {
    if (!groupData || !mainDivRef.current || !mainSocket) return;
    const observer = new IntersectionObserver((entries) => {
      if (!mainSocket) return;
      for (const entry of entries) {
        const intersect = entry.isIntersecting;
        const msgIdStr = (entry.target as HTMLElement).dataset.msgId;
        if (!msgIdStr) continue;

        const msgId = Number(msgIdStr);
        console.log(groupData.messageData.messages.find(_ => _.message.id === msgId)?.reads);
        if (intersect &&
          (groupData.messageData.messages.find(_ => _.message.id === msgId)?.reads.every(read => read.readByUserId !== user?.id) ?? false)) {
          msgsToReadRef.current.add(msgId);
        }
        else {
          msgsToReadRef.current.delete(msgId);
        }
      }

      if (msgsToReadRef.current.size > 0) {
        console.log(Array.from(msgsToReadRef.current));
        mainSocket.emit("group:read_msg", { groupId: groupData.meta.id, messageIds: Array.from(msgsToReadRef.current) }, () => {
          msgsToReadRef.current.clear();
        })
      }
    });

    mainDivRef.current.querySelectorAll(".other-user-msg").forEach(msg => {
      observer.observe(msg);
    });

    return () => observer.disconnect();
  }, [groupData]);
}
