import { createContext } from "react";

export const SidebarContext = createContext<{
  sidebarExpanded: boolean,
  setSidebarExpanded: React.Dispatch<React.SetStateAction<boolean>>,
  sidebarDisplay: React.ReactNode,
  setSidebarDisplay: React.Dispatch<React.ReactNode>,
  windowSize: number,
  setWindowSize: React.Dispatch<React.SetStateAction<number>>
}>({
  sidebarExpanded: true,
  setSidebarExpanded: () => { },
  sidebarDisplay: null,
  setSidebarDisplay: () => { },
  windowSize: 0,
  setWindowSize: () => { }
});
