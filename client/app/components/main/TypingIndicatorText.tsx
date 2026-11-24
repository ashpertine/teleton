import type { GetGroupData } from "../../../types/api";

export function TypingIndicatorText({ usersTyping, groupData }: { usersTyping: number[], groupData: GetGroupData | null}) {
  const allUsers = groupData?.users ?? [];
  const usernamesTyping = allUsers.filter(user => usersTyping.includes(user.userId)).map(_ => _.username);
  let string = `${usernamesTyping[0]} is typing`;
  if(usernamesTyping.length > 2) {
    string = `${usernamesTyping.slice(0, 2).join(', ')} and ${usernamesTyping.length - 2} more users are typing`
  }else if(usernamesTyping.length === 2) {
    string = `${usernamesTyping[0]} and ${usernamesTyping[1]} are typing`;
  }

  return usersTyping.length > 0 ? <div role="status" className="mb-2 flex items-center gap-2 px-1 text-sm text-mist-300 animate-fade-slide-in motion-reduce:animate-none">
    <span className="truncate">{string}</span>
    <span aria-hidden="true" className="flex items-center gap-1 rounded-full bg-mist-600 px-2.5 py-2 shadow-sm">
      {[0, 150, 300].map(delay => (
        <span key={delay} className="size-1.5 rounded-full bg-mist-300 animate-bounce motion-reduce:animate-none" style={{ animationDelay: `${delay}ms` }} />
      ))}
    </span>
  </div> : null;
}