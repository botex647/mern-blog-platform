const mongoose = require("mongoose");

const todoSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    task: {
      type: String,
      required: [true, "Task description is required"],
      trim: true,
      maxlength: [500, "Task cannot exceed 500 characters"],
    },
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// ─── Only owner can ever access their todos ──────────────────
todoSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Todo", todoSchema);
