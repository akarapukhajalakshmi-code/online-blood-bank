const Request = require("../models/Request");
const User = require("../models/User");


exports.createRequest = async (req, res) => {
  try {
    const { bloodGroup, location, message, urgency, patientName, hospital, contactNumber, receiverLocation } = req.body;

    const matchingDonors = await User.find({
      role: "donor",
      bloodGroup,
      location: { $regex: location, $options: "i" },
      availability: true,
    }).select("-password");

    const request = new Request({
      requesterId: req.user.id,
      bloodGroup,
      location,
      message,
      urgency: urgency || "normal",
      patientName,
      hospital,
      contactNumber,
      receiverLocation,
      status: matchingDonors.length > 0 ? "pending" : "no_donors",
      notifiedDonors: matchingDonors.map(d => d._id),
    });

    await request.save();

    // Add request to each donor's pendingRequests
    await User.updateMany(
      { _id: { $in: matchingDonors.map(d => d._id) } },
      { $push: { pendingRequests: request._id } }
    );

    res.status(201).json({
      message: matchingDonors.length > 0
        ? `Request sent! ${matchingDonors.length} donor(s) notified.`
        : "No donors found in your city for this blood group.",
      donorsFound: matchingDonors.length,
      donors: matchingDonors,
      request,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Donor accepts a request after eligibility check
exports.acceptRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { eligibility, donorLocation } = req.body;

    // Eligibility checks
    const { hadAlcohol, lastDonationDate, hasFever, isFasting, weight } = eligibility;

    const errors = [];
    if (hadAlcohol) errors.push("You had alcohol in the last 24 hours.");
    if (hasFever) errors.push("You currently have fever.");
    if (weight < 50) errors.push("Minimum weight to donate is 50kg.");
    if (isFasting) errors.push("You should not donate on an empty stomach.");

    if (lastDonationDate) {
      const last = new Date(lastDonationDate);
      const diffDays = (Date.now() - last) / (1000 * 60 * 60 * 24);
      if (diffDays < 90) {
        errors.push(`You last donated ${Math.floor(diffDays)} days ago. Minimum gap is 90 days.`);
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ eligible: false, errors });
    }

    const request = await Request.findByIdAndUpdate(
      id,
      {
        status: "approved",
        acceptedDonor: req.user.id,
        donorLocation,
      },
      { new: true }
    ).populate("requesterId", "name email location")
     .populate("acceptedDonor", "name bloodGroup location");

    res.json({ eligible: true, message: "Request accepted! Head to the hospital.", request });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Update live location
exports.updateLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { lat, lng, type } = req.body;

    const update = type === "donor"
      ? { "donorLocation.lat": lat, "donorLocation.lng": lng }
      : { "receiverLocation.lat": lat, "receiverLocation.lng": lng };

    const request = await Request.findByIdAndUpdate(id, update, { new: true });
    res.json({ message: "Location updated", request });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get single request by ID
exports.getRequestById = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate("requesterId", "name email contactNumber")
      .populate("acceptedDonor", "name bloodGroup location");
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get donor's pending requests
exports.getDonorRequests = async (req, res) => {
  try {
    const requests = await Request.find({
      notifiedDonors: req.user.id,
      status: "pending",
    }).populate("requesterId", "name bloodGroup location contactNumber");
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.getAllRequests = async (req, res) => {
  try {
    const requests = await Request.find()
      .populate("requesterId", "name email bloodGroup location")
      .populate("notifiedDonors", "name bloodGroup location")
      .populate("acceptedDonor", "name bloodGroup")
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.getMyRequests = async (req, res) => {
  try {
    const requests = await Request.find({ requesterId: req.user.id })
      .populate("acceptedDonor", "name bloodGroup location")
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const request = await Request.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json({ message: "Status updated", request });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};