import { PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { useContext } from "react"
import { SidebarContext } from "../../context/sidebar-context";

export default function SidebarToggleButton() {
  const { sidebarExpanded, setSidebarExpanded } = useContext(SidebarContext);
  return <button type="button" onClick={() => setSidebarExpanded(!sidebarExpanded)} className="absolute z-50 hover:bg-mist-700 text-mist-500 rounded-md p-2 cursor-pointer top-0 left-0 mx-4 my-2">
    {sidebarExpanded ? <PanelLeftClose /> : <PanelLeftOpen />}
  </button>
}
