import { useContext, useEffect, useState } from "react";
import { Search, ArrowLeft } from "lucide-react";

import { type User } from "../../../types/api";
import { jsonFetch, UnauthorizedError } from "~/api/jsonFetch";
import { serverRoutes } from "~/api/serverRoutes";
import { useNavigate } from "react-router";
import { getToken } from "~/routes/routeGuards/common";
import SidebarToggleButton from "./SidebarToggleButton";
import { EffectDebounce } from "../helpers/Debounce";
import { SidebarContext } from "../context/SidebarContext";
import { RootContentSidebar } from "./RootContentSidebar";

const avatarColors = [
  "bg-sky-600",
  "bg-emerald-600",
  "bg-violet-600",
  "bg-rose-600",
  "bg-amber-600",
  "bg-teal-600",
];

function UserSearchResult({ user }: { user: User }) {
  const avatarColor = avatarColors[user.id % avatarColors.length];
  const joined = new Date(user.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" });

  return <li>
    <button type="button" className="w-full flex items-center gap-3 p-2 rounded-xl text-left cursor-pointer transition-colors hover:bg-mist-700 focus-visible:bg-mist-700 focus-visible:outline-1 focus-visible:outline-mist-500">
      <div className={`${avatarColor} size-11 shrink-0 rounded-full flex items-center justify-center text-lg font-semibold text-white select-none`}>
        {user.username.charAt(0).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-medium text-mist-100 truncate">{user.username}</span>
          <span className="text-xs text-mist-400 shrink-0">Joined {joined}</span>
        </div>
        <p className="text-sm text-mist-400 truncate">
          {user.about || <span className="italic text-mist-500">No bio yet</span>}
        </p>
      </div>
    </button>
  </li>
}

export default function UserSearchSideBar() {
  const [query, setQuery] = useState<string>("");
  const [results, setResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const { setSidebarDisplay } = useContext(SidebarContext);
  const debounce = new EffectDebounce(400);
  const navigate = useNavigate();

  useEffect(() => {
    if (!query.length) {
      setResults([]);
      setLoading(false);
      return;
    }

    let ignore = false;
    setLoading(true);
    debounce.start(() => {
      jsonFetch("GET", `${serverRoutes.user.search}?q=${encodeURIComponent(query)}`, null, getToken()).then(response => {
        response.json().then(body => {
          const foundUsers: User[] = body.foundUsers;
          if (!ignore) setResults(foundUsers);
        })
      }).catch(error => {
        if (ignore) return;
        if (error instanceof UnauthorizedError) {
          return navigate('/login?expired=1');
        }

        throw error;
      }).finally(() => {
        setLoading(false);
      });

    });

    return () => {
      ignore = true;
      debounce.stop();
    }
  }, [query]);

  const returnContent = () => {
    if (loading) return <span className="text-xl select-none text-mist-400 w-full h-full flex justify-center items-center">Loading...</span>;
    else if (!query) return <span className="text-xl select-none text-mist-400 w-full h-full flex justify-center items-center">Start searching to find users</span>;
    else if (!results.length) return <span className="text-xl select-none text-mist-400 w-full h-full flex justify-center items-center">No results found.</span>;
    return <ul className="flex flex-col gap-1">
      {results.map(result => <UserSearchResult key={`user-${result.id}`} user={result} />)}
    </ul>
  }

  return (
    <>
      <h1 className="text-4xl select-none mb-2 mt-8 text-mist-200 flex items-center justify-between">
        <span>Search</span>
        <button type="button" className="hover:bg-mist-600 rounded-md p-1 pr-1.5 cursor-pointer" onClick={() => setSidebarDisplay(<RootContentSidebar />)}>
          <ArrowLeft />
        </button>
      </h1>
      <div className="bg-mist-700 rounded-full p-1 flex items-center cursor-text outline-2 outline-mist-600">
        <label htmlFor="all-user-search">
          <Search className="mx-2" />
        </label>
        <input type="text" id="all-user-search" className="bg-mist-700 rounded-full p-1 flex-1 outline-0 mr-2 min-w-0" placeholder="Enter a username..." onChange={(event) => setQuery(event.target.value)}></input>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto mt-4 -mx-2 px-2">
        {returnContent()}
      </div>
    </>
  );
}
