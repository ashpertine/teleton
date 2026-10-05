import { createContext } from "react";

export const SidebarContext = createContext<{ sidebarExpanded: boolean, setSidebarExpanded: React.Dispatch<React.SetStateAction<boolean>>, sidebarDisplay: React.ReactNode, setSidebarDisplay: React.Dispatch<React.ReactNode> }>({
  sidebarExpanded: true,
  setSidebarExpanded: () => { },
  sidebarDisplay: null,
  setSidebarDisplay: () => { }
});
