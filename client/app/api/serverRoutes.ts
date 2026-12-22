export const serverRoutes = {
  auth: {
    login: "/api/auth/login",
    signup: "/api/auth/signup",
    profile: "/api/auth/profile",
  },
  user: {
    base: "/api/user",
    search: "/api/user/search",
    blockedUsers: "/api/user/blockedUsers",
    block: (id: number) => `/api/user/${id}/block`,
    unblock: (id: number) => `/api/user/${id}/unblock`
  },
  group: {
    base: (id: number) => `/api/group/${id}`,
    messages: (id: number) => `/api/group/${id}/messages`,
    myGroups: "/api/group/myGroups",
    leave: (id: number) => `/api/group/${id}/leave`,
    new: {
      dmChat: "/api/group/new/dmChat",
      grpChat: "/api/group/new/grpChat"
    }
  }
}
