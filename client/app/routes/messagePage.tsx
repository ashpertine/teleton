import { MessageInputBox } from "~/components/main/MessageInputBox";
import { useState, useEffect, useRef, useMemo, useLayoutEffect } from "react";
import { replace, useOutletContext } from "react-router";
import { useSocket } from "~/hooks/SocketHook";
import type { Route } from "./+types/messagePage";
import { type UserContext } from "./routeGuards/common";
import ErrorMessageBox from "~/components/generic/ErrorMessageBox";
import { type GetGroupData, type MessageWithRead, type MessageData } from "../../types/api";
import { groupDataApi, groupMessagesDataApi } from "~/api/group";
import { AcceptChatPrompt } from "~/components/main/AcceptChatPrompt";
import { FetchError } from "~/api/jsonFetch";
import { ScrollToBottom } from "~/components/generic/ScrollToBottom";
import { LoadingIndicator } from "~/components/generic/LoadingIndicator";
import { HomepageMargin } from "~/components/HomepageMargin";
import { useScrollToBottom } from "~/hooks/useScrollToBottom";
import { MessageGroup } from "~/components/main/MessageGroup";
import { getDateAsNumber } from "~/components/helpers/date";
import { type PreviousScrollMeta, useActionOnScrollTop } from "~/hooks/useActionOnScrollTop";
import { EffectDebounce } from "~/components/helpers/Debounce";
import { TypingIndicatorText } from "~/components/main/TypingIndicatorText";

type MessagePageLoaderProps = {
  message: string | null;
  group: GetGroupData | null;
};

