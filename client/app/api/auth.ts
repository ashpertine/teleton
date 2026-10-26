import { handleFetchError, jsonFetch, UnauthorizedError } from "./jsonFetch";
import { serverRoutes } from "./serverRoutes";
import type { User } from "../../types/api";
import { getToken } from "~/routes/routeGuards/common";

export async function loginUserApi(jsonPayload: {
 username: FormDataEntryValue | null;
 password: FormDataEntryValue | null;
}) {
  const result = await jsonFetch<{ accessToken: string }>("POST", serverRoutes.auth.login, jsonPayload, null);
  handleFetchError(result);
  
  return result.data!.accessToken;
}

export async function signupUserApi(jsonPayload: {
 username: FormDataEntryValue | null;
 password: FormDataEntryValue | null;
 confirmPassword: FormDataEntryValue | null;
}) {
  const result = await jsonFetch<{ message: string, newUser: User }>("POST", serverRoutes.auth.signup, jsonPayload, null);
  handleFetchError(result);
  return result.data!;
}

export async function getProfileApi() {
  const result = await jsonFetch<{ profile: User }>("GET", serverRoutes.auth.profile, null, getToken());
  handleFetchError(result);
  return result.data!.profile;
}