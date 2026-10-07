import { MessageInputBox } from "~/components/main/MessageInputBox"
import { useState } from "react";
export default function MessagePage() {

  const [messageValue, setMessageValue] = useState("");
  return <div className="flex flex-col h-full gap-2">
    <div className="flex-1"></div>
    <MessageInputBox messageValue={messageValue} setMessageValue={setMessageValue} submitFunc={() => { }} />
  </div>
}
