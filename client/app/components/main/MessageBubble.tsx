import { useEffect } from "react";
import { Eye } from "lucide-react";
import formatDate from "../helpers/date";
import type { ReadMessage } from "../../../types/api";

type MessageBubbleProps = {
  id: number,
  text: string,
  isOwner: boolean,
  datetime: string,
  reads: ReadMessage[],
  isDm?: boolean
}

function MessageContent({ id, text, isOwner, datetime, reads, isDm = false }: MessageBubbleProps) {
  return <>
    <p className="wrap-break-word">{text}</p>
    <div className="flex justify-between items-center gap-4">
      {isOwner && reads.length > 0 ?
        isDm ? <Eye className="text-sm text-mist-300" size={16}/> : <span></span>
        : null}
      <span className={`${isOwner ? "text-emerald-50" : "text-mist-300"} text-sm ml-auto`}>{datetime}</span>
    </div>
  </>
}

export function MessageBubble({ id, text, isOwner, datetime, reads, isDm = false }: MessageBubbleProps) {
  const baseStyle = "inline-block p-2.5 rounded-[20px] text-sm min-w-30 max-w-45 xl:text-base md:max-w-70 lg:max-w-100 xl:max-w-120";
  return <div className={`${baseStyle} ${isOwner ? "bg-emerald-600 self-end my-msg" : "bg-mist-500 other-user-msg"}`} data-msg-id={id}>
    <MessageContent text={text} isOwner={isOwner} datetime={formatDate(datetime, false, true)} reads={reads} isDm={isDm} id={id} />
  </div>
}
