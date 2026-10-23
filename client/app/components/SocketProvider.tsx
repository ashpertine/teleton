import { io, Socket } from "socket.io-client";
import { useEffect, useState } from "react";
import { SocketContext } from "~/context/socket-context";
import { getToken } from "~/routes/routeGuards/common";
import ErrorMessageBox from "./generic/ErrorMessageBox";


function createSocketConnection(url: string) {
  const token = getToken();
  if(!token) throw new Error("A valid authorization token is required to create a socket connection.");
  return io(url, {
    autoConnect: false,
    extraHeaders: {
      "Authorization": `Bearer ${token}`
    }
  })
};

export function SocketProvider({ children, url }: { children: React.ReactNode, url: string }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const newSocket = createSocketConnection(url);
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
        setError(error.message);
      }

      function handleWsException(error: { status: string, message: string, cause: unknown }) {
        console.error("Ws exception thrown: ", error);
        setError(error.message);
      }

      newSocket.on("exception", handleWsException);
      newSocket.on("connect", handleConnect);
      newSocket.on("disconnect", handleDisconnect);
      newSocket.on("connect_error", handleConnectError);

      newSocket.connect();

      return () => {
        newSocket.off("exception", handleWsException);
        newSocket.off("connect", handleConnect);
        newSocket.off("disconnect", handleDisconnect);
        newSocket.off("connect_error", handleConnectError);
        newSocket.disconnect();
      };
    } catch (error) {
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
