import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Eye } from "lucide-react";
import formatDate from "../helpers/date";
import type { GroupUserWithUser, MessageWithRead } from "../../../types/api";
import { ModalContent } from "../generic/Modal";

type MessageBubbleProps = {
  messageObj: MessageWithRead,
  users: GroupUserWithUser[]
  isOwner: boolean,
  isDm?: boolean,
  senderName?: string,
  senderColor?: string,
  editMode: number | null,
  setEditMode: React.Dispatch<React.SetStateAction<number | null>>,
  editMessageValue: string,
  setEditMessageValue: React.Dispatch<React.SetStateAction<string>>,
  onSave: (messageId: number) => unknown,
  onDelete?: (messageId: number) => unknown,
}

function UserReadsModal({ reads, users, show, setShow} : { reads: MessageWithRead["reads"], users: GroupUserWithUser[], show: boolean, setShow: React.Dispatch<React.SetStateAction<boolean>>} ) {
  const usernameMap = reads.reduce((acc, read) => {
    const username = users.find(user => user.userId === read.readByUserId)?.username ?? null;
    if(username && read.readByUserId) acc.set(read.readByUserId, username)
    
    return acc;
  }, new Map<number, string>());

return (
  <ModalContent title="Message Reads" show={show} setShow={setShow}>
    <ul className="divide-y divide-mist-700 rounded-lg border border-mist-700 bg-mist-800">
      {reads.map((read) =>
        read.readByUserId ? (
          <li
            key={`read-by-${read.readByUserId}`}
            className="flex items-center justify-between gap-3 px-4 py-3"
          >
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-mist-50">
              {usernameMap.get(read.readByUserId) ?? "Unknown User"}
            </span>
            <span className="text-xs text-mist-400 tabular-nums">
              {formatDate(read.readAt)}
            </span>
          </li>
        ) : null
      )}
    </ul>
  </ModalContent>
);
}

function MessageContent({ messageObj, isOwner, users, editMode, setEditMode, editMessageValue, setEditMessageValue, isDm = false, onSave }: MessageBubbleProps) {
  const { message, reads } = messageObj;
  const id = message.id;
  const isEdited = message.editRevisions > 0;
  const datetime = formatDate(isEdited ? message.editedAt : message.createdAt, false, true);
  const [showUserReadsModal, setShowUserReadsModal] = useState<boolean>(false);

  return editMode === id ? <>
    <textarea
      autoFocus
      value={editMessageValue}
      rows={1}
      onFocus={(e) => e.currentTarget.setSelectionRange(editMessageValue.length, editMessageValue.length)}
      onKeyDown={(e) => { if (e.key === "Escape") setEditMode(null) }}
      onChange={(e) => setEditMessageValue(e.target.value)}
      className="block w-full resize-none rounded-xl bg-black/20 px-3 py-2 text-mist-50 placeholder:text-mist-100 outline-none ring-1 ring-mist-200 focus:ring-mist-300 transition-shadow field-sizing-content max-h-48 overflow-y-auto"
    />
    <div className="flex items-center justify-between mt-2">
      <span className="text-xs text-white/60 pl-1">Esc to cancel</span>
      <div className="flex gap-1.5">
        <button type="button" className="px-3 py-1 text-sm rounded-full text-white/80 hover:bg-white/15 transition-colors cursor-pointer" onClick={() => setEditMode(null)}>Cancel</button>
        <button type="button" className="px-3.5 py-1 text-sm font-medium rounded-full bg-white text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer" onClick={() => onSave(id)}>Save</button>
      </div>
    </div>
  </> : <>
    {message.deleted
      ? <p className="wrap-break-word italic opacity-70">This message was deleted</p>
      : <p className="wrap-break-word">{message.content}</p>}
    <div className="flex justify-between items-center gap-4">
      {isOwner && !message.deleted && reads.length > 0 ?
        // show simple eye icon if it's DM message
        isDm ? <Eye className="text-sm text-mist-300" size={16} /> : (
        // otherwise show clickable user reads modal  
        <><button type="button" className="hover:translate-y-0.5 transition-all cursor-pointer p-1 bg-emerald-500 rounded-full" 
          onClick={(e) => { e.stopPropagation(); setShowUserReadsModal(true); }}>
          <Eye className="text-sm text-mist-300" size={16} />
        </button>
        {showUserReadsModal ? <UserReadsModal reads={reads} users={users} show={showUserReadsModal} setShow={setShowUserReadsModal}/> : null}
        </>)
        : null}
      <span className={`${isOwner ? "text-emerald-50" : "text-mist-300"} text-sm ml-auto select-none`}>{isEdited && !message.deleted ? `edited ${datetime}` : datetime}</span>
    </div>
  </>
}

export function MessageBubble({ messageObj, isOwner, users, editMode, setEditMode, editMessageValue, setEditMessageValue, isDm = false, senderName, senderColor = "text-mist-200", onSave, onDelete }: MessageBubbleProps) {
  const id = messageObj.message.id;
  const [menuOpen, setMenuOpen] = useState(false);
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
    setEditMode(id);
  }

  const baseStyle = "inline-block p-2.5 rounded-[20px] text-sm min-w-30 max-w-45 xl:text-base md:max-w-70 lg:max-w-100 xl:max-w-120";
  const bubble = <div
    ref={bubbleRef}
    className={`${baseStyle} ${editMode === id ? "w-64 md:w-80 max-w-full" : ""} ${isOwner ? "bg-emerald-600 my-msg" : "bg-mist-600 other-user-msg"} ${messageObj.message.deleted || editMode === id ? "" : "cursor-pointer"}`}
    data-msg-id={id}
    onClick={isOwner && !messageObj.message.deleted ? () => { if (editMode !== id) setMenuOpen(!menuOpen) } : undefined}
  >
    {!isOwner && !isDm && senderName ? <p className={`text-xs font-semibold ${senderColor} truncate select-none mb-0.5`}>{senderName}</p> : null}
    <MessageContent
      messageObj={messageObj}
      isOwner={isOwner}
      users={users}
      isDm={isDm}
      editMode={editMode}
      setEditMode={setEditMode}
      editMessageValue={editMessageValue}
      setEditMessageValue={setEditMessageValue}
      onSave={onSave}
    />
  </div>;

  if (!isOwner) return bubble;

  return <div className="relative self-end">
    {bubble}
    {menuOpen ? <>
      <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)}></div>
      <div ref={menuRef} className={`absolute right-0 ${showAbove ? "bottom-full mb-1" : "top-full mt-1"}  z-30 flex flex-col min-w-28 bg-mist-700 border border-mist-600 rounded-lg shadow-lg overflow-hidden`}>
        <button type="button" className="text-left px-3 py-2 text-sm hover:bg-mist-600 cursor-pointer" onClick={enterEditMode}>Edit</button>
        <button type="button" className="text-left px-3 py-2 text-sm text-red-400 hover:bg-mist-600 cursor-pointer" onClick={() => { onDelete && onDelete(id); setMenuOpen(false); }}>Delete</button>
      </div>
    </> : null}
  </div>
}
