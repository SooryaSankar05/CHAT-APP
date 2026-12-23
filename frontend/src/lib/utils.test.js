import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDayLabel, annotateMessages, filterContacts } from "./utils.js";

const now = new Date(2026, 11, 23, 10);

test("formatDayLabel names today, yesterday, else the date", () => {
  assert.equal(formatDayLabel(new Date(2026, 11, 23, 0, 5), now), "Today");
  assert.equal(formatDayLabel(new Date(2026, 11, 22, 23, 59), now), "Yesterday");
  assert.equal(formatDayLabel(new Date(2026, 11, 12), now), "12 Dec 2026");
});

test("annotateMessages splits days at midnight and marks the end of each sender run", () => {
  const msg = (senderId, d, h, m) => ({ senderId, createdAt: new Date(2026, 11, d, h, m).toISOString() });
  const out = annotateMessages(
    [msg("s1", 22, 23, 58), msg("s1", 22, 23, 59), msg("s1", 23, 0, 1), msg("s2", 23, 0, 2)],
    now
  );
  assert.deepEqual(out.map((x) => x.dayLabel), ["Yesterday", null, "Today", null]);
  assert.deepEqual(out.map((x) => x.lastInRun), [false, true, true, true]);
  assert.deepEqual(annotateMessages([], now), []);
});

test("filterContacts matches names case-insensitively and can keep only online users", () => {
  const emma = { _id: "e", fullName: "Emma Thompson" };
  const james = { _id: "j", fullName: "James Anderson" };
  const users = [emma, james];
  const onlineUsers = ["e"];
  assert.deepEqual(filterContacts(users, { query: "  em ", onlineOnly: false, onlineUsers }), [emma]);
  assert.deepEqual(filterContacts(users, { query: "", onlineOnly: true, onlineUsers }), [emma]);
  assert.deepEqual(filterContacts(users, { query: "zzz", onlineOnly: false, onlineUsers }), []);
});
