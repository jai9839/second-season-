import express from "express";
import Listing from "../models/Listing.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// @route GET /api/listings  (browse all, with optional filters)
router.get("/", async (req, res) => {
  try {
    const { type, location, status, search } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (location) filter.location = { $regex: location, $options: "i" };
    if (status) filter.status = status;
    if (search) filter.title = { $regex: search, $options: "i" };

    const listings = await Listing.find(filter)
      .populate("owner", "name location email")
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route GET /api/listings/mine
router.get("/mine", protect, async (req, res) => {
  try {
    const listings = await Listing.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route GET /api/listings/:id
router.get("/:id", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate(
      "owner",
      "name location email"
    );
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route POST /api/listings
router.post("/", protect, async (req, res) => {
  try {
    const { title, type, brand, size, condition, description, images, estimatedValue, location } =
      req.body;

    if (!title || !type || !size) {
      return res.status(400).json({ message: "Title, type and size are required" });
    }

    const listing = await Listing.create({
      owner: req.user._id,
      title,
      type,
      brand,
      size,
      condition,
      description,
      images: images || [],
      estimatedValue: estimatedValue || 0,
      location: location || req.user.location,
    });

    res.status(201).json(listing);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route PUT /api/listings/:id
router.put("/:id", protect, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    if (listing.owner.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ message: "Not authorized to edit this listing" });
    }

    Object.assign(listing, req.body);
    await listing.save();
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route DELETE /api/listings/:id
router.delete("/:id", protect, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    if (listing.owner.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ message: "Not authorized to delete this listing" });
    }
    await listing.deleteOne();
    res.json({ message: "Listing removed" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
