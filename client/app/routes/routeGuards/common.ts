import { LOCAL_TOKEN_KEY } from "./protected";
import { redirect } from "react-router";

export function logout() {
  localStorage.removeItem(LOCAL_TOKEN_KEY);
}

type User = {
  id: number,
  username: string,
  about: null | string,
  createdAt: string
};

// when inverted is true, only allow protected routes to be accessed.
export async function routeGuard(inverted: boolean = false) {
  const loginRedirectUrl = `/login?redirect=${(window.location.pathname).slice(1)}`
  const returnUrl = "/";

  const token = localStorage.getItem(LOCAL_TOKEN_KEY);
  if (!token) {
    if (inverted) {
      return null;
    }

    return redirect(loginRedirectUrl);
  } else {
    if (inverted) {
      return redirect(returnUrl);
    }
  }


  const response = await fetch('/api/auth/profile', {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
  });


  if (!response.ok) {
    logout();
    return redirect(loginRedirectUrl);
  };

  const body: User = await response.json();
  return body;
}
