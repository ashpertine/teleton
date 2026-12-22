import { getToken } from "~/routes/routeGuards/common";
import { handleFetchError, jsonFetch, UnauthorizedError } from "./jsonFetch";
import { serverRoutes } from "./serverRoutes";
import type { User, BlockedUser } from "../../types/api";

export async function userSearchApi(query: string): Promise<User[]> {
  const result = (await jsonFetch<{ foundUsers: User[] }>("GET", `${serverRoutes.user.search}?q=${encodeURIComponent(query)}`, null, getToken()));
  handleFetchError(result);

  return result.data!.foundUsers;
}

export async function getUserApi(userId: number) {
  const result = await jsonFetch<{ user: User, dm: number | null }>("GET", `${serverRoutes.user.base}/${userId}`, null, getToken());
  handleFetchError(result);

  return result.data!;
}

export async function getBlockedUsersApi() {
  const result = await jsonFetch<{ users: User[] }>("GET", `${serverRoutes.user.blockedUsers}`, null, getToken());
  handleFetchError(result);

  return result.data!;
}

export async function blockUserApi(userId: number) {
  const result = await jsonFetch<{ blocked: BlockedUser }>("POST", `${serverRoutes.user.block(userId)}`, null, getToken());
  handleFetchError(result);

  return result.data!.blocked;
}

export async function unblockUserApi(userId: number) {
  const result = await jsonFetch<{ blocked: BlockedUser | null }>("POST", `${serverRoutes.user.unblock(userId)}`, null, getToken());
  handleFetchError(result);

  return result.data!.blocked;
}
