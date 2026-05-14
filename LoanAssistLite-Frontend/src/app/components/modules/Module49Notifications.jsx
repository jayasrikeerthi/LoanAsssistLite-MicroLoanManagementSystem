import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useLocation } from "react-router";
import { Plus, Bell, CheckSquare, CheckCheck, X, Clock, AlertCircle, MoreVertical } from "lucide-react";
import {
  getTasksRemote,
  saveTaskRemote,
  updateTaskStatusRemote,
  deleteTaskRemote,
  getNotificationsRemote,
  pushNotificationRemote,
  markNotificationReadRemote,
  markAllNotificationsReadRemote,
  dismissNotificationRemote,
  getUnreadNotificationsRemote
} from "../../services/module49-notifications.service";
import { getSession } from "../../auth";
const priorityBadge = {
  low: "bg-gray-100 text-gray-600",
  medium: "bg-yellow-100 text-yellow-700",
  high: "bg-red-100 text-red-700"
};
const taskStatusBadge = {
  pending: "bg-blue-100 text-blue-700",
  in_progress: "bg-orange-100 text-orange-700",
  completed: "bg-green-100 text-green-700",
  overdue: "bg-red-100 text-red-700"
};
const catBadge = {
  Application: "bg-blue-100 text-blue-700",
  Payment: "bg-green-100 text-green-700",
  Collection: "bg-red-100 text-red-700",
  System: "bg-gray-100 text-gray-700",
  KYC: "bg-purple-100 text-purple-700",
  Approval: "bg-blue-100 text-blue-700"
};
function Module49Notifications() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const tabParam = params.get("tab") || "tasks";
  
  const session = getSession();
  const currentUserID = session?.userId ?? session?.userID ?? null;
  const [tab, setTab] = useState(tabParam);
  
  useEffect(() => {
    const allowedTabs = ["tasks", "notifications"];
    setTab(allowedTabs.includes(tabParam) ? tabParam : "tasks");
  }, [tabParam]);
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [openTaskActionId, setOpenTaskActionId] = useState(null);
  const [openNotificationActionId, setOpenNotificationActionId] = useState(null);
  const [tForm, setTForm] = useState({ assignedTo: "", description: "", dueDate: "", priority: "medium", relatedEntityID: "", relatedEntityType: "Loan" });
  const [nForm, setNForm] = useState({ userID: "", message: "", category: "System", entityID: "" });
  useEffect(() => {
    refresh();
  }, []);
  async function refresh() {
    const loadedTasks = await getTasksRemote();
    const loadedNotifications = await getNotificationsRemote();
    setTasks(loadedTasks);
    setNotifications(
      currentUserID != null
        ? loadedNotifications.filter((n) => String(n.userID) === String(currentUserID))
        : loadedNotifications
    );
    setUnread(loadedNotifications.filter((n) => normalizeStatus(n.status) === "unread").length);
  }
  async function handleTaskSubmit(e) {
    e.preventDefault();
    await saveTaskRemote({ ...tForm, status: "pending" });
    setTForm({ assignedTo: "", description: "", dueDate: "", priority: "medium", relatedEntityID: "", relatedEntityType: "Loan" });
    setShowForm(false);
    await refresh();
  }
  async function handleNotificationSubmit(e) {
    e.preventDefault();
    await pushNotificationRemote(nForm);
    setNForm({ userID: "", message: "", category: "System", entityID: "" });
    setShowForm(false);
    await refresh();
  }

  function isOverdue(task) {
    if (!task || task.status === "completed") return false;
    const dueDate = task.dueDate ? new Date(task.dueDate) : null;
    if (!dueDate || Number.isNaN(dueDate.getTime())) return false;
    return dueDate.getTime() < Date.now();
  }

  async function updateTaskStatus(taskID, status) {
    await updateTaskStatusRemote(taskID, status);
    await refresh();
  }

  async function deleteTask(taskID) {
    await deleteTaskRemote(taskID);
    await refresh();
  }

  async function markAsRead(notificationID) {
    await markNotificationReadRemote(notificationID);
    await refresh();
  }

  async function dismissNotification(notificationID) {
    await dismissNotificationRemote(notificationID);
    await refresh();
  }
  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notifications & Tasks</h1>
          <p className="text-gray-500 mt-1">Workflow task management and system notification centre</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
          >
            <Plus className="w-4 h-4" />
            New
          </button>
        </div>
      </div>      {showForm && tab === "tasks" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">New Task</h2>
          <form onSubmit={handleTaskSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Assigned To (User ID)</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={tForm.assignedTo}
                onChange={(e) => setTForm({ ...tForm, assignedTo: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={tForm.priority}
                onChange={(e) => setTForm({ ...tForm, priority: e.target.value })}
              >
                {["low", "medium", "high"].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input
                required
                type="date"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={tForm.dueDate}
                onChange={(e) => setTForm({ ...tForm, dueDate: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Related Entity Type</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="Loan / Application / Applicant"
                value={tForm.relatedEntityType}
                onChange={(e) => setTForm({ ...tForm, relatedEntityType: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Related Entity ID</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={tForm.relatedEntityID}
                onChange={(e) => setTForm({ ...tForm, relatedEntityID: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={tForm.description}
                onChange={(e) => setTForm({ ...tForm, description: e.target.value })}
              />
            </div>
            <div className="flex gap-2 col-span-full">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                Create Task
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {showForm && tab === "notifications" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">New Notification</h2>
          <form onSubmit={handleNotificationSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">User ID</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={nForm.userID}
                onChange={(e) => setNForm({ ...nForm, userID: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={nForm.category}
                onChange={(e) => setNForm({ ...nForm, category: e.target.value })}
              >
                {["System", "Application", "Payment", "Collection", "KYC", "Approval"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="col-span-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                rows={3}
                value={nForm.message}
                onChange={(e) => setNForm({ ...nForm, message: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Entity ID</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={nForm.entityID}
                onChange={(e) => setNForm({ ...nForm, entityID: e.target.value })}
              />
            </div>
            <div className="flex gap-2 col-span-full">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                Send Notification
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex">
            <button
              onClick={() => setTab("tasks")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                tab === "tasks"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Tasks ({tasks.length})
            </button>
            <button
              onClick={() => setTab("notifications")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                tab === "notifications"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Notifications ({notifications.length})
            </button>
          </nav>
        </div>

        <div className="p-6">
          {tab === "tasks" && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Task</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Assigned To</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Priority</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Due Date</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.taskID} className="border-b border-gray-100">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium text-gray-900">{task.description}</p>
                          {task.relatedEntityType && task.relatedEntityID && (
                            <p className="text-sm text-gray-500">
                              {task.relatedEntityType}: {task.relatedEntityID}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-700">{task.assignedTo}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 text-xs rounded-full ${priorityBadge[task.priority]}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-700">
                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}
                        {isOverdue(task) && <AlertCircle className="w-4 h-4 text-red-500 inline ml-1" />}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 text-xs rounded-full ${taskStatusBadge[task.status]}`}>
                          {task.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="relative inline-flex justify-end">
                          <button
                            onClick={() => setOpenTaskActionId((curr) => curr === task.taskID ? null : task.taskID)}
                            className="p-2 rounded-md text-gray-600 hover:bg-gray-100"
                            title="Actions"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {openTaskActionId === task.taskID && (
                            <div className="absolute right-0 z-20 mt-1 w-32 rounded-md border border-gray-200 bg-white shadow-lg">
                              {task.status !== "completed" && (
                                <button
                                  onClick={() => {
                                    updateTaskStatus(task.taskID, "completed");
                                    setOpenTaskActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-green-700 hover:bg-green-50 hover:text-green-900"
                                >
                                  Complete
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  deleteTask(task.taskID);
                                  setOpenTaskActionId(null);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-100"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "notifications" && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Message</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Category</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Date</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Read</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {notifications.map((notification) => (
                    <tr key={notification.notificationID} className="border-b border-gray-100">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium text-gray-900">{notification.message}</p>
                          {notification.entityID && (
                            <p className="text-sm text-gray-500">Entity: {notification.entityID}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 text-xs rounded-full ${catBadge[notification.category]}`}>
                          {notification.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-700">
                        {new Date(notification.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        {notification.status === "read" ? (
                          <CheckCheck className="w-4 h-4 text-green-500" />
                        ) : (
                          <Bell className="w-4 h-4 text-gray-400" />
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="relative inline-flex justify-end">
                          <button
                            onClick={() => setOpenNotificationActionId((curr) => curr === notification.notificationID ? null : notification.notificationID)}
                            className="p-2 rounded-md text-gray-600 hover:bg-gray-100"
                            title="Actions"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {openNotificationActionId === notification.notificationID && (
                            <div className="absolute right-0 z-20 mt-1 w-36 rounded-md border border-gray-200 bg-white shadow-lg">
                              {notification.status !== "read" && (
                                <button
                                  onClick={() => {
                                    markAsRead(notification.notificationID);
                                    setOpenNotificationActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-blue-700 hover:bg-blue-50 hover:text-blue-900"
                                >
                                  Mark Read
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  dismissNotification(notification.notificationID);
                                  setOpenNotificationActionId(null);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-100"
                              >
                                Dismiss
                              </button>
                            </div>
                          )}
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
    </div>
  );
}
export {
  Module49Notifications
};
