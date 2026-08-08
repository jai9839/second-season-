import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

const CONDITION_MULTIPLIER = {
  New: 1,
  "Like New": 0.8,
  Good: 0.6,
  Fair: 0.4,
  Worn: 0.2,
};

// Simple base-value lookup to power the "estimated swap value" suggestion.
const BASE_VALUE_BY_TYPE = {
  Shirt: 20,
  "T-Shirt": 12,
  Jacket: 60,
  Jeans: 35,
  Dress: 45,
  Shoes: 50,
  Sweater: 30,
  Skirt: 25,
  Coat: 70,
  Other: 20,
};

export default function CreateListing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    type: "Shirt",
    brand: "",
    size: "",
    condition: "Good",
    description: "",
    location: user?.location || "",
    imageUrl: "",
  });
  const [estimatedValue, setEstimatedValue] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const recalculateValue = (type, condition) => {
    const base = BASE_VALUE_BY_TYPE[type] || BASE_VALUE_BY_TYPE.Other;
    const multiplier = CONDITION_MULTIPLIER[condition] || 0.5;
    return Math.round(base * multiplier);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...form, [name]: value };
    setForm(updated);
    if (name === "type" || name === "condition") {
      setEstimatedValue(recalculateValue(updated.type, updated.condition));
    }
  };

  React.useEffect(() => {
    setEstimatedValue(recalculateValue(form.type, form.condition));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/listings", {
        title: form.title,
        type: form.type,
        brand: form.brand,
        size: form.size,
        condition: form.condition,
        description: form.description,
        location: form.location,
        estimatedValue,
        images: form.imageUrl ? [form.imageUrl] : [],
      });
      navigate(`/listings/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create listing");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h1>List a Clothing Item</h1>

      <form className="form-card" onSubmit={handleSubmit}>
        {error && <div className="alert-error">{error}</div>}

        <label>Title</label>
        <input
          type="text"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g. Blue Denim Jacket"
          required
        />

        <div className="form-row">
          <div>
            <label>Type</label>
            <select name="type" value={form.type} onChange={handleChange}>
              {Object.keys(BASE_VALUE_BY_TYPE).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label>Brand</label>
            <input
              type="text"
              name="brand"
              value={form.brand}
              onChange={handleChange}
              placeholder="e.g. Levi's"
            />
          </div>
        </div>

        <div className="form-row">
          <div>
            <label>Size</label>
            <input
              type="text"
              name="size"
              value={form.size}
              onChange={handleChange}
              placeholder="e.g. M"
              required
            />
          </div>
          <div>
            <label>Condition</label>
            <select name="condition" value={form.condition} onChange={handleChange}>
              {Object.keys(CONDITION_MULTIPLIER).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label>Image URL (optional)</label>
        <input
          type="text"
          name="imageUrl"
          value={form.imageUrl}
          onChange={handleChange}
          placeholder="https://example.com/photo.jpg"
        />

        <label>Location</label>
        <input
          type="text"
          name="location"
          value={form.location}
          onChange={handleChange}
          placeholder="City, State"
        />

        <label>Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Describe the item, fit, and any flaws..."
        />

        <div className="value-box">
          Estimated swap value: <strong>${estimatedValue}</strong>
          <p className="hint">Auto-calculated from type and condition — you can still negotiate.</p>
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Publishing..." : "Publish Listing"}
        </button>
      </form>
    </div>
  );
}
