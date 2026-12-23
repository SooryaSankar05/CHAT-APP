import { ArrowLeft, X } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

const ChatHeader = () => {
  const { selectedUser, setSelectedUser } = useChatStore();
  const { onlineUsers } = useAuthStore();
  const isOnline = onlineUsers.includes(selectedUser._id);
  // on phones HomePage pushed a history entry for the open chat; going back pops it and closes the chat
  const close = () => (window.history.state?.chatOpen ? window.history.back() : setSelectedUser(null));

  return (
    <div className="flex items-center gap-2 border-b border-base-300 bg-base-100 px-2 py-2 sm:px-4">
      <button onClick={close} className="btn btn-ghost btn-circle lg:hidden" aria-label="Back to contacts">
        <ArrowLeft className="size-5" />
      </button>

      <div className="relative shrink-0">
        <img
          src={selectedUser.profilePic || "/avatar.png"}
          alt={selectedUser.fullName}
          className="size-10 rounded-full object-cover"
        />
        {isOnline && <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-success ring-2 ring-base-100" />}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate font-semibold">{selectedUser.fullName}</h3>
        <p className={`text-xs ${isOnline ? "text-success" : "text-base-content/50"}`}>{isOnline ? "Online" : "Offline"}</p>
      </div>

      <button onClick={close} className="btn btn-ghost btn-circle hidden lg:inline-flex" aria-label="Close chat">
        <X className="size-5" />
      </button>
    </div>
  );
};
export default ChatHeader;
