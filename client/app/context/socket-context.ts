import { createContext } from "react";
import { Socket } from "socket.io-client";

type SocketContextType = {
  socketMap?: Map<string, Socket>,
  isLoading: boolean
}

export const SocketContext = createContext<SocketContextType>({
  socketMap: new Map(),
  isLoading: true
})