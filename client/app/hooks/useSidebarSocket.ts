import { useContext, useEffect } from "react";
import type { Socket } from "socket.io-client";
import { useOutletContext } from "react-router";
import type { UserContext } from "~/routes/routeGuards/common";
import { getMyGroups } from "~/api/group";
import { SidebarDataContext } from "~/context/sidebar-context";

export function useSidebarSocket(socket: Socket | null) {
  const userContext = useOutletContext<UserContext>();
  const { groups, setGroups, setSidebarError, sidebarError, setSidebarLoading, sidebarLoading } = useContext(SidebarDataContext);

  function loadUserGroups() {
    const user = userContext.user;
    if (!user) return;
    getMyGroups(user.id).then(grps => {
      setGroups(grps);
    }).catch(error => {
      setSidebarError(error as Error);
    }).finally(() => {
      setSidebarLoading(false);
    });
  }

  useEffect(() => {
    if (!socket) return;
    socket.on("group:new_grp_list_data", loadUserGroups);

    return () => {
      socket.off("group:new_grp_list_data", loadUserGroups);
    }
  }, [userContext.user, socket]);

  return { loadUserGroups }
}
