import { useState, useEffect } from "react";
import { type Route } from "./+types/newMessagePage";
import { jsonFetch } from "~/api/jsonFetch";
import { serverRoutes } from "~/api/serverRoutes";
import { MessageInputBox } from "~/components/main/MessageInputBox";
import { getToken } from "./routeGuards/common";
import ErrorMessageBox from "~/components/generic/ErrorMessageBox";
import type { User } from "../../types/api";
import { replace, useNavigate } from "react-router";

export async function clientLoader({ request, params }: Route.ClientLoaderArgs) {
  const url = new URL(request.url);
  const userNum = url.searchParams.get("user") ?? null;
  if(!userNum) {
    return {
      message: null, user: null
    }
  }
  else if(userNum && isNaN((Number(userNum)))) return {
    message: "An invalid user was specified!",
    user: null
  };

  try {
    const res = await jsonFetch("GET", `${serverRoutes.user.base}/${userNum}`, null, getToken());
    const body = await res.json();
    const user: User = body.user;
    const dm: number | null = body.dm;
    if(dm) return replace(`/dm/${dm}`)
    
    return {
      message: null,
      user: user
    }
  }catch(error) {
    return {
      message: (error as Error).message,
      user: null
    }
  }
}

export default function NewMessagePage({ loaderData }: Route.ComponentProps) {
  const [messageValue, setMessageValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [toUser, setToUser] = useState<User | null>(null);
  const navigate = useNavigate();
  const { message, user: userLoaded} = loaderData;

  useEffect(() => {
    if(message){
      setError(message);
      return;
    }

    if(userLoaded) setToUser(userLoaded);
  }, [loaderData.message, loaderData.user])

  const submitFunc = async () => {
    if(!toUser) return;
    const response = await jsonFetch("POST", serverRoutes.group.new.dmChat, { toUser: toUser.id, inviteMsg: messageValue }, getToken());
    if (!response.ok) {
      const message: string = (await response.json()).message;
      setError(message);
    }
    const newDmGroup = (await response.json()).newDmGroup;
    return navigate(`/dm/${newDmGroup.id}`, { replace: true});
  }

  return error !== null ? <ErrorMessageBox message={error} /> : <div className="flex flex-col h-full gap-2 w-full">
    <div className="flex-1 flex items-center justify-center text-2xl text-mist-400 p-8 text-center">
      <div>
        {toUser ? <><p>You don't have any connections with {`${toUser.username}`} yet.</p><p>Write a new message to start a conversation.</p></> : <p>Find a new user to message from the sidebar.</p>}
      </div>
    </div>
    {toUser ? <MessageInputBox messageValue={messageValue} setMessageValue={setMessageValue} submitFunc={submitFunc} /> : null}
  </div>
}
