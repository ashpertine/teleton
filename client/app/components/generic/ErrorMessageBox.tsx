type ErrorMessageBoxProps = {
  message: string[] | string
}

export default function ErrorMessageBox({ message }: ErrorMessageBoxProps) {
  message = [message].flat();
  if (message.length === 0) return null;

  return <div role="alert" className="rounded-sm outline-1 outline-red-500 bg-red-950 text-red-200 px-3 py-2 mb-4 animate-fade-slide-in motion-reduce:animate-none self-start">
    <ul className="list-disc list-inside">
      {
        message.map((msg, index) => {
          return <li key={`errormsg-${index}`}>{msg}</li>
        })
      }
    </ul>
  </div>
}
