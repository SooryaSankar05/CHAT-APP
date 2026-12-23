import { useChatStore } from "../store/useChatStore";

import Sidebar from "../components/Sidebar";
import NoChatSelected from "../components/NoChatSelected";
import ChatContainer from "../components/ChatContainer";

const HomePage = () => {
  const { selectedUser } = useChatStore();

  // phones show the list or the chat; lg+ shows both side by side
  return (
    <div className="h-dvh pt-14 lg:p-4 lg:pt-[4.5rem]">
      <div className="mx-auto flex h-full max-w-7xl overflow-hidden bg-base-100 lg:rounded-2xl lg:border lg:border-base-300 lg:shadow-xl">
        <Sidebar className={selectedUser ? "hidden lg:flex" : "flex"} />
        <main className={`min-w-0 flex-1 ${selectedUser ? "flex" : "hidden lg:flex"}`}>
          {selectedUser ? <ChatContainer /> : <NoChatSelected />}
        </main>
      </div>
    </div>
  );
};
export default HomePage;
