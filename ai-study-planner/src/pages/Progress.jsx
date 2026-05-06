import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getSubjects, getAssignments } from '../api/api';

export default function Progress() {
  const userId = parseInt(localStorage.getItem('userId'));
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [sRes, aRes] = await Promise.all([getSubjects(), getAssignments()]);
      const subjects = (sRes.data || []).filter(s => s.userId === userId);
      const assignments = (aRes.data || []).filter(a => a.userId === userId);

      const result = subjects.map(s => {
        const subAssignments = assignments.filter(a => a.subjectId === s.id);
        const total = subAssignments.length;
        const completed = subAssignments.filter(a => a.status === 'completed').length;
        const inProgress = subAssignments.filter(a => a.status === 'in_progress').length;
        const pending = subAssignments.filter(a => a.status === 'pending').length;
        const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
        return { ...s, total, completed, inProgress, pending, pct };
      });

      setData(result);
    } catch (err) {
      setError('Gagal memuat data: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const overallTotal = data.reduce((s, d) => s + d.total, 0);
  const overallCompleted = data.reduce((s, d) => s + d.completed, 0);
  const overallPct = overallTotal > 0 ? Math.round((overallCompleted / overallTotal) * 100) : 0;

  function getProgressColor(pct) {
    if (pct >= 80) return 'linear-gradient(90deg, #00ffc8, #00c9a7)';
    if (pct >= 50) return 'linear-gradient(90deg, #00d4ff, #0099cc)';
    if (pct >= 25) return 'linear-gradient(90deg, #7c5cfc, #a78bfa)';
    return 'linear-gradient(90deg, #ffb347, #ff9a3c)';
  }

  return (
    <Layout>
      <div className="page-enter">
        <div className="page-header">
          <div className="page-title">📈 Progress Belajar</div>
          <div className="page-subtitle">Pantau perkembangan setiap mata kuliah kamu</div>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        {loading ? (
          <div className="loading-wrap"><div className="spinner"></div> Memuat...</div>
        ) : (
          <>
            {/* Overall Progress */}
            <div className="glass-card" style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontFamily: 'Sora', fontWeight: 700, fontSize: '18px', marginBottom: '4px' }}>
                    🏆 Overall Progress
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {overallCompleted} dari {overallTotal} tugas selesai
                  </div>
                </div>
                <div style={{
                  fontFamily: 'Sora', fontWeight: 800, fontSize: '36px',
                  background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                  {overallPct}%
                </div>
              </div>
              <div className="progress-bar-track" style={{ height: '12px' }}>
                <div
                  className="progress-bar-fill"
                  style={{ width: `${overallPct}%`, background: getProgressColor(overallPct) }}
                />
              </div>
            </div>

            {/* Per Subject */}
            {data.length === 0 ? (
              <div className="glass-card">
                <div className="empty-state">
                  <div className="empty-icon">📚</div>
                  <div className="empty-title">Belum ada subject</div>
                  <div className="empty-text">Tambahkan subject terlebih dahulu di halaman Subjects.</div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '16px' }}>
                {data.map(s => (
                  <div key={s.id} className="glass-card">
                    <div className="progress-header">
                      <div>
                        <div className="progress-label" style={{ fontSize: '15px' }}>
                          📖 {s.name}
                        </div>
                        <div style={{ display: 'flex', gap: '12px', marginTop: '6px' }}>
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                            Total: <strong style={{ color: 'var(--text-secondary)' }}>{s.total}</strong>
                          </span>
                          <span style={{ fontSize: '12px', color: '#00ffc8' }}>
                            ✅ {s.completed}
                          </span>
                          <span style={{ fontSize: '12px', color: '#00d4ff' }}>
                            🔄 {s.inProgress}
                          </span>
                          <span style={{ fontSize: '12px', color: '#ffb347' }}>
                            ⏳ {s.pending}
                          </span>
                        </div>
                      </div>
                      <div className="progress-value">{s.pct}%</div>
                    </div>

                    <div className="progress-bar-track">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${s.pct}%`, background: getProgressColor(s.pct) }}
                      />
                    </div>

                    {s.total === 0 && (
                      <div className="progress-meta">
                        Belum ada assignment untuk subject ini
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
