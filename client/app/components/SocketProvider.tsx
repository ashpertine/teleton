import { io, Socket } from "socket.io-client";
import { useEffect, useState } from "react";
import { SocketContext } from "~/context/socket-context";

const url = "http://localhost:3001";

function createSocketConnection() {
  return io(url, {
    autoConnect: false
  })
};

export function SocketProvider({ children }: { children: React.ReactNode}) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const newSocket = createSocketConnection();

    function handleConnect() {
      console.log("Socket connected ", newSocket.id);

      setSocket(newSocket);
      setIsConnected(true);
      setIsLoading(false);
    }

    function handleDisconnect() {
      console.log("Socket disconnected ", newSocket.id);

      setIsConnected(false);
      setIsLoading(false);
    }

    function handleConnectError(error: Error) {
      console.error("Socket connection error", error);

      setIsLoading(false);
    }

    newSocket.on("connect", handleConnect);
    newSocket.on("disconnect", handleDisconnect);
    newSocket.on("connect_error", handleConnectError);

    newSocket.connect();

    return () => {
      newSocket.off("connect", handleConnect);
      newSocket.on("disconnect", handleDisconnect);
      newSocket.on("connect_error", handleConnectError);
      newSocket.disconnect();
    };
  }, []);

  return <SocketContext.Provider value={{socket, isConnected, isLoading}}>
    {children}
  </SocketContext.Provider>
} 
