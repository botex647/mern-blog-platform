import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">✍</span>
          <span>BlogSpace</span>
        </Link>

        {/* Nav Links */}
        <div className="navbar-links">
          <Link to="/">Feed</Link>

          {user ? (
            <>
              <Link to="/create">+ New Post</Link>
              <Link to="/todos">My Tasks</Link>
              <Link to="/ai">AI Writer</Link>
              <Link to={`/profile/${user._id}`} className="navbar-user">
                <span className="avatar-circle">
                  {user.username.charAt(0).toUpperCase()}
                </span>
                <span>{user.username}</span>
              </Link>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
