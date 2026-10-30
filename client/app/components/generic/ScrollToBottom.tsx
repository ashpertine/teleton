import { ArrowBigDown } from "lucide-react"

export function ScrollToBottom({ scroll }: { scroll: () => unknown }) {
  return <button type="button" className="bg-mist-600 mb-4 p-2 animate-fade-slide-in lg:p-4 rounded-full cursor-pointer hover:bg-mist-500 shadow-md" onClick={() => scroll()}>
    <ArrowBigDown size={20} />
  </button>
}
