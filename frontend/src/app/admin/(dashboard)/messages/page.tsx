"use client";

import { useEffect, useState } from "react";
import { ContactMessage, deleteMessage, getMessages, markMessageRead } from "@/lib/api";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    setMessages(await getMessages());
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleMarkRead(id: string) {
    await markMessageRead(id);
    await refresh();
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this message?")) return;
    await deleteMessage(id);
    await refresh();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Messages</h1>
      <p className="mt-1 text-gray-500 dark:text-gray-400">Submissions from your contact form.</p>

      <div className="mt-6 grid gap-4">
        {loading && <p className="text-gray-500">Loading...</p>}
        {!loading && messages.length === 0 && <p className="text-gray-500">No messages yet.</p>}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-xl border p-4 dark:border-gray-700 ${msg.read ? "border-gray-200" : "border-primary"}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">
                {msg.name} <span className="font-normal text-gray-500">&lt;{msg.email}&gt;</span>
              </h3>
              <div className="flex items-center gap-4">
                {!msg.read && (
                  <button onClick={() => handleMarkRead(msg.id)} className="text-sm font-medium text-primary hover:underline">
                    Mark as read
                  </button>
                )}
                <button onClick={() => handleDelete(msg.id)} className="text-sm font-medium text-red-600 hover:underline">
                  Delete
                </button>
              </div>
            </div>
            {msg.subject && <p className="mt-1 text-sm font-medium">{msg.subject}</p>}
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{msg.message}</p>
            <p className="mt-2 text-xs text-gray-400">{new Date(msg.createdAt).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
