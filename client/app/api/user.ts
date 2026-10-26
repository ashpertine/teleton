import { getToken } from "~/routes/routeGuards/common";
import { handleFetchError, jsonFetch, UnauthorizedError } from "./jsonFetch";
import { serverRoutes } from "./serverRoutes";
import type { User } from "../../types/api";

export async function userSearchApi(query: string): Promise<User[]> {
  const result = (await jsonFetch<{ foundUsers: User[] }>("GET", `${serverRoutes.user.search}?q=${encodeURIComponent(query)}`, null, getToken()));
  handleFetchError(result);

  return result.data!.foundUsers;
}

export async function getUserApi(userId: number) {
  const result = await jsonFetch<{user: User, dm: number | null}>("GET", `${serverRoutes.user.base}/${userId}`, null, getToken());
  handleFetchError(result);

  return result.data!;
}