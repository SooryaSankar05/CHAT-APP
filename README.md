# ✨ Full Stack Realtime Chat App ✨

## 🚀 Features

- 💬 Real-time text and photo messages; photos (up to 5 MB) open full size
- 📅 Messages grouped by sender, with "Today", "Yesterday" and date dividers
- 🔍 Contact search and an "Online only" filter
- 🟢 Live online status, correct across several open tabs
- 📱 Phone layout: contact list and chat each take the full screen; the phone's Back button returns to the list
- 🎨 32 themes with a live preview, saved per device
- 🔐 Login in an httpOnly cookie, which also authenticates the live connection
- 🛡️ Login locks for 15 minutes after 10 wrong passwords; message and login input is validated

## 🧰 Tech Stack

- 🌟 MERN Stack (MongoDB, Express, React, Node.js)
- 🔌 Socket.io for live messages and online status
- 🎨 Tailwind CSS & DaisyUI
- ⚡ Zustand for global state
- 🧪 Node's built-in test runner (backend tests use an in-memory MongoDB)


### Setup .env file

```js
MONGODB_URI=...
PORT=5001
JWT_SECRET=...

CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

NODE_ENV=development
```

Put this file at `backend/.env`. Keep `PORT=5001`: the Vite dev server forwards `/api` there.

### Develop

Needs Node 24 (Node 26 crashes inside `jsonwebtoken`).

```shell
npm run dev --prefix backend    # API on :5001, restarts on change
npm run dev --prefix frontend   # app on http://localhost:5173
npm run seed --prefix backend   # demo users, password 123456
npm test --prefix backend       # uses an in-memory MongoDB
npm test --prefix frontend      # display helpers (dates, grouping, search)
```

### Build the app

```shell
npm run build
```

### Start the app

```shell
npm start
```