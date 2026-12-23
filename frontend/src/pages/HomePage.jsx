import { useEffect } from "react";
import { useChatStore } from "../store/useChatStore";

import Sidebar from "../components/Sidebar";
import NoChatSelected from "../components/NoChatSelected";
import ChatContainer from "../components/ChatContainer";

const HomePage = () => {
  const { selectedUser, setSelectedUser } = useChatStore();

  // phones: an open chat gets its own history entry, so the phone's Back button returns to the list
  useEffect(() => {
    if (!selectedUser || window.matchMedia("(min-width: 1024px)").matches) return;
    if (!window.history.state?.chatOpen) window.history.pushState({ ...window.history.state, chatOpen: true }, "");
    const onPop = () => {
      if (!window.history.state?.chatOpen) setSelectedUser(null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [selectedUser, setSelectedUser]);

  // phones show the list or the chat; lg+ shows both side by side
  return (
    <div className="h-dvh pt-14">
      <div className="flex h-full overflow-hidden bg-base-100">
        <Sidebar className={selectedUser ? "hidden lg:flex" : "flex"} />
        <main className={`min-w-0 flex-1 ${selectedUser ? "flex" : "hidden lg:flex"}`}>
          {selectedUser ? <ChatContainer /> : <NoChatSelected />}
        </main>
      </div>
    </div>
  );
};
export default HomePage;
