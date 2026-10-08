import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import { jsonFetch } from "~/api/jsonFetch";
import { serverRoutes } from "~/api/serverRoutes";
import { MessageInputBox } from "~/components/main/MessageInputBox";
import { getToken } from "./routeGuards/common";
import ErrorMessageBox from "~/components/generic/ErrorMessageBox";
import type { User } from "../../types/api";

export default function NewMessagePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [messageValue, setMessageValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const userSpecified = searchParams.get("user");
  let userNum: number | null = null;
  if (!userSpecified) {
    userNum = null
  } else {
    userNum = Number(userSpecified);
  }
  let [username, setUsername] = useState("");

  useEffect(() => {
    jsonFetch("GET", `${serverRoutes.user.base}/${userNum}`, null, getToken()).then(response => {
      response.json().then(body => {
        if (!response.ok) {
          setError(body.message);
          return;
        }
        const user: User = body.user;
        setUsername(user.username);
      });
    }).catch(error => {
      setError((error as Error).message);
    })
  }, [])

  if (userNum !== null && isNaN(userNum)) {
    setError("An invalid user was specified.");
  }

  const submitFunc = async () => {
    if (!userNum) return;
    const response = await jsonFetch("POST", serverRoutes.group.new.dmChat, { toUser: userNum }, getToken());
    if (!response.ok) {
      const message: string = (await response.json()).message;
      setError(message);
    }
  }

  return error !== null ? <ErrorMessageBox message={error} /> : <div className="flex flex-col h-full gap-2">
    <div className="flex-1 flex items-center justify-center text-2xl text-mist-400 p-8 text-center">
      <div>
        {userSpecified ? <><p>You don't have any connections with {`${username}`} yet.</p><p>Write a new message to start a conversation.</p></> : <p>Find a new user to message from the sidebar.</p>}
      </div>
    </div>
    {userSpecified ? <MessageInputBox messageValue={messageValue} setMessageValue={setMessageValue} submitFunc={submitFunc} /> : null}
  </div>
}
