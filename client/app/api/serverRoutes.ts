export const serverRoutes = {
  auth: {
    login: "/api/auth/login",
    signup: "/api/auth/signup",
    profile: "/api/auth/profile",
  },
  user: {
    base: "/api/user",
    search: "/api/user/search"
  },
  group: {
    base: "/api/group",
    new: {
      dmChat: "/api/group/new/dmChat",
      grpChat: "/api/group/new/grpChat"
    }
  }
}
