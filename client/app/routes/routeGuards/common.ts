import { jsonFetch, UnauthorizedError } from "~/api/jsonFetch";
import { LOCAL_TOKEN_KEY } from "./protected";
import { redirect } from "react-router";
import { serverRoutes } from "~/api/serverRoutes";
import type { User } from "../../../types/api";

export function logout() {
  localStorage.removeItem(LOCAL_TOKEN_KEY);
}

export function login(accessToken: string) {
  localStorage.setItem(LOCAL_TOKEN_KEY, accessToken);
}

export function getToken() {
  return localStorage.getItem(LOCAL_TOKEN_KEY);
}

// when inverted is true, only allow protected routes to be accessed.
export async function routeGuard(inverted: boolean = false) {
  const loginRedirectUrl = `/login?redirect=${(window.location.pathname).slice(1)}`
  const returnUrl = "/";
  const token = getToken();

  if (!token) {
    if (inverted) {
      // entering login/signup while not logged in
      return null;
    }

    // entering protected page without token
    return redirect(loginRedirectUrl);
  } else {
    if (inverted) {
      // entering login/signup while logged in
      return redirect(returnUrl);
    }
  }

  try {
    const response = await jsonFetch("GET", serverRoutes.auth.profile, null, token);
    const body: User = await response.json();
    return body;
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      logout();
      return redirect(`${loginRedirectUrl}&expired=1`);
    }

    throw error;
  }
}
