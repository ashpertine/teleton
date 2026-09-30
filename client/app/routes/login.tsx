import { data, redirect } from "react-router";
import type { Route } from "./+types/login";
import AuthForm from "~/components/AuthForm";
import { useSearchParams } from "react-router";
import { useState, useEffect } from "react";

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

  if (!response.ok) {
    if (response.status === 401) {
      return { message: "Invalid username/password." }
    }

    return { message: (await response.json()) };
  }

  return redirect("/");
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

  return <div className="h-screen bg-mist-900">
    <div className="main-container h-full flex flex-col justify-center mx-0 sm:mx-12 md:mx-32 lg:mx-64">
      <AuthForm signUp={false} actionData={actionData ?? null} flash={flashMessage}></AuthForm>
    </div>
  </div>
}
