import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/routeGuards/protected.tsx", [
    layout("routes/home.tsx", [
      index("routes/index.tsx"),
      route("/dm/new", "routes/newMessagePage.tsx"),
      route("/dm/:groupId", "routes/messagePage.tsx")
    ]),
  ]),
  layout("routes/routeGuards/invertProtected.tsx", [
    route("/signup", "routes/signup.tsx"),
    route("/login", "routes/login.tsx")
  ])
] satisfies RouteConfig;
