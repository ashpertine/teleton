import type { Route } from "./+types/signup";
import { redirect } from "react-router";
import AuthForm from "~/components/AuthForm";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Teleton - Sign Up" },
  ]
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const url = "/api/auth/signup"
  const formData = await request.formData();
  const jsonPayload = {
    "username": formData.get("username"),
    "password": formData.get("password"),
    "confirmPassword": formData.get("confirmPassword")
  }

  const response: Response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(jsonPayload)
  });

  if (!response.ok) {
    const body: { message: string[] | string } = await response.json();
    return { message: body.message }
  }

  return redirect("/login?boarding=1");
}

export default function SignUpPage({ actionData }: Route.ComponentProps) {
  return <div className="bg-mist-900 h-screen">
    <div className="main-container h-full flex flex-col justify-center mx-0 sm:mx-12 md:mx-32 lg:mx-64">
      <AuthForm signUp={true} actionData={actionData ?? null}></AuthForm>
    </div>
  </div>
}
