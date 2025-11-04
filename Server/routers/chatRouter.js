const express = require("express");
const router = express.Router();
const Chat = require("../models/chatModel");
const authMiddleware= require("../middlewares/authMiddleware");

router.get("/:projectId", authMiddleware, async (req, res) => {
  try {
    const limit = 200; 
    const recent = await Chat.find({ projectId: req.params.projectId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("sender", "name firstName email")
      .lean();
    const ordered = recent.reverse(); 
    res.json(ordered);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;