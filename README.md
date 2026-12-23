# ✨ Full Stack Realtime Chat App ✨

## 🚀 Tech Stack & Features

- 🌟 MERN Stack (MongoDB, Express, React, Node.js)
- 🔐 Authentication & Authorization using JWT
- 💬 Real-time messaging with Socket.io
- 🟢 Online user status tracking
- 🎨 Styled with Tailwind CSS & DaisyUI
- ⚡ Global state management using Zustand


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
```

### Build the app

```shell
npm run build
```

### Start the app

```shell
npm start
```