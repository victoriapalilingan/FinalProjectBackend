import axios from "axios";

const BASE_URL = "http://localhost:8081/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Auth
export const register = (data) => api.post("/auth/register", data);
export const login = (data) => api.post("/auth/login", data);
export const authTest = () => api.get("/auth/test");

// Subjects
export const getSubjects = () => api.get("/subjects");
export const getSubjectById = (id) => api.get(`/subjects/${id}`);
export const createSubject = (data) => api.post("/subjects", data);
export const updateSubject = (id, data) => api.put(`/subjects/${id}`, data);
export const deleteSubject = (id) => api.delete(`/subjects/${id}`);

// Assignments
export const getAssignments = () => api.get("/assignments");
export const getAssignmentById = (id) => api.get(`/assignments/${id}`);
export const createAssignment = (data) => api.post("/assignments", data);
export const updateAssignment = (id, data) =>
  api.put(`/assignments/${id}`, data);
export const deleteAssignment = (id) => api.delete(`/assignments/${id}`);
export const uploadAssignmentFile = (id, file) => {
  const formData = new FormData();
  formData.append("file", file);

  return axios.post(`${BASE_URL}/assignments/${id}/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// Dashboard
export const getDashboardSummary = (userId) =>
  api.get(`/dashboard/summary/${userId}`);

// AI
export const sendAIChat = (data) => api.post("/ai/chat", data);
export const getHeatmap = (userId) => {
  return axios.get(`${BASE_URL}/dashboard/heatmap/${userId}`);
};
export const generateStudyPlan = (userId) => {
  return axios.post(`${BASE_URL}/ai/study-plan`, {
    userId,
    question: "Generate study plan",
  });
};

export default api;
