import React from "react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../contexts/AuthContext";

const AdminSettings: React.FC = () => {
  const { logout } = useAuth();
  return (
    <DashboardLayout title="Settings">
      <div className="card-dark p-0 overflow-hidden">
        <div className="p-6 border-b border-[#2a2a2d]">
          <h3 className="font-semibold">Theme</h3>
          <div className="grid grid-cols-2 gap-8 mt-6">
            <div className="rounded-2xl bg-[#4a4b4e] h-32" />
            <div className="rounded-2xl bg-[#4a4b4e] h-32" />
          </div>
        </div>
        <div className="p-6 border-b border-[#2a2a2d]">
          <h3 className="font-semibold">Language</h3>
          <div className="mt-4 bg-[#2a2a2d] rounded-lg px-4 py-3 inline-block">
            English
          </div>
        </div>
        <div className="p-6 flex justify-center">
          <button onClick={logout} className="accent-pill px-6 py-2">
            Logout
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminSettings;


