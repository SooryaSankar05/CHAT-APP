import { MessageSquare } from "lucide-react";

const NoChatSelected = () => (
  <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-base-200/40 p-8 text-center">
    <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10">
      <MessageSquare className="size-8 text-primary" />
    </div>
    <div className="space-y-1">
      <h2 className="text-xl font-semibold">Your messages</h2>
      <p className="text-sm text-base-content/60">Pick a contact on the left to start chatting.</p>
    </div>
  </div>
);

export default NoChatSelected;
