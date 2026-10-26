import { io, Socket } from "socket.io-client";
import { useEffect, useState } from "react";
import { SocketContext } from "~/context/socket-context";
import { getToken } from "~/routes/routeGuards/common";
import ErrorMessageBox from "./generic/ErrorMessageBox";


function createSocketConnection(url: string) {
  const token = getToken();
  const namespaces = ['messages', 'group'];
  if(!token) throw new Error("A valid authorization token is required to create a socket connection.");
  const sockets = new Map(namespaces.map(ns => {
    console.log(`${url}${ns}`)
    return [ns, io(`${url}${ns}`, {
      autoConnect: false,
      extraHeaders: {
        "Authorization": `Bearer ${token}`
      }
    })]
  })
  );

  return sockets;
};

export function SocketProvider({ children, url }: { children: React.ReactNode, url: string }) {
  const [socketMap, setSocketMap] = useState<Map<string, Socket> | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const socketMap = createSocketConnection(url);
      function handleConnect(ns: string) {
        return () => {
          console.log("Socket connected ", socketMap.get(ns)!.id);
  
          setSocketMap(socketMap);
          setIsConnected(true);
          setIsLoading(false);
        }
      }

      function handleDisconnect(ns: string) {
        return () => {
          console.log("Socket disconnected", socketMap.get(ns)!.id);
  
          setIsConnected(false);
          setIsLoading(false);
        }
      }

      function handleConnectError(ns: string) {
        return (error: Error) => {
          console.error(`Socket connection error in namespace ${ns}`, error);

          setIsLoading(false);
          setError(error.message);
        }
      }

      function handleWsException(error: { status: string, message: string, cause: unknown }) {
        console.error("Ws exception thrown: ", error);
        setError(error.message);
      }

      Array.from(socketMap.entries()).forEach(socketPair => {
        const [ namespace, socket ] = socketPair;
        socket.on("exception", handleWsException);
        socket.on("connect", handleConnect(namespace));
        socket.on("disconnect", handleDisconnect(namespace));
        socket.on("connect_error", handleConnectError(namespace));

        socket.connect();
      });

      return () => {
        Array.from(socketMap.entries()).forEach(socketPair => {
          const [ namespace, socket ] = socketPair;
          socket.off("exception", handleWsException);
          socket.off("connect", handleConnect(namespace));
          socket.off("disconnect", handleDisconnect(namespace));
          socket.off("connect_error", handleConnectError(namespace));
          
          socket.disconnect();
        });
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

  return <SocketContext.Provider value={{ socketMap, isConnected, isLoading }}>
    {children}
  </SocketContext.Provider>
}
