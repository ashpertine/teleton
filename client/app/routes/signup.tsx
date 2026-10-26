import type { Route } from "./+types/signup";
import { redirect } from "react-router";
import AuthForm from "~/components/AuthForm";
import { signupUserApi } from "~/api/auth";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Teleton - Sign Up" },
  ]
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const formData = await request.formData();
  const jsonPayload = {
    "username": formData.get("username"),
    "password": formData.get("password"),
    "confirmPassword": formData.get("confirmPassword")
  }

  try {
    await signupUserApi(jsonPayload);
    return redirect("/login?boarding=1");
  }catch(error) {
    return { message: (error as Error).message };
  }
}

export default function SignUpPage({ actionData }: Route.ComponentProps) {
  return <div className="bg-zigzag h-screen">
    <div className="main-container h-full flex flex-col justify-center mx-0 sm:mx-12 md:mx-32 lg:mx-64">
      <AuthForm signUp={true} actionData={actionData ?? null}></AuthForm>
    </div>
  </div>
}
