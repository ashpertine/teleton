import { useOutletContext } from "react-router";
import type { MessageWithRead } from "../../../types/api";
import type { UserContext } from "~/routes/routeGuards/common";
import { MessageBubble } from "./MessageBubble";
import formatDate from "../helpers/date";

type MessageGroupProps = { 
  messages: MessageWithRead[],
  isDm: boolean,
  dateNum: string,
  editMode: number | null, 
  setEditMode: React.Dispatch<React.SetStateAction<number | null>>,
  editMessageValue: string,
  setEditMessageValue: React.Dispatch<React.SetStateAction<string>>,
  onSave: (messageId: number) => unknown,
  onDelete: (messageId: number) => unknown,
}

export function MessageGroup({ messages, isDm, dateNum, editMode, setEditMode, editMessageValue, setEditMessageValue, onSave, onDelete }: MessageGroupProps) {
  const { user } = useOutletContext<UserContext>();
  return <div>
    <div className="text-center my-2 sticky z-9 top-5 mb-4">
      <div>
        <span className="bg-mist-950 text-mist-300 border border-mist-700 shadow-sm p-2 rounded-full">{formatDate(Number(dateNum), true)}</span>
      </div>
    </div>
    <div className="flex flex-col items-start gap-2">
      {messages.map((messageObj) => (
        <MessageBubble
          key={messageObj.message.id}
          messageObj={messageObj}
          isOwner={messageObj.message.userId === user!.id}
          isDm={isDm}
          editMode={editMode}
          setEditMode={setEditMode}
          editMessageValue={editMessageValue}
          setEditMessageValue={setEditMessageValue}
          onSave={onSave}
          onDelete={onDelete}
        />
      ))}
    </div>
  </div>
}
