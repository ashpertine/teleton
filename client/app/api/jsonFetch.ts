import { logout } from "~/routes/routeGuards/common";

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
  }
}

type Result<T> = {
  data?: T,
  error?: JsonError | null
}

type JsonError = {
  statusCode: number,
  message: string | null
}

export async function jsonFetch<T>(method: string, url: string, body: Record<string, unknown> | null = null, token: string | null): Promise<Result<T>> {
  const response = await fetch(url, {
    method: method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "Authorization": `Bearer ${token}` } : null)
    },
    body: body ? JSON.stringify(body) : undefined
  });

  if (response.status === 401) {
    logout();
    throw new UnauthorizedError("You are not logged in.");
  }

  const json = await response.json();

  if (!response.ok) {
    return {
      error: json as JsonError
    } as Result<T>
  }

  return {
    data: json as T,
  } as Result<T>;
}

export function handleFetchError<T>(result: Result<T>) {
  if(!result.data && result.error) throw new Error(result.error.message ?? "Error occured.");
}
