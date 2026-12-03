import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, SquarePen } from "lucide-react";

import { type GroupListItem, type User } from "../../../types/api";
import { useNavigate } from "react-router";
import { EffectDebounce } from "../helpers/Debounce";
import { SidebarContext, SidebarDataContext } from "../../context/sidebar-context";
import { RootContentSidebar } from "./RootContentSidebar";


const avatarColors = [
  "bg-sky-600",
  "bg-emerald-600",
  "bg-violet-600",
  "bg-rose-600",
  "bg-amber-600",
  "bg-teal-600",
];

function Checkbox({ ref }: { ref?: React.RefObject<HTMLInputElement | null> }) {
  return <div className="inline-flex items-center">
    <label className="flex items-center cursor-pointer relative">
      <input ref={ref} type="checkbox" className="peer h-5 w-5 cursor-pointer transition-all appearance-none rounded shadow hover:shadow-md border border-slate-300 checked:bg-sky-600 checked:border-sky-600" />
      <span className="absolute text-white opacity-0 peer-checked:opacity-100 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" stroke="currentColor" stroke-width="1">
          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
        </svg>
      </span>
    </label>
  </div>
}

function UserCheckboxItem({ data }: { data: GroupListItem }) {
  const avatarColor = data.withUser ? avatarColors[data.withUser.id % avatarColors.length] : null;
  const checkboxRef = useRef<HTMLInputElement | null>(null);

  function toggleCheck() {
    if (!checkboxRef.current) return;

    checkboxRef.current.checked = !checkboxRef.current.checked;
  }

  return <li>
    <div className="w-full flex items-center select-none gap-3 p-2 rounded-xl text-left cursor-pointer transition-colors hover:bg-mist-700 focus-visible:bg-mist-700 focus-visible:outline-1 focus-visible:outline-mist-500" onClick={() => toggleCheck()}>
      <div className={`${avatarColor} size-11 shrink-0 rounded-full flex items-center justify-center text-lg font-semibold text-white select-none`}>
        {data.withUser?.username.charAt(0).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-medium text-mist-100 truncate">{data.withUser ? data.withUser.username : "Unknown User"}</span>
        </div>
        <p className="text-sm text-mist-400 truncate">
          Click to message
        </p>
      </div>
      <Checkbox ref={checkboxRef} />
    </div>
  </li>
}

export default function CreateGroupSidebar() {
  const [groupName, setGroupName] = useState<string>("");
  const data = useContext(SidebarDataContext);
  const [results, setResults] = useState<User[]>([]);
  const { setSidebarDisplay, setSidebarExpanded } = useContext(SidebarContext);
  const { groups } = useContext(SidebarDataContext);
  const debounceRef = useRef(new EffectDebounce(400));
  const navigate = useNavigate();

  const dms = useMemo(() => groups.filter(grp => grp.group.is_dm && grp.withUser), [groups]);
  return (
    <>
      <h1 className="text-4xl select-none mb-2 mt-8 text-mist-200 flex items-center gap-2">
        <button type="button" className="hover:bg-mist-600 rounded-md p-1 pr-1.5 cursor-pointer" onClick={() => setSidebarDisplay(<RootContentSidebar />)}>
          <ArrowLeft />
        </button>
        <span>Create New Group</span>
      </h1>
      <div className="bg-mist-700 rounded-xl p-1 flex items-center cursor-text">
        <label htmlFor="new-group-name">
          <SquarePen className="mx-2" />
        </label>
        <input type="text" id="new-group-name" className="bg-mist-700 rounded-full p-1 flex-1 outline-0 mr-2 min-w-0" placeholder="Enter a name..." onChange={(event) => setGroupName(event.target.value)}></input>
      </div>
      <div className="mt-2">
        <ul className="flex flex-col gap-2">
          {dms.map(grp => <UserCheckboxItem key={`key-${grp.group.id}`} data={grp} />)}
        </ul>
      </div>
    </>
  );
}
