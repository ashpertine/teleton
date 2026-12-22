import { getToken } from "~/routes/routeGuards/common";
import { handleFetchError, jsonFetch } from "./jsonFetch";
import { serverRoutes } from "./serverRoutes";
import type { Group, GetGroupData, User, MessageData, Message } from "../../types/api";

export async function getMyGroups(userId: number): Promise<{ group: Group, withUser: User }[]> {
  const result = await jsonFetch<{ groups: { group: Group, withUser: User }[] }>("GET", serverRoutes.group.myGroups, null, getToken());
  handleFetchError(result);
  return result.data!.groups;
}

export async function newDmApi(toUser: number, inviteMsg: string): Promise<Group> {
  const result = await jsonFetch<{ newDmGroup: Group }>("POST", serverRoutes.group.new.dmChat, { toUser, inviteMsg }, getToken());
  handleFetchError(result);

  return result.data!.newDmGroup;
}

export async function newGrpApi(selectedUsers: number[], name: string): Promise<Group> {
  const result = await jsonFetch<{ newGroup: Group }>("POST", serverRoutes.group.new.grpChat, { selectedUsers, name }, getToken());
  handleFetchError(result);

  return result.data!.newGroup;
}

export async function groupDataApi(groupId: number): Promise<GetGroupData> {
  const result = (await jsonFetch<{ group: GetGroupData }>("GET", `${serverRoutes.group.base(groupId)}`, null, getToken()));
  handleFetchError(result);

  return result.data!.group;
}

export async function groupMessagesDataApi(groupId: number, nextCursor?: number): Promise<MessageData> {
  const params = new URLSearchParams()
  if (nextCursor) params.append("nextCursor", String(nextCursor));
  const result = (await jsonFetch<{ messageData: MessageData }>("GET", `${serverRoutes.group.messages(groupId)}?${params.toString()}`, null, getToken()));
  handleFetchError(result);

  return result.data!.messageData;
}

export async function modifyGrpApi(groupId: number, name: string | FormDataEntryValue, description: string | FormDataEntryValue): Promise<Group> {
  const result = (await jsonFetch<{ group: Group }>("PATCH", serverRoutes.group.base(groupId), { name, description }, getToken()));
  handleFetchError(result);

  return result.data!.group;
}

export async function leaveGrpApi(groupId: number): Promise<void> {
  const result = await jsonFetch<{ groupId: number }>("POST", serverRoutes.group.leave(groupId), null, getToken());
  handleFetchError(result);
}
