import React, { useEffect, useState } from "react";
import Axios from "../Axios";
import AddTaskForm from "./AddTaskForm";
import { useNavigate } from "react-router-dom";
import { createSocket, getSocket } from "../socket";

const ProjectTasks = ({ project, goBack }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const fetchTasks = async () => {
    if (!project?._id) {
      setTasks([]);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await Axios.get(`/tasks/${project._id}`);
      setTasks(res.data || []);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to load tasks";
      setError(msg);
      console.error("fetchTasks error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();

    const token = localStorage.getItem("token");
    const socket = getSocket() || createSocket(token);

    const joinRoom = () => {
      if (project?._id) {
        socket.emit("joinProject", project._id);
      }
    };
    if (socket.connected) joinRoom();
    else socket.once("connect", joinRoom);

    const onTaskAdded = (task) => {
      setTasks(prev => {
        if (prev.find(t => t._id === task._id)) return prev;
        return [...prev, task];
      });
    };
    const onTaskUpdated = (updatedTask) => {
      setTasks(prev => prev.map(t => (t._id === updatedTask._id ? updatedTask : t)));
    };

    socket.on("taskAdded", onTaskAdded);
    socket.on("taskUpdated", onTaskUpdated);

    // cleanup
    return () => {
      try { socket.emit("leaveProject", project._id); } catch { }
      socket.off("taskAdded", onTaskAdded);
      socket.off("taskUpdated", onTaskUpdated);
      socket.off("connect", joinRoom);
    };
  }, [project?._id]);

  if (!project) {
    return (
      <div className="flex-1 p-6">
        <p>Project not selected.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 bg-gray-100 min-h-screen">
      <div className="flex items-center justify-between mb-4">
        <div>
          <button
            onClick={() => {
              if (typeof goBack === "function") goBack();
              else navigate("/projects");
            }}
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            ← Back
          </button>
        </div>

        {/* Chat button */}
        <div>
          <button
            onClick={() => navigate(`/projects/${project._id}/chat`, { state: { projectName: project.name } })}
            className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition"
          >
            Chat
          </button>
        </div>
      </div>

      <h2 className="text-2xl font-bold mb-4">{project.name} — Tasks</h2>

      <AddTaskForm projectId={project._id} refreshTasks={fetchTasks} />

      <div className="mt-6">
        {loading && <p>Loading tasks...</p>}
        {error && <p className="text-red-600">{error}</p>}
        {!loading && tasks.length === 0 && (
          <p className="text-gray-500">No tasks yet — add one above.</p>
        )}

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <div key={task._id} className="p-4 bg-white rounded shadow hover:shadow-lg transition">
              <div className="flex justify-between items-start">
                <h3 className="font-semibold text-lg">{task.title}</h3>
                <span className={`px-2 py-1 rounded text-white text-sm ${task.status === "completed" ? "bg-green-500" :
                    task.status === "in-progress" ? "bg-yellow-500" : "bg-gray-400"
                  }`}>{task.status}</span>
              </div>

              <p className="text-gray-500 text-sm mt-2">{task.description}</p>

              {task.assignedTo && (
                <p className="text-sm text-gray-600 mt-2">
                  Assigned to: {typeof task.assignedTo === "object" ? (task.assignedTo.name || task.assignedTo._id) : task.assignedTo}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectTasks;
