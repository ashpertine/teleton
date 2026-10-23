import { MessageInputBox } from "~/components/main/MessageInputBox";
import { MessageBubble } from "~/components/main/MessageBubble";
import { useState, useContext, useEffect } from "react";
import { useOutletContext } from "react-router";
import { SidebarContext } from "~/context/sidebar-context";
import { useSocket } from "~/hooks/SocketHook";
import type { Route } from "./+types/messagePage";
import { jsonFetch } from "~/api/jsonFetch";
import { serverRoutes } from "~/api/serverRoutes";
import { getToken, type UserContext } from "./routeGuards/common";
import ErrorMessageBox from "~/components/generic/ErrorMessageBox";
import { type GetGroupData, type Message } from "../../types/api";

type MessagePageLoaderProps = {
  message: string | null;
  group: GetGroupData | null;
};

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const groupId = params.groupId;
  try {
    const response = await jsonFetch(
      "GET",
      `${serverRoutes.group.base}/${groupId}`,
      null,
      getToken(),
    );
    const body = await response.json();
    if (!response.ok) {
      return {
        message:
          (body.message as string | undefined) ?? "An unknown error occured.",
        group: null,
      };
    }
    return {
      message: null,
      group: body.group as GetGroupData,
    };
  } catch (error) {
    return {
      message: (error as Error).message,
      group: null,
    };
  }
}

export default function MessagePage({ loaderData }: Route.ComponentProps) {
  const { sidebarExpanded } = useContext(SidebarContext);
  const [messageValue, setMessageValue] = useState("");
  const [infoValue, setInfoValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [groupData, setGroupData] = useState<GetGroupData | null>(null);
  const [loading, setLoading] = useState(true);
  const { message, group } = loaderData;
  const { user } = useOutletContext<UserContext>();

  const { socket: contextSocket } = useSocket();
  const socket = contextSocket!;

  const sendMsg = () => {
    if (!messageValue.length) return;

    const tempMessageVal = messageValue;
    setMessageValue("");
    socket.emit("new", { messageValue: tempMessageVal, userId: user!.id, groupId: groupData!.meta.id }, (data: { newMessage: Message }) => {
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
    });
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
  }, [loaderData]);

  useEffect(() => {
    if (groupData && groupData.meta.is_dm) {
      const otherUser = groupData.users.find((x) => x.userId !== user!.id);
      if (!otherUser) {
        setError("Cannot find user for DM.");
        return;
      }
      if (otherUser.role === "invited") {
        setInfoValue(`${otherUser.username} has been invited to your chat.`);
      }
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
      {infoValue.length > 0 ? (
        <div className="self-center text-mist-300">{infoValue}</div>
      ) : null}
      <MessageInputBox
        messageValue={messageValue}
        setMessageValue={setMessageValue}
        submitFunc={sendMsg}
      />
    </div>
  );
}
