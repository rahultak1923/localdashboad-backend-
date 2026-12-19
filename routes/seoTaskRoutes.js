const express = require("express");
const router = express.Router();
const seoTaskController = require("../controllers/seoTaskController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, seoTaskController.getSeoTasks);
router.get("/:id", protect, seoTaskController.getSeoTaskById);
router.post("/", protect, seoTaskController.createSeoTask);
router.put("/:id", protect, seoTaskController.updateSeoTask);
router.delete("/:id", protect, seoTaskController.deleteSeoTask);

module.exports = router;