import { useContext, useEffect } from "react";
import { Settings } from "lucide-react";
import SidebarToggleButton from "./SidebarToggleButton";
import { SidebarContext, SidebarDataContext } from "../../context/sidebar-context";
import ErrorMessageBox from "../generic/ErrorMessageBox";
import { useSidebarSocket } from "~/hooks/useSidebarSocket";
import { useSocket } from "~/hooks/SocketHook";
import { NavLink, useOutletContext } from "react-router";
import { type UserContext } from "~/routes/routeGuards/common";


export default function Sidebar({ children }: { children: React.ReactNode }) {
  const { sidebarExpanded, setSidebarExpanded, windowSize } = useContext(SidebarContext);
  const { setGroups, setSidebarError, sidebarError, setSidebarLoading, sidebarLoading } = useContext(SidebarDataContext);
  const mainSocket = useSocket("main");
  const { user } = useOutletContext<UserContext>();
  const { loadUserGroups } = useSidebarSocket(mainSocket);

  useEffect(() => {
    loadUserGroups();
  }, [user]);

  if (sidebarLoading) {
    return <div>Loading</div>
  }

  if (sidebarError) {
    return <ErrorMessageBox message={sidebarError.message} />
  }
  return <>
    <SidebarToggleButton />
    <aside
      className={`${sidebarExpanded ? "" : "hidden"} z-49 bg-mist-800 shrink-0 absolute inset-0 md:w-[80%] md:rounded-br-3xl md:rounded-tr-3xl shadow-xl lg:w-[30%] lg:shadow-transparent lg:static xl:w-[25%] px-2 py-4`}>
      <div className="h-full flex flex-col mx-4">
        {children}
        <div className="mt-auto pt-4">
          <NavLink
            to="/about"
            aria-label="About"
            onClick={() => { if (windowSize < 1024) setSidebarExpanded(false); }}
            className={({ isActive }) => `w-fit flex items-center p-2 rounded-xl cursor-pointer transition-colors hover:bg-mist-700 focus-visible:bg-mist-700 focus-visible:outline-1 focus-visible:outline-mist-500 ${isActive ? "bg-mist-700" : ""}`}
          >
            <Settings size={16} />
          </NavLink>
        </div>
      </div>
    </aside>
  </>
}
