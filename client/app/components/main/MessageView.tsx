import { MessageInputBox } from "./MessageInputBox"

export function MessageView() {
  return <div className="flex flex-col h-full gap-2">
    <div className="flex-1"></div>
    <MessageInputBox />
  </div>
}