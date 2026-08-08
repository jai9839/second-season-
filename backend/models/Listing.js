import mongoose from "mongoose";

const listingSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    type: { type: String, required: true }, // e.g. Shirt, Jacket, Shoes
    brand: { type: String, default: "Unbranded" },
    size: { type: String, required: true },
    condition: {
      type: String,
      enum: ["New", "Like New", "Good", "Fair", "Worn"],
      default: "Good",
    },
    description: { type: String, default: "" },
    images: [{ type: String }], // image URLs
    estimatedValue: { type: Number, required: true, default: 0 },
    location: { type: String, default: "" },
    status: {
      type: String,
      enum: ["available", "pending", "swapped"],
      default: "available",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Listing", listingSchema);
