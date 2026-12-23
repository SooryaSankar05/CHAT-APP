import { THEMES } from "../constants";
import { useThemeStore } from "../store/useThemeStore";
import { Check, Send } from "lucide-react";

const PREVIEW_MESSAGES = [
  { id: 1, content: "Hey! How's it going?", isSent: false },
  { id: 2, content: "Great! Just trying out a new theme.", isSent: true },
];

const SettingsPage = () => {
  const { theme, setTheme } = useThemeStore();

  return (
    <div className="min-h-dvh px-4 pb-10 pt-20">
      <div className="mx-auto max-w-5xl space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Theme</h1>
          <p className="text-sm text-base-content/60">Choose how Chatty looks. Your choice is saved on this device.</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-6">
            {THEMES.map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                aria-pressed={theme === t}
                className={`flex flex-col gap-1.5 rounded-xl border p-2 text-left transition-colors ${
                  theme === t ? "border-primary ring-2 ring-primary" : "border-base-300 hover:bg-base-100"
                }`}
              >
                <div className="grid h-8 w-full grid-cols-4 gap-0.5 overflow-hidden rounded-md bg-base-100 p-1" data-theme={t}>
                  <div className="rounded-sm bg-primary" />
                  <div className="rounded-sm bg-secondary" />
                  <div className="rounded-sm bg-accent" />
                  <div className="rounded-sm bg-neutral" />
                </div>
                <span className="flex items-center justify-between gap-1 text-xs font-medium capitalize">
                  <span className="truncate">{t}</span>
                  {theme === t && <Check className="size-3.5 shrink-0 text-primary" />}
                </span>
              </button>
            ))}
          </div>

          <div className="lg:sticky lg:top-20 lg:self-start">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-base-content/60">Preview</h2>
            <div className="overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-lg">
              <div className="flex items-center gap-3 border-b border-base-300 px-4 py-3">
                <div className="flex size-9 items-center justify-center rounded-full bg-primary font-medium text-primary-content">
                  J
                </div>
                <div>
                  <div className="text-sm font-semibold">John Doe</div>
                  <div className="text-xs text-success">Online</div>
                </div>
              </div>
              <div className="space-y-1 bg-base-200/40 p-4">
                {PREVIEW_MESSAGES.map((m) => (
                  <div key={m.id} className={`chat ${m.isSent ? "chat-end" : "chat-start"}`}>
                    <div className={`chat-bubble text-sm ${m.isSent ? "chat-bubble-primary" : "bg-base-content/10 text-base-content"}`}>
                      {m.content}
                    </div>
                    <div className="chat-footer mt-1 text-[11px] text-base-content/50">12:00</div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 border-t border-base-300 p-3">
                <input
                  type="text"
                  className="input input-bordered input-sm h-10 flex-1 rounded-full"
                  value="This is a preview"
                  readOnly
                  aria-label="Preview message"
                />
                <button className="btn btn-primary btn-circle btn-sm size-10" tabIndex={-1} aria-hidden="true">
                  <Send className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default SettingsPage;
