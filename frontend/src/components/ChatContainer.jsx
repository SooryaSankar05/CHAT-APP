import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { annotateMessages, formatMessageTime } from "../lib/utils";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";

const ChatContainer = () => {
  const { messages, getMessages, isMessagesLoading, selectedUser, subscribeToMessages, unsubscribeFromMessages } =
    useChatStore();
  const { authUser } = useAuthStore();
  const messageEndRef = useRef(null);
  const viewerRef = useRef(null);
  const [viewImage, setViewImage] = useState(null);

  useEffect(() => {
    getMessages(selectedUser._id);
    subscribeToMessages();
    return () => unsubscribeFromMessages();
  }, [selectedUser._id, getMessages, subscribeToMessages, unsubscribeFromMessages]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (viewImage) viewerRef.current?.showModal();
  }, [viewImage]);

  const rows = annotateMessages(messages);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <ChatHeader />

      {isMessagesLoading ? (
        <MessageSkeleton />
      ) : (
        <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-5">
          {rows.length === 0 && (
            <p className="py-10 text-center text-sm text-base-content/50 [overflow-wrap:anywhere]">
              No messages yet. Say hi to {selectedUser.fullName.split(" ")[0]}!
            </p>
          )}

          {rows.map(({ message, dayLabel, lastInRun }, i) => {
            const isMine = message.senderId === authUser._id;
            const firstInRun = i === 0 || dayLabel || rows[i - 1].lastInRun;
            const avatar = isMine ? authUser.profilePic : selectedUser.profilePic;
            return (
              <div key={message._id}>
                {dayLabel && <div className="divider my-4 text-xs text-base-content/50">{dayLabel}</div>}

                <div className={`chat ${isMine ? "chat-end" : "chat-start"} py-0.5 ${firstInRun ? "mt-2" : ""}`}>
                  <div className={`chat-image ${lastInRun ? "" : "invisible"}`}>
                    <img src={avatar || "/avatar.png"} alt="" className="size-8 rounded-full object-cover" />
                  </div>

                  <div
                    className={`chat-bubble max-w-[80%] xl:max-w-3xl ${isMine ? "chat-bubble-primary" : "bg-base-content/10 text-base-content"} ${
                      lastInRun ? "" : "!rounded-2xl before:hidden"
                    }`}
                  >
                    {message.image && (
                      <button
                        type="button"
                        onClick={() => setViewImage(message.image)}
                        className="block"
                        aria-label="Open image"
                      >
                        <img
                          src={message.image}
                          alt="Attachment"
                          className={`max-h-72 rounded-lg object-cover ${message.text ? "mb-1.5" : ""}`}
                        />
                      </button>
                    )}
                    {message.text && (
                      <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{message.text}</p>
                    )}
                  </div>

                  {lastInRun && (
                    <time className="chat-footer mt-1 text-[11px] text-base-content/50">
                      {formatMessageTime(message.createdAt)}
                    </time>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={messageEndRef} />
        </div>
      )}

      <MessageInput />

      <dialog ref={viewerRef} className="modal" onClose={() => setViewImage(null)}>
        {viewImage && (
          <div className="modal-box max-w-5xl bg-transparent p-0 shadow-none">
            <form method="dialog" className="mb-2 flex justify-end">
              <button className="btn btn-circle btn-neutral" aria-label="Close image">
                <X className="size-5" />
              </button>
            </form>
            <img src={viewImage} alt="Attachment, full size" className="mx-auto max-h-[85dvh] rounded-lg" />
          </div>
        )}
        <form method="dialog" className="modal-backdrop bg-black/70">
          <button tabIndex={-1} aria-hidden="true">close</button>
        </form>
      </dialog>
    </div>
  );
};
export default ChatContainer;
