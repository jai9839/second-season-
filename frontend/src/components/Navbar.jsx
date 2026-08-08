import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        ReWear
      </Link>
      <div className="nav-links">
        <Link to="/listings">Browse</Link>
        {user ? (
          <>
            <Link to="/create-listing">List an Item</Link>
            <Link to="/swaps">Swap Requests</Link>
            <Link to="/dashboard">Dashboard</Link>
            {user.isAdmin && <Link to="/admin">Admin</Link>}
            <span className="nav-user">Hi, {user.name.split(" ")[0]}</span>
            <button className="btn-link" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup" className="btn-primary-small">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
