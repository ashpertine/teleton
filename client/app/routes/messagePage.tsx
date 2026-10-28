import { MessageInputBox } from "~/components/main/MessageInputBox";
import { MessageBubble } from "~/components/main/MessageBubble";
import { useState, useContext, useEffect, useMemo } from "react";
import { useOutletContext } from "react-router";
import { SidebarContext } from "~/context/sidebar-context";
import { useSocket } from "~/hooks/SocketHook";
import type { Route } from "./+types/messagePage";
import { getToken, type UserContext } from "./routeGuards/common";
import ErrorMessageBox from "~/components/generic/ErrorMessageBox";
import { type GetGroupData, type Group, type Message } from "../../types/api";
import { groupDataApi } from "~/api/group";
import { AcceptChatPrompt } from "~/components/main/AcceptChatPrompt";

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
    return {
      message: (error as Error).message,
      group: null,
    } as MessagePageLoaderProps;
  }
}

export default function MessagePage({ loaderData }: Route.ComponentProps) {
  const { sidebarExpanded, windowSize } = useContext(SidebarContext);
  const [messageValue, setMessageValue] = useState("");
  const [groupData, setGroupData] = useState<GetGroupData | null>(null);
  const [groupState, setGroupState] = useState<GroupState | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { message, group } = loaderData;
  const { user } = useOutletContext<UserContext>();

  const screenMedium = useMemo(() => { console.log(windowSize); return windowSize >= 768 && windowSize < 1024 }, [windowSize]);

  const mainSocket = useSocket('main');

  function sendMsg() {
    if (!messageValue.length || !mainSocket) return;
    const tempMessageVal = messageValue;
    setMessageValue("");

    mainSocket.emit("group:new_msg", { messageValue: tempMessageVal, userId: user!.id, groupId: groupData!.meta.id });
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
    }
  }, [loaderData.group, loaderData.message]);


  useEffect(() => {
    setGroupState(getGroupState());
  }, [groupData]);

  useEffect(() => {
    if (!mainSocket || !groupData) return;

    function onNewGrpData(data: { group: GetGroupData }) {
      setGroupData(data.group);
    }

    function onNewMsgData(data: { newMessage: Message }) {
      const newMessageWithReads = {
        message: data.newMessage,
        reads: []
      }
      let messages = [...groupData!.messages]
      messages.push(newMessageWithReads);

      const newGroupData = {
        ...groupData,
        messages
      } as GetGroupData;

      setGroupData(newGroupData);
    }

    mainSocket.emit('group:active', { groupId: groupData.meta.id });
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
    <div
      className={`flex flex-col h-full gap-2 w-full`}
    >
      <div className={`${!screenMedium && sidebarExpanded ? "" : "md:px-20 lg:px-50"} min-w-30 flex-1 flex flex-col items-start gap-2 overflow-y-scroll scrollbar-thin scrollbar-thumb-mist-400`}>
        {groupData!.messages.map((messageObj) => (
          <MessageBubble
            key={messageObj.message.id}
            text={messageObj.message.content}
            isOwner={messageObj.message.userId === user!.id}
            datetime={messageObj.message.editedAt}
          />
        ))}
      </div>
      {groupState && groupState.infoMsg ? (
        <div className="self-center text-mist-300">{groupState!.infoMsg}</div>
      ) : null}
      <div className={`${!screenMedium && sidebarExpanded ? "" : "md:px-20 lg:px-50"}`}>
        {
          groupState && groupState.inputComp === "acceptPrompt" ? <AcceptChatPrompt username={""} acceptFunc={acceptInvite} rejectFunc={() => { }} /> :
            <MessageInputBox messageValue={messageValue} setMessageValue={setMessageValue} submitFunc={sendMsg} />
        }
      </div>
    </div>
  );
}
