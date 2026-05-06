import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { getDashboardSummary, getAssignments } from "../api/api";
import PomodoroTimer from "../components/PodomoroTimer";
import Heatmap from "../components/Heatmap";
import { generateStudyPlan } from "../api/api";

const STATUS_COLORS = {
  pending: "#ffb347",
  in_progress: "#00d4ff",
  completed: "#00ffc8",
};

function formatDate(str) {
  if (!str) return "-";
  const d = new Date(str);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  return (
    <span className={`badge badge-${status}`}>
      {status === "pending"
        ? "⏳ Pending"
        : status === "in_progress"
          ? "🔄 In Progress"
          : "✅ Completed"}
    </span>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const userId = parseInt(localStorage.getItem("userId"));
  const name = localStorage.getItem("name") || "Student";

  const [summary, setSummary] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [heatmapData, setHeatmapData] = useState([]);
  const [studyPlan, setStudyPlan] = useState("");
  const [studyPlanLoading, setStudyPlanLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [summaryRes, assignRes] = await Promise.all([
        getDashboardSummary(userId),
        getAssignments(),
      ]);

      setSummary(summaryRes.data);

      const userAssignments = (assignRes.data || []).filter(
        (a) => String(a.userId) === String(userId),
      );

      const sorted = [...userAssignments].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      );

      setRecentTasks(sorted.slice(0, 5));

      const upcoming = userAssignments
        .filter((a) => a.status !== "completed" && a.deadline)
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 5);

      setUpcomingDeadlines(upcoming);

      const completedMap = {};

      userAssignments
        .filter((a) => a.completedAt)
        .forEach((a) => {
          const date = a.completedAt.split("T")[0];
          completedMap[date] = (completedMap[date] || 0) + 1;
        });

      const heatmap = Object.keys(completedMap).map((date) => ({
        date,
        value: completedMap[date],
      }));

      setHeatmapData(heatmap);
    } catch (err) {
      console.error("ERROR DASHBOARD:", err);
      setError(
        "Gagal memuat data dashboard: " +
          (err.response?.data?.message || err.message),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateStudyPlan = async () => {
    try {
      setStudyPlanLoading(true);

      const res = await generateStudyPlan(userId);

      if (res.data.success) {
        setStudyPlan(res.data.studyPlan);
      } else {
        setStudyPlan(res.data.message || "Gagal membuat study plan");
      }
    } catch (err) {
      console.error(err);
      setStudyPlan("Gagal menghubungi AI");
    } finally {
      setStudyPlanLoading(false);
    }
  };

  const statCards = summary
    ? [
        {
          label: "Total Assignments",
          value: summary.totalAssignments,
          icon: "📋",
          color: "teal",
        },
        {
          label: "Pending Tasks",
          value: summary.pendingAssignments,
          icon: "⏳",
          color: "warning",
        },
        {
          label: "In Progress",
          value: summary.inProgressAssignments,
          icon: "🔄",
          color: "cyan",
        },
        {
          label: "Completed",
          value: summary.completedAssignments,
          icon: "✅",
          color: "success",
        },
        {
          label: "Total Subjects",
          value: summary.totalSubjects,
          icon: "📚",
          color: "purple",
        },
      ]
    : [];

  return (
    <Layout>
      <div className="page-enter">
        <div className="welcome-banner">
          <div className="welcome-name">Welcome back, {name} 👋</div>
          <div className="welcome-sub">
            Semangat belajar hari ini! Pantau semua tugasmu di sini.
          </div>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        {loading ? (
          <div className="loading-wrap">
            <div className="spinner"></div> Memuat dashboard...
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="stats-grid">
              {statCards.map((card, i) => (
                <div key={i} className={`stat-card ${card.color}`}>
                  <span className="stat-icon">{card.icon}</span>
                  <div className="stat-value">{card.value}</div>
                  <div className="stat-label">{card.label}</div>
                </div>
              ))}

              {/* 🔥 UPCOMING PINDAH KE SINI */}
              <div className="stat-card upcoming-card">
                <div className="section-title">🔔 Upcoming Deadlines</div>

                {upcomingDeadlines.length === 0 ? (
                  <div className="empty-deadline">
                    🎉 Tidak ada deadline mendekat
                  </div>
                ) : (
                  upcomingDeadlines.slice(0, 2).map((task) => (
                    <div key={task.id} className="deadline-item">
                      <div
                        className="deadline-dot"
                        style={{
                          background: STATUS_COLORS[task.status] || "#00d4ff",
                        }}
                      ></div>

                      <span className="deadline-title">{task.title}</span>

                      <span className="deadline-date">
                        {formatDate(task.deadline)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Grid */}
            <div className="dashboard-grid">
              {/* Recent Tasks */}
              <div className="dashboard-main">
                <div className="glass-card">
                  <div className="section-header">
                    <span className="section-title">📋 Recent Tasks</span>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => navigate("/assignments")}
                    >
                      Lihat Semua
                    </button>
                  </div>

                  {recentTasks.length === 0 ? (
                    <div className="empty-state" style={{ padding: "40px 0" }}>
                      <div className="empty-icon">📭</div>
                      <div className="empty-title">Belum ada tugas</div>
                      <div className="empty-text">
                        Tambahkan assignment pertamamu!
                      </div>
                    </div>
                  ) : (
                    <div className="table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th>Judul</th>
                            <th>Deadline</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentTasks.map((task) => (
                            <tr key={task.id}>
                              <td>
                                <div style={{ fontWeight: 500 }}>
                                  {task.title}
                                </div>
                                {task.description && (
                                  <div
                                    style={{
                                      fontSize: "12px",
                                      color: "var(--text-muted)",
                                      marginTop: 2,
                                    }}
                                  >
                                    {task.description.slice(0, 50)}
                                    {task.description.length > 50 ? "..." : ""}
                                  </div>
                                )}
                              </td>
                              <td
                                style={{
                                  fontSize: "13px",
                                  color: "var(--text-secondary)",
                                }}
                              >
                                {formatDate(task.deadline)}
                              </td>
                              <td>
                                <StatusBadge status={task.status} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="heatmap-wrapper">
                        <Heatmap data={heatmapData} />
                      </div>
                      <div className="glass-card study-plan-card">
                        <div className="section-header">
                          <span className="section-title">
                            ✨ AI Study Plan
                          </span>

                          <button
                            className="btn btn-primary btn-sm"
                            onClick={handleGenerateStudyPlan}
                            disabled={studyPlanLoading}
                          >
                            {studyPlanLoading
                              ? "Generating..."
                              : "Generate Study Plan"}
                          </button>
                        </div>

                        {studyPlan ? (
                          <pre className="study-plan-result">{studyPlan}</pre>
                        ) : (
                          <p className="text-muted">
                            Klik tombol untuk membuat jadwal belajar otomatis
                            berdasarkan tugasmu.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Side Panel */}
              <div className="dashboard-side">
                {/* AI Card */}
                <div
                  className="ai-card"
                  onClick={() => navigate("/ai")}
                  style={{ marginBottom: "20px" }}
                >
                  <div className="ai-card-icon">🤖</div>
                  <div className="ai-card-title">AI Assistant</div>
                  <div className="ai-card-desc">Ask AI about your tasks</div>
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: "16px" }}
                  >
                    Tanya AI →
                  </button>
                </div>

                <div className="glass-card" style={{ marginBottom: "20px" }}>
                  <PomodoroTimer />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
