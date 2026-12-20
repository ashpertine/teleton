type SuccessMessageBoxProps = {
  message: string | null
}

export default function SuccessMessageBox({ message }: SuccessMessageBoxProps) {
  if (!message) return null;

  return <div role="status" className="rounded-sm outline-1 outline-green-800 bg-green-950 text-green-200 px-3 py-2 mb-4 animate-fade-slide-in motion-reduce:animate-none">
    <p>{message}</p>
  </div>
}
