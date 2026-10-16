import { Outlet, redirect } from "react-router";
import { type Route } from "./+types/protected";
import { routeGuard, type UserContext } from "./common";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  return (await routeGuard(true));
}

export default function InvertProtected({ loaderData }: Route.ComponentProps) {
  return <Outlet context={{user: loaderData.user} satisfies UserContext} />
}