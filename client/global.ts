export const SERVER_URL = (() => {
  const rawUrl = import.meta.env.VITE_SERVER_URL as string
  if (!rawUrl) throw new Error("Missing env variable: VITE_SERVER_URL");
  return rawUrl.slice(-1) === '/' ? rawUrl.slice(0, -1) : rawUrl;
})();
