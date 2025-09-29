import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  BarChart2,
  User2,
  Settings,
  Search,
} from "lucide-react";
import Avatar from "./Avatar";
import { useAuth } from "../contexts/AuthContext";

interface DashboardLayoutProps {
  title?: string;
  children: React.ReactNode;
}

const navItemClasses = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-colors ${
    isActive
      ? "bg-[var(--accent-yellow)] text-black"
      : "text-[var(--text-secondary)] hover:text-white hover:bg-[#2a2a2d]"
  }`;

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  title,
  children,
}) => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [searchCity, setSearchCity] = useState("");
  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };
  const handleCitySearchSubmit = () => {
    const term = searchCity.trim();
    if (!term) {
      navigate("/admin/reports");
      return;
    }
    const qs = new URLSearchParams({ city: term }).toString();
    navigate(`/admin/reports?${qs}`);
  };
  
  return (
    <div className="dark-dashboard">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="sidebar-dark w-64 px-4 py-6 flex flex-col gap-6">
          <div className="px-2">
            <Link to="/admin/dashboard" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#12122b]" />
              <span className="text-xl font-semibold tracking-wide">LOGO</span>
            </Link>
          </div>

          <nav className="flex flex-col gap-2">
            <NavLink to="/admin/dashboard" className={navItemClasses} end>
              <LayoutDashboard className="h-4 w-4" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/admin/reports" className={navItemClasses}>
              <FileText className="h-4 w-4" />
              <span>Reports</span>
            </NavLink>
            <NavLink to="/admin/statistics" className={navItemClasses}>
              <BarChart2 className="h-4 w-4" />
              <span>Statistics</span>
            </NavLink>
            <NavLink to="/admin/profile" className={navItemClasses}>
              <User2 className="h-4 w-4" />
              <span>Profile</span>
            </NavLink>
            <NavLink to="/admin/settings" className={navItemClasses}>
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </NavLink>
          </nav>

          <div className="mt-auto px-2">
            <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
              <Avatar name={admin?.username} size={20} />
              <span>{admin?.username || "Admin"}</span>
              <button
                onClick={handleLogout}
                className="ml-auto accent-pill px-3 py-1"
              >
                Logout
              </button>
            </div>
          </div>
        </aside>

        {/* Main area */}
        <div className="flex-1 flex flex-col">
          {/* Top bar */}
          <div className="topbar-dark h-16 flex items-center justify-between px-6 border-b border-[#2a2a2d]">
            <div className="text-[var(--text-secondary)] font-medium">
              {title || "Dashboard"}
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 bg-[#2a2a2d] rounded-full px-4 py-2 text-sm text-[var(--text-secondary)]">
                <Search className="h-4 w-4" />
                <input
                  placeholder="Search by city"
                  className="bg-transparent outline-none placeholder:text-[var(--text-secondary)] text-[var(--text-primary)]"
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleCitySearchSubmit();
                    }
                  }}
                />
              </div>
              
              <button
                className="w-8 h-8 rounded-full bg-[#2a2a2d] overflow-hidden flex items-center justify-center"
                title="Profile"
                onClick={() => navigate("/admin/profile")}
              >
                <Avatar name={admin?.username} size={20} />
              </button>
            </div>
          </div>

          {/* Content */}
          <main className="p-6">{children}</main>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
