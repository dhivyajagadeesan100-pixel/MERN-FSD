const express = require("express");
const userController = require("../controller/userController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();
const adminOnly = [protect, authorizeRoles("ADMIN")];

router.get("/", adminOnly, userController.getAllUsers);
router.get("/:id", adminOnly, userController.getUserById);
router.get("/:id/requests", adminOnly, userController.getUserRequests);
router.delete("/:id", adminOnly, userController.deleteUser);

module.exports = router;
