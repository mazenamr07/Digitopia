import React, { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { adminAPI } from "../services/api";

const StatCard: React.FC<{ title: string; value: string | number }> = ({
  title,
  value,
}) => (
  <div className="card-dark p-6 card-gradient">
    <p className="text-sm text-[var(--text-secondary)]">{title}</p>
    <p className="text-3xl font-bold mt-2">{value}</p>
  </div>
);

interface DashboardStats {
  totalReports: number;
  pendingReports: number;
  recentReports: number;
  statusStats: Array<{ _id: string; count: number }>;
}

const AdminStatistics: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const response = await adminAPI.getDashboard();
        setStats(response.data.stats);
      } catch (e) {
        console.error("Failed to load statistics", e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const getStatus = (id: string) =>
    stats?.statusStats.find((s) => s._id === id)?.count || 0;

  return (
    <DashboardLayout title="Statistics">
      {loading || !stats ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card-dark h-28 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard title="Today Reports" value={stats.recentReports} />
            <StatCard title="All Reports" value={stats.totalReports} />
            <StatCard title="Under review" value={getStatus("under_review")} />
          </div>

          <div className="grid grid-cols-1 gap-6">
            <div className="card-dark h-24 card-gradient flex items-center px-6">
              <p className="text-lg">Resolved</p>
              <p className="ml-auto text-3xl font-bold">
                {getStatus("resolved")}
              </p>
            </div>
            <div className="card-dark h-24 card-gradient flex items-center px-6">
              <p className="text-lg">Closed</p>
              <p className="ml-auto text-3xl font-bold">
                {getStatus("closed")}
              </p>
            </div>
          </div>

          <div className="card-dark mt-8 p-6 h-80 flex flex-col">
            <p className="text-sm text-[var(--text-secondary)] mb-4">
              Total Reports
            </p>
            <div className="flex-1 rounded-xl bg-[#3a3b3e] flex items-center justify-center">
              <div className="text-center">
                <div className="text-5xl font-extrabold">
                  {stats.totalReports.toLocaleString()}
                </div>
                <div className="text-[var(--text-secondary)] mt-2 text-sm">
                  All-time submissions
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
};

export default AdminStatistics;
