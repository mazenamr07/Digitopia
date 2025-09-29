import React from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Home } from "lucide-react";

const NotFound: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: "var(--bg-app)" }}>
      <div className="card-dark max-w-lg w-full p-8 text-center">
        <div className="mx-auto mb-4 w-14 h-14 rounded-full flex items-center justify-center" style={{ backgroundColor: "#12122b" }}>
          <AlertTriangle className="h-7 w-7 text-yellow-400" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Page not found</h1>
        <p className="text-[var(--text-secondary)] mb-6">
          The link you followed doesn’t exist or may have been moved.
        </p>
        <button
          onClick={() => navigate("/")}
          className="accent-pill px-5 py-2 inline-flex items-center justify-center"
        >
          <Home className="h-4 w-4 mr-2" />
          Go back home
        </button>
      </div>
    </div>
  );
};

export default NotFound;


