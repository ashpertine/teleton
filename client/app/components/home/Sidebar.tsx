import { useContext } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { SidebarExpandedContext } from "../context/SidebarExpandedContext";
import SidebarToggleButton from "./SidebarToggleButton";

const transition = { type: "spring", bounce: 0, duration: 0.35 } as const;

export default function Sidebar({ children }: { children: React.ReactNode }) {
  const { sidebarExpanded } = useContext(SidebarExpandedContext);

  return <MotionConfig transition={transition} reducedMotion="user">
    <motion.aside
      className="bg-mist-800 h-full shadow-md overflow-hidden grid shrink-0"
      initial={false}
      animate={{ width: sidebarExpanded ? "auto" : 80 }}
    >
      <AnimatePresence initial={false}>
        {sidebarExpanded ? <motion.div
          key="expanded"
          className="col-start-1 row-start-1 h-full w-[92vw] md:w-[75vw] lg:w-[40vw] xl:w-[25vw] px-8 py-8"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
        >
          {children}
        </motion.div> : <motion.div
          key="collapsed"
          className="col-start-1 row-start-1 h-full p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <SidebarToggleButton />
        </motion.div>}
      </AnimatePresence>
    </motion.aside>
  </MotionConfig>
}
