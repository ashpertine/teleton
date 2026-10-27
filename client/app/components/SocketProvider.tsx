import { io, Socket } from "socket.io-client";
import { useEffect, useMemo, useState } from "react";
import { SocketContext } from "~/context/socket-context";
import { getToken } from "~/routes/routeGuards/common";
import ErrorMessageBox from "./generic/ErrorMessageBox";

const url = (() => {
  const rawUrl = import.meta.env.VITE_SERVER_URL as string
  return rawUrl.slice(-1) === '/' ? rawUrl.slice(0, -1) : rawUrl;
})();

function createSocketConnection(ns: string) {
  const token = getToken();
  if(!token) throw new Error("A valid authorization token is required to create a socket connection.");
  return io(`${url}/${ns}`, {
    autoConnect: false,
    extraHeaders: {
      "Authorization": `Bearer ${token}`
    }
  });
};

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const socketMap = useMemo(() => {
    try {
      const map = new Map<string, Socket>([
        ["group", createSocketConnection("group")],
        ["message", createSocketConnection("message")]
      ]);

      return map;
    }catch(error) {
      setError((error as Error).message);
    }
  }, []);

  useEffect(() => {
    try {
      function handleConnect(ns: string) {
        return () => {
          console.log("Socket connected", socketMap!.get(ns)!.id);
  
          setIsLoading(false);
        }
      }

      function handleDisconnect(ns: string) {
        return () => {
          console.log("Socket disconnected", socketMap!.get(ns)!.id);
  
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

      Array.from(socketMap!.entries()).forEach(socketPair => {
        const [ namespace, socket ] = socketPair;
        socket.on("exception", handleWsException);
        socket.on("connect", handleConnect(namespace));
        socket.on("disconnect", handleDisconnect(namespace));
        socket.on("connect_error", handleConnectError(namespace));

        socket.connect();
      });

      return () => {
        Array.from(socketMap!.entries()).forEach(socketPair => {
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

  return <SocketContext.Provider value={{ socketMap, isLoading }}>
    {children}
  </SocketContext.Provider>
}
