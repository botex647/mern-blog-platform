import React from "react";
import { updateTodo, deleteTodo } from "../../utils/api";
import "./TodoItem.css";

const PRIORITY_COLORS = {
  high:   "#ef4444",
  medium: "#f59e0b",
  low:    "#22c55e",
};

const TodoItem = ({ todo, onUpdate, onDelete }) => {
  const handleToggle = async () => {
    try {
      const res = await updateTodo(todo._id, { completed: !todo.completed });
      onUpdate(res.data);
    } catch {
      alert("Failed to update task.");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTodo(todo._id);
      onDelete(todo._id);
    } catch {
      alert("Failed to delete task.");
    }
  };

  return (
    <div className={`todo-item ${todo.completed ? "completed" : ""}`}>
      <div className="todo-left">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={handleToggle}
          className="todo-checkbox"
        />
        <div>
          <p className="todo-task">{todo.task}</p>
          {todo.dueDate && (
            <p className="todo-due">
              Due: {new Date(todo.dueDate).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>

      <div className="todo-right">
        <span
          className="priority-dot"
          style={{ background: PRIORITY_COLORS[todo.priority] }}
          title={`Priority: ${todo.priority}`}
        />
        <button className="btn btn-danger btn-sm" onClick={handleDelete}>
          ✕
        </button>
      </div>
    </div>
  );
};

export default TodoItem;
