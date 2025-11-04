import React, { useState, useContext, useEffect } from "react";
import Axios from "../Axios";
import { AuthContext } from "../contexts/AuthContext";

const AddTaskForm = ({ projectId, refreshTasks }) => {
  const { user } = useContext(AuthContext);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("pending");
  const [assignedTo, setAssignedTo] = useState(""); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

 
  useEffect(() => {
    if (error) setError("");
    if (success) setSuccess("");
  }, [title, description, status, assignedTo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!projectId) {
      setError("No project selected.");
      return;
    }
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    setLoading(true);

    try {
    
      const payload = {
        projectId,
        title: title.trim(),
        description: description.trim() || "",
        status,
        assignedTo: assignedTo ? assignedTo : null,
      };

      const res = await Axios.post("/tasks", payload);
      setTitle("");
      setDescription("");
      setStatus("pending");
      setAssignedTo("");
      setSuccess("Task added successfully.");
      
      if (typeof refreshTasks === "function") await refreshTasks();
    } catch (err) {
    
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to add task";
      setError(msg);
      console.error("AddTask error:", err);
    } finally {
      setLoading(false);
     
      setTimeout(() => setSuccess(""), 2500);
    }
  };

  if (!user) {
    return (
      <div className="bg-white p-4 rounded shadow">
        <p className="text-sm text-gray-600">You must be logged in to add tasks.</p>
      </div>
    );
  }

  return (
    <form className="bg-white p-4 rounded shadow space-y-3" onSubmit={handleSubmit}>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      {success && <div className="text-green-600 text-sm">{success}</div>}

      <input
        type="text"
        placeholder="Task Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        className="w-full border px-3 py-2 rounded focus:outline-none focus:ring"
      />
      <textarea
        placeholder="Task Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full border px-3 py-2 rounded focus:outline-none focus:ring"
      />
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="w-full border px-3 py-2 rounded focus:outline-none focus:ring"
      >
        <option value="pending">Pending</option>
        <option value="in-progress">In-Progress</option>
        <option value="completed">Completed</option>
      </select>

      <input
        type="text"
        placeholder="Assign to (user id) — optional"
        value={assignedTo}
        onChange={(e) => setAssignedTo(e.target.value)}
        className="w-full border px-3 py-2 rounded focus:outline-none focus:ring"
      />

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {loading ? "Adding..." : "Add Task"}
        </button>
      </div>
    </form>
  );
};

export default AddTaskForm;
