const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  bloodGroup: { type: String, required: true },
  location: { type: String, required: true },
  message: { type: String },
  urgency: { type: String, enum: ["normal", "urgent", "emergency"], default: "normal" },
  patientName: { type: String },
  hospital: { type: String },
  contactNumber: { type: String },
  status: { type: String, enum: ["pending", "approved", "completed", "no_donors", "cancelled"], default: "pending" },
  notifiedDonors: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  acceptedDonor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  donorLocation: {
    lat: { type: Number },
    lng: { type: Number },
  },
  receiverLocation: {
    lat: { type: Number },
    lng: { type: Number },
  },
}, { timestamps: true });

module.exports = mongoose.model("Request", requestSchema);
