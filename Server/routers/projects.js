const express = require('express');
const router = express.Router();
const Project = require('../models/projectModel');
const authMiddleware = require('../middlewares/authMiddleware');

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, description } = req.body;
    const project = await Project.create({
      name,
      description,
      createdBy: req.user.id,
      members: [req.user.id]
    });
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  try {
    const projects = await Project.find();
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }

  router.patch("/:projectId", authMiddleware, async (req, res) => {
    try {
      const { description } = req.body;
      const project = await Project.findByIdAndUpdate(
        req.params.projectId,
        { description },
        { new: true }
      );
      res.json(project);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
});

module.exports = router;
