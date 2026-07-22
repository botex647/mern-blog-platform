const User = require("../models/User");

// ─── @desc    Follow or Unfollow a user
// ─── @route   POST /api/follow/:id
// ─── @access  Private
const toggleFollow = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id.toString();

    // Can't follow yourself
    if (targetUserId === currentUserId) {
      return res.status(400).json({ message: "You cannot follow yourself." });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ message: "User not found." });
    }

    const currentUser = await User.findById(currentUserId);

    const isFollowing = currentUser.following
      .map((id) => id.toString())
      .includes(targetUserId);

    if (isFollowing) {
      // ─── Unfollow ─────────────────────────────────────────
      currentUser.following = currentUser.following.filter(
        (id) => id.toString() !== targetUserId
      );
      targetUser.followers = targetUser.followers.filter(
        (id) => id.toString() !== currentUserId
      );
      await currentUser.save();
      await targetUser.save();

      res.json({ message: `Unfollowed ${targetUser.username}`, following: false });
    } else {
      // ─── Follow ───────────────────────────────────────────
      currentUser.following.push(targetUserId);
      targetUser.followers.push(currentUserId);
      await currentUser.save();
      await targetUser.save();

      res.json({ message: `Now following ${targetUser.username}`, following: true });
    }
  } catch (error) {
    res.status(500).json({ message: "Follow action failed.", error: error.message });
  }
};

// ─── @desc    Get followers of a user
// ─── @route   GET /api/follow/:id/followers
// ─── @access  Public
const getFollowers = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("username followers")
      .populate("followers", "username email avatar");

    if (!user) return res.status(404).json({ message: "User not found." });

    res.json(user.followers);
  } catch (error) {
    res.status(500).json({ message: "Failed to get followers.", error: error.message });
  }
};

// ─── @desc    Get following list of a user
// ─── @route   GET /api/follow/:id/following
// ─── @access  Public
const getFollowing = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("username following")
      .populate("following", "username email avatar");

    if (!user) return res.status(404).json({ message: "User not found." });

    res.json(user.following);
  } catch (error) {
    res.status(500).json({ message: "Failed to get following.", error: error.message });
  }
};

module.exports = { toggleFollow, getFollowers, getFollowing };
