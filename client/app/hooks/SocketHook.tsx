import { useContext } from "react";
import { SocketContext } from "~/context/socket-context";

export function useSocket(namespace: string) {
  const context = useContext(SocketContext);
  if(context.socketMap && context.socketMap.get(namespace) === undefined) console.warn("An invalid socket namespace has been used: ", namespace);
  return context.socketMap ? context.socketMap.get(namespace) ?? null : null;
}
