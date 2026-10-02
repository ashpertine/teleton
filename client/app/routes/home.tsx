import type { Route } from "./+types/home";
import { NavLink } from "react-router";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Teleton" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  return <div className="bg-mist-900 h-screen">
    <NavLink to="/signup" className="text-mist-100">Sign Up</NavLink>
  </div>
}