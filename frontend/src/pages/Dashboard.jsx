import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [myListings, setMyListings] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [listingsRes, incomingRes, outgoingRes] = await Promise.all([
          api.get("/listings/mine"),
          api.get("/swaps/incoming"),
          api.get("/swaps/outgoing"),
        ]);
        setMyListings(listingsRes.data);
        setIncoming(incomingRes.data);
        setOutgoing(outgoingRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this listing?")) return;
    await api.delete(`/listings/${id}`);
    setMyListings(myListings.filter((l) => l._id !== id));
  };

  if (loading) return <div className="page">Loading dashboard...</div>;

  const pendingIncoming = incoming.filter((s) => s.status === "pending").length;

  return (
    <div className="page">
      <h1>Welcome, {user.name}</h1>

      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-number">{myListings.length}</span>
          <span>My Listings</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{pendingIncoming}</span>
          <span>Pending Requests</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{outgoing.length}</span>
          <span>Requests Sent</span>
        </div>
      </div>

      <div className="section-header">
        <h2>My Listings</h2>
        <Link to="/create-listing" className="btn-primary-small">
          + New Listing
        </Link>
      </div>

      {myListings.length === 0 ? (
        <p>You haven't listed any clothes yet.</p>
      ) : (
        <div className="listing-grid">
          {myListings.map((item) => (
            <div className="listing-card" key={item._id}>
              <Link to={`/listings/${item._id}`} className="listing-image-placeholder">
                {item.images && item.images[0] ? (
                  <img src={item.images[0]} alt={item.title} />
                ) : (
                  <span>{item.type}</span>
                )}
              </Link>
              <div className="listing-info">
                <h3>{item.title}</h3>
                <span className={`status-badge status-${item.status}`}>{item.status}</span>
                <button className="btn-danger-small" onClick={() => handleDelete(item._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="section-header">
        <h2>Swap Requests</h2>
        <Link to="/swaps">View All</Link>
      </div>
    </div>
  );
}
