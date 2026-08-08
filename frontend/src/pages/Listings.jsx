import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";

export default function Listings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", type: "", location: "" });

  const fetchListings = async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get("/listings", { params });
      setListings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.type) params.type = filters.type;
    if (filters.location) params.location = filters.location;
    fetchListings(params);
  };

  return (
    <div className="page">
      <h1>Browse Clothing</h1>

      <form className="filter-bar" onSubmit={handleFilterSubmit}>
        <input
          type="text"
          placeholder="Search by title..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <input
          type="text"
          placeholder="Type (e.g. Jacket)"
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
        />
        <input
          type="text"
          placeholder="Location"
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
        />
        <button type="submit" className="btn-primary-small">
          Filter
        </button>
      </form>

      {loading ? (
        <p>Loading listings...</p>
      ) : listings.length === 0 ? (
        <p>No listings found. Be the first to list an item!</p>
      ) : (
        <div className="listing-grid">
          {listings.map((item) => (
            <Link to={`/listings/${item._id}`} key={item._id} className="listing-card">
              <div className="listing-image-placeholder">
                {item.images && item.images[0] ? (
                  <img src={item.images[0]} alt={item.title} />
                ) : (
                  <span>{item.type}</span>
                )}
              </div>
              <div className="listing-info">
                <h3>{item.title}</h3>
                <p className="listing-meta">
                  {item.brand} · Size {item.size} · {item.condition}
                </p>
                <p className="listing-value">Est. value: ${item.estimatedValue}</p>
                <span className={`status-badge status-${item.status}`}>{item.status}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
