import React from "react";

const ProjectCard = ({ project, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="bg-white shadow-md rounded-lg p-5 cursor-pointer transform transition duration-300 hover:scale-105 hover:shadow-xl"
    >
      <h2 className="text-xl font-semibold mb-2">{project.name}</h2>
      <p className="text-gray-600">{project.description}</p>
    </div>
  );
};

export default ProjectCard;
