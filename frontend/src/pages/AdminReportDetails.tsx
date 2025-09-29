import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { adminAPI } from "../services/api";

interface Report {
  _id: string;
  reportId: string;
  crimeType: string;
  status: string;
  priority: string;
  reportedDate: string;
  incidentDate: string;
  description: string;
  location: {
    address: string;
    city: string;
    state: string;
    zipCode?: string;
  };
  additionalInfo?: {
    witnesses?: string;
    evidence?: string;
    suspectDescription?: string;
  };
  attachments?: Array<{
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    uploadDate: string;
  }>;
}

const AdminReportDetails: React.FC = () => {
  const navigate = useNavigate();
  const { reportId } = useParams<{ reportId: string }>();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      if (!reportId) return;
      try {
        setLoading(true);
        const resp = await adminAPI.getReport(reportId);
        setReport(resp.data.report);
      } catch (e: any) {
        setError(e?.response?.data?.message || "Failed to load report details");
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [reportId]);

  const formatDateTime = (value?: string) =>
    value
      ? new Date(value).toLocaleString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-";

  return (
    <DashboardLayout title="Report Details">
      <div className="card-dark p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Report {reportId}</h2>
          <button
            className="bg-[#2a2a2d] text-sm rounded-lg px-3 py-2"
            onClick={() => navigate(-1)}
          >
            Back
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">
            Loading...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-400">{error}</div>
        ) : !report ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">
            Report not found.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="card-dark p-4">
                <p className="text-sm text-[var(--text-secondary)]">Status</p>
                <p className="text-lg font-semibold capitalize">
                  {report.status.replace("_", " ")}
                </p>
              </div>
              <div className="card-dark p-4">
                <p className="text-sm text-[var(--text-secondary)]">Priority</p>
                <p className="text-lg font-semibold uppercase">
                  {report.priority}
                </p>
              </div>
              <div className="card-dark p-4">
                <p className="text-sm text-[var(--text-secondary)]">
                  Crime Type
                </p>
                <p className="text-lg font-semibold capitalize">
                  {report.crimeType.replace("_", " ")}
                </p>
              </div>
            </div>

            <div className="card-dark p-4">
              <h3 className="text-lg font-medium mb-2">Description</h3>
              <p className="whitespace-pre-wrap leading-relaxed">
                {report.description}
              </p>
            </div>

            <div className="card-dark p-4">
              <h3 className="text-lg font-medium mb-2">Location</h3>
              <p>{report.location.address}</p>
              <p>
                {report.location.city}, {report.location.state}
                {report.location.zipCode ? ` ${report.location.zipCode}` : ""}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="card-dark p-4">
                <h3 className="text-lg font-medium mb-2">Incident Date</h3>
                <p>{formatDateTime(report.incidentDate)}</p>
              </div>
              <div className="card-dark p-4">
                <h3 className="text-lg font-medium mb-2">Reported Date</h3>
                <p>{formatDateTime(report.reportedDate)}</p>
              </div>
            </div>

            <div className="card-dark p-4">
              <h3 className="text-lg font-medium mb-2">Additional Info</h3>
              <div className="space-y-1">
                <p>
                  <span className="text-[var(--text-secondary)]">
                    Witnesses:
                  </span>{" "}
                  {report.additionalInfo?.witnesses || "-"}
                </p>
                <p>
                  <span className="text-[var(--text-secondary)]">
                    Evidence:
                  </span>{" "}
                  {report.additionalInfo?.evidence || "-"}
                </p>
                <p>
                  <span className="text-[var(--text-secondary)]">Suspect:</span>{" "}
                  {report.additionalInfo?.suspectDescription || "-"}
                </p>
              </div>
            </div>

            {report.attachments && report.attachments.length > 0 && (
              <div className="card-dark p-4">
                <h3 className="text-lg font-medium mb-3">Attachments</h3>
                <ul className="list-disc pl-5 space-y-1">
                  {report.attachments.map((f, idx) => (
                    <li key={idx} className="text-sm">
                      {f.originalName} ({f.mimeType},{" "}
                      {(f.size / 1024).toFixed(0)} KB)
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminReportDetails;
