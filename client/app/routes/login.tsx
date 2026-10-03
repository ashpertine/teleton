import { data, redirect } from "react-router";
import type { Route } from "./+types/login";
import AuthForm from "~/components/AuthForm";
import { useSearchParams } from "react-router";
import { useState, useEffect } from "react";
import { LOCAL_TOKEN_KEY } from "./routeGuards/protected";
import { serverRoutes } from "~/api/serverRoutes";
import { jsonFetch, UnauthorizedError } from "~/api/jsonFetch";
import { login } from "./routeGuards/common";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Teleton - Login" },
  ]
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const formData = await request.formData();
  const jsonPayload = {
    "username": formData.get("username"),
    "password": formData.get("password")
  }

  try {
    const response = await jsonFetch("POST", serverRoutes.auth.login, jsonPayload, null);
    const body = await response.json() as { access_token: number };
    login(String(body.access_token));
    const redirectTo = (new URLSearchParams(window.location.search)).get("redirect") ?? "";
    return redirect((new URL(redirectTo, window.location.origin)).pathname);
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { message: "Invalid username/password." }
    }

    return { message: (error as Error).message };
  }

}

export default function LoginPage({ actionData }: Route.ComponentProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [flashMessage, setFlashMessage] = useState<string | null>(null);

  const FlashFromParam = (param: string, flashMessage: string) => {
    const has = String(searchParams.get(param)) === "1"
    if (has) {
      setFlashMessage(flashMessage);

      const next = new URLSearchParams(searchParams);
      next.delete(param);
      setSearchParams(next, { replace: true });
      return true;
    } else {
      return false;
    }
  }

  useEffect(() => {
    FlashFromParam("boarding", "Please login to complete registration.");
    FlashFromParam("expired", "You have been logged out for session expiry.");
  }, [flashMessage, searchParams])

  return <div className="h-screen bg-zigzag">
    <div className="main-container h-full flex flex-col justify-center mx-0 sm:mx-12 md:mx-32 lg:mx-64">
      <AuthForm signUp={false} actionData={actionData ?? null} flash={flashMessage}></AuthForm>
    </div>
  </div>
}
