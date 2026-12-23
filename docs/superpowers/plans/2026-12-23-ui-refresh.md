# UI Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every screen of the Chatty frontend look polished on desktop and phone, in every DaisyUI theme, and add contact search.

**Architecture:** Restyle the existing components in place. Pure display logic (day labels, message grouping, contact filtering) moves into `src/lib/utils.js` with `node:test` tests. One new `AuthLayout` component is shared by login and signup. On mobile (`< lg`) HomePage shows either the contact list or the chat, switched by `selectedUser`.

**Tech Stack:** React 18, Tailwind 3, DaisyUI 4, lucide-react, Zustand, Vite. Tests use Node's built-in `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-23-ui-refresh-design.md`

## Global Constraints

- No new dependencies and no backend changes.
- Use theme colours only: `base-100/200/300`, `base-content/NN`, `primary`, `success`, `error`. No `zinc-*`, `gray-*` or `green-*`.
- Use `dvh` for full-height layouts, not `vh`/`h-screen`.
- Icon-only buttons get an `aria-label`, and tap targets are at least 40px (`btn-circle` or `size-10`).
- Keep the existing behaviour: the 5 MB image checks, keeping typed text when a send fails, the `isSending` guard, and clearing chat state on logout.
- Commit only this task's files by path. Three uncommitted bug-fix files (`useAuthStore.js`, `useChatStore.js`, `message.controller.js`) are not part of this plan, so never `git add -A`.

## Review Focus

1. **Very long names or unbroken text** (a 60-character name, a 300-character URL) must truncate in lists and wrap inside chat bubbles, never widen the layout. Checked in the Task 6 browser step.
2. **Messages either side of midnight** must fall under different day dividers. Covered by a test in Task 1.
3. **An empty contact list** (a new deployment with one user) and **a search with no matches** need their own messages ("No contacts yet", "No contacts found"). Covered by a test in Task 1 and the empty states in Task 3.
4. **Image-only messages** (no text) must render without an empty paragraph, and the image must open full size. Checked in Task 6.
5. **The phone keyboard and address bar** must not hide the message input. Uses `h-dvh`; checked at 390×844 in Task 6.

---

### Task 1: Display helpers with tests

**Files:**
- Modify: `frontend/src/lib/utils.js`
- Create: `frontend/src/lib/utils.test.js`
- Modify: `frontend/package.json` (add `"test": "node --test src/"`)

**Interfaces:**
- Produces:
  - `formatDayLabel(date: string|Date, now?: Date) => string`: `"Today"`, `"Yesterday"`, else e.g. `"12 Dec 2026"` (`toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })`). Compares local calendar days.
  - `annotateMessages(messages: Message[], now?: Date) => { message, dayLabel: string|null, lastInRun: boolean }[]`:
    - `dayLabel` is set only on the first message of each local day.
    - `lastInRun` is true when the next message has a different `senderId`, is on a different day, or doesn't exist.
  - `filterContacts(users, { query: string, onlineOnly: boolean, onlineUsers: string[] }) => users`: case-insensitive `fullName` contains `query.trim()`. With `onlineOnly`, it keeps only ids in `onlineUsers`.
  - `formatMessageTime` stays unchanged.

- [ ] **Step 1: Write failing tests** in `utils.test.js`, using `node:test` and `assert/strict`:
  - `formatDayLabel`: with `now = new Date(2026, 11, 23, 10)`:
    - `new Date(2026,11,23,0,5)` → `"Today"`
    - `new Date(2026,11,22,23,59)` → `"Yesterday"`
    - `new Date(2026,11,12)` → `"12 Dec 2026"`
  - `annotateMessages`: messages A(s1, 22nd 23:58), B(s1, 22nd 23:59), C(s1, 23rd 00:01), D(s2, 23rd 00:02) →
    - dayLabels `["Yesterday", null, "Today", null]`
    - lastInRun `[false, true, true, true]`
    - `[]` → `[]`
  - `filterContacts`: users Emma (`e`) and James (`j`), onlineUsers `["e"]`:
    - query `"  em "` → `[Emma]`
    - query `""` with onlineOnly → `[Emma]`
    - query `"zzz"` → `[]`
