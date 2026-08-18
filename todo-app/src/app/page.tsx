"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import ChatBox from "@/components/ChatBox";
import ThemeToggle from "@/components/ThemeToggle";
import styles from "./page.module.css";

type Todo = {
  _id: string;
  title: string;
  completed: boolean;
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  const loadTodos = useCallback(async () => {
    try {
      setError("");
      const res = await fetch("/api/todos");
      if (!res.ok) throw new Error("Failed to load todos");
      const data = await res.json();
      setTodos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    const value = title.trim();
    if (!value) return;

    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: value }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to add todo");
      }
      const created = await res.json();
      setTodos((prev) => [created, ...prev]);
      setTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add todo");
    } finally {
      setSaving(false);
    }
  }

  async function toggleCompleted(todo: Todo) {
    setError("");
    try {
      const res = await fetch(`/api/todos/${todo._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed }),
      });
      if (!res.ok) throw new Error("Failed to update todo");
      const updated = await res.json();
      setTodos((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update todo");
    }
  }

  async function saveEdit(id: string) {
    const value = editTitle.trim();
    if (!value) return;

    setError("");
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: value }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update todo");
      }
      const updated = await res.json();
      setTodos((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      setEditingId(null);
      setEditTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update todo");
    }
  }

  async function deleteTodo(id: string) {
    setError("");
    try {
      const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete todo");
      setTodos((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete todo");
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Todo App</h1>
          <p>Next.js + MongoDB + AI agent (create_todo tool)</p>
        </div>
        <ThemeToggle />
      </header>

      <ChatBox onTodoCreated={loadTodos} />

      <form className={styles.form} onSubmit={handleAdd}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new todo..."
          aria-label="New todo"
        />
        <button type="submit" disabled={saving || !title.trim()}>
          {saving ? "Adding..." : "Add"}
        </button>
      </form>

      {error ? <p className={styles.error}>{error}</p> : null}

      {loading ? (
        <p className={styles.empty}>Loading todos...</p>
      ) : todos.length === 0 ? (
        <p className={styles.empty}>No todos yet. Add your first one above.</p>
      ) : (
        <ul className={styles.list}>
          {todos.map((todo) => (
            <li
              key={todo._id}
              className={`${styles.item} ${todo.completed ? styles.done : ""}`}
            >
              <input
                className={styles.check}
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleCompleted(todo)}
                aria-label={`Mark ${todo.title} as ${todo.completed ? "incomplete" : "complete"}`}
              />

              {editingId === todo._id ? (
                <div className={styles.editRow}>
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveEdit(todo._id);
                      if (e.key === "Escape") {
                        setEditingId(null);
                        setEditTitle("");
                      }
                    }}
                    autoFocus
                  />
                  <button type="button" onClick={() => saveEdit(todo._id)}>
                    Save
                  </button>
                  <button
                    type="button"
                    className={styles.cancel}
                    onClick={() => {
                      setEditingId(null);
                      setEditTitle("");
                    }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <span className={styles.title}>{todo.title}</span>
                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.secondary}
                      onClick={() => {
                        setEditingId(todo._id);
                        setEditTitle(todo.title);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={styles.danger}
                      onClick={() => deleteTodo(todo._id)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
