import React, { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { useLocation, useNavigate } from "react-router-dom";
import { adminAPI } from "../services/api";

interface Report {
  _id: string;
  reportId: string;
  crimeType: string;
  status: string;
  priority: string;
  reportedDate: string;
  location: { city: string; state: string };
}

const AdminReports: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    status: "",
    crimeType: "",
    city: "",
  });
  const urlParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );

  useEffect(() => {
    // Initialize filters from query string (e.g., ?city=Cairo)
    const qsCity = urlParams.get("city") || "";
    if (qsCity && qsCity !== filters.city) {
      setFilters((prev) => ({ ...prev, city: qsCity }));
      setCurrentPage(1);
    } else {
      fetchReports();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, filters, location.search]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getReports({
        page: currentPage,
        limit: 12,
        ...filters,
      });
      setReports(response.data.reports);
      setTotalPages(response.data.pagination.totalPages);
    } catch (e) {
      console.error("Failed to load reports", e);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
    if (key === "city") {
      const qs = new URLSearchParams(location.search);
      if (value) qs.set("city", value);
      else qs.delete("city");
      navigate(`/admin/reports?${qs.toString()}`);
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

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

  return (
    <DashboardLayout title="Reports">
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
          {loading ? (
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
                        className={`$${""}
                          ${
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
                          View
                        </button>
                        <button
                          onClick={() =>
                            navigate(`/admin/reports/${report.reportId}/edit`)
                          }
                          className="text-[var(--text-secondary)] hover:text-white"
                          title="Edit"
                        >
                          Edit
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
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="bg-[#2a2a2d] text-sm rounded-lg px-3 py-2 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(p + 1, totalPages))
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

export default AdminReports;
