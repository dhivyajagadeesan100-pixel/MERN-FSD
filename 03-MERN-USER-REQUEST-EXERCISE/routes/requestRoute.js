const express = require("express");
const requestController = require("../controller/requestController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, authorizeRoles("USER"), requestController.createRequest);
router.get("/", protect, authorizeRoles("ADMIN"), requestController.getAllRequests);

// /my must come before /:id, or Express treats "my" as an id
router.get("/my", protect, authorizeRoles("USER"), requestController.getMyRequests);

router.get("/:id", protect, requestController.getRequestById);
router.patch("/:id", protect, requestController.updateRequest); // owner check is in the service
router.patch("/:id/cancel", protect, requestController.cancelRequest);
router.patch("/:id/status", protect, authorizeRoles("ADMIN"), requestController.decideRequest);

module.exports = router;
