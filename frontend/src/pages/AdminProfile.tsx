import React from "react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../contexts/AuthContext";
import Avatar from "../components/Avatar";

const AdminProfile: React.FC = () => {
  const { admin } = useAuth();

  const initials = (admin?.username || "A").slice(0, 2).toUpperCase();

  return (
    <DashboardLayout title="Profile">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-dark p-6 flex items-center">
          <Avatar name={admin?.username || "Admin"} size={128} />
          <div className="ml-6">
            <div>
              <h2 className="text-3xl font-bold">
                {admin?.username || "Admin"}
              </h2>
              <p className="text-[var(--text-secondary)] mt-1">
                ID: {admin?.id || "—"}
              </p>
              <p className="text-[var(--text-secondary)]">
                Role: {admin?.role || "—"}
              </p>
            </div>
          </div>
        </div>

        <div className="card-dark p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">Permissions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-[#2a2a2d] rounded-lg px-4 py-3">
              View Reports: {admin?.permissions?.canViewReports ? "Yes" : "No"}
            </div>
            <div className="bg-[#2a2a2d] rounded-lg px-4 py-3">
              Edit Reports: {admin?.permissions?.canEditReports ? "Yes" : "No"}
            </div>
            <div className="bg-[#2a2a2d] rounded-lg px-4 py-3">
              Delete Reports:{" "}
              {admin?.permissions?.canDeleteReports ? "Yes" : "No"}
            </div>
            <div className="bg-[#2a2a2d] rounded-lg px-4 py-3">
              Manage Admins:{" "}
              {admin?.permissions?.canManageAdmins ? "Yes" : "No"}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminProfile;
