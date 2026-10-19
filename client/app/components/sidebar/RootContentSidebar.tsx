import { useState, useEffect, useContext } from "react";
import { MessageSquarePlus, MessagesSquare, type LucideIcon, Icon } from "lucide-react";
import UserSearchSideBar from "./UserSearchSidebar";
import { SidebarContext } from "../../context/sidebar-context";

function SelectionButton({ icon: Icon, text, onClickFunc }: { icon: LucideIcon, text: string, onClickFunc: (event: React.MouseEvent, ...other: unknown[]) => void }) {
  return <button type="button" 
          className="w-full gap-2 p-2 rounded-xl flex-1 min-w-50 text-sm md:text-base
                     bg-mist-700 text-left cursor-pointer transition-colors hover:bg-mist-600 
                     focus-visible:bg-mist-600 focus-visible:outline-1 focus-visible:outline-mist-500"
                      onClick={(event) => onClickFunc(event)}>
    <div className="flex gap-2 p-2 items-center">
      <Icon size={18} />
      <span className="font-medium text-mist-100 truncate">{text}</span>
    </div>
  </button>
}

export function RootContentSidebar() {
  const { sidebarDisplay, setSidebarDisplay } = useContext(SidebarContext);
  return <>
    <h1 className="text-4xl select-none mb-2 mt-8 text-mist-200">Home</h1>
    <div className="flex flex-col gap-2 overflow-y-auto">
      <div className="flex flex-wrap gap-2 lg:flex-col overflow-hidden">
        <SelectionButton icon={MessageSquarePlus} text="New Direct Message" onClickFunc={(event) => { setSidebarDisplay(<UserSearchSideBar />) }} />
        <SelectionButton icon={MessagesSquare} text="New Group" onClickFunc={(event) => { return; }} />
      </div>
    </div>
  </>
}
