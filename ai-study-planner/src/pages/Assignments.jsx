import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import {
  getAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  getSubjects,
  uploadAssignmentFile,
} from "../api/api";

const STATUS_OPTIONS = ["pending", "in_progress", "completed"];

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

function formatDate(str) {
  if (!str) return "-";
  return new Date(str).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toLocalDatetime(str) {
  if (!str) return "";
  const d = new Date(str);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const EMPTY_FORM = {
  title: "",
  description: "",
  deadline: "",
  estimatedHours: "",
  status: "pending",
  subjectId: "",
};

export default function Assignments() {
  const userId = parseInt(localStorage.getItem("userId"));
  const [assignments, setAssignments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [aRes, sRes] = await Promise.all([getAssignments(), getSubjects()]);
      setAssignments((aRes.data || []).filter((a) => a.userId === userId));
      setSubjects((sRes.data || []).filter((s) => s.userId === userId));
    } catch (err) {
      setError(
        "Gagal memuat data: " + (err.response?.data?.message || err.message),
      );
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      title: item.title || "",
      description: item.description || "",
      deadline: toLocalDatetime(item.deadline),
      estimatedHours: item.estimatedHours || "",
      status: item.status || "pending",
      subjectId: item.subjectId || "",
    });
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setFormError("");
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    if (!form.title.trim()) {
      setFormError("Judul wajib diisi.");
      return;
    }
    if (!form.subjectId) {
      setFormError("Subject wajib dipilih.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const payload = {
        userId,
        subjectId: parseInt(form.subjectId),
        title: form.title.trim(),
        description: form.description,
        deadline: form.deadline || null,
        estimatedHours: form.estimatedHours
          ? parseFloat(form.estimatedHours)
          : null,
        status: form.status,
      };
      if (editItem) {
        await updateAssignment(editItem.id, payload);
      } else {
        await createAssignment(payload);
      }
      await fetchAll();
      closeModal();
    } catch (err) {
      setFormError(
        "Gagal menyimpan: " + (err.response?.data?.message || err.message),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Hapus assignment ini?")) return;
    try {
      await deleteAssignment(id);
      await fetchAll();
    } catch (err) {
      setError(
        "Gagal menghapus: " + (err.response?.data?.message || err.message),
      );
    }
  };

  const handleComplete = async (item) => {
    try {
      await updateAssignment(item.id, { ...item, userId, status: "completed" });
      await fetchAll();
    } catch (err) {
      setError("Gagal update: " + (err.response?.data?.message || err.message));
    }
  };

  const getSubjectName = (id) =>
    subjects.find((s) => s.id === id)?.name || `Subject #${id}`;

  const filtered =
    filterStatus === "all"
      ? assignments
      : assignments.filter((a) => a.status === filterStatus);

  // ✅ FIX 3: ganti loadAssignments() → fetchAll()
  const handleUpload = async () => {
    if (!selectedAssignment || !selectedFile) {
      alert("Pilih file dulu");
      return;
    }
    try {
      setUploading(true);
      await uploadAssignmentFile(selectedAssignment.id, selectedFile);
      alert("File berhasil diupload");
      setSelectedFile(null);
      setSelectedAssignment(null);
      await fetchAll(); // ✅ FIX
    } catch (err) {
      console.error(err);
      alert("Gagal upload file");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Layout>
      <div className="page-enter">
        <div className="page-header">
          <div className="page-title">📋 Assignments</div>
          <div className="page-subtitle">
            Kelola semua tugas dan deadline kamu
          </div>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <div className="glass-card">
          <div className="section-header">
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {["all", ...STATUS_OPTIONS].map((s) => (
                <button
                  key={s}
                  className={`btn btn-sm ${filterStatus === s ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => setFilterStatus(s)}
                >
                  {s === "all"
                    ? "Semua"
                    : s === "pending"
                      ? "⏳ Pending"
                      : s === "in_progress"
                        ? "🔄 In Progress"
                        : "✅ Completed"}
                </button>
              ))}
            </div>
            <button className="btn btn-primary btn-sm" onClick={openAdd}>
              + Tambah
            </button>
          </div>
          {/* ✅ FIX 4: <tr> orphan dihapus */}

          {loading ? (
            <div className="loading-wrap">
              <div className="spinner"></div> Memuat...
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <div className="empty-title">Belum ada assignment</div>
              <div className="empty-text">Tambahkan tugas barumu di sini.</div>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Judul</th>
                    <th>Subject</th>
                    <th>Deadline</th>
                    <th>Est. Jam</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((a) => (
                    // ✅ FIX 2: onClick dipindah ke sini, pakai `a` bukan `task`
                    <tr
                      key={a.id}
                      onClick={() => setSelectedAssignment(a)}
                      style={{ cursor: "pointer" }}
                    >
                      <td>
                        <div style={{ fontWeight: 500 }}>
                          {a.title} {a.fileUrl && "📎"}
                        </div>
                        {a.description && (
                          <div
                            style={{
                              fontSize: "12px",
                              color: "var(--text-muted)",
                              marginTop: 2,
                            }}
                          >
                            {a.description.slice(0, 60)}
                            {a.description.length > 60 ? "..." : ""}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="chip">
                          {getSubjectName(a.subjectId)}
                        </span>
                      </td>
                      <td
                        style={{
                          fontSize: "13px",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {formatDate(a.deadline)}
                      </td>
                      <td
                        style={{
                          fontSize: "13px",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {a.estimatedHours ? `${a.estimatedHours} jam` : "-"}
                      </td>
                      <td>
                        <StatusBadge status={a.status} />
                      </td>
                      <td>
                        <div className="action-row">
                          {a.status !== "completed" && (
                            <button
                              className="btn btn-success btn-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleComplete(a);
                              }}
                              title="Tandai Selesai"
                            >
                              ✅
                            </button>
                          )}
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEdit(a);
                            }}
                          >
                            ✏️
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(a.id);
                            }}
                          >
                            🗑️
                          </button>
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

      {/* ✅ FIX 1: Modal detail dipindah ke dalam return */}
      {selectedAssignment && (
        <div className="modal-overlay">
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Detail Assignment</h2>
              <button
                className="modal-close"
                onClick={() => {
                  setSelectedAssignment(null);
                  setSelectedFile(null);
                }}
              >
                ✕
              </button>
            </div>

            <div className="assignment-detail">
              <h3>{selectedAssignment.title}</h3>
              <p>
                <strong>Description:</strong>{" "}
                {selectedAssignment.description || "-"}
              </p>
              <p>
                <strong>Deadline:</strong>{" "}
                {selectedAssignment.deadline
                  ? new Date(selectedAssignment.deadline).toLocaleString(
                      "id-ID",
                    )
                  : "-"}
              </p>
              <p>
                <strong>Status:</strong> {selectedAssignment.status}
              </p>

              <hr />

              <h4>Attachment</h4>
              {selectedAssignment.fileUrl ? (
                <div className="uploaded-file">
                  {selectedAssignment.fileType?.startsWith("image") ? (
                    <img
                      src={`http://localhost:8081${selectedAssignment.fileUrl}`}
                      alt={selectedAssignment.fileName}
                      className="attachment-preview"
                    />
                  ) : (
                    <div className="file-box">
                      📄 {selectedAssignment.fileName}
                    </div>
                  )}

                  <a
                    href={`http://localhost:8081${selectedAssignment.fileUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    Buka File
                  </a>
                </div>
              ) : (
                <p className="text-muted">Belum ada file.</p>
              )}

              <div className="upload-box">
                <input
                  type="file"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                />
                <button
                  className="btn btn-primary"
                  onClick={handleUpload}
                  disabled={uploading}
                >
                  {uploading ? "Uploading..." : "Upload File"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">
                {editItem ? "✏️ Edit Assignment" : "➕ Tambah Assignment"}
              </span>
              <button className="modal-close" onClick={closeModal}>
                ✕
              </button>
            </div>

            {formError && (
              <div className="alert alert-error">⚠️ {formError}</div>
            )}

            <div className="form-group">
              <label className="form-label">Judul Tugas *</label>
              <input
                className="form-input"
                name="title"
                placeholder="Tugas Backend"
                value={form.title}
                onChange={handleChange}
                autoFocus
              />
            </div>
            <div className="form-group">
              <label className="form-label">Deskripsi</label>
              <textarea
                className="form-textarea"
                name="description"
                placeholder="Deskripsi tugas..."
                value={form.description}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Subject *</label>
              <select
                className="form-select"
                name="subjectId"
                value={form.subjectId}
                onChange={handleChange}
              >
                <option value="">-- Pilih Subject --</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
              }}
            >
              <div className="form-group">
                <label className="form-label">Deadline</label>
                <input
                  className="form-input"
                  type="datetime-local"
                  name="deadline"
                  value={form.deadline}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Estimasi Jam</label>
                <input
                  className="form-input"
                  type="number"
                  name="estimatedHours"
                  placeholder="3"
                  min="0"
                  step="0.5"
                  value={form.estimatedHours}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="pending">⏳ Pending</option>
                <option value="in_progress">🔄 In Progress</option>
                <option value="completed">✅ Completed</option>
              </select>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal}>
                Batal
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <span
                      className="spinner"
                      style={{ width: 14, height: 14 }}
                    ></span>{" "}
                    Menyimpan...
                  </>
                ) : (
                  "Simpan"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
