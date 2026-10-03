import { PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { useContext } from "react"
import { SidebarExpandedContext } from "../context/SidebarExpandedContext";

export default function SidebarToggleButton() {
  const { sidebarExpanded, setSidebarExpanded } = useContext(SidebarExpandedContext);
  return <button type="button" onClick={() => setSidebarExpanded(!sidebarExpanded)} className={sidebarExpanded ? "" : "mt-1"}>
    {sidebarExpanded ? <PanelLeftClose /> : <PanelLeftOpen />}
  </button>
}
