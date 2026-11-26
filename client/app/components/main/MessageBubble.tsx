import { useEffect, useState } from "react";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const baseStyle = "inline-block p-2.5 rounded-[20px] text-sm min-w-30 max-w-45 xl:text-base md:max-w-70 lg:max-w-100 xl:max-w-120";
  const bubble = <div
    className={`${baseStyle} ${isOwner ? "bg-emerald-600 my-msg cursor-pointer" : "bg-mist-500 other-user-msg"}`}
    data-msg-id={id}
    onClick={isOwner ? () => setMenuOpen(!menuOpen) : undefined}
  >
    <MessageContent text={text} isOwner={isOwner} datetime={formatDate(datetime, false, true)} reads={reads} isDm={isDm} id={id} />
  </div>;

  if (!isOwner) return bubble;

  return <div className="relative self-end">
    {bubble}
    {menuOpen ? <>
      <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)}></div>
      <div className="absolute right-0 top-full mt-1 z-30 flex flex-col min-w-28 bg-mist-700 border border-mist-600 rounded-lg shadow-lg overflow-hidden">
        <button type="button" className="text-left px-3 py-2 text-sm hover:bg-mist-600 cursor-pointer">Edit</button>
        <button type="button" className="text-left px-3 py-2 text-sm text-red-400 hover:bg-mist-600 cursor-pointer">Delete</button>
      </div>
    </> : null}
  </div>
}
