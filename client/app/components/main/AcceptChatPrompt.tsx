import buttonStyle from "../generic/ButtonStyle"

type AcceptChatPromptProps = {
  rejectFunc: () => unknown,
  acceptFunc: () => unknown,
  username: string
}

export function AcceptChatPrompt({ rejectFunc, acceptFunc, username}: AcceptChatPromptProps) {
  return <div className="bg-mist-600 w-full min-w-62.5 max-h-50 overflow-hidden rounded-xl border shadow-sm border-mist-500 flex items-center gap-2 cursor-text p-4">
    <div className="flex flex-col justify-center w-full gap-2">
      <h2 className="text-sm md:text-base self-center">You've been invited into this DM by this user.</h2>
      <div className="bg-mist-700 rounded-2xl p-4 flex flex-col items-center gap-2">
        <h2 className="text-sm md:text-base font-light"><strong>Choose an option to proceed.</strong></h2>
        <div className="flex gap-2">
          <button className={`${buttonStyle} bg-red-500 text-xs md:text-base`} onClick={rejectFunc}>Reject</button>
          <button className={`${buttonStyle} bg-mist-500 text-xs md:text-base`} onClick={acceptFunc}>Accept Invite</button>
        </div>
      </div>
    </div>
  </div>
}