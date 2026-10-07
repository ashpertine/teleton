import { useEffect, useRef, useState } from "react"
import { SendHorizontal } from "lucide-react";

export function MessageInputBox() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [messageValue, setMessageValue] = useState("");

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "0px";
    const scrollHeight = textarea.scrollHeight;
    textarea.style.height = `${scrollHeight}px`;
  }, [messageValue]);

  return <div className="bg-mist-600 w-full max-h-40 p-2 rounded-xl border shadow-sm border-mist-500 flex items-center gap-2">
    <textarea ref={textareaRef} className="w-full max-h-36 text-lg resize-none outline-none" value={messageValue} onChange={(event) => setMessageValue(event.target.value)} />
    <div className="flex items-start self-stretch">
      <button type="button" className="bg-mist-500 p-2 text-mist-50 rounded-md cursor-pointer"><SendHorizontal /></button>
    </div>
  </div>
}
