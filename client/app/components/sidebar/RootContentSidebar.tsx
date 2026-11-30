import { useState, useEffect, useContext } from "react";
import { MessageSquarePlus, MessagesSquare, type LucideIcon, Icon, Divide } from "lucide-react";
import UserSearchSideBar from "./UserSearchSidebar";
import { SidebarContext, SidebarDataContext } from "../../context/sidebar-context";
import { getMyGroups } from "~/api/group";
import type { Group, User, GroupListItem } from "../../../types/api";
import ErrorMessageBox from "../generic/ErrorMessageBox";
import { NavLink } from "react-router";
import CreateGroupSidebar from "./CreateGroupSidebar";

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

const avatarColors = [
  "bg-sky-600",
  "bg-emerald-600",
  "bg-violet-600",
  "bg-rose-600",
  "bg-amber-600",
  "bg-teal-600",
];

function GroupListItem({ data, hideSidebar }: { data: GroupListItem, hideSidebar: () => unknown}) {
    return <li>
    <NavLink onClick={() => hideSidebar()} to={`/`} className="w-full flex items-center gap-3 p-2 rounded-xl text-left cursor-pointer transition-colors hover:bg-mist-700 focus-visible:bg-mist-700 focus-visible:outline-1 focus-visible:outline-mist-500">
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-medium text-mist-100 truncate">{data.group.name}</span>
        </div>
        <p className="text-sm text-mist-400 truncate">
          Click to message
        </p>
      </div>
    </NavLink>
  </li>
}

function DMListItem({ data, hideSidebar }: { data: GroupListItem, hideSidebar: () => unknown }) {
  const avatarColor = data.withUser ? avatarColors[data.withUser.id % avatarColors.length] : null;

  return data.withUser ? <li>
    <NavLink onClick={() => hideSidebar()} to={`/group/newDm?user=${data.withUser.id}`} className="w-full flex items-center gap-3 p-2 rounded-xl text-left cursor-pointer transition-colors hover:bg-mist-700 focus-visible:bg-mist-700 focus-visible:outline-1 focus-visible:outline-mist-500">
      <div className={`${avatarColor} size-11 shrink-0 rounded-full flex items-center justify-center text-lg font-semibold text-white select-none`}>
        {data.withUser.username.charAt(0).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-medium text-mist-100 truncate">{data.withUser.username}</span>
        </div>
        <p className="text-sm text-mist-400 truncate">
          Click to message
        </p>
      </div>
    </NavLink>
  </li> : <li>
    <NavLink onClick={() => hideSidebar()} to={`#`} className="w-full flex items-center gap-3 p-2 rounded-xl text-left cursor-pointer transition-colors hover:bg-mist-700 focus-visible:bg-mist-700 focus-visible:outline-1 focus-visible:outline-mist-500">
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-medium text-mist-100 truncate italic">Deleted user</span>
        </div>
        <p className="text-sm text-mist-400 truncate">
          Click to message
        </p>
      </div>
    </NavLink>
  </li>
}

export function RootContentSidebar() {
  const { sidebarDisplay, setSidebarDisplay, setSidebarExpanded, windowSize } = useContext(SidebarContext);
  const { groups, sidebarLoading, sidebarError } = useContext(SidebarDataContext);

  function hideSidebar () {
    if(windowSize < 1024) {
      setSidebarExpanded(false);
    }
  }

  if(sidebarError) return <ErrorMessageBox message={sidebarError.message}/>
  
  return <>
    <h1 className="text-4xl select-none mb-2 mt-8 text-mist-200">Home</h1>
    <div className="flex flex-col gap-2 overflow-y-auto">
      <div className="flex flex-wrap gap-2 lg:flex-col overflow-hidden">
        <SelectionButton icon={MessageSquarePlus} text="New Direct Message" onClickFunc={(event) => { setSidebarDisplay(<UserSearchSideBar />) }} />
        <SelectionButton icon={MessagesSquare} text="New Group" onClickFunc={(event) => { setSidebarDisplay(<CreateGroupSidebar />)}} />
      </div>
      {sidebarLoading ? <div>Loading</div> : (groups.length > 0 ? groups.map(grp => 
      <div key={`group-item-${grp.group.id}`}>
        {grp.group.is_dm ? <DMListItem data={grp} hideSidebar={hideSidebar} /> : <GroupListItem data={grp} hideSidebar={hideSidebar}/>}
      </div>) 
      : <div>You don't have any conversations right now.</div>)}
    </div>
  </>
}
