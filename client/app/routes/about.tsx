import { useNavigate, useOutletContext } from "react-router";
import type { Route } from "./+types/about";
import { type UserContext, logout } from "./routeGuards/common";
import { HomepageMargin } from "~/components/HomepageMargin";
import avatarColors from "~/components/generic/avatarColors";
import buttonStyle from "~/components/generic/ButtonStyle";
import formatDate from "~/components/helpers/date";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Teleton - Your Profile" },
  ];
}

export default function AboutPage() {
  const { user } = useOutletContext<UserContext>();
  const navigate = useNavigate();

  if (!user) return null;

  const avatarColor = avatarColors[user.id % avatarColors.length];

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <HomepageMargin addOverflow={true}>
      <div className="mt-4 w-full">
        <h2 className="text-3xl text-mist-50 mb-4">About</h2>
        <div className="bg-mist-800 p-4 rounded-xl flex flex-col gap-4">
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
    </HomepageMargin>
  );
}
