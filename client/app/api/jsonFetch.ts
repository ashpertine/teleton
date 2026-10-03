import { logout } from "~/routes/routeGuards/common";

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
  }
}


export async function jsonFetch(method: string, url: string, body: Record<string, unknown> | null = null, token: string | null) {
  const response = await fetch(url, {
    method: method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "Authorization": `Bearer ${token}` } : null)
    },
    body: body ? JSON.stringify(body) : undefined
  });

  if (!response.ok) {
    if (response.status === 401) {
      logout();
      throw new UnauthorizedError("You are not logged in.");
    }

    throw new Error("An unknown error occured.");
  }

  return response;
}
