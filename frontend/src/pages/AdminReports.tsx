import React, { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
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
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    status: "",
    crimeType: "",
    city: "",
  });

  useEffect(() => {
    fetchReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, filters]);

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
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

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

        <div className="divide-y divide-[#2a2a2d]">
          {loading ? (
            <div className="p-8 text-center text-[var(--text-secondary)]">
              Loading...
            </div>
          ) : reports.length === 0 ? (
            <div className="p-8 text-center text-[var(--text-secondary)]">
              No reports found.
            </div>
          ) : (
            reports.map((r) => (
              <div
                key={r._id}
                className="px-6 py-4 grid grid-cols-12 items-center gap-4"
              >
                <div className="col-span-3 font-mono">{r.reportId}</div>
                <div className="col-span-3 text-[var(--text-secondary)]">
                  {formatDate(r.reportedDate)}
                </div>
                <div className="col-span-3 capitalize">
                  {r.crimeType.replace("_", " ")}
                </div>
                <div className="col-span-3">
                  <span
                    className={`${
                      r.status === "resolved"
                        ? "status-accepted"
                        : r.status === "pending" || r.status === "under_review"
                        ? "status-review"
                        : "status-closed-dark"
                    }`}
                  >
                    {r.status.replace("_", " ")}
                  </span>
                </div>
              </div>
            ))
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
