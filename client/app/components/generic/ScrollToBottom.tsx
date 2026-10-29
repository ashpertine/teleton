import { ArrowBigDown } from "lucide-react"

export function ScrollToBottom({ scroll }: { scroll: () => unknown }) {
  return <button type="button" className="bg-mist-600 mb-4 p-4 rounded-full cursor-pointer hover:bg-mist-500" onClick={() => scroll()}>
    <ArrowBigDown />
  </button>
}
