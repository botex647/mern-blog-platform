import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getPostById, likePost, toggleFollow } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import "./Pages.css";

const PostPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [liked, setLiked]     = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const res = await getPostById(id);
      setPost(res.data);
      setLikeCount(res.data.likes?.length || 0);
      if (user) {
        setLiked(res.data.likes?.includes(user._id));
        setFollowing(
          res.data.author.followers?.includes(user._id)
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not load post.");
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) return navigate("/login");
    try {
      const res = await likePost(id);
      setLiked(res.data.liked);
      setLikeCount(res.data.likes);
    } catch {}
  };

  const handleFollow = async () => {
    if (!user) return navigate("/login");
    try {
      const res = await toggleFollow(post.author._id);
      setFollowing(res.data.following);
    } catch {}
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-US", {
      weekday: "long", month: "long", day: "numeric", year: "numeric",
    });

  if (loading) return <div className="spinner" />;
  if (error)   return (
    <div className="container page">
      <div className="alert alert-error">{error}</div>
      <Link to="/">← Back to feed</Link>
    </div>
  );

  const isOwner = user && user._id === post.author._id;

  return (
    <div className="container page">
      <div className="post-full">
        {/* Back */}
        <Link to="/" className="back-link">← Back to feed</Link>

        {/* Visibility badge */}
        <span className={`badge badge-${post.visibility}`} style={{ marginBottom: "1rem", display: "inline-block" }}>
          {post.visibility}
        </span>

        {/* Title */}
        <h1 className="post-full-title">{post.title}</h1>

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="flex gap-1 mt-1 mb-2" style={{ flexWrap: "wrap" }}>
            {post.tags.map((t, i) => <span key={i} className="tag">#{t}</span>)}
          </div>
        )}

        {/* Author Row */}
        <div className="post-author-row">
          <Link to={`/profile/${post.author._id}`} className="author-link-big">
            <span className="avatar-circle">{post.author.username.charAt(0).toUpperCase()}</span>
            <div>
              <p style={{ fontWeight: 600 }}>{post.author.username}</p>
              <p className="text-muted" style={{ fontSize: "0.8rem" }}>{formatDate(post.createdAt)}</p>
            </div>
          </Link>

          {!isOwner && (
            <button
              className={`btn ${following ? "btn-outline" : "btn-primary"} btn-sm`}
              onClick={handleFollow}
            >
              {following ? "Following" : "Follow"}
            </button>
          )}

          {isOwner && (
            <Link to={`/edit/${post._id}`} className="btn btn-outline btn-sm">
              Edit Post
            </Link>
          )}
        </div>

        <hr />

        {/* Cover Image */}
        {post.coverImage && (
          <img src={post.coverImage} alt="cover" className="post-cover" onError={(e) => e.target.style.display = "none"} />
        )}

        {/* Content */}
        <div className="post-content">
          {post.content.split("\n").map((line, i) => (
            <p key={i}>{line || <br />}</p>
          ))}
        </div>

        <hr />

        {/* Like Button */}
        <div className="flex items-center gap-2">
          <button
            className={`btn ${liked ? "btn-primary" : "btn-outline"}`}
            onClick={handleLike}
          >
            ♥ {liked ? "Liked" : "Like"} · {likeCount}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PostPage;
