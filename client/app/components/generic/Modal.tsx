import { useEffect, useRef, useState } from "react";
import buttonStyle from "./ButtonStyle";

type ModalProps = {
  show: boolean,
  setShow: React.Dispatch<React.SetStateAction<boolean>>,
}

export function ModalContent({ action, title, description, setShow, show, children }: { action?: (...args: unknown[]) => unknown, title: string, description?: string, children?: React.ReactNode } & ModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const closeButton = closeButtonRef.current;
    if (!closeButton) return;
    if (show) closeButton.focus();
  }, [show])

  return <Modal show={show} setShow={setShow}>
    <div className="text-mist-50 h-full flex flex-col">
      <h3 className="text-xl overflow-hidden text-ellipsis text-nowrap wrap-break-word">{title}</h3>
      <p className="text-mist-300 wrap-break-word mb-5">
        {description}
      </p>
      {children}
      {action ? <div className="self-end mt-auto flex gap-2">
        <button type="button" className={`bg-mist-600  ${buttonStyle}`} onClick={() => setShow(false)} ref={closeButtonRef}>Close</button>
        <button type="button" className={`bg-mist-50 text-mist-900 ${buttonStyle}`} onClick={() => action()}>Confirm</button>
      </div> :
        <button type="button" className={`bg-mist-600  self-end mt-auto ${buttonStyle}`} onClick={() => setShow(false)} ref={closeButtonRef}>Ok</button>
      }
    </div>
  </Modal>
}


export function Modal({ show, setShow, children }: ModalProps & { children: React.ReactNode }) {
  function escapeListener(event: KeyboardEvent) {
    if (event.key === "Escape") {
      setShow(false);
    }
  }

  useEffect(() => {
    window.addEventListener("keydown", escapeListener);
    return () => window.removeEventListener("keydown", escapeListener);
  }, [show])

  return show ? <div className="fixed z-99 inset-0 bg-mist-950/75 animate-fade-slide-in flex flex-col justify-center items-center p-2" onClick={() => { setShow(false); }}>
    <div className={`w-full md:w-1/2 lg:w-1/3 xl:w-1/4 bg-mist-700 shadow-md rounded-md p-4`} onClick={event => event && event.stopPropagation()}>
      {children}
    </div>
  </div > : null;
}
