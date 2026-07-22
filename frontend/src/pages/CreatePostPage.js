import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPost } from "../utils/api";
import PostForm from "../components/blog/PostForm";
import "./Pages.css";

const CreatePostPage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    setLoading(true);
    setError("");
    try {
      const res = await createPost(data);
      navigate(`/posts/${res.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create post.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page">
      <div className="page-header">
        <h1>Write a New Post</h1>
        <p className="text-muted">Share your ideas with the world — or keep it private.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <PostForm onSubmit={handleSubmit} loading={loading} submitLabel="Publish Post" />
      </div>
    </div>
  );
};

export default CreatePostPage;
