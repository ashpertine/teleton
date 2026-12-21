import { ChatHeader } from "~/components/main/ChatHeader";
import { MessageInputBox } from "~/components/main/MessageInputBox";
import { useState, useEffect, useRef, useMemo, useLayoutEffect } from "react";
import { replace, useNavigate, useOutletContext } from "react-router";
import { useSocket } from "~/hooks/SocketHook";
import type { Route } from "./+types/messagePage";
import { type UserContext } from "./routeGuards/common";
import ErrorMessageBox from "~/components/generic/ErrorMessageBox";
import { type GetGroupData, type MessageWithRead } from "../../types/api";
import { groupDataApi, groupMessagesDataApi } from "~/api/group";
import { AcceptChatPrompt } from "~/components/main/AcceptChatPrompt";
import { FetchError } from "~/api/jsonFetch";
import { ScrollToBottom } from "~/components/generic/ScrollToBottom";
import { LoadingIndicator } from "~/components/generic/LoadingIndicator";
import { HomepageMargin } from "~/components/HomepageMargin";
import { MessageGroup } from "~/components/main/MessageGroup";
import { getDateAsNumber } from "~/components/helpers/date";
import { type PreviousScrollMeta, useActionOnScrollTop } from "~/hooks/useActionOnScrollTop";
import { EffectDebounce } from "~/components/helpers/Debounce";
import { TypingIndicatorText } from "~/components/main/TypingIndicatorText";
import { useGroupState } from "~/hooks/messagePageHooks/useGroupState";
import { useTypingIndicator } from "~/hooks/messagePageHooks/useTypingIndicator";
import { useMsgPageScrollBottomBehavior } from "~/hooks/messagePageHooks/useMsgPageScrollBottomBehavior";
import { useReadMsg } from "~/hooks/messagePageHooks/useReadMsg";
import type { MessagePageLoaderProps } from "../../types/pages";
import { useMsgSocketListeners } from "~/hooks/messagePageHooks/useMsgSocketListeners";
import { Modal, ModalContent } from "~/components/generic/Modal";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const groupId = params.groupId;
  try {
    const group = await groupDataApi(Number(groupId));
    return {
      message: null,
      group
    } as MessagePageLoaderProps;
  } catch (error) {
    if (error instanceof FetchError && error.statusCode === 404) {
      return replace('/');
    }

    return {
      message: (error as Error).message,
      group: null,
    } as MessagePageLoaderProps;
  }
}

