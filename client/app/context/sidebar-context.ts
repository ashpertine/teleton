import { createContext } from "react";
import type { User } from "../../types/api";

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
