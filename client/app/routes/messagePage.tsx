import { MessageInputBox } from "~/components/main/MessageInputBox";
import { MessageBubble } from "~/components/main/MessageBubble";
import { useState, useContext, useEffect } from "react";
import { useOutletContext } from "react-router";
import { SidebarContext } from "~/context/sidebar-context";
import { useSocket } from "~/hooks/SocketHook";
import type { Route } from "./+types/messagePage";
import { getToken, type UserContext } from "./routeGuards/common";
import ErrorMessageBox from "~/components/generic/ErrorMessageBox";
import { type GetGroupData, type Group, type Message } from "../../types/api";
import { groupDataApi } from "~/api/group";
import { AcceptChatPrompt } from "~/components/main/AcceptChatPrompt";

// TODO: fix accepting invite causes undefined behavior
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
  const { sidebarExpanded } = useContext(SidebarContext);
  const [messageValue, setMessageValue] = useState("");
  const [groupData, setGroupData] = useState<GetGroupData | null>(null);
  const [groupState, setGroupState] = useState<GroupState | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { message, group } = loaderData;
  const { user } = useOutletContext<UserContext>();

  const messageSocket = useSocket('message');
  const groupSocket = useSocket('group');

  function sendMsg() {
    if (!messageValue.length || !messageSocket) return;
    const tempMessageVal = messageValue;
    setMessageValue("");

    messageSocket.emit("new", { messageValue: tempMessageVal, userId: user!.id, groupId: groupData!.meta.id });
  }

  function acceptInvite() {
    if(!groupSocket) return;
    groupSocket.emit("joinGrp", { groupId: groupData!.meta.id }, (data: any) => console.log(data));
  }

  function getGroupState() {
    if(!groupData) return null;

    let stateObj = {} as GroupState;
    if (groupData.meta.is_dm) {
      const thisUser = groupData.users.find(x => x.userId === user!.id);
      const otherUser = groupData.users.find(x => x.userId !== user!.id);
      if (!otherUser || !thisUser) {
        setError("Cannot find user for DM.");
        return null;
      }
      
      if(thisUser.role === "invited") {
        stateObj.inputComp = "acceptPrompt";
      }else {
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
      console.log("group has been set");
      setGroupData(group);
      setLoading(false);
    }
  }, [loaderData.group, loaderData.message]);


  useEffect(() => {
    setGroupState(getGroupState());
  }, [groupData]);

  useEffect(() => {
    if(!messageSocket || !groupSocket) return;
    function onNewGrpData(data: { group:GetGroupData}) {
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

    groupSocket.on('newGrpData', onNewGrpData);
    messageSocket.on('newMsgData', onNewMsgData);
    return () => {
      groupSocket.off('newGrpData', onNewGrpData);
      messageSocket.off('newMsgData', onNewMsgData);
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
      className={`${sidebarExpanded ? "" : "md:max-w-[80vw] lg:max-w-[64vw]"} flex flex-col h-full gap-2 w-full`}
    >
      <div className="flex-1 flex flex-col items-start gap-2 overflow-scroll">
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
      {
        groupState && groupState.inputComp === "acceptPrompt" ? <AcceptChatPrompt username={""} acceptFunc={acceptInvite} rejectFunc={() => {}}/> :
        <MessageInputBox messageValue={messageValue} setMessageValue={setMessageValue} submitFunc={sendMsg}  />
      }
    </div>
  );
}
