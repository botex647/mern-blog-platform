const Post = require("../models/Post");
const User = require("../models/User");

// ─── @desc    Create a new post
// ─── @route   POST /api/posts
// ─── @access  Private
const createPost = async (req, res) => {
  try {
    const { title, content, visibility, tags, coverImage } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required." });
    }

    const post = await Post.create({
      author: req.user._id,
      title,
      content,
      visibility: visibility || "draft",
      tags: tags || [],
      coverImage: coverImage || "",
    });

    await post.populate("author", "username email");
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: "Failed to create post.", error: error.message });
  }
};

// ─── @desc    Get all posts (with access control)
// ─── @route   GET /api/posts
// ─── @access  Public (filtered by visibility)
const getPosts = async (req, res) => {
  try {
    const currentUserId = req.user ? req.user._id.toString() : null;

    // Get the IDs of users the current user follows
    let followingIds = [];
    if (currentUserId) {
      const currentUser = await User.findById(currentUserId).select("following");
      followingIds = currentUser.following.map((id) => id.toString());
    }

    // Fetch all non-draft posts
    const allPosts = await Post.find({ visibility: { $ne: "draft" } })
      .populate("author", "username email avatar")
      .sort({ createdAt: -1 });

    // ─── ACCESS CONTROL FILTERING ─────────────────────────────
    // Rule 1: public  → visible to everyone
    // Rule 2: private → visible only to followers of the author
    // Rule 3: draft   → excluded from this query entirely
    const visiblePosts = allPosts.filter((post) => {
      if (post.visibility === "public") return true;

      if (post.visibility === "private") {
        // Only followers of the author can see private posts
        const authorId = post.author._id.toString();
        return followingIds.includes(authorId) || authorId === currentUserId;
      }

      return false;
    });

    res.json(visiblePosts);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch posts.", error: error.message });
  }
};

// ─── @desc    Get posts by a specific user (with access control)
// ─── @route   GET /api/posts/user/:userId
// ─── @access  Mixed
const getUserPosts = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user ? req.user._id.toString() : null;
    const isOwner = currentUserId === userId;

    let followingIds = [];
    if (currentUserId) {
      const currentUser = await User.findById(currentUserId).select("following");
      followingIds = currentUser.following.map((id) => id.toString());
    }

    let query = { author: userId };

    if (isOwner) {
      // Author sees all their own posts including drafts
      // No filter needed
    } else if (followingIds.includes(userId)) {
      // Follower sees public + private posts of this author
      query.visibility = { $in: ["public", "private"] };
    } else {
      // Non-follower sees only public posts
      query.visibility = "public";
    }

    const posts = await Post.find(query)
      .populate("author", "username email avatar")
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user posts.", error: error.message });
  }
};

// ─── @desc    Get single post by ID (with access control)
// ─── @route   GET /api/posts/:id
// ─── @access  Mixed
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate(
      "author",
      "username email avatar bio"
    );

    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    const currentUserId = req.user ? req.user._id.toString() : null;
    const authorId = post.author._id.toString();
    const isOwner = currentUserId === authorId;

    // Draft: only author can view
    if (post.visibility === "draft" && !isOwner) {
      return res.status(403).json({ message: "Access denied. This is a draft." });
    }

    // Private: only followers or author can view
    if (post.visibility === "private" && !isOwner) {
      if (!currentUserId) {
        return res.status(403).json({ message: "Login to view private posts." });
      }
      const currentUser = await User.findById(currentUserId).select("following");
      const isFollowing = currentUser.following
        .map((id) => id.toString())
        .includes(authorId);

      if (!isFollowing) {
        return res
          .status(403)
          .json({ message: "You must follow this user to view private posts." });
      }
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch post.", error: error.message });
  }
};

// ─── @desc    Update a post
// ─── @route   PUT /api/posts/:id
// ─── @access  Private (owner only)
const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    // Only the author can update
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to edit this post." });
    }

    const { title, content, visibility, tags, coverImage } = req.body;

    post.title = title || post.title;
    post.content = content || post.content;
    post.visibility = visibility || post.visibility;
    post.tags = tags !== undefined ? tags : post.tags;
    post.coverImage = coverImage !== undefined ? coverImage : post.coverImage;

    const updatedPost = await post.save();
    await updatedPost.populate("author", "username email");

    res.json(updatedPost);
  } catch (error) {
    res.status(500).json({ message: "Failed to update post.", error: error.message });
  }
};

// ─── @desc    Delete a post
// ─── @route   DELETE /api/posts/:id
// ─── @access  Private (owner only)
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this post." });
    }

    await post.deleteOne();
    res.json({ message: "Post deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete post.", error: error.message });
  }
};

// ─── @desc    Like / Unlike a post
// ─── @route   PUT /api/posts/:id/like
// ─── @access  Private
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    const userId = req.user._id.toString();
    const alreadyLiked = post.likes.map((id) => id.toString()).includes(userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== userId);
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.json({ likes: post.likes.length, liked: !alreadyLiked });
  } catch (error) {
    res.status(500).json({ message: "Failed to like post.", error: error.message });
  }
};

module.exports = {
  createPost,
  getPosts,
  getUserPosts,
  getPostById,
  updatePost,
  deletePost,
  likePost,
};