- [ ] **Step 2: Run** `npm test --prefix frontend`. Expected: FAIL (`formatDayLabel` is not exported).
- [ ] **Step 3: Implement** the three functions in `utils.js`.
- [ ] **Step 4: Run** `npm test --prefix frontend`. Expected: all pass.
- [ ] **Step 5: Commit** `utils.js`, `utils.test.js` and `package.json` by path: "Add chat display helpers with tests".

### Task 2: App shell, navbar, home layout

**Files:** Modify `src/App.jsx`, `src/components/Navbar.jsx`, `src/pages/HomePage.jsx`

**Interfaces:** Consumes `useChatStore().selectedUser`.

- [ ] **Step 1:**
  - **App:** root `div` gets `min-h-dvh bg-base-200 text-base-content`. The loader screen uses `h-dvh`.
  - **Navbar:** `h-14`. Settings, Profile and Logout all use `btn btn-ghost btn-sm`; below `sm` they're icon-only `btn-circle`, each with an `aria-label`. Show `authUser.fullName`'s avatar (`size-8 rounded-full`) beside Profile on `sm+`.
- [ ] **Step 2: HomePage.** `pt-14 h-dvh` with no outer card or padding on mobile. On `lg+`, a `max-w-7xl` panel with `lg:p-4` and `lg:rounded-xl` fills the height.
  - Children:
    - `<Sidebar className={selectedUser ? "hidden lg:flex" : "flex"} />`
    - the chat area `{selectedUser ? <ChatContainer/> : <NoChatSelected/>}`, wrapped in a `div` with classes `selectedUser ? "flex" : "hidden lg:flex"`.
  - Sidebar accepts and applies `className`.
- [ ] **Step 3: Verify.** Run `npx eslint . && npx vite build` in `frontend/`. Expected: no lint output, and "built in".
- [ ] **Step 4: Commit** the three files: "Full-height home layout, mobile list/chat switch".

### Task 3: Sidebar with search

**Files:** Modify `src/components/Sidebar.jsx`, `src/components/skeletons/SidebarSkeleton.jsx`

**Interfaces:**
- Consumes `filterContacts` from Task 1, and Task 2's `className` prop.

- [ ] **Step 1: Layout.** `w-full lg:w-80 shrink-0 flex-col border-r border-base-300 bg-base-100`. Remove the narrow `w-20` icon strip; names always show.
- [ ] **Step 2: Header.** "Chats" title, then a search `input input-sm input-bordered` with a lucide `Search` icon and the placeholder "Search contacts". Below it, a `toggle toggle-sm toggle-success` labelled "Online only" with an `N online` count (keep the current exclude-self logic).
- [ ] **Step 3: List.**
  - Build it with `filterContacts(users, { query, onlineOnly, onlineUsers })`.
  - Each row: a `size-11` avatar with an online dot (`bg-success ring-2 ring-base-100`), then the name (`truncate font-medium`) and "Online"/"Offline" (`text-xs text-base-content/60`).
  - The selected row is `bg-primary/10`.
  - Empty states: "No contacts yet" when `users` is empty, otherwise "No contacts found".
- [ ] **Step 4: SidebarSkeleton** matches the new row shape at full width.
- [ ] **Step 5: Verify.** Run lint and build as in Task 2.
- [ ] **Step 6: Commit** both files: "Sidebar: search, online toggle, theme-safe colours".

### Task 4: Chat view

**Files:** Modify `src/components/ChatContainer.jsx`, `src/components/ChatHeader.jsx`, `src/components/MessageInput.jsx`, `src/components/NoChatSelected.jsx`, `src/components/skeletons/MessageSkeleton.jsx`

**Interfaces:** Consumes `annotateMessages` and `formatMessageTime` from Task 1.

- [ ] **Step 1: ChatHeader.**
  - On `< lg`: a back button with `ArrowLeft` and `aria-label="Back to contacts"`.
  - On `lg+`: a close button with `X` and `aria-label="Close chat"`.
  - Both call `setSelectedUser(null)`.
  - Status: "Online" in `text-success`, otherwise "Offline".
- [ ] **Step 2: ChatContainer.**
  - Map over `annotateMessages(messages)`.
  - When `dayLabel` is set, render `<div className="divider text-xs">{dayLabel}</div>`.
  - Show the avatar and time only when `lastInRun`; otherwise keep space with `chat-image` `invisible`.
  - Sent bubbles use `chat-bubble-primary`.
  - Bubbles get `max-w-[80%] break-words`.
  - Images: `rounded-lg max-h-72`. Clicking one opens a DaisyUI `<dialog className="modal">` showing it full size, which closes on backdrop click or Esc.
  - One `messageEndRef` `div` goes after the list.
  - The container is `flex-1 min-h-0 flex flex-col`, with the message list `overflow-y-auto`.
