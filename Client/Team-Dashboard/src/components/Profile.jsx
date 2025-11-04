import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import Axios from "../Axios";
import { useNavigate } from "react-router-dom";
import ProjectCard from "../components/ProjectCard";

const Profile = () => {
  const { user, loadingAuth } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [assignedTasksByProject, setAssignedTasksByProject] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (loadingAuth) return;
      if (!user) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {

        const projRes = await Axios.get("/projects");

        const userProjects = Array.isArray(projRes.data) ? projRes.data : [];
        setProjects(userProjects);

        const tasksPromises = userProjects.map((p) =>
          Axios.get(`/tasks/${p._id}`)
            .then((r) => ({ projectId: p._id, tasks: r.data || [] }))
            .catch((err) => {
              console.error(`Failed to fetch tasks for project ${p._id}`, err);
              return { projectId: p._id, tasks: [] };
            })
        );

        const tasksResults = await Promise.all(tasksPromises);

        const userId = user._id || user.id || (user.user && (user.user._id || user.user.id));

        const grouped = {};
        tasksResults.forEach((res) => {
          const assigned = (res.tasks || []).filter((t) => {
            if (!t) return false;
            const a = t.assignedTo;
            if (!a) return false;

            if (typeof a === "object") {
              return (a._id === userId) || (a.id === userId);
            }

            return String(a) === String(userId);
          });
          if (assigned.length > 0) grouped[res.projectId] = assigned;
        });

        setAssignedTasksByProject(grouped);
      } catch (err) {
        console.error("Profile fetch error:", err);
        setError(
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to load profile data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, loadingAuth]);

  if (loadingAuth) {
    return <div className="p-6">Checking authentication...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
        <div className="bg-white p-6 rounded shadow text-center">
          <h3 className="text-lg font-semibold mb-2">Not signed in</h3>
          <p className="text-gray-600">Please log in to view your profile.</p>
        </div>
      </div>
    );
  }

  const myProjects = projects.filter(
    (project) => project.createdBy === user._id
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

        <div className="col-span-1 bg-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold mb-2">My Profile</h2>
          <p className="text-gray-600 mb-1">
            <span className="font-medium">Name:</span> {user.firstName + " " + user.lastName || "—"}
          </p>
          <p className="text-gray-600 mb-1">
            <span className="font-medium">Email:</span> {user.email || "—"}
          </p>
          <p className="text-gray-600 mb-4">
            <span className="font-medium">User ID:</span> {user._id || user.id || "—"}
          </p>

          <div className="mt-4 space-y-2">
            <button
              onClick={() => navigate("/projects")}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              View All Projects
            </button>
            <button
              onClick={() => navigate("/profile/edit")}
              className="w-full px-4 py-2 border rounded mt-2"
            >
              Edit Profile
            </button>
          </div>
        </div>

        <div className="col-span-1 lg:col-span-2 bg-white p-6 ">
          <div className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-md font-semibold mb-2">My Projects</h2>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/add-project")}
                  className="text-sm px-3 py-1.5 border rounded bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 transition"
                >
                  + New Project
                </button>
              </div>
            </div>

            {myProjects.length === 0 ? (
              <div className="border border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center text-center bg-white dark:bg-gray-800">
                <p className="text-gray-500">You haven't created any projects yet.</p>
                <button
                  onClick={() => navigate("/add-project")}
                  className="text-sm px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 transition"
                >
                  Create your project
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {myProjects.map((project) => (
                  <div
                    key={project._id}
                    onClick={() => navigate(`/projects/${project._id}`)}
                    className="cursor-pointer"
                  >
                    <ProjectCard project={project} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Assigned tasks list */}
          <div className="mt-6">
            <h4 className="text-md font-semibold mb-2">Tasks assigned to me</h4>

            {Object.keys(assignedTasksByProject).length === 0 && (
              <p className="text-gray-500">No tasks assigned to you yet.</p>
            )}

            {Object.entries(assignedTasksByProject).map(([projId, tasks]) => {
              const projName = (projects.find((p) => p._id === projId) || {}).name || "Project";
              return (
                <div key={projId} className="mb-4">
                  <div className="flex items-center justify-between">
                    <h5 className="font-semibold">{projName}</h5>
                    <button
                      onClick={() => navigate(`/projects/${projId}`)}
                      className="text-sm px-2 py-1 border rounded"
                    >
                      Open Project
                    </button>
                  </div>

                  <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-3">
                    {tasks.map((t) => (
                      <div key={t._id}

                        className="p-3 bg-gray-50 border rounded">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-medium">{t.title}</div>
                            <div className="text-xs text-gray-500 mt-1">{t.description}</div>
                          </div>

                          <div className="text-xs">
                            <span
                              className={`px-2 py-1 rounded text-white text-xs ${t.status === "completed"
                                ? "bg-green-500"
                                : t.status === "in-progress" || t.status === "inprogress"
                                  ? "bg-yellow-500"
                                  : "bg-gray-400"
                                }`}
                            >
                              {t.status}
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-400">
                          Task ID: {t._id}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
