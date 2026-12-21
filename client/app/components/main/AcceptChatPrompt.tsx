import { useState } from "react";
import buttonStyle from "../generic/ButtonStyle"
import { ModalContent } from "../generic/Modal";

type AcceptChatPromptProps = {
  rejectFunc: () => unknown,
  acceptFunc: () => unknown,
  username: string,
  isDm: boolean
}

export function AcceptChatPrompt({ rejectFunc, acceptFunc, username, isDm }: AcceptChatPromptProps) {
  const [showRejectModal, setShowRejectModal] = useState(false);
  function confirmReject() {
    setShowRejectModal(true);
  }

  return <><div className="bg-mist-600 w-full min-w-62.5 max-h-50 overflow-hidden rounded-xl border shadow-sm border-mist-500 flex items-center gap-2 cursor-text p-4">
    <div className="flex flex-col justify-center w-full gap-2">
      <h2 className="text-sm md:text-base self-center">You've been invited into this chat.</h2>
      <div className="bg-mist-700 rounded-2xl p-4 flex flex-col items-center gap-2">
        <h2 className="text-sm md:text-base font-light"><strong>Choose an option to proceed.</strong></h2>
        <div className="flex gap-2">
          <button className={`${buttonStyle} bg-red-500 text-xs md:text-base`} onClick={confirmReject}>Reject</button>
          <button className={`${buttonStyle} bg-mist-500 text-xs md:text-base`} onClick={acceptFunc}>Accept Invite</button>
        </div>
      </div>
    </div>
  </div>
    {showRejectModal ? <ModalContent
      show={showRejectModal}
      setShow={setShowRejectModal}
      action={rejectFunc}
      title="Are you sure you want to reject this invite?"
      description={isDm ? "If you reject this invite, this user will be blocked to prevent further communications." : "You may not view this group's messages after you leave."}></ModalContent> : null}
  </>
}
