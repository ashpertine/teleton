import type { Route } from "./+types/home";
import { NavLink } from "react-router";
import Sidebar from "~/components/home/SideBar";
import { useState } from "react";
import UserSearchSideBar from "~/components/home/UserSearchSideBar";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Teleton" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  const [sidebarDisplay, setSideBarDisplay] = useState<React.ReactNode | null>(<UserSearchSideBar />);

  return <div className="bg-mist-900 h-screen">
    <Sidebar children={sidebarDisplay} />
  </div>
}
