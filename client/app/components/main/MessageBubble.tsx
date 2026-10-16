function MessageContent({text, isOwner, time}: { text: string, isOwner: boolean, time: string}) {
  return <>
    <p className="wrap-break-word">{text}</p>
    <div className="flex justify-end">
      <span className={`${isOwner ? "text-emerald-50" : "text-mist-300"} text-sm`}>{time}</span>
    </div>
  </>
}

export function MessageBubble({ text, isOwner, time }: { text: string, isOwner: boolean, time: string}) {
  const baseStyle = "inline-block p-2.5 rounded-[20px] text-sm max-w-60 xl:text-base max-w-70 lg:max-w-100";
  return <div className={`${baseStyle} ${isOwner ? "bg-emerald-600 self-end" : "bg-mist-500"}`}>
    <MessageContent text={text} isOwner={isOwner} time={time} />
  </div>
}