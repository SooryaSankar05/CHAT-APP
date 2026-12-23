import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { filterContacts } from "../lib/utils";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";

const Sidebar = ({ className = "" }) => {
  const { getUsers, users, selectedUser, setSelectedUser, isUsersLoading } = useChatStore();
  const { onlineUsers, authUser } = useAuthStore();
  const [query, setQuery] = useState("");
  const [onlineOnly, setOnlineOnly] = useState(false);

  useEffect(() => {
    getUsers();
  }, [getUsers]);

  const contacts = filterContacts(users, { query, onlineOnly, onlineUsers });
  const onlineCount = onlineUsers.filter((id) => id !== authUser._id).length;

  let emptyText = "No contacts found";
  if (users.length === 0) emptyText = "No contacts yet";
  else if (onlineOnly && !query.trim()) emptyText = "Nobody is online right now";

  return (
    <aside className={`h-full w-full shrink-0 flex-col border-base-300 lg:w-80 lg:border-r ${className}`}>
      <div className="space-y-3 border-b border-base-300 p-4">
        <h2 className="text-xl font-bold">Chats</h2>

        <label className="input input-sm input-bordered flex h-10 items-center gap-2 rounded-full">
          <Search className="size-4 shrink-0 opacity-50" />
          <input
            type="search"
            className="min-w-0 grow [&::-webkit-search-cancel-button]:hidden"
            placeholder="Search contacts"
            aria-label="Search contacts"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="btn btn-ghost btn-circle btn-sm -mr-2">
              <X className="size-4" />
            </button>
          )}
        </label>

        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              className="toggle toggle-success toggle-sm"
              checked={onlineOnly}
              onChange={(e) => setOnlineOnly(e.target.checked)}
            />
            Online only
          </label>
          <span className="text-base-content/60">{onlineCount} online</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isUsersLoading ? (
          <SidebarSkeleton />
        ) : (
          <ul className="space-y-1 p-2">
            {contacts.map((user) => {
              const isOnline = onlineUsers.includes(user._id);
              const isSelected = selectedUser?._id === user._id;
              return (
                <li key={user._id}>
                  <button
                    onClick={() => setSelectedUser(user)}
                    aria-current={isSelected || undefined}
                    className={`flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors ${
                      isSelected ? "bg-primary/10" : "hover:bg-base-200"
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={user.profilePic || "/avatar.png"}
                        alt=""
                        className="size-11 rounded-full object-cover"
                      />
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 size-3 rounded-full bg-success ring-2 ring-base-100" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className={`truncate font-medium ${isSelected ? "text-primary" : ""}`}>{user.fullName}</div>
                      <div className={`text-xs ${isOnline ? "text-success" : "text-base-content/50"}`}>
                        {isOnline ? "Online" : "Offline"}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
            {contacts.length === 0 && <li className="py-10 text-center text-sm text-base-content/50">{emptyText}</li>}
          </ul>
        )}
      </div>
    </aside>
  );
};
export default Sidebar;
