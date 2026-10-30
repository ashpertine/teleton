import { MessageInputBox } from "~/components/main/MessageInputBox";
import { MessageBubble } from "~/components/main/MessageBubble";
import { useState, useEffect, useRef } from "react";
import { replace, useOutletContext } from "react-router";
import { useSocket } from "~/hooks/SocketHook";
import type { Route } from "./+types/messagePage";
import { type UserContext } from "./routeGuards/common";
import ErrorMessageBox from "~/components/generic/ErrorMessageBox";
import { type DateGroupedMessages, type GetGroupData, type Message, type ReadMessage } from "../../types/api";
import { groupDataApi } from "~/api/group";
import { AcceptChatPrompt } from "~/components/main/AcceptChatPrompt";
import { FetchError } from "~/api/jsonFetch";
import { ScrollToBottom } from "~/components/generic/ScrollToBottom";
import { HomepageMargin } from "~/components/HomepageMargin";
import { useScrollToBottom } from "~/hooks/useScrollToBottom";
import { MessageGroup } from "~/components/main/MessageGroup";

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
  const [loading, setLoading] = useState(true);
  const { user } = useOutletContext<UserContext>();

  const mainDiv = useRef<HTMLDivElement | null>(null);
  const {atBottom, scrollToBottom} = useScrollToBottom(mainDiv);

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

  useEffect(() => {
    if (message) {
      setError(message);
      setLoading(false);
      return;
    }

    if (group) {
      setGroupData(group);
      setLoading(false);
      setError(null);
    }
  }, [loaderData.group, loaderData.message]);

  // Scroll to the bottom when receiving new data
  useEffect(() => {
    if(groupData) {
      const latestDateNum = Math.max(...Object.keys(groupData.messages).map(k => Number(k)));
      const latestDateMessages = groupData.messages[latestDateNum]
      if(latestDateMessages.length === 0) return;

      const lastMsgByMe = latestDateMessages[latestDateMessages.length -1].message.userId === user?.id;

      if(lastMsgByMe || atBottom) {
        scrollToBottom();
      }
    }
  }, [groupData])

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
  }, [groupData])

  // Activate socket listeners for the messaging page.
  useEffect(() => {
    if ((!mainSocket || !groupData)) return;
    function onNewGrpData(data: { group: GetGroupData }) {
      setGroupData(() => data.group);
    }

    function onNewMsgData(data: { newMessage: Message, messagesFromSameDayObj: DateGroupedMessages }) {
      setGroupData(prev => {
        let messages = prev!.messages;
        messages = {
          ...messages,
          ...data.messagesFromSameDayObj
        }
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

  if (loading) {
    return <div>Loading</div>;
  }

  if (error) {
    return <ErrorMessageBox message={error} />;
  }

  return (
    <HomepageMargin divRef={mainDiv} addOverflow={true}>
      <div className="flex flex-col h-full gap-2 w-full">
        <div className="flex-1 flex flex-col gap-2 min-w-70 ">
          {Object.keys(groupData!.messages).map((dateNum: string) => (
            <MessageGroup key={`message-group-${dateNum}`} messages={groupData!.messages[Number(dateNum)]} dateNum={dateNum}/>
          ))}
        </div>
        <div className="sticky bottom-0 w-full">
          {!atBottom ? <div className="absolute bottom-full flex w-full justify-center">
            <ScrollToBottom scroll={scrollToBottom} />
          </div> : null}
          {groupState && groupState.infoMsg ? <div className="text-center mb-2 w-full text-mist-300">
            {groupState?.infoMsg}
          </div> : null }
          {groupState && groupState.inputComp === "acceptPrompt" ? <AcceptChatPrompt username={""} acceptFunc={acceptInvite} rejectFunc={() => { }} /> :
            <MessageInputBox messageValue={messageValue} setMessageValue={setMessageValue} submitFunc={sendMsg} />}
        </div>
      </div>
    </HomepageMargin>
  );
}
