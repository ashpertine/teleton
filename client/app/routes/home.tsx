import type { Route } from "./+types/home";
import Sidebar from "~/components/sidebar/Sidebar";
import { useState } from "react";
import { RootContentSidebar } from "~/components/sidebar/RootContentSidebar";
import { SidebarContext } from "~/context/SidebarContext";
import { MainDisplayContext } from "~/context/MainDisplayContext";
import { MessageView } from "~/components/main/MessageView";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Teleton" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  const [sidebarDisplay, setSidebarDisplay] = useState<React.ReactNode>(<RootContentSidebar />);
  const [mainDisplay, setMainDisplay] = useState<React.ReactNode>(<MessageView />);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);

  return <div className="bg-mist-900 h-screen text-mist-100 flex">
    <MainDisplayContext.Provider value={{mainDisplay, setMainDisplay}}>
      <SidebarContext.Provider value={{ sidebarExpanded, setSidebarExpanded, sidebarDisplay, setSidebarDisplay }}>
        <Sidebar children={sidebarDisplay} />
      </SidebarContext.Provider>
      <div className="w-full m-2" onClick={() => { sidebarExpanded ? setSidebarExpanded(false) : null }}>
        {mainDisplay}
      </div>
    </MainDisplayContext.Provider>
  </div>
}
