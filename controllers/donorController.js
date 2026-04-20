const User = require("../models/User");

// GET all donors (with optional filters)
exports.getDonors = async (req, res) => {
  try {
    const { bloodGroup, location } = req.query;

    let filter = { role: "donor" };

    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (location) filter.location = { $regex: location, $options: "i" };

    const donors = await User.find(filter).select("-password");
    res.json(donors);

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// UPDATE donor availability
exports.updateAvailability = async (req, res) => {
  try {
    const { availability, lastDonationDate } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { availability, lastDonationDate },
      { new: true }
    ).select("-password");

    res.json({ message: "Updated successfully", user });

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};