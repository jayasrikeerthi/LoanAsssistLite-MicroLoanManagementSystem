const TASKS_KEY = "la_tasks";
const NOTIFICATIONS_KEY = "la_notifications";
function uid() {
  return window.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}
function getTasks() {
  const raw = localStorage.getItem(TASKS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getTasksByUser(userID) {
  return getTasks().filter((t) => t.assignedTo === userID);
}
function getPendingTasksByUser(userID) {
  return getTasksByUser(userID).filter((t) => t.status === "pending" || t.status === "in_progress");
}
function getOverdueTasks() {
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  return getTasks().filter((t) => t.status !== "completed" && t.dueDate < today);
}
function saveTask(data) {
  const task = { ...data, taskID: uid(), createdAt: (/* @__PURE__ */ new Date()).toISOString() };
  const list = getTasks();
  list.push(task);
  localStorage.setItem(TASKS_KEY, JSON.stringify(list));
  return task;
}
function updateTaskStatus(taskID, status) {
  const list = getTasks();
  const idx = list.findIndex((t) => t.taskID === taskID);
  if (idx === -1) return null;
  list[idx] = {
    ...list[idx],
    status,
    completedAt: status === "completed" ? (/* @__PURE__ */ new Date()).toISOString() : list[idx].completedAt
  };
  localStorage.setItem(TASKS_KEY, JSON.stringify(list));
  return list[idx];
}
function deleteTask(taskID) {
  const list = getTasks().filter((t) => t.taskID !== taskID);
  localStorage.setItem(TASKS_KEY, JSON.stringify(list));
  return true;
}
function getNotifications() {
  const raw = localStorage.getItem(NOTIFICATIONS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getNotificationsByUser(userID) {
  return getNotifications().filter((n) => n.userID === userID);
}
function getUnreadNotifications(userID) {
  return getNotificationsByUser(userID).filter((n) => n.status === "unread");
}
function pushNotification(data) {
  const notification = {
    ...data,
    notificationID: uid(),
    status: "unread",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  const list = getNotifications();
  list.push(notification);
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(list));
  return notification;
}
function markNotificationRead(notificationID) {
  const list = getNotifications();
  const idx = list.findIndex((n) => n.notificationID === notificationID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], status: "read", readAt: (/* @__PURE__ */ new Date()).toISOString() };
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(list));
  return list[idx];
}
function markAllRead(userID) {
  const list = getNotifications().map(
    (n) => n.userID === userID && n.status === "unread" ? { ...n, status: "read", readAt: (/* @__PURE__ */ new Date()).toISOString() } : n
  );
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(list));
}
function dismissNotification(notificationID) {
  const list = getNotifications();
  const idx = list.findIndex((n) => n.notificationID === notificationID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], status: "dismissed" };
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(list));
  return list[idx];
}
 
function deleteAllNotifications() {
  localStorage.removeItem(NOTIFICATIONS_KEY);
  return true;
}
 
function normalizeStatus(status) {
  if (status === undefined || status === null) return status;
  return String(status).trim().toLowerCase().replace(/\s+/g, "_");
}
 
function normalizeCategory(category) {
  if (!category) return "Application";
  const value = String(category).trim().toLowerCase();
  switch (value) {
    case "application":
      return "Application";
    case "payment":
      return "Payment";
    case "collection":
      return "Collection";
    default:
      return "Application";
  }
}
 
function normalizeTask(task) {
  return {
    ...task,
    taskID: task.taskID ?? (task.taskId != null ? String(task.taskId) : task.taskID),
    taskId: task.taskId ?? (task.taskID != null ? Number(task.taskID) : task.taskId),
    assignedTo: task.assignedTo != null ? String(task.assignedTo) : task.assignedTo,
    relatedEntityID: task.relatedEntityID ?? task.relatedEntityId,
    relatedEntityType: task.relatedEntityType ?? "Loan",
    status: normalizeStatus(task.status),
    dueDate: task.dueDate,
    createdAt: task.createdAt
  };
}
 
function normalizeNotification(notification) {
  return {
    ...notification,
    notificationID: notification.notificationID ?? (notification.notificationId != null ? String(notification.notificationId) : notification.notificationID),
    notificationId: notification.notificationId ?? (notification.notificationID != null ? Number(notification.notificationID) : notification.notificationId),
    userID: notification.userID != null ? String(notification.userID) : notification.userId,
    entityID: notification.entityID ?? notification.entityId,
    category: normalizeCategory(notification.category),
    status: normalizeStatus(notification.status),
    createdAt: notification.createdAt
  };
}
 
const BACKEND_TASKS_BASE = "/loanAssistLite/tasks";
const BACKEND_NOTIFICATIONS_BASE = "/loanAssistLite/notifications";
 
async function backendFetch(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${response.status} ${response.statusText}: ${body}`);
  }
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}
 
async function getTasksRemote() {
  try {
    const data = await backendFetch(`${BACKEND_TASKS_BASE}/all`);
    return Array.isArray(data)
      ? data.map(normalizeTask).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      : [];
  } catch {
    return [];
  }
}
 
async function getNotificationsRemote() {
  try {
    const data = await backendFetch(`${BACKEND_NOTIFICATIONS_BASE}/all`);
    return Array.isArray(data) ? data.map(normalizeNotification).reverse() : [];
  } catch {
    return [];
  }
}
 
async function getUnreadNotificationsRemote(userID) {
  const notifications = await getNotificationsRemote();
  return notifications.filter((n) => String(n.userID) === String(userID) && normalizeStatus(n.status) === "unread");
}
 
async function saveTaskRemote(data) {
  try {
    const body = {
      assignedTo: Number(data.assignedTo),
      relatedEntityId: data.relatedEntityID ? Number(data.relatedEntityID) : null,
      description: data.description,
      dueDate: data.dueDate,
      status: data.status ? String(data.status).toUpperCase() : "PENDING"
    };
    await backendFetch(`${BACKEND_TASKS_BASE}/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    return await getTasksRemote();
  } catch {
    return saveTask(data);
  }
}
 
