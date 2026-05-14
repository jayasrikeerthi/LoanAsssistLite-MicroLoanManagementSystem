const API_BASE_URL = import.meta.env.VITE_IAM_API_BASE || "/loanAssistLite";

async function handleResponse(response) {
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`API error ${response.status}: ${response.statusText} ${body}`);
  }
  const json = await response.json();
  return json.data ?? json;
}

async function getUsers() {
  const response = await fetch(`${API_BASE_URL}/users/all`, {
    method: "GET",
    headers: { "Content-Type": "application/json" }
  });
  return await handleResponse(response);
}

async function getUserById(userID) {
  const response = await fetch(`${API_BASE_URL}/users/${userID}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" }
  });
  return await handleResponse(response);
}

async function getUsersByRole(role) {
  const response = await fetch(`${API_BASE_URL}/users/role/${encodeURIComponent(role)}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" }
  });
  return await handleResponse(response);
}

async function saveUser(data) {
  const response = await fetch(`${API_BASE_URL}/users/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return await handleResponse(response);
}

async function updateUser(userID, patch) {
  const response = await fetch(`${API_BASE_URL}/users/update/${userID}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch)
  });
  return await handleResponse(response);
}

async function deleteUser(userID) {
  const response = await fetch(`${API_BASE_URL}/users/delete/${userID}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" }
  });
  return await handleResponse(response);
}

async function getAuditLogs() {
  const response = await fetch(`${API_BASE_URL}/AuditLog/all`, {
    method: "GET",
    headers: { "Content-Type": "application/json" }
  });
  return await handleResponse(response);
}

async function getAuditLogsByUser(userID) {
  const response = await fetch(`${API_BASE_URL}/AuditLog/userId/${userID}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" }
  });
  return await handleResponse(response);
}

async function getAuditLogsByResource(resource) {
  const response = await fetch(`${API_BASE_URL}/AuditLog/action/${encodeURIComponent(resource)}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" }
  });
  return await handleResponse(response);
}

async function addAuditLog(data) {
  try {
    const response = await fetch(`${API_BASE_URL}/AuditLog/new`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Failed to save audit log:", error);
    return null;
  }
}

export {
  addAuditLog,
  deleteUser,
  getAuditLogs,
  getAuditLogsByResource,
  getAuditLogsByUser,
  getUserById,
  getUsers,
  getUsersByRole,
  saveUser,
  updateUser
};
