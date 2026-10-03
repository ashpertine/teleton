import type { Route } from "./+types/home";
import { NavLink } from "react-router";
import Sidebar from "~/components/home/Sidebar";
import { useEffect, useState } from "react";
import UserSearchSideBar from "~/components/home/UserSearchSideBar";
import { SidebarExpandedContext } from "~/components/context/SidebarExpandedContext";
import SidebarToggleButton from "~/components/home/SidebarToggleButton";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Teleton" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  const [sidebarDisplay, setSidebarDisplay] = useState<React.ReactNode | null>(<UserSearchSideBar />);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);

  useEffect(() => {
    console.log(sidebarExpanded);
  }, [sidebarExpanded]);

  return <div className="bg-mist-900 h-screen text-mist-100 flex">
    <SidebarExpandedContext.Provider value={{ sidebarExpanded, setSidebarExpanded }}>
      <Sidebar children={sidebarDisplay} />
    </SidebarExpandedContext.Provider>
  </div>
}
