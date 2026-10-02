export async function jsonFetch(method: string, url: string, body: Record<string, unknown> | null = null, token: string | null) {
  return (await fetch(url, {
    method: method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "Authorization": `Bearer ${token}` } : null)
    },
    body: body ? JSON.stringify(body) : undefined
  })
  );
}
