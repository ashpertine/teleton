import { useContext, useEffect, useRef, useState } from "react";
import { ArrowLeft, SquarePen } from "lucide-react";

import { type User } from "../../../types/api";
import { useNavigate } from "react-router";
import { EffectDebounce } from "../helpers/Debounce";
import { SidebarContext, SidebarDataContext } from "../../context/sidebar-context";
import { RootContentSidebar } from "./RootContentSidebar";

export default function CreateGroupSidebar() {
  const [groupName, setGroupName] = useState<string>("");
  const data = useContext(SidebarDataContext);
  const [results, setResults] = useState<User[]>([]);
  const { setSidebarDisplay } = useContext(SidebarContext);
  const debounceRef = useRef(new EffectDebounce(400));
  const navigate = useNavigate();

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
    </>
  );
}
