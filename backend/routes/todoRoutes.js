const express = require("express");
const router = express.Router();
const { createTodo, getTodos, updateTodo, deleteTodo } = require("../controllers/todoController");
const { protect } = require("../middleware/authMiddleware");

// All todo routes require authentication
router.use(protect);

// POST   /api/todos      → Create todo
router.post("/", createTodo);

// GET    /api/todos      → Get all todos (current user only)
router.get("/", getTodos);

// PUT    /api/todos/:id  → Update todo
router.put("/:id", updateTodo);

// DELETE /api/todos/:id  → Delete todo
router.delete("/:id", deleteTodo);

module.exports = router;
