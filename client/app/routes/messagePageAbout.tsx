import { groupDataApi, modifyGrpApi } from "~/api/group";
import type { Route } from "./+types/messagePageAbout";
import type { MessagePageLoaderProps } from "../../types/pages";
import { replace, Form, NavLink } from "react-router";
import { FetchError } from "~/api/jsonFetch";
import React, { useEffect, useMemo, useRef, useState } from "react";
import type { GetGroupData, Group } from "../../types/api";
import ErrorMessageBox from "~/components/generic/ErrorMessageBox";
import SuccessMessageBox from "~/components/generic/SuccessMessageBox";
import { HomepageMargin } from "~/components/HomepageMargin";
import buttonStyle from "~/components/generic/ButtonStyle";
import formatDate from "~/components/helpers/date";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const groupId = params.groupId;
  try {
    const group = await groupDataApi(Number(groupId));
    return {
      message: null,
      group
    } as MessagePageLoaderProps;
  } catch (error) {
    if (error instanceof FetchError && error.statusCode === 404) {
      return replace('/');
    }

    return {
      message: (error as Error).message,
      group: null,
    } as MessagePageLoaderProps;
  }
}

export async function clientAction({ params, request }: Route.ClientActionArgs) {
  const formData = await request.formData();
  const name = formData.get("name");
  const description = formData.get("description");
  const groupId = Number(params.groupId);
  try {
    if (!name || !description) throw new Error("Necessary values not provided.");
    if (isNaN(groupId)) throw new Error("Invalid data type of groupId.");

    const modifiedGroup = await modifyGrpApi(groupId, name, description);
    return modifiedGroup;
  } catch (error) {
    return { message: (error as Error).message };
  }
}


export default function MessagePageAbout({ loaderData, actionData, params }: Route.ComponentProps) {
  const { message, group } = loaderData;
  const [groupData, setGroupData] = useState<GetGroupData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [groupNameValue, setGroupNameValue] = useState<string>("");
  const [groupDescValue, setGroupDescValue] = useState<string>("");


  const isDm = useMemo(() => groupData?.meta.is_dm ?? false, [groupData]);
  const editableTextMap: Map<string, string> = useMemo(() => groupData !== null ? Object.entries(groupData.meta).reduce((acc, [key, value]) => {
    if (typeof value === "string") acc.set(key, value);
    return acc;
  }, new Map<string, string>()) : new Map<string, string>(), [groupData]);

  const unchanged = useMemo(() => groupData ? 
    groupNameValue === groupData.meta.name &&
    groupDescValue === groupData.meta.description 
    : true, 
    [groupData, groupNameValue, groupDescValue]
  );
  
  useEffect(() => {
    if (message) {
      setError(message);
      setLoading(false);
      return;
    }

    if (group) {
      setGroupData(group);
      setLoading(false);
      setError(null);
    }
  }, [loaderData.group, loaderData.message]);

  useEffect(() => {
    if(group) {
      setGroupNameValue(group.meta.name ?? "");
      setGroupDescValue(group.meta.description ?? "");
    }
  }
  , [loaderData.group, loaderData.message]);


  function resetText(attr: string, setValue: React.Dispatch<React.SetStateAction<any>>) {
    if (Array.from(editableTextMap.keys()).length === 0) return;
    const element = document.getElementById("group-form-section")?.querySelector(`#${attr}`) ?? null;
    if(!element || !(element instanceof HTMLInputElement) && !(element instanceof HTMLTextAreaElement)) return;

    const text = editableTextMap.get(attr);
    setValue(text ?? element.value);
    element.focus();
  }

  if (loading) {
    return <div>Loading</div>;
  }

  if (error) {
    return <ErrorMessageBox message={error} />;
  }

  return (
    <HomepageMargin addOverflow={true}>
      <div className="mt-4">
        <h2 className="text-3xl text-mist-50 mb-4">About</h2>
        {!isDm ?
          <div>
            <p className="text-sm text-mist-400 mb-4">Created {formatDate(groupData!.meta.created_at)}</p>
            <section id="group-form-section">
              {actionData && "message" in actionData ? (
                <ErrorMessageBox message={actionData.message} />
              ) : actionData ? (
                <SuccessMessageBox message="Group updated successfully." />
              ) : null}
              <Form method="POST" className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <label htmlFor="name">Group Name</label>
                  <button type="button" onClick={() => resetText("name", setGroupNameValue)} className={`${buttonStyle} bg-mist-200 text-mist-900`}>Reset</button>
                </div>
                <input type="text" name="name" id="name" value={groupNameValue} className="bg-mist-700 rounded-sm p-1 min-w-0 focus:outline-1 focus:outline-mist-600" onChange={(e) => setGroupNameValue(e.target.value)}/>

                <div className="flex items-center justify-between">
                  <label htmlFor="description">Description</label>
                  <button type="button" onClick={() => resetText("description", setGroupDescValue)} className={`${buttonStyle} bg-mist-200 text-mist-900`}>Reset</button>
                </div>
                <textarea name="description" id="description" value={groupDescValue} className="bg-mist-700 rounded-sm p-1 min-w-0 focus:outline-1 focus:outline-mist-600 resize-none" rows={10} onChange={(e) => setGroupDescValue(e.target.value)}/>

                <div className="flex justify-end gap-4">
                  <NavLink to={`/group/${params.groupId}`} className={`${buttonStyle} bg-mist-50 text-mist-900`}>Back to Group</NavLink>
                  <button type="submit" className={`${buttonStyle} bg-blue-600 text-mist-50`} disabled={unchanged}>Confirm</button>
                </div>
              </Form>
            </section>

            <section className="mt-4">
              <div className="bg-mist-800 p-4 rounded-xl">
                <h2 className="text-3xl text-mist-50 flex justify-between">Users <i className="text-mist-400 select-none not-italic">{groupData?.users.length}</i></h2>
                <hr className="text-mist-600 mt-2 mb-2" />
                <ul className="divide-y divide-mist-700 rounded-lg border border-mist-700 bg-mist-800">
                  {groupData?.users.map((user) => {
                    const isInvited = user.role === "invited";
                    return (
                      <li
                        key={user.username}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-mist-700/50"
                      >
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-mist-50">
                          {user.username}
                        </span>

                        <div className="flex flex-col gap-2 sm:flex-row">
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize self-end select-none ${isInvited
                              ? "text-mist-400 ring-1 ring-mist-600 ring-inset"
                              : "bg-mist-700 text-mist-200"
                              }`}
                          >
                            {user.role}
                          </span>

                          {!isInvited && (
                            <span className="text-right text-xs text-mist-400 tabular-nums select-none">
                              {formatDate(user.joined_at)}
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          </div> : null
        }
      </div>
    </HomepageMargin>
  )
}