// object used to dynamically show components and information to the user
type GroupState = {
  infoMsg?: string,
  inputComp: "acceptPrompt" | "msgBox"
}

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
  const activeInChat = useRef(false);

  const [messageValue, setMessageValue] = useState("");
  const [groupData, setGroupData] = useState<GetGroupData | null>(null);
  const [groupState, setGroupState] = useState<GroupState | null>(null);
  const [usersTyping, setUsersTyping] = useState<number[]>([]);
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

  // others
  const typingDebounceRef = useRef(new EffectDebounce(1000));
  const msgsToReadRef = useRef(new Set<number>());

  const { atBottom, scrollToBottom } = useScrollToBottom(mainDivRef);

  const mainSocket = useSocket('main');

  function sendMsg() {
    if (!messageValue.length || !mainSocket || !user) return;
    const tempMessageVal = messageValue;
    setMessageValue("");

    mainSocket.emit("group:new_msg", { messageValue: tempMessageVal, userId: user.id, groupId: groupData!.meta.id });
    mainSocket.emit("group:type_stop", { groupId: groupData!.meta.id })
  }

  function acceptInvite() {
    if (!mainSocket) return;
    mainSocket.emit("group:accept_invite", { groupId: groupData!.meta.id });
  }

  function getGroupState() {
    if (!groupData) return null;

    let stateObj = {} as GroupState;
    if (groupData.meta.is_dm) {
      const thisUser = groupData.users.find(x => x.userId === user!.id);
      const otherUser = groupData.users.find(x => x.userId !== user!.id);
      if (!otherUser || !thisUser) {
        setError("Cannot find user for DM.");
        return null;
      }

      if (thisUser.role === "invited") {
        stateObj.inputComp = "acceptPrompt";
      } else {
        stateObj.inputComp = "msgBox";
      }

      if (otherUser.role === "invited") {
        stateObj.infoMsg = `${otherUser.username} has been invited to your chat.`;
      }
    }

    return stateObj;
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

  useActionOnScrollTop(mainDivRef, sentinelDivRef, scrollMeta, isLoadingOlderMsgsRef, groupData?.messageData.messages, getScrollMessages);

  useLayoutEffect(() => {
    if (!groupData || !mainDivRef.current) return;
    const observer = new IntersectionObserver((entries) => {
      if(!mainSocket) return;
      for (const entry of entries) {
        const intersect = entry.isIntersecting;
        const msgIdStr = (entry.target as HTMLElement).dataset.msgId;
        if (!msgIdStr) continue;

        const msgId = Number(msgIdStr);
        if (intersect &&
          (groupData.messageData.messages.find(_ => _.message.id === msgId)?.reads.some(read => read.readByUserId) ?? false) == false) {
          msgsToReadRef.current.add(msgId);
        }
        else {
          msgsToReadRef.current.delete(msgId);
        }
      }

      if(msgsToReadRef.current.size > 0)
        mainSocket.emit("group:read_msg", { groupId: group?.meta.id, messageIds: Array.from(msgsToReadRef.current)})
    });

    mainDivRef.current.querySelectorAll(".other-user-msg").forEach(msg => {
      observer.observe(msg);
    });

    return () => observer.disconnect();
  }, [groupData]);

  // Scroll to Bottom after receiving data
  useLayoutEffect(() => {
    if (initLoading === false) {
      scrollToBottom();
    }
  }, [initLoading]);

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

  // Choose which box component to use or whether to show an info message
  useEffect(() => {
    setGroupState(getGroupState());
  }, [groupData]);

  useLayoutEffect(() => {
    if (atBottom) scrollToBottom();
  }, [groupData]);

  // Enter room
  useEffect(() => {
    activeInChat.current = false;
  }, [loaderData]);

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

  useEffect(() => {
    if (activeInChat.current || (!mainSocket || !groupData)) return;
    mainSocket.emit('group:active', { groupId: groupData.meta.id });
    activeInChat.current = true;
  }, [groupData]);

  // Activate socket listeners for the messaging page.
  useEffect(() => {
    if ((!mainSocket || !groupData)) return;
    function onNewGrpData(data: { group: GetGroupData }) {
      setGroupData(() => data.group);
    }

    function onNewMsgData(data: { newMessage: MessageWithRead }) {
      setGroupData(prev => {
        const messages = [...prev!.messageData.messages, data.newMessage]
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
      if(!groupData) return;
      const updateMsgs = (prevMessages: MessageWithRead[]) => {
        return prevMessages.map(msgObj => {
          const updatedMsg = data.updatedMessages.find(_ => _.message.id === msgObj.message.id);
          if(updatedMsg) msgObj.reads = [...updatedMsg.reads]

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

    mainSocket.on('group:new_grp_data', onNewGrpData);
    mainSocket.on('group:new_msg_data', onNewMsgData);
    mainSocket.on('group:user_typing_data', onUserTypingData);
    mainSocket.on('group:read_msg_data', onReadMsgData);
    return () => {
      mainSocket.off('group:new_grp_data', onNewGrpData);
      mainSocket.off('group:new_msg_data', onNewMsgData);
      mainSocket.off('group:user_typing_data', onUserTypingData);
      mainSocket.off('group:read_msg_data', onReadMsgData);
    }
  }, [groupData]);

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
      <div className="flex flex-col h-full gap-2 w-full">
        <div className="flex-1 flex flex-col gap-2 min-w-70 ">
          <div ref={sentinelDivRef} id="scroll-sentinel" className="h-px w-full"></div>
          {groupData ? Array.from(dateGroupedMessages.keys()).map((dateNum: number) => (
            <MessageGroup key={`message-group-${dateNum}`} messages={dateGroupedMessages.get(dateNum)!} isDm={groupData.meta.is_dm} dateNum={String(dateNum)} />
          )) : null}
        </div>
        <div className="sticky bottom-0 w-full">
          {!atBottom ? <div className="absolute bottom-full flex w-full justify-center">
            <ScrollToBottom scroll={scrollToBottom} />
          </div> : null}
          {groupState && groupState.infoMsg ? <div className="text-center mb-2 w-full text-mist-300">
            {groupState?.infoMsg}
          </div> : null}
          <div className="absolute bottom-full">
            <TypingIndicatorText usersTyping={usersTyping} groupData={groupData} />
          </div>
          {groupState && groupState.inputComp === "acceptPrompt" ? <AcceptChatPrompt username={""} acceptFunc={acceptInvite} rejectFunc={() => { }} /> :
            <MessageInputBox messageValue={messageValue} setMessageValue={setMessageValue} submitFunc={sendMsg} />}
        </div>
      </div>
    </HomepageMargin>
  );
}
