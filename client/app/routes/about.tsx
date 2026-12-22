import { useNavigate, useOutletContext } from "react-router";
import type { Route } from "./+types/about";
import { type UserContext, logout } from "./routeGuards/common";
import { HomepageMargin } from "~/components/HomepageMargin";
import avatarColors from "~/components/generic/avatarColors";
import buttonStyle from "~/components/generic/ButtonStyle";
import formatDate from "~/components/helpers/date";
import { getBlockedUsersApi, unblockUserApi } from "~/api/user";
import type { User } from "../../types/api";
import ErrorMessageBox from "~/components/generic/ErrorMessageBox";
import { useEffect, useState } from "react";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Teleton - Your Profile" },
  ];
}

type AboutLoaderData = {
  blockedUsers: User[];
  message: string | null;
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  try {
    const { users: blockedUsers } = await getBlockedUsersApi();
    return { blockedUsers, message: null } as AboutLoaderData;
  } catch (error) {
    return { blockedUsers: [] as User[], message: (error as Error).message } as AboutLoaderData;
  }
}

export default function AboutPage({ loaderData }: Route.ComponentProps) {
  const { user } = useOutletContext<UserContext>();
  const navigate = useNavigate();
  const { blockedUsers: bu, message } = loaderData;
  const [blockedUsers, setBlockedUsers] = useState<User[]>([]);

  useEffect(() => {
    setBlockedUsers(bu);
  }, [loaderData.blockedUsers]);

  if (!user) return null;

  const avatarColor = avatarColors[user.id % avatarColors.length];

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  async function unblockUser(userId: number) {
    const blocked = await unblockUserApi(userId);
    if(blocked) {
      const { users: bu } = await getBlockedUsersApi();
      setBlockedUsers(bu);
    }
  }

  if (message) {
    return <ErrorMessageBox message={message} />
  }

  return (
    <HomepageMargin addOverflow={true}>
      <div className="mt-4 w-full">
        <h2 className="text-3xl text-mist-50 mb-4">About</h2>
        <div className="bg-mist-800 p-4 rounded-xl flex flex-col gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className={`${avatarColor} size-12 shrink-0 rounded-full flex items-center justify-center text-xl font-semibold text-white select-none`}>
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-lg font-medium text-mist-50 truncate">{user.username}</p>
              <p className="text-sm text-mist-400">User #{user.id}</p>
            </div>
          </div>

          <hr className="text-mist-600" />

          <div>
            <h3 className="text-sm text-mist-400 mb-1">Bio</h3>
            <p className="text-mist-100">
              {user.about || <span className="italic text-mist-500">No bio yet</span>}
            </p>
          </div>

          <div>
            <h3 className="text-sm text-mist-400 mb-1">Joined</h3>
            <p className="text-mist-100">{formatDate(user.createdAt, true)}</p>
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={handleLogout} className={`${buttonStyle} bg-red-600 text-mist-50`}>
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="bg-mist-800 p-4 rounded-xl flex flex-col gap-4">
        <h2 className="text-3xl text-mist-50 flex justify-between">Blocked Users<i className="text-mist-400 select-none not-italic">{blockedUsers.length}</i></h2>
        <hr className="text-mist-600" />
        {blockedUsers.length > 0 ?
          <ul className="divide-y divide-mist-700 rounded-lg border border-mist-700 bg-mist-800">
            {blockedUsers.map(u => {
              const userAvatarColor = avatarColors[u.id % avatarColors.length];
              return <li
                key={u.username}
                className="flex items-center gap-3 px-4 py-3 hover:bg-mist-700/50"
              >
                <div className={`${userAvatarColor} size-10 shrink-0 rounded-full flex items-center justify-center text-xl font-semibold text-white select-none`}>
                  {u.username.charAt(0).toUpperCase()}
                </div>
                <span>{u.username}</span>
                <button type="button" className={`${buttonStyle} bg-mist-300 text-mist-900`} onClick={() => unblockUser(u.id)}>Unblock</button>
              </li>
            }
            )}
          </ul>
          : <span className="italic text-mist-300">No blocked users.</span>}
      </div>
    </HomepageMargin>
  );
}
