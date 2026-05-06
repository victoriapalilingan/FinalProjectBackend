import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getSubjects, createSubject, updateSubject, deleteSubject } from '../api/api';

export default function Subjects() {
  const userId = parseInt(localStorage.getItem('userId'));
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => { fetchSubjects(); }, []);

  const fetchSubjects = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getSubjects();
      const filtered = (res.data || []).filter(s => s.userId === userId);
      setSubjects(filtered);
    } catch (err) {
      setError('Gagal memuat subjects: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setEditItem(null);
    setForm({ name: '' });
    setFormError('');
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({ name: item.name });
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setFormError(''); };

  const handleSave = async () => {
    if (!form.name.trim()) { setFormError('Nama subject wajib diisi.'); return; }
    setSaving(true);
    setFormError('');
    try {
      if (editItem) {
        await updateSubject(editItem.id, { userId, name: form.name.trim() });
      } else {
        await createSubject({ userId, name: form.name.trim() });
      }
      await fetchSubjects();
      closeModal();
    } catch (err) {
      setFormError('Gagal menyimpan: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus subject ini?')) return;
    try {
      await deleteSubject(id);
      await fetchSubjects();
    } catch (err) {
      setError('Gagal menghapus: ' + (err.response?.data?.message || err.message));
    }
  };

  function formatDate(str) {
    if (!str) return '-';
    return new Date(str).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  return (
    <Layout>
      <div className="page-enter">
        <div className="page-header">
          <div className="page-title">📚 Subjects</div>
          <div className="page-subtitle">Kelola mata kuliah yang kamu pelajari</div>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <div className="glass-card">
          <div className="section-header">
            <span className="section-title">Daftar Mata Kuliah</span>
            <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Tambah Subject</button>
          </div>

          {loading ? (
            <div className="loading-wrap"><div className="spinner"></div> Memuat...</div>
          ) : subjects.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📚</div>
              <div className="empty-title">Belum ada mata kuliah</div>
              <div className="empty-text">Klik "Tambah Subject" untuk mulai menambahkan.</div>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Nama Mata Kuliah</th>
                    <th>Dibuat</th>
                    <th>Diperbarui</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((s, i) => (
                    <tr key={s.id}>
                      <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{i + 1}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: 32, height: 32,
                            background: 'linear-gradient(135deg, var(--primary-dim), var(--secondary-dim))',
                            border: '1px solid var(--glass-border)',
                            borderRadius: '8px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '16px', flexShrink: 0,
                          }}>📖</div>
                          <span style={{ fontWeight: 500 }}>{s.name}</span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{formatDate(s.createdAt)}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{formatDate(s.updatedAt)}</td>
                      <td>
                        <div className="action-row">
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>✏️ Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editItem ? '✏️ Edit Subject' : '➕ Tambah Subject'}</span>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>

            {formError && <div className="alert alert-error">⚠️ {formError}</div>}

            <div className="form-group">
              <label className="form-label">Nama Mata Kuliah</label>
              <input
                className="form-input"
                type="text"
                placeholder="Contoh: Pemrograman Web"
                value={form.name}
                onChange={e => setForm({ name: e.target.value })}
                autoFocus
              />
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal}>Batal</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? <><span className="spinner" style={{ width: 14, height: 14 }}></span> Menyimpan...</> : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
