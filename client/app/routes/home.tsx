import type { Route } from "./+types/home";
import { NavLink } from "react-router";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Teleton" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  return <div className="bg-slate-800">
    Hello world
    <NavLink to="/signup">Sign Up</NavLink>
  </div>
}
