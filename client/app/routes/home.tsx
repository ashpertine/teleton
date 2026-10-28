import type { Route } from "./+types/home";
import Sidebar from "~/components/sidebar/Sidebar";
import { useState, useCallback, useEffect, useMemo } from "react";
import { RootContentSidebar } from "~/components/sidebar/RootContentSidebar";
import { SidebarContext } from "~/context/sidebar-context";
import { Outlet, useOutletContext } from "react-router";
import { type UserContext } from "./routeGuards/common";
import { SocketProvider } from "~/components/SocketProvider";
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

  const handleWindowResize = useCallback((event: Event) => {
    setWindowSize(window.innerWidth);
  }, []);

  const screenMedium = useMemo(() => { console.log(windowSize); return windowSize >= 768 && windowSize < 1024 }, [windowSize]);

  useEffect(() => {
    window.addEventListener('resize', handleWindowResize);
    return () => {
      window.removeEventListener('resize', handleWindowResize);
    };
  }, [handleWindowResize]);


  return <div className="bg-mist-900 h-screen text-mist-100 flex">
    <SidebarContext.Provider value={{ sidebarExpanded, setSidebarExpanded, sidebarDisplay, setSidebarDisplay, windowSize, setWindowSize }}>
      <Sidebar children={sidebarDisplay} />
      <div className="w-full m-2 flex justify-center">
        <div className={`${!screenMedium && sidebarExpanded ? "" : "md:mx-20 lg:mx-50 xl:mx-70"} min-w-30 w-full`}>
          <SocketProvider>
            <Outlet context={userContext} />
          </SocketProvider>
        </div>
      </div>
    </SidebarContext.Provider>
  </div>
}
