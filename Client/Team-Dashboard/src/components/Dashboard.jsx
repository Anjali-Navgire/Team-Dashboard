import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import Axios from "../Axios";
import ProjectCard from "./ProjectCard";
import Sidebar from "./Sidebar";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [newDescription, setNewDescription] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    const fetchProjects = async () => {
      try {
        const res = await Axios.get("https://team-dashboard1.onrender.com/api/projects");
        setProjects(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchProjects();
  }, [user]);

  const handleEditDescription = async (projectId) => {
    try {
      await Axios.patch(`/projects/${projectId}`, { description: newDescription });
      setProjects((prev) =>
        prev.map((proj) =>
          proj._id === projectId ? { ...proj, description: newDescription } : proj
        )
      );
      setEditingProjectId(null);
      setNewDescription("");
    } catch (err) {
      console.log(err);
      alert("Failed to update description");
    }
  };

  if (!user) 
    return 
        <p className="p-6">
            Please log in to view projects.
        </p>;

  return (
    <div className="flex">
      <Sidebar selected="Dashboard" setSelected={() => {}} />

      <div className="flex-1 p-6 bg-gray-100 min-h-screen">
        <h1 className="text-3xl font-bold mb-6">Projects Dashboard</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <div key={proj._id} className="bg-white p-4 rounded shadow hover:shadow-lg transition relative">
              <h2
                className="text-xl font-semibold cursor-pointer"
                onClick={() => navigate(`/projects/${proj._id}`)}
              >
                {proj.name}
              </h2>

              {/* Edit description */}
              {editingProjectId === proj._id ? (
                <div className="mt-2">
                  <textarea
                    className="w-full border px-2 py-1 rounded focus:outline-none focus:ring"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                  />
                  <div className="flex mt-2 gap-2">
                    <button
                      onClick={() => handleEditDescription(proj._id)}
                      className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingProjectId(null)}
                      className="px-3 py-1 bg-gray-300 rounded hover:bg-gray-400"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-gray-600 mt-2">
                  {proj.description || "No description"}
                </p>
              )}

              {/* Edit button */}
              {editingProjectId !== proj._id && (
                <button
                  onClick={() => {
                    setEditingProjectId(proj._id);
                    setNewDescription(proj.description || "");
                  }}
                  className="absolute top-2 right-2 text-blue-500 hover:text-blue-700 text-sm"
                >
                  Edit
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
