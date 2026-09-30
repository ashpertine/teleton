import type { Route } from "./+types/login";
import AuthForm from "~/components/AuthForm";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Teleton - Login" },
  ]
}

export default function SignUpPage() {
  return <div className="h-screen bg-mist-900">
    <div className="main-container h-full flex flex-col justify-center mx-0 sm:mx-12 md:mx-32 lg:mx-64">
      <AuthForm signUp={false}></AuthForm>
    </div>
  </div>
}