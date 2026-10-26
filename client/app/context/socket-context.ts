import { createContext } from "react";
import { Socket } from "socket.io-client";

type SocketContextType = {
  socketMap: Map<string, Socket> | null,
  isConnected: boolean,
  isLoading: boolean
}

export const SocketContext = createContext<SocketContextType>({
  socketMap: null,
  isConnected: false,
  isLoading: true
})