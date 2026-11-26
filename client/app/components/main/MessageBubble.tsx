import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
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

function MessageContent({ id, text, isOwner, editMode, datetime, reads, isDm = false }: MessageBubbleProps & { editMode: boolean }) {
  return editMode ? <>
    <textarea rows={20} cols={30} className="resize-none"></textarea>
    <div className="flex gap-2 justify-end mt-2">
      <button type="button" className="text-left px-3 py-2 text-sm hover:bg-red-200 bg-red-300 text-mist-900 cursor-pointer rounded-md">Cancel</button>
      <button type="button" className="text-left px-3 py-2 text-sm hover:bg-blue-200 bg-blue-300 text-mist-900 cursor-pointer rounded-md">Save</button>
    </div>
  </> : <>
    <p className="wrap-break-word">{text}</p>
    <div className="flex justify-between items-center gap-4">
      {isOwner && reads.length > 0 ?
        isDm ? <Eye className="text-sm text-mist-300" size={16} /> : <span></span>
        : null}
      <span className={`${isOwner ? "text-emerald-50" : "text-mist-300"} text-sm ml-auto`}>{datetime}</span>
    </div>
  </>
}

export function MessageBubble({ id, text, isOwner, datetime, reads, isDm = false }: MessageBubbleProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [showAbove, setShowAbove] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (!menuOpen) {
      setShowAbove(false); // reset so the next open measures from the default position
      return;
    }
    const menu = menuRef.current;
    const bubble = bubbleRef.current;
    if (!menu || !bubble) return;

    const spaceNeeded = menu.offsetHeight + 4; // 4px = mt-1
    const spaceBelow = window.innerHeight - bubble.getBoundingClientRect().bottom;
    setShowAbove(spaceBelow < spaceNeeded);
  }, [menuOpen]);

  function enterEditMode() {
    setMenuOpen(false);
    setEditMode(true);
  }

  const baseStyle = "inline-block p-2.5 rounded-[20px] text-sm min-w-30 max-w-45 xl:text-base md:max-w-70 lg:max-w-100 xl:max-w-120";
  const bubble = <div
    ref={bubbleRef}
    className={`${baseStyle} ${isOwner ? "bg-emerald-600 my-msg cursor-pointer" : "bg-mist-500 other-user-msg"}`}
    data-msg-id={id}
    onClick={isOwner ? () => { if (!editMode) setMenuOpen(!menuOpen) } : undefined}
  >
    <MessageContent text={text} isOwner={isOwner} datetime={formatDate(datetime, false, true)} reads={reads} isDm={isDm} id={id} editMode={editMode} />
  </div>;

  if (!isOwner) return bubble;

  return <div className="relative self-end">
    {bubble}
    {menuOpen ? <>
      <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)}></div>
      <div ref={menuRef} className={`absolute right-0 ${showAbove ? "bottom-full mb-1" : "top-full mt-1"}  z-30 flex flex-col min-w-28 bg-mist-700 border border-mist-600 rounded-lg shadow-lg overflow-hidden`}>
        <button type="button" className="text-left px-3 py-2 text-sm hover:bg-mist-600 cursor-pointer" onClick={enterEditMode}>Edit</button>
        <button type="button" className="text-left px-3 py-2 text-sm text-red-400 hover:bg-mist-600 cursor-pointer">Delete</button>
      </div>
    </> : null}
  </div>
}
