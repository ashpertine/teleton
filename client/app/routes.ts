import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/routeGuards/protected.tsx", [
    layout("routes/home.tsx", [
      index("routes/index.tsx"),
      route("/about", "routes/about.tsx"),
      route("/group/newDm", "routes/newMessagePage.tsx"),
      route("/group/:groupId", "routes/messagePage.tsx"),
      route("/group/:groupId/about", "routes/messagePageAbout.tsx")
    ]),
  ]),
  layout("routes/routeGuards/invertProtected.tsx", [
    route("/signup", "routes/signup.tsx"),
    route("/login", "routes/login.tsx")
  ])
] satisfies RouteConfig;
