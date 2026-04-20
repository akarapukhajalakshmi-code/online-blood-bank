const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["donor", "receiver", "admin"], default: "receiver" },
  bloodGroup: { type: String },
  location: { type: String },
  availability: { type: Boolean, default: true },
  lastDonationDate: { type: Date },
  pendingRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: "Request" }],
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
