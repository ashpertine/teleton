import { useEffect, useRef, useState } from "react"
import { SendHorizontal } from "lucide-react";

type MessageInputBoxProps = {
  messageValue: string,
  setMessageValue: React.Dispatch<React.SetStateAction<string>>,
  submitFunc: () => unknown,
  typingFunc?: () => unknown,
}

export function MessageInputBox({ submitFunc, typingFunc, messageValue, setMessageValue }: MessageInputBoxProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "0px";
    const scrollHeight = textarea.scrollHeight;
    textarea.style.height = `${scrollHeight}px`;

    const handleEnter = (event: KeyboardEvent) => {
      if (event.key === "Enter") {
        if (!event.shiftKey) {
          event.preventDefault();
          submitFunc();
        }
      }
    }

    textarea.addEventListener("keypress", handleEnter);
    return () => textarea.removeEventListener("keypress", handleEnter);
  }, [messageValue]);

  function onChangeFunc(event: React.ChangeEvent<HTMLTextAreaElement, HTMLTextAreaElement>) {
    setMessageValue(event.target.value);
    if(typingFunc) typingFunc();
  }

  return <div className="relative bg-mist-600 w-full max-h-40 p-2 rounded-xl border shadow-sm border-mist-500 flex items-center gap-2 cursor-text" onClick={() => textareaRef.current!.focus()}>
    {messageValue.length === 0 ? <span className="absolute z-10 text-mist-300 text-lg pointer-events-none">Write a message...</span> : null}
    <textarea ref={textareaRef} className="w-full max-h-36 text-lg resize-none outline-none" value={messageValue} onChange={onChangeFunc} />
    <div className="flex items-start self-stretch">
      <button type="button" className="bg-mist-500 p-2 text-mist-50 rounded-md cursor-pointer" onClick={(event) => { event.preventDefault(); return submitFunc(); }}><SendHorizontal /></button>
    </div>
  </div>
}
