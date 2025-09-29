import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  Users,
  Search,
  Filter,
  Eye,
  Edit,
  Download,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { adminAPI } from "../services/api";
import toast from "react-hot-toast";
import DashboardLayout from "../components/DashboardLayout";

interface Report {
  _id: string;
  reportId: string;
  crimeType: string;
  status: string;
  priority: string;
  reportedDate: string;
  incidentDate: string;
  location: {
    city: string;
    state: string;
  };
  description: string;
}

interface DashboardStats {
  totalReports: number;
  pendingReports: number;
  recentReports: number;
  crimeTypeStats: Array<{ _id: string; count: number }>;
  statusStats: Array<{ _id: string; count: number }>;
}

const AdminDashboard: React.FC = () => {
  const { isAuthenticated, admin, loading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingReports, setLoadingReports] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    status: "",
    crimeType: "",
    city: "",
    sortBy: "reportedDate",
    sortOrder: "desc",
  });

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/admin/login");
    }
  }, [isAuthenticated, loading, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardStats();
      fetchReports();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchReports();
    }
  }, [currentPage, filters]);

  const fetchDashboardStats = async () => {
    try {
      setLoadingStats(true);
      const response = await adminAPI.getDashboard();
      setStats(response.data.stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      toast.error("Failed to load dashboard statistics");
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchReports = async () => {
    try {
      setLoadingReports(true);
      const response = await adminAPI.getReports({
        page: currentPage,
        limit: 10,
        ...filters,
      });
      setReports(response.data.reports);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error) {
      console.error("Error fetching reports:", error);
      toast.error("Failed to load reports");
    } finally {
      setLoadingReports(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "status-pending";
      case "under_review":
        return "status-under-review";
      case "investigating":
        return "status-investigating";
      case "resolved":
        return "status-resolved";
      case "closed":
        return "status-closed";
      default:
        return "status-pending";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "low":
        return "priority-low";
      case "medium":
        return "priority-medium";
      case "high":
        return "priority-high";
      case "urgent":
        return "priority-urgent";
      default:
        return "priority-medium";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <DashboardLayout title="Dashboard">
      {loadingStats ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card-dark h-28 animate-pulse" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card-dark p-6 card-gradient">
            <p className="text-sm text-[var(--text-secondary)]">
              Today Reports
            </p>
            <p className="text-3xl font-bold mt-2">{stats.recentReports}</p>
          </div>
          <div className="card-dark p-6 card-gradient">
            <p className="text-sm text-[var(--text-secondary)]">All Reports</p>
            <p className="text-3xl font-bold mt-2">{stats.totalReports}</p>
          </div>
          <div className="card-dark p-6 card-gradient">
            <p className="text-sm text-[var(--text-secondary)]">Resolved</p>
            <p className="text-3xl font-bold mt-2">
              {stats.statusStats.find((s) => s._id === "resolved")?.count || 0}
            </p>
          </div>
        </div>
      ) : null}

      <div className="card-dark p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-[#2a2a2d] flex items-center justify-between">
          <h2 className="text-lg font-semibold">New Reports</h2>
          <div className="flex gap-3">
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
              className="bg-[#2a2a2d] text-sm rounded-lg px-3 py-2 outline-none"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="under_review">Under Review</option>
              <option value="investigating">Investigating</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            <select
              value={filters.crimeType}
              onChange={(e) => handleFilterChange("crimeType", e.target.value)}
              className="bg-[#2a2a2d] text-sm rounded-lg px-3 py-2 outline-none"
            >
              <option value="">All Types</option>
              <option value="theft">Theft</option>
              <option value="burglary">Burglary</option>
              <option value="robbery">Robbery</option>
              <option value="assault">Assault</option>
              <option value="vandalism">Vandalism</option>
              <option value="fraud">Fraud</option>
              <option value="cybercrime">Cybercrime</option>
              <option value="domestic_violence">Domestic Violence</option>
              <option value="drug_related">Drug Related</option>
              <option value="traffic_violation">Traffic Violation</option>
              <option value="public_disturbance">Public Disturbance</option>
              <option value="other">Other</option>
            </select>
            <input
              type="text"
              placeholder="Search by city..."
              value={filters.city}
              onChange={(e) => handleFilterChange("city", e.target.value)}
              className="bg-[#2a2a2d] text-sm rounded-lg px-3 py-2 outline-none placeholder:text-[var(--text-secondary)]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loadingReports ? (
            <div className="p-8 text-center text-[var(--text-secondary)]">
              Loading reports...
            </div>
          ) : reports.length > 0 ? (
            <table className="min-w-full">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  <th className="px-6 py-3">Report ID</th>
                  <th className="px-6 py-3">Crime Type</th>
                  <th className="px-6 py-3">Location</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Priority</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report, idx) => (
                  <tr
                    key={report._id}
                    className={idx % 2 === 0 ? "bg-[var(--bg-elev-2)]" : ""}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono">
                      <button
                        onClick={() =>
                          navigate(`/admin/reports/${report.reportId}`)
                        }
                        className="text-blue-400 hover:underline"
                        title="View report details"
                      >
                        {report.reportId}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm capitalize">
                      {report.crimeType.replace("_", " ")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {report.location.city}, {report.location.state}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`${
                          report.status === "resolved"
                            ? "status-accepted"
                            : report.status === "under_review" ||
                              report.status === "pending"
                            ? "status-review"
                            : "status-closed-dark"
                        }`}
                      >
                        {report.status.replace("_", " ").toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`${getPriorityColor(
                          report.priority
                        )} px-3 py-1`}
                      >
                        {report.priority.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {formatDate(report.reportedDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex space-x-2">
                        <button
                          onClick={() =>
                            navigate(`/admin/reports/${report.reportId}`)
                          }
                          className="text-[var(--text-secondary)] hover:text-white"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() =>
                            navigate(`/admin/reports/${report.reportId}/edit`)
                          }
                          className="text-[var(--text-secondary)] hover:text-white"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-[var(--text-secondary)]">
              No reports found.
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-[#2a2a2d] flex items-center justify-between">
            <div className="text-sm text-[var(--text-secondary)]">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="bg-[#2a2a2d] text-sm rounded-lg px-3 py-2 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="bg-[#2a2a2d] text-sm rounded-lg px-3 py-2 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
