import React, { useState, useContext } from "react";
import Axios from "../Axios";
import { AuthContext } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const AddProjectPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!user) {
      setError("You must be logged in to create a project.");
      return;
    }

    if (!form.name.trim()) {
      setError("Project name is required.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
      };

      const res = await Axios.post("/projects", payload);
      setSuccess("Project created successfully.");
      setForm({ name: "", description: "" });

      const created = res.data;
      if (created && created._id) {
        navigate(`/projects/${created._id}`);
      } else {
        navigate("/projects");
      }
    } catch (err) {
      console.error("Create project error:", err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to create project";
      setError(msg);
    } finally {
      setLoading(false);
      setTimeout(() => setSuccess(""), 2500);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
        <div className="bg-white p-6 rounded shadow text-center">
          <h3 className="text-lg font-semibold mb-2">Not signed in</h3>
          <p className="text-gray-600 mb-4">Please login to create a project.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex items-start justify-center">
      <div className="w-full max-w-xl bg-white p-6 rounded shadow">
        <h2 className="text-2xl font-bold mb-4">Create New Project</h2>

        {error && <div className="mb-3 text-red-600">{error}</div>}
        {success && <div className="mb-3 text-green-600">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Project Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full border px-3 py-2 rounded"
              placeholder="e.g., Website Redesign"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded"
              placeholder="Describe the project (optional)"
              rows={4}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Project"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/projects")}
              className="px-4 py-2 border rounded"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProjectPage;
