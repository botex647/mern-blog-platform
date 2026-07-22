import axios from "axios";

const API = axios.create({
  baseURL: "/api",
});

// ─── Attach JWT token to every request automatically ─────────
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Auth ─────────────────────────────────────────────────────
export const registerUser  = (data) => API.post("/auth/register", data);
export const loginUser     = (data) => API.post("/auth/login", data);
export const getMe         = ()     => API.get("/auth/me");

// ─── Posts ────────────────────────────────────────────────────
export const createPost    = (data)       => API.post("/posts", data);
export const getAllPosts    = ()           => API.get("/posts");
export const getUserPosts  = (userId)     => API.get(`/posts/user/${userId}`);
export const getPostById   = (id)         => API.get(`/posts/${id}`);
export const updatePost    = (id, data)   => API.put(`/posts/${id}`, data);
export const deletePost    = (id)         => API.delete(`/posts/${id}`);
export const likePost      = (id)         => API.put(`/posts/${id}/like`);

// ─── Follow ───────────────────────────────────────────────────
export const toggleFollow  = (userId)     => API.post(`/follow/${userId}`);
export const getFollowers  = (userId)     => API.get(`/follow/${userId}/followers`);
export const getFollowing  = (userId)     => API.get(`/follow/${userId}/following`);

// ─── Todos ────────────────────────────────────────────────────
export const createTodo    = (data)       => API.post("/todos", data);
export const getTodos      = ()           => API.get("/todos");
export const updateTodo    = (id, data)   => API.put(`/todos/${id}`, data);
export const deleteTodo    = (id)         => API.delete(`/todos/${id}`);

// ─── AI ───────────────────────────────────────────────────────
export const generateContent  = (data)   => API.post("/ai/generate", data);
export const suggestTitles    = (data)   => API.post("/ai/suggest-titles", data);

export default API;
