import { useEffect } from "react";
import formatDate from "../helpers/date";

type MessageBubbleProps = {
  text: string,
  isOwner: boolean,
  datetime: string
}

function MessageContent({ text, isOwner, datetime }: MessageBubbleProps) {
  return <>
    <p className="wrap-break-word">{text}</p>
    <div className="flex justify-end">
      <span className={`${isOwner ? "text-emerald-50" : "text-mist-300"} text-sm`}>{datetime}</span>
    </div>
  </>
}

export function MessageBubble({ text, isOwner, datetime }: MessageBubbleProps) {
  const baseStyle = "inline-block p-2.5 rounded-[20px] text-sm max-w-45 xl:text-base md:max-w-70 lg:max-w-100 xl:max-w-120";
  return <div className={`${baseStyle} ${isOwner ? "bg-emerald-600 self-end" : "bg-mist-500"}`}>
    <MessageContent text={text} isOwner={isOwner} datetime={formatDate(datetime, false, true)} />
  </div>
}
