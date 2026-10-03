import { createContext } from "react";

export const SidebarExpandedContext = createContext<{ sidebarExpanded: boolean, setSidebarExpanded: React.Dispatch<React.SetStateAction<boolean>> }>({
  sidebarExpanded: true,
  setSidebarExpanded: () => { }
});
