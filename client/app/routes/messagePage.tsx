import { MessageInputBox } from "~/components/main/MessageInputBox"
import { MessageBubble } from "~/components/main/MessageBubble";
import { useState, useContext, useEffect } from "react";
import { useOutletContext } from "react-router";
import { SidebarContext } from "~/context/SidebarContext";
import type { Route } from "./+types/messagePage";
import { jsonFetch } from "~/api/jsonFetch";
import { serverRoutes } from "~/api/serverRoutes";
import { getToken, type UserContext } from "./routeGuards/common";
import ErrorMessageBox from "~/components/generic/ErrorMessageBox";

type GetGroupData = {
  meta: {
    id: number,
    name: string | null,
    description: string | null,
    is_dm: boolean,
    dm_key: string,
    created_at: string,
  },
  users: {
    userId: number,
    groupId: number,
    role: string,
    joined_at: null,
  }[],
  messages: {
    message: {
      id: number,
      userId: number,
      groupId: number,
      content: string,
      attachmentUrl: string | null,
      createdAt: string,
      editedAt: string,
      editRevisions: number
    },
    reads: any
  }[]
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const groupId = params.groupId;
  try {
    const response = await jsonFetch("GET", `${serverRoutes.group.base}/${groupId}`, null, getToken());
    const body = await response.json();
    if (!response.ok) {
      return {
        message: body.message as string | undefined ?? "An unknown error occured.",
        group: null
      }
    }
    return {
      message: null,
      group: body.group as GetGroupData
    }
  } catch (error) {
    return {
      message: (error as Error).message,
      group: null,
    }
  }
}

export default function MessagePage({ loaderData }: Route.ComponentProps) {
  const { sidebarExpanded } = useContext(SidebarContext);
  const [messageValue, setMessageValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [groupData, setGroupData] = useState<GetGroupData | null>(null);
  const [loading, setLoading] = useState(true);
  const { message, group } = loaderData;
  const { user } = useOutletContext<UserContext>();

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

  if (loading) {
    return <div>Loading</div>
  }

  if (error) {
    return <ErrorMessageBox message={error} />;
  }

  return <div className={`${sidebarExpanded ? "" : "md:max-w-[80vw] lg:max-w-[64vw]"} flex flex-col h-full gap-2 w-full`}>
    <div className="flex-1 flex flex-col items-start gap-2 overflow-scroll">
      {groupData!.messages.map(messageObj => <MessageBubble key={messageObj.message.id} text={messageObj.message.content} isOwner={messageObj.message.userId === user!.id} datetime={messageObj.message.editedAt} />)}
    </div>
    <MessageInputBox messageValue={messageValue} setMessageValue={setMessageValue} submitFunc={() => { }} />
  </div>
}
