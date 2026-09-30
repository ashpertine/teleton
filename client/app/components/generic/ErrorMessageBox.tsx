type ErrorMessageBoxProps = {
  messages: string[] | string
}

export default function ErrorMessageBox({ messages }: ErrorMessageBoxProps) {
  if((Array.isArray(messages) && messages.length === 0) || (messages.length == 0)) return null;

  return <div role="alert" className="rounded-sm outline-1 outline-red-500 bg-red-950 text-red-200 px-3 py-2 mb-4 animate-fade-slide-in motion-reduce:animate-none">
    <ul className="list-disc list-inside">
      {Array.isArray(messages) ? messages.map((msg, index) => {
        return <li key={`errormsg-${index}`}>{msg}</li>
      }) : <li>{messages}</li>}
    </ul>
  </div>
}
