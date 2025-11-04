/*const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    title: { type: String, required: true },
    description: { type: String },
    status: { type: String, enum: ["todo", "inprogress", "done"], default: "todo" },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
},

    { timestamps: true }

)

module.exports = mongoose.model('Tasks', taskSchema);*/

// example: models/taskModel.js
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  title: { type: String, required: true },
  description: String,
  status: {
    type: String,
    enum: ["pending", "inprogress", "completed", "in-progress"], // added 'in-progress'
    default: "pending",
  },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  // ... other fields
});

module.exports = mongoose.model("Tasks", taskSchema);
