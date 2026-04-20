const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  createRequest,
  acceptRequest,
  updateLocation,
  getRequestById,
  getDonorRequests,
  getAllRequests,
  getMyRequests,
  updateRequestStatus,
} = require("../controllers/requestController");

router.post("/", auth, createRequest);
router.put("/:id/accept", auth, acceptRequest);
router.put("/:id/location", auth, updateLocation);
router.get("/donor/pending", auth, getDonorRequests);
router.get("/my", auth, getMyRequests);
router.get("/all", auth, getAllRequests);
router.get("/:id", auth, getRequestById);
router.put("/:id", auth, updateRequestStatus);

module.exports = router;