import { useEffect, useState } from "react";
import type { GetGroupData } from "../../../types/api"
import { useOutletContext } from "react-router";
import type { UserContext } from "~/routes/routeGuards/common";

export type GroupState = { // object used to dynamically show components and information to the user
  infoMsg?: string,
  inputComp: "acceptPrompt" | "msgBox"
}

export function useGroupState(groupData: GetGroupData | null, setError: React.Dispatch<React.SetStateAction<string | null>>) {
  const [groupState, setGroupState] = useState<GroupState | null>(null);
  const { user } = useOutletContext<UserContext>();
  
  function getGroupState() {
    if (!groupData) return null;

    let stateObj = {} as GroupState;
    if (groupData.meta.is_dm) {
      const thisUser = groupData.users.find(x => x.userId === user!.id);
      const otherUser = groupData.users.find(x => x.userId !== user!.id);
      if (!otherUser || !thisUser) {
        setError("Cannot find user for DM.");
        return null;
      }

      if (thisUser.role === "invited") {
        stateObj.inputComp = "acceptPrompt";
      } else {
        stateObj.inputComp = "msgBox";
      }

      if (otherUser.role === "invited") {
        stateObj.infoMsg = `${otherUser.username} has been invited to your chat.`;
      }
    }

    return stateObj;
  }

    // Choose which box component to use or whether to show an info message
    useEffect(() => {
      setGroupState(getGroupState());
    }, [groupData]);

    return {groupState, setGroupState};
}