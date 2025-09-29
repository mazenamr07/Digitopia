import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Search,
  Eye,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
} from "lucide-react";
import { reportsAPI } from "../services/api";
import toast from "react-hot-toast";

interface ReportStatus {
  reportId: string;
  status: string;
  priority: string;
  reportedDate: string;
  incidentDate: string;
  crimeType: string;
  city: string;
}

const ReportStatus: React.FC = () => {
  const { reportId } = useParams<{ reportId: string }>();
  const navigate = useNavigate();
  const [report, setReport] = useState<ReportStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState(reportId || "");

  useEffect(() => {
    if (reportId) {
      fetchReportStatus(reportId);
    }
  }, [reportId]);

  const fetchReportStatus = async (id: string) => {
    try {
      setLoading(true);
      const response = await reportsAPI.getStatus(id);
      if (response.data.success) {
        setReport(response.data.report);
      } else {
        toast.error("Report not found");
        setReport(null);
      }
    } catch (error: any) {
      console.error("Error fetching report status:", error);
      toast.error(
        error.response?.data?.message || "Failed to fetch report status"
      );
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchId.trim()) {
      navigate(`/status/${searchId.trim()}`);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case "under_review":
        return <Eye className="h-5 w-5 text-blue-600" />;
      case "investigating":
        return <AlertCircle className="h-5 w-5 text-purple-600" />;
      case "resolved":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "closed":
        return <FileText className="h-5 w-5 text-gray-600" />;
      default:
        return <Clock className="h-5 w-5 text-gray-600" />;
    }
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
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusMessage = (status: string) => {
    switch (status) {
      case "pending":
        return "Your report has been received and is awaiting review.";
      case "under_review":
        return "Your report is currently being reviewed by our team.";
      case "investigating":
        return "Your report is under active investigation.";
      case "resolved":
        return "Your report has been resolved. Thank you for helping keep our community safe.";
      case "closed":
        return "Your report has been closed.";
      default:
        return "Status unknown.";
    }
  };

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: "var(--bg-app)" }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-full" style={{ backgroundColor: "#12122b" }}>
              <Search className="h-8 w-8 text-blue-400" />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-2">Check Report Status</h1>
          <p className="text-lg text-[var(--text-secondary)]">
            Enter your report ID to check the status of your anonymous crime report
          </p>
        </div>

        {/* Search Form */}
        {!reportId && (
          <div className="card-dark p-6 mb-8">
            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Report ID
                </label>
                <input
                  type="text"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-[#2a2a2d] outline-none"
                  placeholder="Enter your report ID"
                  required
                />
              </div>
              <button type="submit" className="accent-pill w-full px-4 py-2">
                <Search className="h-4 w-4 mr-2" />
                Check Status
              </button>
            </form>
          </div>
        )}

        {/* Report Status */}
        {reportId && (
          <div className="card-dark">
            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
                <p className="text-[var(--text-secondary)]">Loading report status...</p>
              </div>
            ) : report ? (
              <div className="p-6">
                {/* Report Header */}
                <div className="border-b border-[#2a2a2d] pb-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold">
                      Report #{report.reportId}
                    </h2>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          report.status
                        )}`}
                      >
                        {report.status.replace("_", " ").toUpperCase()}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(
                          report.priority
                        )}`}
                      >
                        {report.priority.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center text-[var(--text-secondary)]">
                    {getStatusIcon(report.status)}
                    <span className="ml-2">
                      {getStatusMessage(report.status)}
                    </span>
                  </div>
                </div>

                {/* Report Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">
                      Report Information
                    </h3>
                    <dl className="space-y-2">
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Crime Type
                        </dt>
                        <dd className="text-sm text-gray-900 capitalize">
                          {report.crimeType.replace("_", " ")}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Location
                        </dt>
                        <dd className="text-sm text-gray-900">{report.city}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Incident Date
                        </dt>
                        <dd className="text-sm text-gray-900">
                          {formatDate(report.incidentDate)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Reported Date
                        </dt>
                        <dd className="text-sm text-gray-900">
                          {formatDate(report.reportedDate)}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">
                      Status Information
                    </h3>
                    <dl className="space-y-2">
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Current Status
                        </dt>
                        <dd className="text-sm text-gray-900 capitalize">
                          {report.status.replace("_", " ")}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Priority Level
                        </dt>
                        <dd className="text-sm text-gray-900 capitalize">
                          {report.priority}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Report ID
                        </dt>
                        <dd className="text-sm text-gray-900 font-mono">
                          {report.reportId}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Status Timeline */}
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Status Timeline
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">
                          Report Submitted
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatDate(report.reportedDate)}
                        </p>
                      </div>
                    </div>

                    {report.status !== "pending" && (
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          {getStatusIcon(report.status)}
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">
                            Status:{" "}
                            {report.status.replace("_", " ").toUpperCase()}
                          </p>
                          <p className="text-sm text-gray-500">
                            Currently in progress
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center">
                <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Report Not Found
                </h3>
                <p className="text-gray-600 mb-4">
                  The report ID you entered could not be found. Please check the
                  ID and try again.
                </p>
                <button
                  onClick={() => navigate("/status")}
                  className="btn-primary"
                >
                  Search Again
                </button>
              </div>
            )}
          </div>
        )}

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-blue-900 mb-2">Need Help?</h3>
          <p className="text-blue-800 mb-4">
            If you're having trouble finding your report or have questions about
            the status, please contact our support team.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button onClick={() => navigate("/report")} className="btn-primary">
              Submit New Report
            </button>
            <button onClick={() => navigate("/")} className="btn-secondary">
              Return Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportStatus;

