import React, { useState, useEffect } from "react";
import { getAllPosts } from "../utils/api";
import PostCard from "../components/blog/PostCard";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import "./Pages.css";

const HomePage = () => {
  const [posts, setPosts]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState("all");
  const { user } = useAuth();

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await getAllPosts();
      setPosts(res.data);
    } catch {
      // Guest view — still try to show posts
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id) => {
    setPosts((prev) => prev.filter((p) => p._id !== id));
  };

  const filtered = filter === "all"
    ? posts
    : posts.filter((p) => p.visibility === filter);

  return (
    <div className="container page">
      {/* Hero Banner */}
      {!user && (
        <div className="hero">
          <h1>Where ideas come alive.</h1>
          <p>Publish your thoughts with complete control. Share publicly, keep it private, or draft until ready.</p>
          <div className="flex gap-1 mt-2">
            <Link to="/register" className="btn btn-primary">Start Writing</Link>
            <Link to="/login" className="btn btn-outline">Login</Link>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="filter-bar">
        <h2>Latest Posts</h2>
        <div className="filter-tabs">
          {["all", "public", "private"].map((f) => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <p>No posts found.</p>
          {user && <Link to="/create" className="btn btn-primary mt-2">Write the first one</Link>}
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((post) => (
            <PostCard key={post._id} post={post} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;
