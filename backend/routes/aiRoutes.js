const express = require("express");
const router = express.Router();
const { generateContent, suggestTitles } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");

// All AI routes require authentication
router.use(protect);

// POST /api/ai/generate        → Generate blog content
router.post("/generate", generateContent);

// POST /api/ai/suggest-titles  → Suggest blog titles
router.post("/suggest-titles", suggestTitles);

module.exports = router;
