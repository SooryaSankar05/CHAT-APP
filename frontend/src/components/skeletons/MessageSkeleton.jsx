const WIDTHS = ["w-40", "w-56", "w-32", "w-48", "w-28", "w-52"];

// Placeholder bubbles shown while a chat loads
const MessageSkeleton = () => (
  <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-hidden="true">
    {WIDTHS.map((width, idx) => (
      <div key={idx} className={`chat ${idx % 2 === 0 ? "chat-start" : "chat-end"}`}>
        <div className="chat-image">
          <div className="skeleton size-8 rounded-full" />
        </div>
        <div className={`skeleton h-10 rounded-2xl ${width}`} />
      </div>
    ))}
  </div>
);

export default MessageSkeleton;
