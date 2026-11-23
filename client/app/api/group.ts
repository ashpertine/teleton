import { getToken } from "~/routes/routeGuards/common";
import { handleFetchError, jsonFetch } from "./jsonFetch";
import { serverRoutes } from "./serverRoutes";
import type { Group, GetGroupData, User, MessageData, Message} from "../../types/api";

export async function getMyGroups(userId: number): Promise<{group: Group, withUser: User}[]> {
  const result = await jsonFetch<{ groups: {group: Group, withUser: User }[]}>("GET", serverRoutes.group.myGroups, null, getToken());
  handleFetchError(result);  
  return result.data!.groups;
}

export async function newDmApi(toUser: number, inviteMsg: string): Promise<Group> {
  const result = await jsonFetch<{ newDmGroup: Group}>("POST", serverRoutes.group.new.dmChat, { toUser, inviteMsg }, getToken());
  handleFetchError(result);

  return result.data!.newDmGroup;
}
export async function groupDataApi(groupId: number, pageMessageOffset?: number): Promise<GetGroupData> {
  const params = new URLSearchParams()
  if(pageMessageOffset) params.append("pageMsgOffset", String(pageMessageOffset));
  const result = (await jsonFetch<{ group: GetGroupData }>("GET", `${serverRoutes.group.base(groupId)}?${params.toString()}`, null, getToken()));
  handleFetchError(result);

  return result.data!.group;
}

export async function groupMessagesDataApi(groupId: number, pageMessageOffset?: number): Promise<MessageData> {
  const params = new URLSearchParams()
  if(pageMessageOffset) params.append("pageMsgOffset", String(pageMessageOffset));
  const result = (await jsonFetch<{ messageData: MessageData }>("GET", `${serverRoutes.group.messages(groupId)}?${params.toString()}`, null, getToken()));
  handleFetchError(result);

  return result.data!.messageData;
}