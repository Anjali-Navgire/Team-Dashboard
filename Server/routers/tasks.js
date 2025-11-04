const express = require("express");
const router = express.Router();
const Task = require('../models/taskModel');
const authMiddleware = require('../middlewares/authMiddleware');
const { io } = require("../server")

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { projectId, title, description, status, assignedTo } = req.body;
    const task = await Task.create({
      projectId,
      title,
      description,
      status,
      assignedTo
    });

    io.to(projectId).emit("taskAdded", task);

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:projectId", authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find({ projectId: req.params.projectId });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update task status
router.patch("/:taskId", authMiddleware, async (req, res) => {
  try {
    const updates = req.body;
    const task = await Task.findByIdAndUpdate(req.params.taskId, updates, { new: true });

    io.to(task.projectId).emit("taskUpdated", task);

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;