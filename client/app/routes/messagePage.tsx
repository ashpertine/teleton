import { MessageInputBox } from "~/components/main/MessageInputBox";
import { MessageBubble } from "~/components/main/MessageBubble";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { replace, useOutletContext } from "react-router";
import { useSocket } from "~/hooks/SocketHook";
import type { Route } from "./+types/messagePage";
import { type UserContext } from "./routeGuards/common";
import ErrorMessageBox from "~/components/generic/ErrorMessageBox";
import { type DateGroupedMessages, type GetGroupData, type Message, type MessageWithRead, type ReadMessage } from "../../types/api";
import { groupDataApi } from "~/api/group";
import { AcceptChatPrompt } from "~/components/main/AcceptChatPrompt";
import { FetchError, jsonFetch } from "~/api/jsonFetch";
import { ScrollToBottom } from "~/components/generic/ScrollToBottom";
import { HomepageMargin } from "~/components/HomepageMargin";
import { useScrollToBottom } from "~/hooks/useScrollToBottom";
import { MessageGroup } from "~/components/main/MessageGroup";
import { getDateAsNumber } from "~/components/helpers/date";
import { useActionOnScrollTop } from "~/hooks/useActionOnScrollTop";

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
  const [error, setError] = useState<string | null>(null);
  const [initLoading, setInitLoading] = useState(true);
  const { user } = useOutletContext<UserContext>();
  const firstDataLoad = useRef<boolean>(true);

  const mainDivRef = useRef<HTMLDivElement | null>(null);

  // used for loading older messages while scrolling; intersection observer
  const sentinelDivRef = useRef<HTMLDivElement | null>(null);
  const isLoadingOlderMsgsRef = useRef<boolean>(false);
  const { atBottom, scrollToBottom } = useScrollToBottom(mainDivRef);

  const mainSocket = useSocket('main');

  function sendMsg() {
    if (!messageValue.length || !mainSocket || !user) return;
    const tempMessageVal = messageValue;
    setMessageValue("");

    mainSocket.emit("group:new_msg", { messageValue: tempMessageVal, userId: user.id, groupId: groupData!.meta.id });
  }

  function acceptInvite() {
    if (!mainSocket) return;
    mainSocket.emit("group:accept_invite", { groupId: groupData!.meta.id }, (data: any) => console.log(data));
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

    const messages: Map<number, MessageWithRead[]> = [...groupData.messages].reduce((acc: Map<number, MessageWithRead[]>, currVal: MessageWithRead) => {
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

  const getScrollMessages = async () => {
    try {
      if (!groupData) return;
      const { messages: loadedMessages, messagePage: loadedMessagePage } = (await groupDataApi(Number(groupData?.meta.id), groupData.messagePage + 1));
      setGroupData(prev => {
        const messages = [...loadedMessages, ...prev!.messages]
        const newGroupData = {
          ...groupData,
          messages,
          messagePage: loadedMessagePage
        } as GetGroupData;

        return newGroupData;
      });
    } catch (error) {
      setError((error as Error).message)
    }
  };

  useActionOnScrollTop(mainDivRef, sentinelDivRef, isLoadingOlderMsgsRef.current, getScrollMessages);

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
    if (!firstDataLoad.current) {
      if (atBottom) scrollToBottom();
    } else {
      if (mainDivRef.current && mainDivRef.current.scrollHeight > mainDivRef.current.clientHeight) {
        firstDataLoad.current = false;
      }

      scrollToBottom();
    }
  }, [dateGroupedMessages]);

  // Choose which box component to use or whether to show an info message
  useEffect(() => {
    setGroupState(getGroupState());
  }, [groupData]);

  // Enter room
  useEffect(() => {
    activeInChat.current = false;
  }, [loaderData]);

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
        const messages = [...prev!.messages, data.newMessage]
        const newGroupData = {
          ...groupData,
          messages
        } as GetGroupData;
        return newGroupData;
      });
    }

    mainSocket.on('group:new_grp_data', onNewGrpData);
    mainSocket.on('group:new_msg_data', onNewMsgData);
    return () => {
      mainSocket.off('group:new_grp_data', onNewGrpData);
      mainSocket.off('group:new_msg_data', onNewMsgData);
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
      <div className="flex flex-col h-full gap-2 w-full">
        <div className="flex-1 flex flex-col gap-2 min-w-70 ">
          <div ref={sentinelDivRef} id="scroll-sentinel" className="h-px w-full"></div>
          {Array.from(dateGroupedMessages.keys()).map((dateNum: number) => (
            <MessageGroup key={`message-group-${dateNum}`} messages={dateGroupedMessages.get(dateNum)!} dateNum={String(dateNum)} />
          ))}
        </div>
        <div className="sticky bottom-0 w-full">
          {!atBottom ? <div className="absolute bottom-full flex w-full justify-center">
            <ScrollToBottom scroll={scrollToBottom} />
          </div> : null}
          {groupState && groupState.infoMsg ? <div className="text-center mb-2 w-full text-mist-300">
            {groupState?.infoMsg}
          </div> : null}
          {groupState && groupState.inputComp === "acceptPrompt" ? <AcceptChatPrompt username={""} acceptFunc={acceptInvite} rejectFunc={() => { }} /> :
            <MessageInputBox messageValue={messageValue} setMessageValue={setMessageValue} submitFunc={sendMsg} />}
        </div>
      </div>
    </HomepageMargin>
  );
}
