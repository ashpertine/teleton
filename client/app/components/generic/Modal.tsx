import { useEffect, useState } from "react";

type ModalProps = {
  show: boolean,
  setShow: React.Dispatch<React.SetStateAction<boolean>>,
  children: React.ReactNode;
}

export function ModalActionContent({ action, title, description }: { action: (...args: unknown[]) => unknown, title: string, description?: string }) {
  return <div className="text-mist-50">
    <h3 className="text-xl overflow-hidden text-ellipsis text-nowrap wrap-break-word">{title}</h3>
    <p className="text-mist-300 wrap-break-word">
      {description}
    </p>
  </div>
}


export function Modal({ show, setShow, children }: ModalProps) {
  function escapeListener(event: KeyboardEvent) {
    if (event.key === "Escape") {
      setShow(false);
    }
  }

  useEffect(() => {
    window.addEventListener("keydown", escapeListener);
    return () => window.removeEventListener("keydown", escapeListener);
  }, [show])

  return show ? <div className="fixed z-99 inset-0 bg-mist-950/75 animate-fade-slide-in flex flex-col justify-center items-center p-2" onClick={() => setShow(false)}>
    <div className={`w-full h-1/3 md:w-1/2 lg:w-1/3 bg-mist-700 shadow-md rounded-md p-4`}>
      {children}
    </div>
  </div> : null;
}
