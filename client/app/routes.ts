import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/routeGuards/protected.tsx", [
    index("routes/home.tsx"),
  ]),
  layout("routes/routeGuards/invertProtected.tsx", [
    route("/signup", "routes/signup.tsx"),
    route("/login", "routes/login.tsx")
  ])
] satisfies RouteConfig;
