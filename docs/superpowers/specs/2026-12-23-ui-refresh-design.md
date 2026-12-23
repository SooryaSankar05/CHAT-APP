# UI refresh — design

## Why
Portfolio chat app. It should look polished to someone clicking through for two minutes, on desktop and phone, in any of the 32 DaisyUI themes.

## Goals
- Mobile works like a messaging app: full-width contact list → tap → full-screen chat with a back arrow.
- Desktop: two panels filling the screen under the navbar (no floating box).
- Contact search (client-side filter by name).
- Chat: date dividers (Today / Yesterday / 12 Dec 2026), consecutive messages from one sender grouped (avatar on last of run), image attachments open full size, input pinned at the bottom.
- Login and signup share one layout component; right side on lg+ shows a static chat preview instead of the grid pattern.
- Profile and settings: tidier cards; settings theme grid smaller, live preview kept.
- Navbar: logout styled like the other buttons; icon-only on mobile.
- Theme-safe colours only (`base-*`, `primary`, `success`, `base-content/NN`), no `zinc-*`.
- `dvh` heights so phone address bars don't hide the input; tap targets ≥ 40px; aria-labels on icon buttons.
- Fix: "No online users" only when the online filter is on; "No contacts found" for an empty search.

## Non-goals
Last-message previews, unread counts, any backend change, new dependencies, new pages or routes.

## Anti-goals
Anything that looks right in one theme and broken in others. Losing existing behaviour (5 MB image checks, send-failure keeps text, logout clears chat).

## Constraints
React 18, Tailwind 3, DaisyUI 4, lucide-react, Zustand. No installs.

## Approaches
1. **Restyle in place, add one shared AuthLayout** (picked): edit existing components, merge login/signup shell. Smallest diff, keeps structure.
2. New component library / shadcn: rejected, new dependencies and rewrite for a 1k-line app.
3. Separate mobile and desktop component trees: rejected, two copies to maintain; responsive classes do it.

## Decided
- Mobile switch: at `< lg`, show Sidebar when no `selectedUser`, ChatContainer when one is selected; back arrow = `setSelectedUser(null)` (the existing close button).
- Search lives in Sidebar local state.
- Date grouping is computed in ChatContainer from `createdAt`, using `toLocaleDateString`.
- One `messageEndRef` at the end of the list (not on every message).

## Left to the builder
Exact spacing, sizes and copy; chat preview content on auth pages; how the image viewer looks (DaisyUI `modal`).
