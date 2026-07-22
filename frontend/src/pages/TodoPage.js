import React, { useState, useEffect } from "react";
import { getTodos, createTodo } from "../utils/api";
import TodoItem from "../components/todo/TodoItem";
import "./Pages.css";

const TodoPage = () => {
  const [todos, setTodos]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState({ task: "", priority: "medium", dueDate: "" });
  const [adding, setAdding]   = useState(false);
  const [error, setError]     = useState("");
  const [filter, setFilter]   = useState("all");

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const res = await getTodos();
      setTodos(res.data);
    } catch {
      setError("Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.task.trim()) return;
    setAdding(true);
    try {
      const res = await createTodo(form);
      setTodos([res.data, ...todos]);
      setForm({ task: "", priority: "medium", dueDate: "" });
    } catch {
      setError("Failed to add task.");
    } finally {
      setAdding(false);
    }
  };

  const handleUpdate = (updated) => {
    setTodos((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
  };

  const handleDelete = (id) => {
    setTodos((prev) => prev.filter((t) => t._id !== id));
  };

  const filtered = filter === "all"
    ? todos
    : filter === "active"
    ? todos.filter((t) => !t.completed)
    : todos.filter((t) => t.completed);

  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1>My Tasks</h1>
          <p className="text-muted">Private to-do list — only you can see this.</p>
        </div>
        <div className="todo-stats">
          <span>{completedCount}/{todos.length} completed</span>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Add Task Form */}
      <div className="card mb-2">
        <form onSubmit={handleAdd} className="todo-add-form">
          <input
            className="form-control"
            placeholder="What do you need to do?"
            value={form.task}
            onChange={(e) => setForm({ ...form, task: e.target.value })}
          />
          <select
            className="form-control"
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
            style={{ maxWidth: "140px" }}
          >
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🔴 High</option>
          </select>
          <input
            type="date"
            className="form-control"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            style={{ maxWidth: "160px" }}
          />
          <button type="submit" className="btn btn-primary" disabled={adding}>
            {adding ? "Adding..." : "+ Add Task"}
          </button>
        </form>
      </div>

      {/* Filter Tabs */}
      <div className="filter-bar">
        <span />
        <div className="filter-tabs">
          {["all", "active", "completed"].map((f) => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Todo List */}
      {loading ? (
        <div className="spinner" />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <p>No tasks here.</p>
        </div>
      ) : (
        <div className="todo-list">
          {filtered.map((todo) => (
            <TodoItem
              key={todo._id}
              todo={todo}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TodoPage;
