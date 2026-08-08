import mongoose from "mongoose";

const swapRequestSchema = new mongoose.Schema(
  {
    fromUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    toUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    offeredListing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    requestedListing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    message: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "completed", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export default mongoose.model("SwapRequest", swapRequestSchema);
