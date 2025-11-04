import React from "react";
import { useNavigate } from "react-router-dom";

const Sidebar = ({ selected, setSelected }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const links = ["Dashboard", "Profile", "Add Project"];

  const handleClick = (link) => {
    setSelected(link);

    switch (link) {
      case "Dashboard":
        navigate("/home");
        break;
      case "Profile":
        navigate("/profile"); 
        break;
      case "Add Project":
        navigate("/add-project");
        break;
      default:
        break;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="w-64 bg-gray-800 text-white min-h-screen p-5 flex flex-col">
      <h1 className="text-2xl font-bold mb-8">Project Manager</h1>
      <ul className="space-y-3">
        {links.map((link) => (
          <li
            key={link}
            className={`p-2 rounded cursor-pointer ${
              selected === link ? "bg-gray-700" : "hover:bg-gray-700"
            }`}
            onClick={() => handleClick(link)}
          >
            {link}
          </li>
        ))}
      </ul>

      <div className="mt-auto">
        {token ? (
          <button
            onClick={handleLogout}
            className="w-full text-white px-5 py-2 rounded-md bg-blue-900 hover:bg-blue-800"
          >
            Logout
          </button>
        ) : (
          <button
            onClick={() => navigate("/login")}
            className="w-full bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-md text-white transition-transform hover:scale-105"
          >
            Login
          </button>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
