import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { deletePost } from "../../utils/api";
import "./PostCard.css";

const PostCard = ({ post, onDelete }) => {
  const { user } = useAuth();
  const isOwner = user && user._id === post.author._id;

  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await deletePost(post._id);
      if (onDelete) onDelete(post._id);
    } catch {
      alert("Failed to delete post.");
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric",
    });

  return (
    <div className="post-card">
      <div className="post-card-header">
        <div className="post-card-meta">
          <Link to={`/profile/${post.author._id}`} className="author-link">
            <span className="mini-avatar">
              {post.author.username.charAt(0).toUpperCase()}
            </span>
            {post.author.username}
          </Link>
          <span className="text-muted">· {formatDate(post.createdAt)}</span>
        </div>
        <span className={`badge badge-${post.visibility}`}>{post.visibility}</span>
      </div>

      <Link to={`/posts/${post._id}`} className="post-card-title">
        <h3>{post.title}</h3>
      </Link>

      <p className="post-card-excerpt">
        {post.content.replace(/#/g, "").substring(0, 140)}
        {post.content.length > 140 ? "…" : ""}
      </p>

      {post.tags && post.tags.length > 0 && (
        <div className="post-tags">
          {post.tags.slice(0, 3).map((tag, i) => (
            <span key={i} className="tag">#{tag}</span>
          ))}
        </div>
      )}

      <div className="post-card-footer">
        <span className="likes-count">♥ {post.likes?.length || 0} likes</span>

        {isOwner && (
          <div className="post-actions">
            <Link to={`/edit/${post._id}`} className="btn btn-outline btn-sm">
              Edit
            </Link>
            <button className="btn btn-danger btn-sm" onClick={handleDelete}>
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostCard;
