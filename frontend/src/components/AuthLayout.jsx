import { MessageSquare } from "lucide-react";

const PREVIEW = [
  { mine: false, text: "Hey! Are we still on for tonight?" },
  { mine: true, text: "Yes! 7pm at the usual place 🍜" },
  { mine: false, text: "Perfect, see you there" },
  { mine: true, text: "Bringing the photos from the trip 📸" },
];

// Shared shell for login and signup: form on the left, a chat preview on wide screens
export const AuthLayout = ({ title, subtitle, children }) => (
  <div className="grid min-h-dvh pt-14 lg:grid-cols-2">
    <div className="flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm space-y-8">
        <div className="space-y-3 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-content">
            <MessageSquare className="size-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-base-content/60">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>

    <div className="hidden items-center justify-center bg-base-100 p-12 lg:flex" aria-hidden="true">
      <div className="w-full max-w-md space-y-6">
        <div className="rounded-2xl border border-base-300 bg-base-200 p-5 shadow-xl">
          <div className="mb-4 flex items-center gap-3 border-b border-base-300 pb-4">
            <div className="flex size-10 items-center justify-center rounded-full bg-secondary font-semibold text-secondary-content">
              A
            </div>
            <div>
              <div className="font-semibold">Alex</div>
              <div className="text-xs text-success">Online</div>
            </div>
          </div>
          {PREVIEW.map((m, i) => (
            <div key={i} className={`chat ${m.mine ? "chat-end" : "chat-start"}`}>
              <div className={`chat-bubble ${m.mine ? "chat-bubble-primary" : "bg-base-content/10 text-base-content"}`}>{m.text}</div>
            </div>
          ))}
        </div>
        <div className="text-center">
          <h2 className="text-xl font-semibold">Chat in real time</h2>
          <p className="mt-1 text-base-content/60">Messages and photos arrive instantly, on any device.</p>
        </div>
      </div>
    </div>
  </div>
);

// Label + bordered input row with a leading icon
export const AuthField = ({ label, icon: Icon, children }) => (
  <label className="form-control w-full">
    <span className="label-text mb-1.5 font-medium">{label}</span>
    <div className="input input-bordered flex items-center gap-2">
      <Icon className="size-4 shrink-0 opacity-50" />
      {children}
    </div>
  </label>
);
