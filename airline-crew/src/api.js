export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
const API_ROOT = "/api";
const USER_STORAGE_KEY = "aircrew-users";

const initialUsers = [
  { id: 1, name: "Admin", email: "admin@airline.com", password: "admin123", role: "Admin" },
];

function loadUserStorage() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : initialUsers;
  } catch {
    return initialUsers;
  }
}

function saveUserStorage(users) {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // ignore storage failures
  }
}

export async function apiFetch(path, options = {}) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const baseUrl = API_BASE_URL.replace(/\/$/, "");
  const url = `${baseUrl}${API_ROOT}${normalizedPath}`;
  return fetch(url, options);
}

export function loginOffline(email, password) {
  const users = loadUserStorage();
  const user = users.find((item) => item.email === email && item.password === password);
  if (!user) {
    throw new Error("Invalid email or password.");
  }

  return { name: user.name, email: user.email, role: user.role };
}

export function signupOffline(name, email, password) {
  const users = loadUserStorage();
  const existing = users.find((item) => item.email === email);

  if (existing) {
    throw new Error("An account with this email already exists.");
  }

  const newUser = { id: users.length + 1, name, email, password, role: "Admin" };
  const nextUsers = [...users, newUser];
  saveUserStorage(nextUsers);

  return { name: newUser.name, email: newUser.email, role: newUser.role };
}
