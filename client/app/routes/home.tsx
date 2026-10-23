import type { Route } from "./+types/home";
import Sidebar from "~/components/sidebar/Sidebar";
import { useState } from "react";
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
  const userContext = useOutletContext<UserContext>();
  const url = "http://localhost:3000/message"; // namespace message

  return <div className="bg-mist-900 h-screen text-mist-100 flex">
    <SidebarContext.Provider value={{ sidebarExpanded, setSidebarExpanded, sidebarDisplay, setSidebarDisplay }}>
      <Sidebar children={sidebarDisplay} />
    <div className="w-full m-2 flex justify-center">
      <SocketProvider url={url}>
        <Outlet context={userContext} />
      </SocketProvider>
    </div>
    </SidebarContext.Provider>
  </div>
}
