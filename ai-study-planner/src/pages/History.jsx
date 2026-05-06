import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getAssignments, getSubjects } from '../api/api';

function formatDate(str) {
  if (!str) return '-';
  return new Date(str).toLocaleDateString('id-ID', {
    day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
}

export default function History() {
  const userId = parseInt(localStorage.getItem('userId'));
  const [history, setHistory] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [aRes, sRes] = await Promise.all([getAssignments(), getSubjects()]);
      const completed = (aRes.data || []).filter(
        a => a.userId === userId && (a.status === 'completed' || a.status === 'done')
      );
      const sorted = [...completed].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      setHistory(sorted);
      setSubjects((sRes.data || []).filter(s => s.userId === userId));
    } catch (err) {
      setError('Gagal memuat history: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const getSubjectName = (id) => subjects.find(s => s.id === id)?.name || `Subject #${id}`;

  return (
    <Layout>
      <div className="page-enter">
        <div className="page-header">
          <div className="page-title">🕐 Riwayat Tugas</div>
          <div className="page-subtitle">Semua tugas yang telah kamu selesaikan</div>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        {loading ? (
          <div className="loading-wrap"><div className="spinner"></div> Memuat...</div>
        ) : history.length === 0 ? (
          <div className="glass-card">
            <div className="empty-state">
              <div className="empty-icon">🎯</div>
              <div className="empty-title">Belum ada tugas selesai</div>
              <div className="empty-text">
                Selesaikan assignmentmu dan riwayat akan muncul di sini.
              </div>
            </div>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                background: 'var(--success-dim)',
                border: '1px solid rgba(0,255,200,0.25)',
                borderRadius: '20px',
                padding: '5px 14px',
                fontSize: '13px',
                color: 'var(--success)',
                fontWeight: 600,
              }}>
                ✅ {history.length} Tugas Selesai
              </div>
            </div>

            <div className="glass-card">
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Judul Tugas</th>
                      <th>Subject</th>
                      <th>Deskripsi</th>
                      <th>Deadline</th>
                      <th>Diselesaikan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((a, i) => (
                      <tr key={a.id} className="history-row">
                        <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{i + 1}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{
                              width: 28, height: 28,
                              background: 'var(--success-dim)',
                              border: '1px solid rgba(0,255,200,0.2)',
                              borderRadius: '8px',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '14px', flexShrink: 0,
                            }}>✅</span>
                            <span style={{ fontWeight: 500 }}>{a.title}</span>
                          </div>
                        </td>
                        <td>
                          <span className="chip" style={{ color: 'var(--primary)', borderColor: 'rgba(0,212,255,0.2)' }}>
                            {getSubjectName(a.subjectId)}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: '13px', maxWidth: '200px' }}>
                          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {a.description || '-'}
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                          {formatDate(a.deadline)}
                        </td>
                        <td style={{ color: 'var(--success)', fontSize: '13px' }}>
                          {formatDate(a.updatedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
