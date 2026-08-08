import express from "express";
import User from "../models/User.js";
import Listing from "../models/Listing.js";
import SwapRequest from "../models/SwapRequest.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.use(protect, adminOnly);

// @route GET /api/admin/stats
router.get("/stats", async (req, res) => {
  try {
    const [users, listings, swaps, completedSwaps] = await Promise.all([
      User.countDocuments(),
      Listing.countDocuments(),
      SwapRequest.countDocuments(),
      SwapRequest.countDocuments({ status: "accepted" }),
    ]);
    res.json({ users, listings, swaps, completedSwaps });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route GET /api/admin/users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route GET /api/admin/listings
router.get("/listings", async (req, res) => {
  try {
    const listings = await Listing.find().populate("owner", "name email").sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route DELETE /api/admin/listings/:id
router.delete("/listings/:id", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    await listing.deleteOne();
    res.json({ message: "Listing removed by admin" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route DELETE /api/admin/users/:id
router.delete("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    await user.deleteOne();
    res.json({ message: "User removed by admin" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
