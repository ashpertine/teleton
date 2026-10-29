import { useContext, useMemo } from "react";
import { SidebarContext } from "~/context/sidebar-context";

export function HomepageMargin({ divRef, addOverflow = false, children }: { divRef?: React.RefObject<HTMLDivElement | null>, addOverflow?: boolean, children: React.ReactNode }) {
  const { windowSize, sidebarExpanded } = useContext(SidebarContext);
  const screenMedium = useMemo(() => windowSize >= 768 && windowSize < 1024, [windowSize]);

  return <div ref={divRef} className={`${!screenMedium && sidebarExpanded ? "" : "md:px-20 lg:px-50 xl:px-70"} ${addOverflow ? "scrollbar-thin scrollbar-thumb-mist-600" : ""} relative w-full overflow-y-auto`}>
    {children}
  </div>
}
