import React, { useEffect, useState } from "react";
import api from "../api/axios.js";

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [tab, setTab] = useState("listings");

  const loadAll = async () => {
    const [statsRes, usersRes, listingsRes] = await Promise.all([
      api.get("/admin/stats"),
      api.get("/admin/users"),
      api.get("/admin/listings"),
    ]);
    setStats(statsRes.data);
    setUsers(usersRes.data);
    setListings(listingsRes.data);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const removeListing = async (id) => {
    if (!window.confirm("Remove this listing?")) return;
    await api.delete(`/admin/listings/${id}`);
    setListings(listings.filter((l) => l._id !== id));
  };

  const removeUser = async (id) => {
    if (!window.confirm("Remove this user? This cannot be undone.")) return;
    await api.delete(`/admin/users/${id}`);
    setUsers(users.filter((u) => u._id !== id));
  };

  return (
    <div className="page">
      <h1>Admin Panel</h1>

      {stats && (
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-number">{stats.users}</span>
            <span>Users</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.listings}</span>
            <span>Listings</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.swaps}</span>
            <span>Swap Requests</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.completedSwaps}</span>
            <span>Completed Swaps</span>
          </div>
        </div>
      )}

      <div className="tab-row">
        <button className={tab === "listings" ? "tab-active" : "tab"} onClick={() => setTab("listings")}>
          Listings
        </button>
        <button className={tab === "users" ? "tab-active" : "tab"} onClick={() => setTab("users")}>
          Users
        </button>
      </div>

      {tab === "listings" && (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Owner</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {listings.map((l) => (
              <tr key={l._id}>
                <td>{l.title}</td>
                <td>{l.owner?.name}</td>
                <td>
                  <span className={`status-badge status-${l.status}`}>{l.status}</span>
                </td>
                <td>
                  <button className="btn-danger-small" onClick={() => removeListing(l._id)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === "users" && (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Location</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.location}</td>
                <td>
                  {!u.isAdmin && (
                    <button className="btn-danger-small" onClick={() => removeUser(u._id)}>
                      Remove
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
