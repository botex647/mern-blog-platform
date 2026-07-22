const express = require("express");
const router = express.Router();
const {
  createPost,
  getPosts,
  getUserPosts,
  getPostById,
  updatePost,
  deletePost,
  likePost,
} = require("../controllers/postController");
const { protect } = require("../middleware/authMiddleware");

// Optional auth middleware — attaches user if token present, doesn't block if not
const optionalAuth = async (req, res, next) => {
  const jwt = require("jsonwebtoken");
  const User = require("../models/User");
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select("-password");
    } catch {
      // Token invalid — continue as guest
    }
  }
  next();
};

// POST   /api/posts          → Create post (auth required)
router.post("/", protect, createPost);

// GET    /api/posts          → Get all visible posts (optional auth)
router.get("/", optionalAuth, getPosts);

// GET    /api/posts/user/:userId → Get a user's posts (optional auth)
router.get("/user/:userId", optionalAuth, getUserPosts);

// GET    /api/posts/:id      → Get single post (optional auth)
router.get("/:id", optionalAuth, getPostById);

// PUT    /api/posts/:id      → Update post (auth required, owner only)
router.put("/:id", protect, updatePost);

// DELETE /api/posts/:id      → Delete post (auth required, owner only)
router.delete("/:id", protect, deletePost);

// PUT    /api/posts/:id/like → Like/Unlike post (auth required)
router.put("/:id/like", protect, likePost);

module.exports = router;
