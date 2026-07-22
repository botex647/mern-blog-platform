import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getUserPosts, getFollowers, getFollowing, toggleFollow } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/blog/PostCard";
import "./Pages.css";

const ProfilePage = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();

  const [posts, setPosts]         = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");

  const isOwner = currentUser && currentUser._id === userId;

  useEffect(() => {
    fetchProfileData();
  }, [userId]);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const [postsRes, followersRes, followingRes] = await Promise.all([
        getUserPosts(userId),
        getFollowers(userId),
        getFollowing(userId),
      ]);
      setPosts(postsRes.data);
      setFollowers(followersRes.data);
      setFollowing(followingRes.data);

      if (currentUser) {
        const isF = followersRes.data.some((f) => f._id === currentUser._id);
        setIsFollowing(isF);
      }
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!currentUser) return;
    try {
      const res = await toggleFollow(userId);
      setIsFollowing(res.data.following);
      // Refresh follower count
      const followersRes = await getFollowers(userId);
      setFollowers(followersRes.data);
    } catch {}
  };

  const handleDeletePost = (id) => {
    setPosts((prev) => prev.filter((p) => p._id !== id));
  };

  // Get username from first post or userId
  const profileUsername = posts[0]?.author?.username || `User`;

  if (loading) return <div className="spinner" />;

  return (
    <div className="container page">
      {/* Profile Header */}
      <div className="profile-header card">
        <div className="profile-avatar">
          {profileUsername.charAt(0).toUpperCase()}
        </div>
        <div className="profile-info">
          <h1>{profileUsername}</h1>
          <div className="profile-stats">
            <span><strong>{posts.length}</strong> posts</span>
            <span><strong>{followers.length}</strong> followers</span>
            <span><strong>{following.length}</strong> following</span>
          </div>
        </div>
        {!isOwner && currentUser && (
          <button
            className={`btn ${isFollowing ? "btn-outline" : "btn-primary"}`}
            onClick={handleFollow}
          >
            {isFollowing ? "✓ Following" : "+ Follow"}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        {["posts", "followers", "following"].map((tab) => (
          <button
            key={tab}
            className={`filter-tab ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "posts" && (
        posts.length === 0 ? (
          <div className="empty-state"><p>No posts yet.</p></div>
        ) : (
          <div className="grid-2">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} onDelete={handleDeletePost} />
            ))}
          </div>
        )
      )}

      {activeTab === "followers" && (
        <div className="user-list">
          {followers.length === 0 ? (
            <div className="empty-state"><p>No followers yet.</p></div>
          ) : followers.map((u) => (
            <div key={u._id} className="user-list-item card">
              <span className="mini-avatar-lg">{u.username.charAt(0).toUpperCase()}</span>
              <span>{u.username}</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === "following" && (
        <div className="user-list">
          {following.length === 0 ? (
            <div className="empty-state"><p>Not following anyone yet.</p></div>
          ) : following.map((u) => (
            <div key={u._id} className="user-list-item card">
              <span className="mini-avatar-lg">{u.username.charAt(0).toUpperCase()}</span>
              <span>{u.username}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
