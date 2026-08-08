import express from "express";
import SwapRequest from "../models/SwapRequest.js";
import Listing from "../models/Listing.js";
import Message from "../models/Message.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// @route POST /api/swaps  - send a swap request
router.post("/", protect, async (req, res) => {
  try {
    const { offeredListingId, requestedListingId, message } = req.body;
    if (!offeredListingId || !requestedListingId) {
      return res.status(400).json({ message: "Both listing ids are required" });
    }

    const offered = await Listing.findById(offeredListingId);
    const requested = await Listing.findById(requestedListingId);
    if (!offered || !requested) {
      return res.status(404).json({ message: "Listing not found" });
    }
    if (offered.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only offer your own listing" });
    }

    const swap = await SwapRequest.create({
      fromUser: req.user._id,
      toUser: requested.owner,
      offeredListing: offered._id,
      requestedListing: requested._id,
      message: message || "",
    });

    offered.status = "pending";
    requested.status = "pending";
    await offered.save();
    await requested.save();

    res.status(201).json(swap);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route GET /api/swaps/incoming
router.get("/incoming", protect, async (req, res) => {
  try {
    const swaps = await SwapRequest.find({ toUser: req.user._id })
      .populate("fromUser", "name location")
      .populate("offeredListing")
      .populate("requestedListing")
      .sort({ createdAt: -1 });
    res.json(swaps);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route GET /api/swaps/outgoing
router.get("/outgoing", protect, async (req, res) => {
  try {
    const swaps = await SwapRequest.find({ fromUser: req.user._id })
      .populate("toUser", "name location")
      .populate("offeredListing")
      .populate("requestedListing")
      .sort({ createdAt: -1 });
    res.json(swaps);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route GET /api/swaps/:id
router.get("/:id", protect, async (req, res) => {
  try {
    const swap = await SwapRequest.findById(req.params.id)
      .populate("fromUser", "name location")
      .populate("toUser", "name location")
      .populate("offeredListing")
      .populate("requestedListing");
    if (!swap) return res.status(404).json({ message: "Swap request not found" });

    const isParticipant =
      swap.fromUser._id.toString() === req.user._id.toString() ||
      swap.toUser._id.toString() === req.user._id.toString();
    if (!isParticipant) return res.status(403).json({ message: "Not authorized" });

    res.json(swap);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route PUT /api/swaps/:id/accept
router.put("/:id/accept", protect, async (req, res) => {
  try {
    const swap = await SwapRequest.findById(req.params.id);
    if (!swap) return res.status(404).json({ message: "Swap request not found" });
    if (swap.toUser.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the recipient can accept this swap" });
    }

    swap.status = "accepted";
    await swap.save();

    await Listing.findByIdAndUpdate(swap.offeredListing, { status: "swapped" });
    await Listing.findByIdAndUpdate(swap.requestedListing, { status: "swapped" });

    res.json(swap);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route PUT /api/swaps/:id/reject
router.put("/:id/reject", protect, async (req, res) => {
  try {
    const swap = await SwapRequest.findById(req.params.id);
    if (!swap) return res.status(404).json({ message: "Swap request not found" });
    if (swap.toUser.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the recipient can reject this swap" });
    }

    swap.status = "rejected";
    await swap.save();

    await Listing.findByIdAndUpdate(swap.offeredListing, { status: "available" });
    await Listing.findByIdAndUpdate(swap.requestedListing, { status: "available" });

    res.json(swap);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route GET /api/swaps/:id/messages
router.get("/:id/messages", protect, async (req, res) => {
  try {
    const messages = await Message.find({ swapRequest: req.params.id })
      .populate("sender", "name")
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route POST /api/swaps/:id/messages
router.post("/:id/messages", protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: "Message text is required" });

    const swap = await SwapRequest.findById(req.params.id);
    if (!swap) return res.status(404).json({ message: "Swap request not found" });

    const isParticipant =
      swap.fromUser.toString() === req.user._id.toString() ||
      swap.toUser.toString() === req.user._id.toString();
    if (!isParticipant) return res.status(403).json({ message: "Not authorized" });

    const message = await Message.create({
      swapRequest: swap._id,
      sender: req.user._id,
      text,
    });
    const populated = await message.populate("sender", "name");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
