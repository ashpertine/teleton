import { Users } from "lucide-react";
import { Info } from 'lucide-react';
import type { GetGroupData } from "../../../types/api";
import avatarColors from "../generic/avatarColors";
import buttonStyle from "../generic/ButtonStyle";
import { NavLink } from "react-router";

export function ChatHeader({ groupData, currentUserId }: { groupData: GetGroupData, currentUserId: number }) {
  const { meta, users } = groupData;
  const activeUsers = users.filter(u => u.role !== "left");

  if (meta.is_dm) {
    const other = users.find(u => u.userId !== currentUserId);
    if (!other) return null;
    const avatarColor = avatarColors[other.userId % avatarColors.length];

    return <header className="sticky top-0 z-20 flex items-center gap-3 p-3 bg-mist-900 border-b border-mist-600">
      <div className={`${avatarColor} size-10 shrink-0 rounded-full flex items-center justify-center text-lg font-semibold text-white select-none`}>
        {other.username.charAt(0).toUpperCase()}
      </div>
      <h1 className="font-medium text-mist-100 truncate">{other.username}</h1>
      <NavLink to={`/group/${groupData.meta.id}/about`}>
        <Info className="size-5 text-mist-50 cursor-pointer hover:translate-y-0.5 transition-all" />
      </NavLink>
    </header>;
  }

  const groupName = meta.name ?? activeUsers.map(u => u.username).join(", ");

  return <header className="sticky top-0 z-20 flex items-center gap-3 p-3 bg-mist-900 border-b border-mist-600">
    <div className="size-10 shrink-0 rounded-full flex items-center justify-center bg-mist-500 text-white select-none">
      <Users aria-hidden="true" className="size-5" />
    </div>
    <div className="min-w-0">
      <h1 className="font-medium text-mist-100 truncate">{groupName}</h1>
      <p className="text-sm text-mist-400 truncate">{activeUsers.length} members</p>
    </div>
    <NavLink to={`/group/${groupData.meta.id}/about`}>
      <Info className="size-5 text-mist-50 cursor-pointer hover:translate-y-0.5 transition-all" />
    </NavLink>
  </header>;
}
