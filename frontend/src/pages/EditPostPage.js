import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPostById, updatePost } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import PostForm from "../components/blog/PostForm";
import "./Pages.css";

const EditPostPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState("");

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await getPostById(id);
        // Only author can edit
        if (res.data.author._id !== user._id) {
          navigate("/");
          return;
        }
        setPost(res.data);
      } catch {
        setError("Post not found or access denied.");
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id, user._id, navigate]);

  const handleSubmit = async (data) => {
    setSaving(true);
    setError("");
    try {
      await updatePost(id, data);
      navigate(`/posts/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update post.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="spinner" />;
  if (error)   return <div className="container page"><div className="alert alert-error">{error}</div></div>;

  return (
    <div className="container page">
      <div className="page-header">
        <h1>Edit Post</h1>
        <p className="text-muted">Update your post content or visibility settings.</p>
      </div>

      <div className="card">
        <PostForm
          initialData={post}
          onSubmit={handleSubmit}
          loading={saving}
          submitLabel="Save Changes"
        />
      </div>
    </div>
  );
};

export default EditPostPage;