function buildTaskDto(task, overrides = {}) {
  return {
    taskId: Number(task.taskId ?? task.taskID),
    assignedTo: Number(task.assignedTo),
    relatedEntityId: task.relatedEntityID ? Number(task.relatedEntityID) : null,
    description: task.description,
    dueDate: task.dueDate,
    status: String(overrides.status ?? task.status).toUpperCase()
  };
}
 
async function updateTaskStatusRemote(taskID, status) {
  const remoteTasks = await getTasksRemote().catch(() => []);
  const task = remoteTasks.find((t) => String(t.taskID) === String(taskID) || String(t.taskId) === String(taskID));
  if (!task || !task.taskId) {
    return updateTaskStatus(taskID, status);
  }
  try {
    const body = buildTaskDto(task, { status });
    await backendFetch(`${BACKEND_TASKS_BASE}/update/${task.taskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    return task;
  } catch {
    return updateTaskStatus(taskID, status);
  }
}
 
async function deleteTaskRemote(taskID) {
  const taskIdNumber = Number(taskID);
  if (!Number.isFinite(taskIdNumber)) return deleteTask(taskID);
  try {
    await backendFetch(`${BACKEND_TASKS_BASE}/delete/${taskIdNumber}`, { method: "DELETE" });
    return true;
  } catch {
    return deleteTask(taskID);
  }
}
 
async function pushNotificationRemote(data) {
  try {
    const body = {
      userId: Number(data.userID),
      entityId: data.entityID ? Number(data.entityID) : null,
      message: data.message,
      category: data.category,
      status: data.status ? String(data.status).toUpperCase() : "UNREAD",
      createdAt: data.createdAt || new Date().toISOString()
    };
    await backendFetch(`${BACKEND_NOTIFICATIONS_BASE}/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    return await getNotificationsRemote();
  } catch {
    return pushNotification(data);
  }
}
 
async function getNotificationByIdRemote(notificationID) {
  const id = Number(notificationID);
  if (!Number.isFinite(id)) return null;
  try {
    const notification = await backendFetch(`${BACKEND_NOTIFICATIONS_BASE}/${id}`);
    return normalizeNotification(notification);
  } catch {
    return getNotifications().find((n) => String(n.notificationID) === String(notificationID)) || null;
  }
}
 
async function updateNotificationRemote(notificationID, updates) {
  const existing = await getNotificationByIdRemote(notificationID);
  if (!existing) return null;
  const body = {
    notificationId: Number(existing.notificationId ?? existing.notificationID),
    userId: Number(existing.userID),
    entityId: existing.entityID ? Number(existing.entityID) : null,
    message: updates.message ?? existing.message,
    category: updates.category ?? existing.category,
    status: String(updates.status ?? existing.status).toUpperCase(),
    createdAt: existing.createdAt || new Date().toISOString()
  };
  try {
    await backendFetch(`${BACKEND_NOTIFICATIONS_BASE}/update/${body.notificationId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    return normalizeNotification({ ...existing, ...updates });
  } catch {
    if (updates.status && normalizeStatus(updates.status) === "dismissed") {
      return dismissNotification(notificationID);
    }
    if (updates.status && normalizeStatus(updates.status) === "read") {
      return markNotificationRead(notificationID);
    }
    return null;
  }
}
 
async function markNotificationReadRemote(notificationID) {
  return updateNotificationRemote(notificationID, { status: "READ" });
}
 
async function markAllNotificationsReadRemote(userID) {
  try {
    const allNotifications = await getNotificationsRemote();
    const unreadNotifications = allNotifications.filter(
      (n) => String(n.userID) === String(userID) && normalizeStatus(n.status) === "unread"
    );
    await Promise.all(
      unreadNotifications.map((notification) =>
        updateNotificationRemote(notification.notificationID, { status: "READ" })
      )
    );
    return true;
  } catch {
    markAllRead(userID);
    return false;
  }
}
 
async function dismissNotificationRemote(notificationID) {
  return updateNotificationRemote(notificationID, { status: "DISMISSED" });
}
 
async function deleteAllNotificationsRemote() {
  try {
    await backendFetch(`${BACKEND_NOTIFICATIONS_BASE}/all`, { method: "DELETE" });
    return true;
  } catch {
    return deleteAllNotifications();
  }
}
 
export {
  deleteTask,
  deleteTaskRemote,
  deleteAllNotifications,
  dismissNotification,
  dismissNotificationRemote,
  getNotifications,
  getNotificationsByUser,
  getNotificationsRemote,
  getOverdueTasks,
  getPendingTasksByUser,
  getTasks,
  getTasksByUser,
  getTasksRemote,
  getUnreadNotifications,
  getUnreadNotificationsRemote,
  markAllRead,
  markAllNotificationsReadRemote,
  markNotificationRead,
  markNotificationReadRemote,
  pushNotification,
  pushNotificationRemote,
  saveTask,
  saveTaskRemote,
  updateTaskStatus,
  updateTaskStatusRemote
};
 
 