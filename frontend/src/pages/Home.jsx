import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home-hero">
      <h1>Swap clothes, not the planet.</h1>
      <p>
        ReWear is a community marketplace where you exchange clothes you no longer wear for
        items you'll love — no money involved, just a fairer, more sustainable wardrobe.
      </p>
      <div className="hero-actions">
        <Link to="/listings" className="btn-primary">
          Browse Listings
        </Link>
        {!user && (
          <Link to="/signup" className="btn-secondary">
            Get Started
          </Link>
        )}
      </div>

      <div className="feature-grid">
        <div className="feature-card">
          <h3>List your clothes</h3>
          <p>Upload items you no longer wear with size, brand, and condition details.</p>
        </div>
        <div className="feature-card">
          <h3>Find a fair match</h3>
          <p>Our swap value calculator suggests fair exchanges based on estimated value.</p>
        </div>
        <div className="feature-card">
          <h3>Negotiate and swap</h3>
          <p>Chat directly with other users to agree on the exchange details.</p>
        </div>
      </div>
    </div>
  );
}