export default function MessagePage({ loaderData }: Route.ComponentProps) {
  const { message, group } = loaderData;
  const activeInChatRef = useRef(false);

  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalDescription, setModalDescription] = useState<string>("");
  const [editModeForId, setEditModeForId] = useState<number | null>(null);
  const [editMessageValue, setEditMessageValue] = useState("");
  const [messageValue, setMessageValue] = useState("");
  const [groupData, setGroupData] = useState<GetGroupData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [initLoading, setInitLoading] = useState(true);
  const [loadingOlderMsgs, setLoadingOlderMsgs] = useState(false);
  const { user } = useOutletContext<UserContext>();

  // used for loading older messages while scrolling; intersection observer
  const isTypingRef = useRef(false);
  const mainDivRef = useRef<HTMLDivElement | null>(null);
  const sentinelDivRef = useRef<HTMLDivElement | null>(null);
  const scrollMeta = useRef<PreviousScrollMeta | null>(null);
  const isLoadingOlderMsgsRef = useRef<boolean>(false);
  const navigate = useNavigate();
  const canLoadMoreMessages = useMemo(() => groupData?.messageData.moreMessages ?? false, [groupData])

  // others
  const typingDebounceRef = useRef(new EffectDebounce(1000));
  const msgsToReadRef = useRef(new Set<number>());

  const mainSocket = useSocket('main');

  const { groupState } = useGroupState(groupData, setError);
  const { atBottom, scrollToBottom } = useMsgPageScrollBottomBehavior(groupData, initLoading, mainDivRef);
  const { usersTyping } = useMsgSocketListeners(groupData, setGroupData, loaderData, activeInChatRef, mainSocket);
  useActionOnScrollTop(groupData?.messageData.messages, mainDivRef, sentinelDivRef, scrollMeta, isLoadingOlderMsgsRef, canLoadMoreMessages, getScrollMessages);
  useTypingIndicator(groupData, groupState, messageValue, isTypingRef, typingDebounceRef, mainSocket);
  useReadMsg(groupData, msgsToReadRef, mainDivRef, mainSocket);

  useEffect(() => {
    if (message) {
      setError(message);
      setInitLoading(false);
      return;
    }

    if (group) {
      setGroupData(group);
      setInitLoading(false);
      setError(null);
    }
  }, [loaderData.group, loaderData.message]);

  useEffect(() => {
    if (!groupData) return;
    if (!editModeForId) setEditMessageValue("");
    setEditMessageValue(prev => groupData.messageData.messages.find(msgObj => msgObj.message.id === editModeForId)?.message.content ?? prev);
  }, [editModeForId]);

  function sendMsg() {
    if (!messageValue.length || !mainSocket || !user) return;
    const messageVal = messageValue;
    setMessageValue("");

    if (groupState && groupState.dmInactive) {
      setModalDescription(groupState.dmBlockedByOtherUser ? "You cannot interact with this user." : "You cannot interact with this user. Please review your blocked user list.");
      setShowModal(true);
      return;
    }
    mainSocket.emit("group:new_msg", { messageValue: messageVal, userId: user.id, groupId: groupData!.meta.id });
    mainSocket.emit("group:type_stop", { groupId: groupData!.meta.id }, () => {
      isTypingRef.current = false;
    });
  }

  function acceptInvite() {
    if (!mainSocket) return;
    mainSocket.emit("group:accept_invite", { groupId: groupData!.meta.id });
  }

  function rejectInvite() {
    if (!mainSocket) return;
    mainSocket.emit("group:reject_invite", { groupId: groupData!.meta.id }, (data: { message: string }) => {
      return navigate('/');
    });
  }

  function saveEditMsg(messageId: number, event: string = "group:edit_msg") {
    if (!mainSocket) return;
    mainSocket.emit(event, { messageId, groupId: groupData!.meta.id, messageValue: editMessageValue }, () => {
      setEditMessageValue("");
      setEditModeForId(null);
    })
  }

  function deleteMsg(messageId: number) {
    saveEditMsg(messageId, "group:delete_msg");
  }

  const dateGroupedMessages: Map<number, MessageWithRead[]> = useMemo(() => {
    if (!groupData) return new Map<number, MessageWithRead[]>();

    const messages: Map<number, MessageWithRead[]> = [...groupData.messageData.messages].reduce((acc: Map<number, MessageWithRead[]>, currVal: MessageWithRead) => {
      const { message } = currVal;
      const currDateNumber = getDateAsNumber(new Date(message.createdAt));
      if (acc.has(currDateNumber)) {
        acc.set(currDateNumber, [...acc.get(currDateNumber)!, currVal]);
      } else {
        acc.set(currDateNumber, [currVal]);
      }

      return acc;
    }, new Map());

    return messages;
  }, [groupData]);

  async function getScrollMessages() {
    try {
      if (!groupData || !groupData.messageData.moreMessages) return;
      setLoadingOlderMsgs(true);
      const newMessageData = await groupMessagesDataApi(
        Number(groupData.meta.id),
        groupData.messageData.nextCursor
      );

      setGroupData(prev =>
        prev && {
          ...prev,
          messageData: {
            ...newMessageData,
            messages: [...newMessageData.messages, ...prev.messageData.messages],
          },
        }
      );
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setLoadingOlderMsgs(false);
    }
  };


  if (initLoading) {
    return <div>Loading</div>;
  }

  if (error) {
    return <ErrorMessageBox message={error} />;
  }

  return (
    <HomepageMargin divRef={mainDivRef} addOverflow={true}>
      {loadingOlderMsgs ? <div className="sticky top-0 h-0 z-10">
        <div className="absolute top-2 flex w-full justify-center">
          <LoadingIndicator />
        </div>
      </div> : null}
      <div className="flex flex-col min-h-full gap-2 w-full">
        {groupData && user ? <ChatHeader groupData={groupData} currentUserId={user.id} /> : null}
        <div className="flex-1 flex flex-col gap-2 min-w-70 ">
          <div ref={sentinelDivRef} id="scroll-sentinel" className="h-px w-full"></div>
          {groupData ? Array.from(dateGroupedMessages.keys()).map((dateNum: number) => (
            <MessageGroup
              key={`message-group-${dateNum}`}
              messages={dateGroupedMessages.get(dateNum)!}
              isDm={groupData.meta.is_dm}
              users={groupData.users}
              dateNum={String(dateNum)}
              editMode={editModeForId}
              setEditMode={setEditModeForId}
              editMessageValue={editMessageValue}
              setEditMessageValue={setEditMessageValue}
              onSave={saveEditMsg}
              onDelete={deleteMsg}
            />
          )) : null}
        </div>
        <ModalContent show={showModal} setShow={setShowModal} title={""} description={modalDescription}></ModalContent>
        <div className="sticky bottom-0 w-full z-10">
          {!atBottom ? <div className="absolute bottom-full flex w-full justify-center">
            <ScrollToBottom scroll={scrollToBottom} />
          </div> : null}
          {groupState && groupState.infoMsg ? <div className="text-center mb-2 w-full text-mist-300">
            {groupState?.infoMsg}
          </div> : null}
          <div className="absolute bottom-full">
            <TypingIndicatorText usersTyping={usersTyping} groupData={groupData} />
          </div>
          {groupState && groupState.inputComp === "acceptPrompt" ? <AcceptChatPrompt isDm={groupData!.meta.is_dm} username={user!.username} acceptFunc={acceptInvite} rejectFunc={rejectInvite} /> :
            <MessageInputBox messageValue={messageValue} setMessageValue={setMessageValue} submitFunc={sendMsg} />}
        </div>
      </div>
    </HomepageMargin>
  );
}
