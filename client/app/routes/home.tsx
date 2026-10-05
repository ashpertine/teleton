import type { Route } from "./+types/home";
import { NavLink } from "react-router";
import Sidebar from "~/components/home/Sidebar";
import { useEffect, useState } from "react";
import UserSearchSidebar from "~/components/home/UserSearchSidebar";
import { RootContentSidebar } from "~/components/home/RootContentSidebar";
import { SidebarContext } from "~/components/context/SidebarContext";
import SidebarToggleButton from "~/components/home/SidebarToggleButton";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Teleton" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  const [sidebarDisplay, setSidebarDisplay] = useState<React.ReactNode>(<RootContentSidebar />);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);

  return <div className="bg-mist-900 h-screen text-mist-100 flex">
    <SidebarContext.Provider value={{ sidebarExpanded, setSidebarExpanded, sidebarDisplay, setSidebarDisplay }}>
      <Sidebar children={sidebarDisplay} />
    </SidebarContext.Provider>
  </div>
}
