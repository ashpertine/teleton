import { io, Socket } from "socket.io-client";
import { useEffect, useState } from "react";
import { SocketContext } from "~/context/socket-context";
import { getToken } from "~/routes/routeGuards/common";
import ErrorMessageBox from "./generic/ErrorMessageBox";

const url = "http://localhost:3000/message";

function createSocketConnection() {
  const token = getToken();
  if(!token) throw new Error("A valid authorization token is required to create a socket connection.");
  return io(url, {
    autoConnect: false,
    extraHeaders: {
      "Authorization": `Bearer ${token}`
    }
  })
};

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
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
  
      newSocket.on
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
    } catch(error) {
      setError((error as Error).message);
    }
  }, []);

  if (isLoading) {
    return <div>
      Loading
    </div>
  }

  if(error) {
    return <ErrorMessageBox message={error}/>
  }

  return <SocketContext.Provider value={{ socket, isConnected, isLoading }}>
    {children}
  </SocketContext.Provider>
} 
