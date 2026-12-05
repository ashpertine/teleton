import { useContext, useEffect } from "react";
import SidebarToggleButton from "./SidebarToggleButton";
import { SidebarContext, SidebarDataContext } from "../../context/sidebar-context";
import ErrorMessageBox from "../generic/ErrorMessageBox";
import { useSidebarSocket } from "~/hooks/useSidebarSocket";
import { SocketContext } from "~/context/socket-context";
import { useSocket } from "~/hooks/SocketHook";
import { useOutletContext } from "react-router";
import { type UserContext } from "~/routes/routeGuards/common";


export default function Sidebar({ children }: { children: React.ReactNode }) {
  const { sidebarExpanded } = useContext(SidebarContext);
  const { groups, setGroups, setSidebarError, sidebarError, setSidebarLoading, sidebarLoading } = useContext(SidebarDataContext);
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
      </div>
    </aside>
  </>
}
