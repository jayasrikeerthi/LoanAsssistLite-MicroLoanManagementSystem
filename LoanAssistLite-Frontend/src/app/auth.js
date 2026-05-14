import { redirect } from "react-router";
const SESSION_STORAGE_KEY = "loanassist_session";
const DEFAULT_SESSION_MINUTES = 30;
const USERS_STORAGE_KEY = "loanassist_users";
function getRegisteredUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function isEmailRegistered(email) {
  return getRegisteredUsers().some((u) => u.email.toLowerCase() === email.toLowerCase());
}
function registerUser(email, password, name, role) {
  if (isEmailRegistered(email)) {
    return { success: false, error: "An account with this email already exists." };
  }
  const users = getRegisteredUsers();
  users.push({ email, password, name, role });
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  return { success: true };
}
function validateLogin(email, password) {
  return getRegisteredUsers().find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  ) ?? null;
}
function saveSession(session, timeoutMinutes = DEFAULT_SESSION_MINUTES) {
  const stored = {
    ...session,
    expiresAt: Date.now() + timeoutMinutes * 6e4
  };
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(stored));
}
function getSession() {
  const raw = localStorage.getItem(SESSION_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const session = JSON.parse(raw);
    if (!session || typeof session.expiresAt !== "number" || !session.role) {
      logout();
      return null;
    }
    if (Date.now() > session.expiresAt) {
      logout();
      return null;
    }
    return session;
  } catch {
    logout();
    return null;
  }
}
function isAuthenticated() {
  return getSession() !== null;
}
function logout() {
  localStorage.removeItem(SESSION_STORAGE_KEY);
}
function loginUser(name, role, email = null) {
  const session = {
    id: window.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2),
    name,
    role
  };
  if (email) {
    session.email = email;
  }
  saveSession(session);
  return getSession();
}
function redirectIfAuthenticated() {
  const session = getSession();
  if (!session) {
    return null;
  }
  return redirect(session.role === "applicant" ? "/applicant" : "/");
}
function createAuthLoader(allowedRoles) {
  return () => {
    const session = getSession();
    if (!session) {
      return redirect("/login");
    }
    if (allowedRoles && !allowedRoles.includes(session.role)) {
      return redirect(session.role === "applicant" ? "/applicant" : "/");
    }
    return null;
  };
}
export {
  createAuthLoader,
  getRegisteredUsers,
  getSession,
  isAuthenticated,
  isEmailRegistered,
  loginUser,
  logout,
  redirectIfAuthenticated,
  registerUser,
  validateLogin
};
