
require("dotenv").config();

const mongoose = require("mongoose");

const User =
  mongoose.models.User ||
  mongoose.model(
    "User",
    new mongoose.Schema({
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      password: { type: String, required: true },
      role: { type: String, default: "customer" }
    }, { timestamps: true })
  );

async function makeAdmin() {
  try {
    const email = process.argv[2]?.toLowerCase();

    if (!email) {
      throw new Error("Please provide the registered email address.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const user = await User.findOneAndUpdate(
      { email },
      { $set: { role: "admin" } },
      { new: true }
    );

    if (!user) {
      throw new Error("User not found. Register this account first.");
    }

    console.log("Admin access granted successfully.");
    console.log("Name:", user.name);
    console.log("Email:", user.email);
    console.log("Role:", user.role);
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

makeAdmin();
