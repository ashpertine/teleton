import { LoaderCircle } from "lucide-react"

export function LoadingIndicator() {
  return <div role="status" aria-label="Loading older messages" className="bg-mist-600 p-2 rounded-full shadow-md animate-fade-slide-in motion-reduce:animate-none">
    <LoaderCircle size={20} className="animate-spin motion-reduce:animate-none" />
  </div>
}
