import React, { useState } from "react";
import { generateContent, suggestTitles } from "../utils/api";
import { useNavigate } from "react-router-dom";
import "./Pages.css";

const AiPage = () => {
  const navigate = useNavigate();

  const [topic, setTopic]       = useState("");
  const [tone, setTone]         = useState("informative");
  const [length, setLength]     = useState("medium");
  const [generated, setGenerated] = useState("");
  const [titles, setTitles]     = useState([]);
  const [loading, setLoading]   = useState(false);
  const [titleLoading, setTitleLoading] = useState(false);
  const [error, setError]       = useState("");
  const [tokensUsed, setTokensUsed] = useState(null);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic.");
      return;
    }
    setError("");
    setLoading(true);
    setGenerated("");
    try {
      const res = await generateContent({ topic, tone, length });
      setGenerated(res.data.content);
      setTokensUsed(res.data.tokensUsed);
    } catch (err) {
      setError(err.response?.data?.message || "AI generation failed. Check your OpenAI API key.");
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestTitles = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic first.");
      return;
    }
    setError("");
    setTitleLoading(true);
    try {
      const res = await suggestTitles({ theme: topic });
      setTitles(res.data.titles);
    } catch {
      setError("Title suggestion failed.");
    } finally {
      setTitleLoading(false);
    }
  };

  const handleUseContent = () => {
    // Pass generated content to create post page via state
    navigate("/create", { state: { aiContent: generated, aiTopic: topic } });
  };

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1>✦ AI Writer</h1>
          <p className="text-muted">Generate blog content with AI assistance.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Input Section */}
      <div className="card mb-2">
        <h3 className="mb-2">Configure Generation</h3>

        <div className="form-group">
          <label>Blog Topic / Title</label>
          <input
            className="form-control"
            placeholder="e.g. 'The Future of Artificial Intelligence in Healthcare'"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>

        <div className="ai-options">
          <div className="form-group">
            <label>Writing Tone</label>
            <select className="form-control" value={tone} onChange={(e) => setTone(e.target.value)}>
              <option value="informative">📊 Informative</option>
              <option value="conversational">💬 Conversational</option>
              <option value="professional">👔 Professional</option>
              <option value="creative">🎨 Creative</option>
              <option value="persuasive">🎯 Persuasive</option>
            </select>
          </div>

          <div className="form-group">
            <label>Post Length</label>
            <select className="form-control" value={length} onChange={(e) => setLength(e.target.value)}>
              <option value="short">Short (~200 words)</option>
              <option value="medium">Medium (~400 words)</option>
              <option value="long">Long (~800 words)</option>
            </select>
          </div>
        </div>

        <div className="flex gap-1">
          <button className="btn btn-primary" onClick={handleGenerate} disabled={loading}>
            {loading ? "✦ Generating..." : "✦ Generate Post"}
          </button>
          <button className="btn btn-outline" onClick={handleSuggestTitles} disabled={titleLoading}>
            {titleLoading ? "Thinking..." : "💡 Suggest Titles"}
          </button>
        </div>
      </div>

      {/* Suggested Titles */}
      {titles.length > 0 && (
        <div className="card mb-2">
          <h3 className="mb-2">💡 Suggested Titles</h3>
          <ul className="title-suggestions">
            {titles.map((t, i) => (
              <li key={i} onClick={() => setTopic(t)} className="title-suggestion-item">
                {t}
              </li>
            ))}
          </ul>
          <p className="text-muted mt-1" style={{ fontSize: "0.8rem" }}>Click a title to use it as your topic.</p>
        </div>
      )}

      {/* Generated Content */}
      {generated && (
        <div className="card">
          <div className="flex justify-between items-center mb-2">
            <h3>Generated Content</h3>
            <div className="flex gap-1">
              {tokensUsed && (
                <span className="text-muted" style={{ fontSize: "0.8rem", alignSelf: "center" }}>
                  {tokensUsed} tokens used
                </span>
              )}
              <button className="btn btn-primary btn-sm" onClick={handleUseContent}>
                Use This Post →
              </button>
            </div>
          </div>
          <div className="ai-output">
            {generated.split("\n").map((line, i) => (
              <p key={i}>{line || <br />}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AiPage;
