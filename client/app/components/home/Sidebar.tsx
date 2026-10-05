import { useState } from "react";
import { useContext } from "react";
import SidebarToggleButton from "./SidebarToggleButton";
import { SidebarContext } from "../context/SidebarContext";


export default function Sidebar({ children }: { children: React.ReactNode }) {
  const { sidebarExpanded } = useContext(SidebarContext);
  return sidebarExpanded ? <aside className="bg-mist-800 h-full w-full md:w-3/4 lg:w-2/5 xl:w-1/4 shadow-md px-2 py-4">
    <SidebarToggleButton />
    <div className="h-full flex flex-col mx-4">
      {children}
    </div>
  </aside> : <SidebarToggleButton />
}
