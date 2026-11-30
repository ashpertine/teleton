import { createContext } from "react";
import type { GroupListItem, User } from "../../types/api";

export const SidebarContext = createContext<{
  sidebarExpanded: boolean,
  setSidebarExpanded: React.Dispatch<React.SetStateAction<boolean>>,
  sidebarDisplay: React.ReactNode,
  setSidebarDisplay: React.Dispatch<React.ReactNode>,
  windowSize: number,
  setWindowSize: React.Dispatch<React.SetStateAction<number>>,
  user: User | null
}>({
  sidebarExpanded: true,
  setSidebarExpanded: () => { },
  sidebarDisplay: null,
  setSidebarDisplay: () => { },
  windowSize: 0,
  setWindowSize: () => { },
  user: null
});

export const SidebarDataContext = createContext<{
  groups: GroupListItem[],
  setGroups: React.Dispatch<React.SetStateAction<GroupListItem[]>>,
  sidebarLoading: boolean,
  setSidebarLoading: React.Dispatch<React.SetStateAction<boolean>>,
  sidebarError: Error | null,
  setSidebarError: React.Dispatch<React.SetStateAction<Error | null>>,
}>({
  groups: [],
  setGroups: () => {},
  sidebarLoading: true,
  setSidebarLoading: () => {},
  sidebarError: null,
  setSidebarError: () => {}
});
