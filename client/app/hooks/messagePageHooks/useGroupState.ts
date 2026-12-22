import { useEffect, useState } from "react";
import type { GetGroupData } from "../../../types/api"
import { useOutletContext } from "react-router";
import type { UserContext } from "~/routes/routeGuards/common";

export type GroupState = { // object used to dynamically show components and information to the user
  infoMsg?: string,
  inputComp: "acceptPrompt" | "msgBox"
  dmInactive: boolean
  dmBlockedByOtherUser: boolean
}

export function useGroupState(groupData: GetGroupData | null, setError: React.Dispatch<React.SetStateAction<string | null>>) {
  const [groupState, setGroupState] = useState<GroupState | null>(null);
  const { user } = useOutletContext<UserContext>();

  function getGroupState() {
    if (!groupData || !user) return null;

    let stateObj = {} as GroupState;
    const thisUser = groupData.users.find(x => x.userId === user.id);
    const otherUsers = groupData.users.filter(x => x.userId !== user.id);
    const invitedUsers = otherUsers.filter(user => user.role === "invited");
    const activeUsers = groupData.users.filter(user => user.role !== "left");
    const dmInactive = groupData.meta.is_dm && activeUsers.length < 2;

    const dmBlockedByOtherUser = dmInactive && activeUsers.some(u => u.userId === user.id);

    const noOfInvitedUsers = invitedUsers.length;
    if (!thisUser) {
      setError("Cannot find current user while constructing group state.");
      return null;
    }

    if (thisUser.role === "invited") {
      stateObj.inputComp = "acceptPrompt";
    } else {
      stateObj.inputComp = "msgBox";
    }

    if (thisUser.role === "left") {
      stateObj.infoMsg = groupData.meta.is_dm ? "You are currently unable to message this user. Review your blocked user list." : "You have left this group chat.";
    } else if (noOfInvitedUsers > 0 && thisUser.role !== "invited") {
      if (noOfInvitedUsers === 1) {
        stateObj.infoMsg = `${invitedUsers[0]!.username} has been invited to your chat.`;
      } else if (noOfInvitedUsers === 2) {
        stateObj.infoMsg = `${invitedUsers[0]!.username} and ${invitedUsers[1]!.username} have been invited to your chat.`
      } else {
        stateObj.infoMsg = `${invitedUsers[0]!.username}, ${invitedUsers[1]!.username} and ${noOfInvitedUsers - 2} other users have been invited to your chat.`
      }
    }

    stateObj.dmInactive = dmInactive;
    stateObj.dmBlockedByOtherUser = dmBlockedByOtherUser;
    return stateObj;
  }

  // Choose which box component to use or whether to show an info message
  useEffect(() => {
    setGroupState(getGroupState());
  }, [groupData, user]);

  return { groupState, setGroupState };
}
