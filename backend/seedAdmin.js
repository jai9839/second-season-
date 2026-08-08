// Run with: node seedAdmin.js
// Creates (or promotes) an admin user: admin@rewear.com / admin123
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import User from "./models/User.js";

dotenv.config();

const run = async () => {
  await connectDB();

  const email = "admin@rewear.com";
  let user = await User.findOne({ email });

  if (user) {
    user.isAdmin = true;
    await user.save();
    console.log("Existing user promoted to admin:", email);
  } else {
    user = await User.create({
      name: "Admin",
      email,
      password: "admin123",
      isAdmin: true,
      location: "HQ",
    });
    console.log("Admin user created:", email, "/ password: admin123");
  }

  process.exit(0);
};

run();
