import { PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { useContext } from "react"
import { SidebarExpandedContext } from "../context/SidebarExpandedContext";

export default function SidebarToggleButton() {
  const { sidebarExpanded, setSidebarExpanded } = useContext(SidebarExpandedContext);
  return <button type="button" onClick={() => setSidebarExpanded(!sidebarExpanded)} className="hover:bg-mist-600 rounded-md p-2 cursor-pointer absolute top-0 left-0 mx-4 my-2">
    {sidebarExpanded ? <PanelLeftClose /> : <PanelLeftOpen />}
  </button>
}