- [ ] **Step 3: MessageInput.**
  - Sticky bottom bar (`border-t border-base-300 bg-base-100 p-3`).
  - `input-bordered rounded-full`.
  - Image button and send button are `btn-circle`, with `aria-label`s "Attach image" and "Send".
  - Send is `btn-primary`.
  - The preview thumbnail's remove button gets `aria-label="Remove image"`.
  - Keep all existing logic.
- [ ] **Step 4: NoChatSelected and MessageSkeleton:** theme-safe colours and a centred, quieter look. NoChatSelected only renders on `lg+` because of Task 2.
- [ ] **Step 5: Verify.** Run lint and build.
- [ ] **Step 6: Commit** the 5 files: "Chat view: day dividers, grouped bubbles, image viewer, mobile back".

### Task 5: Auth, profile, settings pages

**Files:**
- Create: `src/components/AuthLayout.jsx`
- Modify: `src/pages/LoginPage.jsx`, `src/pages/SignUpPage.jsx`, `src/pages/ProfilePage.jsx`, `src/pages/SettingsPage.jsx`
- Delete: `src/components/AuthImagePattern.jsx` (grep that nothing else imports it first)

**Interfaces:**
- Produces `AuthLayout({ title: string, subtitle: string, children })`:
  - Left: logo, title, subtitle, then `children` (the form and footer link), `max-w-sm`, centred, `min-h-dvh pt-14`.
  - Right (`lg+` only): a static mini chat preview of 4 bubbles in theme colours on `bg-base-200`.

- [ ] **Step 1: AuthLayout.** Login uses the title "Welcome back" and the subtitle "Sign in to your account". Signup uses "Create account" and "Start chatting in seconds".
- [ ] **Step 2: LoginPage and SignUpPage** render `AuthLayout` and keep their own form state, validation and submit logic. The password visibility button gets `aria-label="Show password"` or `"Hide password"`.
- [ ] **Step 3: ProfilePage.**
  - One `card bg-base-100` with a `max-w-xl` avatar and camera button (`aria-label="Change photo"`).
  - Name and email as read-only rows, and the "Member since" / "Status" rows.
  - `pt-14 min-h-dvh`. Keep the 5 MB check.
- [ ] **Step 4: SettingsPage.**
  - `pt-14`.
  - Theme grid `grid-cols-3 sm:grid-cols-6 lg:grid-cols-8`.
  - The selected theme gets `ring-2 ring-primary`.
  - Keep the preview, with bubbles matching the new chat style (`chat-bubble-primary` for sent).
- [ ] **Step 5: Verify.** Run lint and build.
- [ ] **Step 6: Commit** the 5 files plus the deletion: "Shared auth layout; tidy profile and settings".

### Task 6: Browser check and fixes

- [ ] **Step 1:** Start the preview backend (`dev-backend.mjs` from the session scratchpad) and `npx vite`, then log in as `james@example.com` / `123456`.
- [ ] **Step 2: At 1366×800, in the `dark` and `light` themes, check:**
  - The navbar.
  - The sidebar search: "em" leaves only Emma, and "zzz" shows "No contacts found".
  - The online toggle.
  - Day dividers and grouped bubbles.
  - The image viewer opens and closes.
  - Login, signup, profile and settings.
- [ ] **Step 3: At 390×844, check:**
  - The contact list is full width, and tapping a contact opens a full-screen chat.
  - Back returns to the list.
  - The input is visible.
  - Icon-only navbar buttons.
  - The auth pages have no right panel.
- [ ] **Step 4: Review Focus 1 and 4.**
  - Send a 300-character unbroken string and an image-only message.
  - Sign up a user with a 60-character name.
  - Nothing may overflow horizontally: `document.documentElement.scrollWidth === innerWidth`.
- [ ] **Step 5: Wrap up.**
  - Fix anything found, then rerun lint, build and `npm test --prefix frontend`.
  - Commit the fixes by path.
  - Stop the servers and delete `.playwright-mcp` and the screenshots.
