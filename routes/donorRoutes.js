const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { getDonors, updateAvailability } = require("../controllers/donorController");

// Public - anyone can search donors
router.get("/", getDonors);

// Private - only logged in donors can update their status
router.put("/availability", auth, updateAvailability);

module.exports = router;