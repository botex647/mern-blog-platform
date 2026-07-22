const express = require("express");
const router = express.Router();
const { toggleFollow, getFollowers, getFollowing } = require("../controllers/followController");
const { protect } = require("../middleware/authMiddleware");

// POST /api/follow/:id           → Follow or unfollow a user
router.post("/:id", protect, toggleFollow);

// GET  /api/follow/:id/followers → Get followers list
router.get("/:id/followers", getFollowers);

// GET  /api/follow/:id/following → Get following list
router.get("/:id/following", getFollowing);

module.exports = router;
