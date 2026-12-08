import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, SquarePen } from "lucide-react";

import { type User } from "../../../types/api";
import { useNavigate } from "react-router";
import { SidebarContext, SidebarDataContext } from "../../context/sidebar-context";
import { RootContentSidebar } from "./RootContentSidebar";
import avatarColors from "../generic/avatarColors";
import { Checkbox } from "../generic/Checkbox";
import { newGrpApi } from "~/api/group";


function UserCheckboxItem({ user, setSelectedUsers }: { user: User, setSelectedUsers: React.Dispatch<React.SetStateAction<User[]>> }) {
  const avatarColor = avatarColors[user.id % avatarColors.length];
  const checkboxRef = useRef<HTMLInputElement | null>(null);
  const [checked, setChecked] = useState<boolean>(false);

  useEffect(() => {
    if (checked) {
      setSelectedUsers(prev => Array.from(new Set([...prev, user])));
    } else {
      setSelectedUsers(prev => prev.filter(u => u.id !== user.id))
    }
  }, [checked])

  return <li>
    <div
      className="w-full flex items-center select-none gap-3 p-2 rounded-xl text-left cursor-pointer transition-colors hover:bg-mist-700 focus-visible:bg-mist-700 focus-visible:outline-1 focus-visible:outline-mist-500"
      onClick={() => setChecked(!checked)}>
      <div className={`${avatarColor} size-8 shrink-0 rounded-full flex items-center justify-center text-lg font-semibold text-white select-none`}>
        {user.username.charAt(0).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-medium text-mist-100 truncate">{user.username}</span>
        </div>
      </div>
      <Checkbox ref={checkboxRef} name={"selectedUsers"} value={String(user.id)} checked={checked} setChecked={setChecked} />
    </div>
  </li>
}

export default function CreateGroupSidebar() {
  const [groupName, setGroupName] = useState<string>("");
  const { setSidebarError, setSidebarLoading } = useContext(SidebarDataContext);
  const { setSidebarDisplay, setSidebarExpanded } = useContext(SidebarContext);
  const { groups } = useContext(SidebarDataContext);
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [canCreate, setCanCreate] = useState<boolean>(false);
  const navigate = useNavigate();
  const knownUsers = useMemo(() => groups.filter(grp => grp.group.is_dm && grp.withUser).map(grp => grp.withUser!), [groups]);

  useEffect(() => {
    if (selectedUsers.length > 1 && groupName.length > 5) {
      setCanCreate(true);
      return;
    }

    setCanCreate(false);
  }, [selectedUsers, groupName]);

  async function submitCreateNewGroup() {
    setSidebarLoading(true);
    try {
      const newGroup = await newGrpApi(selectedUsers.map(_ => _.id), groupName);
      setSidebarDisplay(<RootContentSidebar />);
      return navigate(`/group/${newGroup.id}`);
    } catch (error) {
      setSidebarError(error as Error);
    } finally {
      setSidebarLoading(false);
    }
  }

  return (
    <>
      <h1 className="text-4xl select-none mb-2 mt-8 text-mist-200 flex items-center gap-2">
        <button type="button" className="hover:bg-mist-600 rounded-md p-1 pr-1.5 cursor-pointer" onClick={() => setSidebarDisplay(<RootContentSidebar />)}>
          <ArrowLeft />
        </button>
        <span className="text-nowrap">New Group</span>
      </h1>
      <form onSubmit={e => e.preventDefault()}>
        <div className="flex gap-2">
          <div className="flex-1 bg-mist-700 rounded-xl p-1 flex items-center cursor-text min-w-40">
            <label htmlFor="new-group-name">
              <SquarePen className="mx-2" />
            </label>
            <input type="text" id="new-group-name" className="bg-mist-700 rounded-full p-1 flex-1 outline-0 mr-2 min-w-0" placeholder="Enter a name..." onChange={(event) => setGroupName(event.target.value)}></input>
          </div>
          <button className="disabled:hover:bg-mist-300 bg-mist-300 text-mist-900 disabled:text-mist-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl p-1 pr-1.5 cursor-pointer hover:translate-y-0.5 disabled:hover:translate-y-0 transition-all"
            disabled={!canCreate}
            onClick={submitCreateNewGroup}>
            Create
          </button>
        </div>
        {selectedUsers.length > 0 ?
          <span className="text-mist-300 text-sm mt-2">{selectedUsers.length} selected</span>
          : null}
        <div className="mt-2 flex-1 min-h-0 overflow-y-auto">
          <ul className="flex flex-col gap-2">
            {knownUsers.map(user => <UserCheckboxItem key={`key-${user.id}`} user={user} setSelectedUsers={setSelectedUsers} />)}
          </ul>
        </div>
      </form>
    </>
  );
}
