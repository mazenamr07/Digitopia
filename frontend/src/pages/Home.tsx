import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Shield,
  FileText,
  Eye,
  BarChart3,
  Users,
  Clock,
  CheckCircle,
} from "lucide-react";
import { reportsAPI } from "../services/api";

interface Stats {
  totalReports: number;
  recentReports: number;
  crimeTypes: Array<{ _id: string; count: number }>;
}

const Home: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await reportsAPI.getStats();
      setStats(response.data.stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: <Shield className="h-8 w-8 text-blue-600" />,
      title: "100% Anonymous",
      description:
        "Your identity is completely protected. No personal information is required or stored.",
    },
    {
      icon: <FileText className="h-8 w-8 text-green-600" />,
      title: "Easy Reporting",
      description:
        "Submit detailed crime reports quickly and easily through our secure form.",
    },
    {
      icon: <Eye className="h-8 w-8 text-purple-600" />,
      title: "Track Status",
      description:
        "Monitor the progress of your report using your unique report ID.",
    },
    {
      icon: <BarChart3 className="h-8 w-8 text-orange-600" />,
      title: "Community Safety",
      description:
        "Help make your community safer by reporting crimes and suspicious activities.",
    },
  ];

  const crimeTypes = [
    "Theft",
    "Burglary",
    "Robbery",
    "Assault",
    "Vandalism",
    "Fraud",
    "Cybercrime",
    "Domestic Violence",
    "Drug Related",
    "Traffic Violation",
    "Public Disturbance",
    "Other",
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#2a2a2d] to-[#1f1f21] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Report Crimes Safely
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Help make your community safer with our anonymous crime reporting
              system
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/report"
                className="accent-pill px-8 py-3 font-semibold text-lg inline-flex items-center justify-center"
              >
                <FileText className="h-5 w-5 mr-2" />
                Report a Crime
              </Link>
              <StatusQuickCheck />
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Choose Our System?</h2>
            <p className="text-lg text-[var(--text-secondary)]">
              Safe, secure, and anonymous crime reporting for everyone
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-2xl bg-[var(--bg-elev-1)] hover:bg-[var(--bg-elev-2)] transition-colors"
              >
                <div className="flex justify-center mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-[var(--text-secondary)]">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Statistics Section */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Community Impact</h2>
            <p className="text-lg text-[var(--text-secondary)]">
              See how our community is working together to improve safety
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : stats ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <div className="card-dark p-6 text-center">
                <Users className="h-12 w-12 text-blue-400 mx-auto mb-4" />
                <div className="text-3xl font-bold mb-2">
                  {stats.totalReports.toLocaleString()}
                </div>
                <div className="text-[var(--text-secondary)]">
                  Total Reports
                </div>
              </div>

              <div className="card-dark p-6 text-center">
                <Clock className="h-12 w-12 text-green-400 mx-auto mb-4" />
                <div className="text-3xl font-bold mb-2">
                  {stats.recentReports.toLocaleString()}
                </div>
                <div className="text-[var(--text-secondary)]">
                  Reports This Month
                </div>
              </div>

              <div className="card-dark p-6 text-center">
                <CheckCircle className="h-12 w-12 text-purple-400 mx-auto mb-4" />
                <div className="text-3xl font-bold mb-2">Active</div>
                <div className="text-[var(--text-secondary)]">
                  System Status
                </div>
              </div>
            </div>
          ) : null}

          {/* Crime Types */}
          <div className="card-dark p-6">
            <h3 className="text-xl font-semibold mb-4">
              Reportable Crime Types
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {crimeTypes.map((type, index) => (
                <div
                  key={index}
                  className="bg-[var(--bg-elev-2)] px-3 py-2 rounded-md text-sm"
                >
                  {type}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 text-white" style={{ backgroundColor: "#0d253a" }}>
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Your anonymous report could help prevent future crimes and make your
            community safer.
          </p>
          <Link
            to="/report"
            className="accent-pill px-8 py-3 font-semibold text-lg inline-flex items-center"
          >
            <FileText className="h-5 w-5 mr-2" />
            Submit a Report Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;

function StatusQuickCheck() {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) navigate(`/status/${value.trim()}`);
      }}
      className="flex items-center gap-2 bg-white/10 backdrop-blur rounded-full px-3 py-2"
      role="search"
      aria-label="Quick check report status"
    >
      <Eye className="h-4 w-4 text-blue-200" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter report ID"
        className="bg-transparent outline-none placeholder:text-blue-200/70 text-white text-sm"
        aria-label="Report ID"
      />
      <button type="submit" className="accent-pill px-4 py-1 text-sm">
        Check
      </button>
    </form>
  );
}
