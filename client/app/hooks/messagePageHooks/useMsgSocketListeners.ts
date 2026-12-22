import { useEffect, useState, type RefObject } from "react";
import type { GetGroupData, MessageWithRead } from "../../../types/api";
import type { Socket } from "socket.io-client";
import type { MessagePageLoaderProps } from "../../../types/pages";
import { useNavigate, useOutletContext } from "react-router";
import type { UserContext } from "~/routes/routeGuards/common";

export function useMsgSocketListeners(groupData: GetGroupData | null,
  setGroupData: React.Dispatch<React.SetStateAction<GetGroupData | null>>,
  loaderData: MessagePageLoaderProps,
  activeInChatRef: RefObject<boolean>,
  mainSocket: Socket | null) {

  const [usersTyping, setUsersTyping] = useState<number[]>([]);
  const { user } = useOutletContext<UserContext>();
  const navigate = useNavigate();

  // Enter room
  useEffect(() => {
    activeInChatRef.current = false;

    // when entering a newroom, there may be some users from the previous chat still typing,
    // but the user has already left the room so they won't receiving type_stop events from the previous chat.
    // so we empty the usersTyping array.
    setUsersTyping([]);
  }, [loaderData]);

  useEffect(() => {
    if (activeInChatRef.current || (!mainSocket || !groupData)) return;
    mainSocket.emit('group:active', { groupId: groupData.meta.id });
    activeInChatRef.current = true;
  }, [groupData]);

  // Activate socket listeners for the messaging page.
  useEffect(() => {
    if ((!mainSocket || !groupData)) return;
    function onNewGrpData(data: { group: GetGroupData }) {
      setGroupData(() => data.group);
    }

    // listen to metadata changes, like when a user is unblocked
    function onModifiedGroupMetadata(data: { group: Omit<GetGroupData, "messageData"> }) {
      setGroupData(prev => {
        if (!prev) return prev;
        const newGroupData = {
          meta: data.group.meta,
          users: data.group.users,
          messageData: prev.messageData
        }

        return newGroupData;
      })
    }

    function onNewMsgData(data: { message: MessageWithRead }) {
      setGroupData(prev => {
        const messages = [...prev!.messageData.messages, data.message]
        const newGroupData = {
          ...prev,
          messageData: {
            ...prev!.messageData,
            messages
          }
        } as GetGroupData;
        return newGroupData;
      });
    }

    function onUserTypingData(data: { usersTyping: number[], isTyping: boolean }) {
      const usersTyping = data.usersTyping.filter(id => id !== user!.id);
      setUsersTyping(prev => usersTyping);
    }

    function onReadMsgData(data: { updatedMessages: MessageWithRead[] }) {
      if (!groupData) return;
      const updateMsgs = (prevMessages: MessageWithRead[]) => {
        return prevMessages.map(msgObj => {
          const updatedMsg = data.updatedMessages.find(_ => _.message.id === msgObj.message.id);
          if (updatedMsg) return { ...msgObj, reads: updatedMsg.reads }

          return msgObj;
        });
      }

      setGroupData(prev =>
        prev && {
          ...prev,
          messageData: {
            ...prev.messageData,
            messages: updateMsgs(prev.messageData.messages)
          }
        }
      )
    }

    function onEditMsgData(data: { message: MessageWithRead }) {
      const updatedMsgObj = data.message;
      setGroupData(prev => {
        const messages = [...prev!.messageData.messages];
        const updatedMessages = messages.map(msgObj => {
          if (msgObj.message.id === updatedMsgObj.message.id) return updatedMsgObj;
          return msgObj;
        });

        const newGroupData = {
          ...prev,
          messageData: {
            ...prev!.messageData,
            messages: updatedMessages
          }
        } as GetGroupData;
        return newGroupData;
      });
    }

    function onDeleteMsgData(data: { message: MessageWithRead }) {
      return onEditMsgData(data);
    }

    // this user left (possibly from another tab), or the group was deleted
    function onGrpLeaveData(data: { groupId: number }) {
      if (data.groupId === groupData?.meta.id) navigate('/');
    }

    mainSocket.on('group:grp_leave_data', onGrpLeaveData);
    mainSocket.on('group:new_grp_data', onNewGrpData);
    mainSocket.on('group:modified_grp_metadata', onModifiedGroupMetadata);
    mainSocket.on('group:new_msg_data', onNewMsgData);
    mainSocket.on('group:edit_msg_data', onEditMsgData);
    mainSocket.on('group:delete_msg_data', onDeleteMsgData);
    mainSocket.on('group:user_typing_data', onUserTypingData);
    mainSocket.on('group:read_msg_data', onReadMsgData);
    return () => {
      mainSocket.off('group:grp_leave_data', onGrpLeaveData);
      mainSocket.off('group:new_grp_data', onNewGrpData);
      mainSocket.off('group:modified_grp_metadata', onModifiedGroupMetadata);
      mainSocket.off('group:new_msg_data', onNewMsgData);
      mainSocket.off('group:edit_msg_data', onEditMsgData);
      mainSocket.off('group:delete_msg_data', onDeleteMsgData);
      mainSocket.off('group:user_typing_data', onUserTypingData);
      mainSocket.off('group:read_msg_data', onReadMsgData);
    }
  }, [groupData]);

  return { usersTyping, setUsersTyping };
}
