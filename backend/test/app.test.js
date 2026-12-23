import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { io as connect } from "socket.io-client";

const PORT = 5099;
const BASE = `http://localhost:${PORT}`;
let mongo, server, ioServer;

before(async () => {
  mongo = await MongoMemoryServer.create();
  Object.assign(process.env, {
    PORT,
    MONGODB_URI: mongo.getUri(),
    JWT_SECRET: "test-secret",
    NODE_ENV: "test",
  });
  // no real Cloudinary in tests
  const { default: cloudinary } = await import("../src/lib/cloudinary.js");
  cloudinary.uploader.upload = async () => ({ secure_url: "https://img.test/pic.png" });

  ({ server, io: ioServer } = await import("../src/lib/socket.js"));
  await import("../src/index.js");
  if (!server.listening) await once(server, "listening");
});

after(async () => {
  ioServer?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

const api = (path, { cookie, body, method = body ? "POST" : "GET" } = {}) =>
  fetch(BASE + "/api" + path, {
    method,
    headers: { "content-type": "application/json", ...(cookie && { cookie }) },
    body: body && JSON.stringify(body),
  });
const cookieOf = (res) => res.headers.getSetCookie()[0].split(";")[0];

const openSocket = (cookie) => {
  const socket = connect(BASE, { transports: ["websocket"], extraHeaders: cookie ? { cookie } : {} });
  return new Promise((resolve, reject) => {
    socket.on("connect", () => resolve(socket));
    socket.on("connect_error", (err) => {
      socket.close();
      reject(err);
    });
  });
};

test("auth, privacy and live delivery", async () => {
  // signup stores email lowercased; duplicate in other case is rejected
  let res = await api("/auth/signup", { body: { fullName: "Ann", email: "Ann@Test.com", password: "secret1" } });
  assert.equal(res.status, 201);
  const annCookie = cookieOf(res);
  const ann = await res.json();
  assert.equal(ann.email, "ann@test.com");

  res = await api("/auth/signup", { body: { fullName: "Dup", email: "ann@test.com", password: "secret1" } });
  assert.equal(res.status, 400);

  res = await api("/auth/signup", { body: { fullName: "Bob", email: "bob@test.com", password: "secret2" } });
  const bobCookie = cookieOf(res);
  const bob = await res.json();

  // login ignores case; operator injection does not log anyone in
  res = await api("/auth/login", { body: { email: " ANN@test.com", password: "secret1" } });
  assert.equal(res.status, 200);
  res = await api("/auth/login", { body: { email: { $regex: "." }, password: "secret1" } });
  assert.equal(res.status, 400);
  res = await api("/auth/login", { body: { email: "ann@test.com" } });
  assert.equal(res.status, 400);

  // bad token is 401, not 500
  res = await api("/auth/check", { cookie: "jwt=garbage" });
  assert.equal(res.status, 401);

  // profile update never returns the password hash
  res = await api("/auth/update-profile", { method: "PUT", cookie: annCookie, body: { profilePic: "data:x" } });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).password, undefined);

  // contact list: other users only, no emails
  res = await api("/messages/users", { cookie: annCookie });
  const users = await res.json();
  assert.deepEqual(users.map((u) => u._id), [bob._id]);
  assert.deepEqual(Object.keys(users[0]).sort(), ["_id", "fullName", "profilePic"]);

  // a socket without the login cookie is refused
  await assert.rejects(openSocket());

  // both of Bob's tabs get Ann's message; closing one keeps him online
  const tab1 = await openSocket(bobCookie);
  const tab2 = await openSocket(bobCookie);
  const got = Promise.all([once(tab1, "newMessage"), once(tab2, "newMessage")]);
  res = await api(`/messages/send/${bob._id}`, { cookie: annCookie, body: { text: "hi" } });
  assert.equal(res.status, 201);
  const [[m1], [m2]] = await got;
  assert.equal(m1.text, "hi");
  assert.equal(m2.text, "hi");

  const online = once(tab2, "getOnlineUsers");
  tab1.close();
  assert.deepEqual((await online)[0], [bob._id]);
  tab2.close();

  // both sides read the chat in order
  await api(`/messages/send/${ann._id}`, { cookie: bobCookie, body: { text: "hey" } });
  res = await api(`/messages/${bob._id}`, { cookie: annCookie });
  assert.deepEqual((await res.json()).map((m) => m.text), ["hi", "hey"]);

  // empty or oversized messages are refused
  res = await api(`/messages/send/${bob._id}`, { cookie: annCookie, body: {} });
  assert.equal(res.status, 400);
  res = await api(`/messages/send/${bob._id}`, { cookie: annCookie, body: { text: "x".repeat(2001) } });
  assert.equal(res.status, 400);

  // 10 wrong passwords lock the account for this client, even the right one
  for (let i = 0; i < 10; i++) {
    res = await api("/auth/login", { body: { email: "bob@test.com", password: "wrong" } });
    assert.equal(res.status, 400);
  }
  res = await api("/auth/login", { body: { email: "BOB@test.com", password: "secret2" } });
  assert.equal(res.status, 429);
});
