const router = require("express").Router();
const { register, login, logout, me } = require("../controller/authController");
const { protect } = require("../middleware/authMiddleware");

router.post("/register", register);
router.post("/login", login);
router.post("/logout", protect, logout);
router.get("/me", protect, me);

module.exports = router;
