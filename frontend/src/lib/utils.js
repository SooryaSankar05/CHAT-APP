export function formatMessageTime(date) {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

const dayKey = (d) => new Date(d).toDateString(); // local calendar day

export function formatDayLabel(date, now = new Date()) {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (dayKey(date) === dayKey(now)) return "Today";
  if (dayKey(date) === dayKey(yesterday)) return "Yesterday";
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// dayLabel on the first message of each day; lastInRun where one sender's run ends
export function annotateMessages(messages, now = new Date()) {
  return messages.map((message, i) => {
    const prev = messages[i - 1];
    const next = messages[i + 1];
    const day = dayKey(message.createdAt);
    return {
      message,
      dayLabel: prev && dayKey(prev.createdAt) === day ? null : formatDayLabel(message.createdAt, now),
      lastInRun: !next || next.senderId !== message.senderId || dayKey(next.createdAt) !== day,
    };
  });
}

export function filterContacts(users, { query, onlineOnly, onlineUsers }) {
  const q = query.trim().toLowerCase();
  return users.filter(
    (u) => u.fullName.toLowerCase().includes(q) && (!onlineOnly || onlineUsers.includes(u._id))
  );
}
