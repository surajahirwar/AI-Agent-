"use client";

import { FormEvent, useState } from "react";
import styles from "./ChatBox.module.css";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ChatBoxProps = {
  onTodoCreated?: () => void;
};

export default function ChatBox({ onTodoCreated }: ChatBoxProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        'Hi! I can create a todo or check if one exists. Try "Add buy milk" or "Is buy milk in my list?"',
    },
  ]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Agent request failed");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply || "Done." },
      ]);
      onTodoCreated?.();
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err instanceof Error ? err.message : "Something went wrong.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={styles.chat}>
      <header className={styles.header}>
        <h2>AI Chat</h2>
        <p>Create a todo or check if a name is already in the list</p>
      </header>

      <div className={styles.messages}>
        {messages.map((msg, i) => (
          <div
            key={`${msg.role}-${i}`}
            className={`${styles.bubble} ${
              msg.role === "user" ? styles.user : styles.assistant
            }`}
          >
            {msg.content}
          </div>
        ))}
        {loading ? (
          <div className={`${styles.bubble} ${styles.assistant}`}>Thinking…</div>
        ) : null}
      </div>

      <form className={styles.form} onSubmit={handleSend}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Try: "Is buy eggs in my list?"'
          aria-label="Chat message"
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}
