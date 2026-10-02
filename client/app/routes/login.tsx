import { data, redirect } from "react-router";
import type { Route } from "./+types/login";
import AuthForm from "~/components/AuthForm";
import { useSearchParams } from "react-router";
import { useState, useEffect } from "react";
import { LOCAL_TOKEN_KEY } from "./routeGuards/protected";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Teleton - Login" },
  ]
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const url = "/api/auth/login"
  const formData = await request.formData();
  const jsonPayload = {
    "username": formData.get("username"),
    "password": formData.get("password")
  }

  const response: Response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(jsonPayload)
  });
  const body = await response.json() as { access_token: number };

  if (!response.ok) {
    if (response.status === 401) {
      return { message: "Invalid username/password." }
    }

    return { message: `Error ${response.status} occured.` };
  }

  localStorage.setItem(LOCAL_TOKEN_KEY, String(body.access_token));
  const redirectTo = (new URLSearchParams(window.location.search)).get("redirect") ?? "";
  return redirect((new URL(redirectTo, window.location.origin)).pathname);
}

export default function LoginPage({ actionData }: Route.ComponentProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [flashMessage, setFlashMessage] = useState<string | null>(null);

  useEffect(() => {
    if (String(searchParams.get("boarding")) === "1") {
      setFlashMessage("Please login to complete registration.");

      const next = new URLSearchParams(searchParams);
      next.delete("boarding");
      setSearchParams(next, { replace: true });
    }
  }, [flashMessage, searchParams])

  return <div className="h-screen bg-zigzag">
    <div className="main-container h-full flex flex-col justify-center mx-0 sm:mx-12 md:mx-32 lg:mx-64">
      <AuthForm signUp={false} actionData={actionData ?? null} flash={flashMessage}></AuthForm>
    </div>
  </div>
}
