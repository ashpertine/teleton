import { useState } from "react";
import { useContext } from "react";
import SidebarToggleButton from "./SidebarToggleButton";
import { SidebarContext } from "../../context/sidebar-context";


export default function Sidebar({ children }: { children: React.ReactNode }) {
  const { sidebarExpanded } = useContext(SidebarContext);
  return <>
    <SidebarToggleButton />
    <aside
      className={`${sidebarExpanded ? "" : "hidden"} z-10 bg-mist-800 shrink-0 absolute top-0 left-0 h-full w-full md:w-[80%] md:rounded-br-3xl md:rounded-tr-3xl shadow-xl lg:w-[30%] lg:shadow-transparent lg:static xl:w-[25%] px-2 py-4`}>
      <div className="h-full flex flex-col mx-4">
        {children}
      </div>
    </aside>
  </>
}
