
import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useParams, useNavigate, } from "react-router-dom";
import Signup from "./components/Signup";
import Login from "./components/Login";
import { AuthProvider } from "./contexts/AuthContext";
import Dashboard from "./components/Dashboard";
import Home from "./pages/Home";
import ProtectedRoute from "./components/ProtectedRoute";
import ProjectTasks from "./components/ProjectTasks";
import AddProjectPage from "./components/AddProjectPage";
import Axios from "./Axios";
import Profile from "./components/Profile";
import ProjectChat from "./components/ProjectChat";


const ProjectTasksRoute = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);

        const res = await Axios.get("/projects");
        const found = (res.data || []).find((p) => p._id === id);
        if (!found) {
          setErr("Project not found");
          setProject(null);
        } else {
          setProject(found);
        }
      } catch (error) {
        console.error("Failed to load project:", error);
        setErr(
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          error.message ||
          "Failed to load project"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  if (loading) return <div className="p-6">Loading project...</div>;
  if (err)
    return (
      <div className="p-6">
        <p className="text-red-600">{err}</p>
        <button
          onClick={() => navigate("/projects")}
          className="mt-3 px-3 py-2 bg-gray-200 rounded"
        >
          Back to projects
        </button>
      </div>
    );
  if (!project)
    return (
      <div className="p-6">
        <p>Project not found.</p>
      </div>
    );

  const goBack = () => navigate("/projects");

  return <ProjectTasks project={project} goBack={goBack} />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Signup />} />
          <Route path="/login" element={<Login />} />


          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />

          <Route
            path="/projects"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/add-project"
            element={
              <ProtectedRoute>
                <AddProjectPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/projects/:id"
            element={
              <ProtectedRoute>
                <ProjectTasksRoute />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route 
          path="/projects/:projectId/chat" 
          element={<ProjectChat />
          } 
          />


          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
