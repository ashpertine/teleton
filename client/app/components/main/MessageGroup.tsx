import { useOutlet, useOutletContext } from "react-router";
import type { MessageWithRead } from "../../../types/api";
import type { UserContext } from "~/routes/routeGuards/common";
import { MessageBubble } from "./MessageBubble";
import formatDate from "../helpers/date";

export function MessageGroup({ messages, isDm, dateNum, editMode, setEditMode }: { messages: MessageWithRead[], isDm: boolean, dateNum: string, editMode: number | null, setEditMode: React.Dispatch<React.SetStateAction<number | null>> }) {
  const { user } = useOutletContext<UserContext>();
  return <div>
    <div className="text-center my-2 sticky z-20 top-5">
      <div>
        <span className="bg-mist-950 text-mist-300 border border-mist-700 shadow-sm p-2 rounded-full">{formatDate(Number(dateNum), true)}</span>
      </div>
    </div>
    <div className="flex flex-col items-start gap-2">
      {messages.map((messageObj) => (
        <MessageBubble
          id={messageObj.message.id}
          key={messageObj.message.id}
          text={messageObj.message.content}
          isOwner={messageObj.message.userId === user!.id}
          datetime={messageObj.message.editedAt}
          reads={messageObj.reads}
          isDm={isDm}
          editMode={editMode}
          setEditMode={setEditMode}
        />
      ))}
    </div>
  </div>
}
