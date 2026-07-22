import React, { useState } from "react";
import "./PostForm.css";

const PostForm = ({ initialData = {}, onSubmit, loading, submitLabel = "Publish Post" }) => {
  const [form, setForm] = useState({
    title:      initialData.title      || "",
    content:    initialData.content    || "",
    visibility: initialData.visibility || "draft",
    tags:       initialData.tags?.join(", ") || "",
    coverImage: initialData.coverImage || "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim() || !form.content.trim()) {
      setError("Title and content are required.");
      return;
    }

    const payload = {
      ...form,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="post-form">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-group">
        <label>Post Title *</label>
        <input
          name="title"
          className="form-control"
          placeholder="Give your post an engaging title..."
          value={form.title}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label>Content *</label>
        <textarea
          name="content"
          className="form-control"
          placeholder="Write your post content here... Markdown-style formatting works great!"
          value={form.content}
          onChange={handleChange}
          style={{ minHeight: "260px" }}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Visibility</label>
          <select name="visibility" className="form-control" value={form.visibility} onChange={handleChange}>
            <option value="draft">📝 Draft — Only you</option>
            <option value="private">🔒 Private — Followers only</option>
            <option value="public">🌍 Public — Everyone</option>
          </select>
        </div>

        <div className="form-group">
          <label>Tags (comma-separated)</label>
          <input
            name="tags"
            className="form-control"
            placeholder="tech, javascript, mern..."
            value={form.tags}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-group">
        <label>Cover Image URL (optional)</label>
        <input
          name="coverImage"
          className="form-control"
          placeholder="https://example.com/image.jpg"
          value={form.coverImage}
          onChange={handleChange}
        />
      </div>

      {/* Visibility Info */}
      <div className="visibility-info">
        {form.visibility === "draft" && (
          <p>📝 <strong>Draft:</strong> Only you can see this post.</p>
        )}
        {form.visibility === "private" && (
          <p>🔒 <strong>Private:</strong> Only users who follow you can see this post.</p>
        )}
        {form.visibility === "public" && (
          <p>🌍 <strong>Public:</strong> Anyone can read this post.</p>
        )}
      </div>

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? "Saving..." : submitLabel}
      </button>
    </form>
  );
};

export default PostForm;
