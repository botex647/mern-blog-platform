const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Post title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    content: {
      type: String,
      required: [true, "Post content is required"],
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    // ─── Access Control ───────────────────────────────────────
    // "public"  → visible to everyone
    // "private" → visible only to followers
    // "draft"   → visible only to the author
    visibility: {
      type: String,
      enum: ["public", "private", "draft"],
      default: "draft",
    },
    coverImage: {
      type: String,
      default: "",
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

// ─── Index for faster querying ────────────────────────────────
postSchema.index({ author: 1, visibility: 1 });
postSchema.index({ visibility: 1, createdAt: -1 });

module.exports = mongoose.model("Post", postSchema);
