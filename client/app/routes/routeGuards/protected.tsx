import { Outlet, redirect } from "react-router";
import { type Route } from "./+types/protected";
import { routeGuard, type UserContext } from "./common";

export const LOCAL_TOKEN_KEY = "jwt";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  return (await routeGuard());
}

export default function Protected({ loaderData }: Route.ComponentProps) {
  return <Outlet context={ {user: loaderData.user} satisfies UserContext} />
}
