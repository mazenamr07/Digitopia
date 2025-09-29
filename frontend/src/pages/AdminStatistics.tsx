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
              <DailyLineChart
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

// Simple inline line chart (no external chart lib)
const DailyLineChart: React.FC<{
  data: Array<{ date: string; count: number }>;
  fallbackTotal?: number;
}> = ({ data, fallbackTotal }) => {
  const max = useMemo(
    () => data.reduce((m, d) => Math.max(m, d.count), 0) || 1,
    [data]
  );
  if (data.length === 0) {
    return (
      <div className="text-center">
        <div className="text-5xl font-extrabold">
          {(fallbackTotal ?? 0).toLocaleString()}
        </div>
        <div className="text-[var(--text-secondary)] mt-2 text-sm">
          All-time submissions
        </div>
      </div>
    );
  }

  const width = Math.max(320, data.length * 24);
  const height = 200;
  const padding = { top: 10, right: 16, bottom: 24, left: 36 } as const;
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;

  const xFor = (i: number) =>
    padding.left + (i / Math.max(1, data.length - 1)) * innerW;
  const yFor = (v: number) => padding.top + innerH - (v / max) * innerH;

  const pathD = data
    .map((d, i) => `${i === 0 ? "M" : "L"}${xFor(i)},${yFor(d.count)}`)
    .join(" ");

  const yTicks = 4;
  const yTickVals = Array.from({ length: yTicks + 1 }, (_, i) =>
    Math.round((max / yTicks) * i)
  );

  return (
    <svg width={width} height={height} className="text-white">
      {/* axes */}
      <line
        x1={padding.left}
        y1={padding.top}
        x2={padding.left}
        y2={height - padding.bottom}
        stroke="#666"
      />
      <line
        x1={padding.left}
        y1={height - padding.bottom}
        x2={width - padding.right}
        y2={height - padding.bottom}
        stroke="#666"
      />

      {/* y ticks */}
      {yTickVals.map((val, idx) => {
        const y = yFor(val);
        return (
          <g key={idx}>
            <line
              x1={padding.left - 4}
              y1={y}
              x2={padding.left}
              y2={y}
              stroke="#666"
            />
            <text
              x={padding.left - 8}
              y={y + 4}
              fontSize="10"
              fill="#aaa"
              textAnchor="end"
            >
              {val}
            </text>
            <line
              x1={padding.left}
              y1={y}
              x2={width - padding.right}
              y2={y}
              stroke="#3a3b3e"
            />
          </g>
        );
      })}

      {/* line */}
      <path d={pathD} fill="none" stroke="#60a5fa" strokeWidth={2} />

      {/* points */}
      {data.map((d, i) => (
        <g key={d.date}>
          <circle cx={xFor(i)} cy={yFor(d.count)} r={3} fill="#93c5fd" />
          {/* x labels every few points */}
          {i % Math.ceil(data.length / 7 || 1) === 0 && (
            <text
              x={xFor(i)}
              y={height - padding.bottom + 12}
              fontSize="10"
              fill="#aaa"
              textAnchor="middle"
            >
              {new Date(d.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
};

// Ensure we always show the last N days, filling missing dates with zeros
function fillLastNDays(
  src: Array<{ date: string; count: number }>,
  days: number
) {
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
