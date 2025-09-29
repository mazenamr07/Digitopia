import React, { useEffect, useMemo, useState } from "react";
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
  const [series, setSeries] = useState<Array<{ date: string; count: number }>>(
    []
  );

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const response = await adminAPI.getDashboard();
        setStats(response.data.stats);
        // daily series
        const daily = await adminAPI.getDailyReports();
        setSeries(daily.data.series || []);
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
            <div className="flex-1 rounded-xl bg-[#3a3b3e] p-4 overflow-x-auto flex items-center justify-center">
              <DailyBarChart
                data={fillLastNDays(series, 14)}
                fallbackTotal={stats.totalReports}
              />
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
};

export default AdminStatistics;

// Simple inline bar chart (no external chart lib)
const DailyBarChart: React.FC<{ data: Array<{ date: string; count: number }>; fallbackTotal?: number }> = ({ data, fallbackTotal }) => {
  const max = useMemo(() => data.reduce((m, d) => Math.max(m, d.count), 0) || 1, [data]);
  if (data.length === 0) {
    return (
      <div className="text-center">
        <div className="text-5xl font-extrabold">{(fallbackTotal ?? 0).toLocaleString()}</div>
        <div className="text-[var(--text-secondary)] mt-2 text-sm">All-time submissions</div>
      </div>
    );
  }
  return (
    <div className="h-full flex items-end gap-2">
      {data.map((d) => {
        const h = Math.max(6, Math.round((d.count / max) * 140));
        return (
          <div key={d.date} className="flex flex-col items-center">
            <div
              className="w-5 rounded-t-md bg-blue-500"
              style={{ height: `${h}px` }}
              title={`${d.date}: ${d.count}`}
            />
            <div className="mt-1 text-[10px] text-white/70">
              {new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Ensure we always show the last N days, filling missing dates with zeros
function fillLastNDays(src: Array<{ date: string; count: number }>, days: number) {
  const map = new Map(src.map((d) => [d.date, d.count]));
  const out: Array<{ date: string; count: number }> = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push({ date: key, count: map.get(key) || 0 });
  }
  return out;
}
