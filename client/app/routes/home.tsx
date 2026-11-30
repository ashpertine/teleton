import type { Route } from "./+types/home";
import Sidebar from "~/components/sidebar/Sidebar";
import { useState, useCallback, useEffect, useMemo } from "react";
import { RootContentSidebar } from "~/components/sidebar/RootContentSidebar";
import { SidebarContext, SidebarDataContext } from "~/context/sidebar-context";
import { Outlet, useOutletContext } from "react-router";
import { type UserContext } from "./routeGuards/common";
import { SocketProvider } from "~/components/SocketProvider";
import { ScrollToBottom } from "~/components/generic/ScrollToBottom";
import { getMyGroups } from "~/api/group";
import type { GroupListItem } from "../../types/api";
export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Teleton" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  const [sidebarDisplay, setSidebarDisplay] = useState<React.ReactNode>(<RootContentSidebar />);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [windowSize, setWindowSize] = useState(window.innerWidth);
  const userContext = useOutletContext<UserContext>();

  // Global State
  const [groups, setGroups] = useState<GroupListItem[]>([]);
  const [sidebarLoading, setSidebarLoading] = useState(true);
  const [sidebarError, setSidebarError] = useState<Error | null>(null);
    
  const handleWindowResize = useCallback((event: Event) => {
    setWindowSize(window.innerWidth);
  }, []);

  useEffect(() => {
    window.addEventListener('resize', handleWindowResize);
    return () => {
      window.removeEventListener('resize', handleWindowResize);
    };
  }, [handleWindowResize]);

  // Load user's groups and DMs 
  useEffect(() => {
    const user = userContext.user;
    if(!user) return;
    getMyGroups(user.id).then(grps => {
      setGroups(grps);
    }).catch(error => {
      setSidebarError(error as Error);
    }).finally(() => {
      setSidebarLoading(false);
    });
  }, [userContext.user]);

  return <div className="bg-mist-900 h-screen text-mist-100 flex">
    <SidebarContext.Provider value={{ sidebarExpanded, setSidebarExpanded, sidebarDisplay, setSidebarDisplay, windowSize, setWindowSize, user: userContext.user }}>
      <SidebarDataContext.Provider value={{ groups, setGroups, sidebarLoading, setSidebarLoading, sidebarError, setSidebarError}}>
        <Sidebar children={sidebarDisplay} />
      </SidebarDataContext.Provider>
      <div className="w-full m-2 flex justify-center">
        <SocketProvider>
          <Outlet context={userContext} />
        </SocketProvider>
      </div>
    </SidebarContext.Provider>
  </div>
}
