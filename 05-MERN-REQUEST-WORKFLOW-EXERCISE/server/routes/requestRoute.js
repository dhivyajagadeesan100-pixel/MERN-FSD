const router = require("express").Router();
const c = require("../controller/requestController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const userOnly = authorizeRoles("USER");
const adminOnly = authorizeRoles("ADMIN");

router.use(protect);

router.post("/", userOnly, c.create);
router.get("/my", userOnly, c.getMine); // must stay above /:id
router.get("/", adminOnly, c.getAll);
router.get("/:id", c.getOne);
router.patch("/:id", c.edit);
router.patch("/:id/submit", c.submit);
router.patch("/:id/cancel", c.cancel);
router.patch("/:id/status", adminOnly, c.decide);
router.delete("/:id", c.discard);

module.exports = router;
