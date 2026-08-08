import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [myListings, setMyListings] = useState([]);
  const [selectedOfferId, setSelectedOfferId] = useState("");
  const [message, setMessage] = useState("");
  const [showSwapForm, setShowSwapForm] = useState(false);
  const [status, setStatus] = useState({ error: "", success: "" });

  useEffect(() => {
    api.get(`/listings/${id}`).then((res) => setListing(res.data));
  }, [id]);

  const openSwapForm = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    setShowSwapForm(true);
    try {
      const { data } = await api.get("/listings/mine");
      setMyListings(data.filter((l) => l.status === "available"));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendSwap = async (e) => {
    e.preventDefault();
    setStatus({ error: "", success: "" });
    if (!selectedOfferId) {
      setStatus({ error: "Select one of your items to offer", success: "" });
      return;
    }
    try {
      await api.post("/swaps", {
        offeredListingId: selectedOfferId,
        requestedListingId: listing._id,
        message,
      });
      setStatus({ error: "", success: "Swap request sent!" });
      setShowSwapForm(false);
    } catch (err) {
      setStatus({ error: err.response?.data?.message || "Failed to send swap request", success: "" });
    }
  };

  if (!listing) return <div className="page">Loading...</div>;

  const isOwner = user && listing.owner?._id === user._id;

  return (
    <div className="page listing-detail">
      <div className="detail-image-placeholder">
        {listing.images && listing.images[0] ? (
          <img src={listing.images[0]} alt={listing.title} />
        ) : (
          <span>{listing.type}</span>
        )}
      </div>

      <div className="detail-info">
        <h1>{listing.title}</h1>
        <span className={`status-badge status-${listing.status}`}>{listing.status}</span>

        <table className="detail-table">
          <tbody>
            <tr>
              <td>Type</td>
              <td>{listing.type}</td>
            </tr>
            <tr>
              <td>Brand</td>
              <td>{listing.brand}</td>
            </tr>
            <tr>
              <td>Size</td>
              <td>{listing.size}</td>
            </tr>
            <tr>
              <td>Condition</td>
              <td>{listing.condition}</td>
            </tr>
            <tr>
              <td>Estimated Value</td>
              <td>${listing.estimatedValue}</td>
            </tr>
            <tr>
              <td>Location</td>
              <td>{listing.location || "Not specified"}</td>
            </tr>
            <tr>
              <td>Listed by</td>
              <td>{listing.owner?.name}</td>
            </tr>
          </tbody>
        </table>

        <p className="detail-description">{listing.description}</p>

        {!isOwner && listing.status === "available" && (
          <button className="btn-primary" onClick={openSwapForm}>
            Propose a Swap
          </button>
        )}
        {isOwner && <p className="note">This is your listing.</p>}

        {status.error && <div className="alert-error">{status.error}</div>}
        {status.success && <div className="alert-success">{status.success}</div>}

        {showSwapForm && (
          <form className="swap-form" onSubmit={handleSendSwap}>
            <h3>Offer one of your items</h3>
            {myListings.length === 0 ? (
              <p>You have no available listings to offer. Create one first.</p>
            ) : (
              <select
                value={selectedOfferId}
                onChange={(e) => setSelectedOfferId(e.target.value)}
                required
              >
                <option value="">Select an item to offer</option>
                {myListings.map((l) => (
                  <option key={l._id} value={l._id}>
                    {l.title} (Est. ${l.estimatedValue})
                  </option>
                ))}
              </select>
            )}
            <textarea
              placeholder="Add a message (optional)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button type="submit" className="btn-primary-small">
              Send Swap Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
