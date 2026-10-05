import { useState, useEffect, useContext } from "react";
import { MessageSquarePlus, MessagesSquare, type LucideIcon, Icon } from "lucide-react";
import UserSearchSideBar from "./UserSearchSidebar";
import { SidebarContext } from "../context/SidebarContext";

function SelectionButton({ icon: Icon, text, onClickFunc }: { icon: LucideIcon, text: string, onClickFunc: (event: React.MouseEvent, ...other: unknown[]) => void }) {
  return <button type="button" className="w-full gap-3 p-2 rounded-xl bg-mist-700 text-left cursor-pointer transition-colors hover:bg-mist-600 focus-visible:bg-mist-600 focus-visible:outline-1 focus-visible:outline-mist-500"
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
    <div className="flex-1 flex flex-col gap-2 min-h-0 overflow-y-auto -mx-2 px-2">
      <SelectionButton icon={MessageSquarePlus} text="New Direct Message" onClickFunc={(event) => { setSidebarDisplay(<UserSearchSideBar />) }} />
      <SelectionButton icon={MessagesSquare} text="New Group" onClickFunc={(event) => { return; }} />
    </div>
  </>
}
