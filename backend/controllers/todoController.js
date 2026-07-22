const Todo = require("../models/Todo");

// ─── @desc    Create a to-do item
// ─── @route   POST /api/todos
// ─── @access  Private
const createTodo = async (req, res) => {
  try {
    const { task, priority, dueDate } = req.body;

    if (!task) {
      return res.status(400).json({ message: "Task is required." });
    }

    const todo = await Todo.create({
      user: req.user._id,
      task,
      priority: priority || "medium",
      dueDate: dueDate || null,
    });

    res.status(201).json(todo);
  } catch (error) {
    res.status(500).json({ message: "Failed to create todo.", error: error.message });
  }
};

// ─── @desc    Get all to-dos for the logged-in user
// ─── @route   GET /api/todos
// ─── @access  Private
const getTodos = async (req, res) => {
  try {
    // Only fetch todos belonging to the current user
    const todos = await Todo.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(todos);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch todos.", error: error.message });
  }
};

// ─── @desc    Update a to-do item
// ─── @route   PUT /api/todos/:id
// ─── @access  Private (owner only)
const updateTodo = async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) return res.status(404).json({ message: "Todo not found." });

    // Only owner can update
    if (todo.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized." });
    }

    const { task, completed, priority, dueDate } = req.body;

    todo.task = task !== undefined ? task : todo.task;
    todo.completed = completed !== undefined ? completed : todo.completed;
    todo.priority = priority || todo.priority;
    todo.dueDate = dueDate !== undefined ? dueDate : todo.dueDate;

    const updated = await todo.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update todo.", error: error.message });
  }
};

// ─── @desc    Delete a to-do item
// ─── @route   DELETE /api/todos/:id
// ─── @access  Private (owner only)
const deleteTodo = async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) return res.status(404).json({ message: "Todo not found." });

    if (todo.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized." });
    }

    await todo.deleteOne();
    res.json({ message: "Todo deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete todo.", error: error.message });
  }
};

module.exports = { createTodo, getTodos, updateTodo, deleteTodo };
