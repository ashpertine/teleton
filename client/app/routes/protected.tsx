import { Outlet, redirect } from "react-router";
import type { Route } from "./+types/protected";

export const LOCAL_TOKEN_KEY="jwt";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const token = localStorage.getItem(LOCAL_TOKEN_KEY);
  const loginRedirectUrl = `/login?redirect=${(window.location.pathname).slice(1)}`
  if(!token) {
    return redirect(loginRedirectUrl);
  }

  const response = await fetch('/api/auth/profile', {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
  });


  if(!response.ok) {
    localStorage.removeItem(LOCAL_TOKEN_KEY);
    return redirect(loginRedirectUrl);
  };
}

export default function Protected({ loaderData }: Route.ComponentProps) {
  return <Outlet />
}