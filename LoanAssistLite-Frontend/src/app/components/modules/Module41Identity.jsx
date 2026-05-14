import React, { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router"; 
import { Plus, MoreVertical, Search, ChevronLeft, ChevronRight } from "lucide-react"; // Icons for UI elements
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../ui/dialog";

// API service functions
import { getUsers, saveUser, updateUser, getAuditLogs  
              }  from "../../services/module41-identity.service"; 

const PAGE_SIZE = 10; // Pagination size constant
const ROLES = ["LoanOfficer", "Underwriter", "Collections", "Manager", "Admin", "Auditor", "Applicant"];
const AVAILABLE_ROLES = ["ALL", "ADMIN", "LOANOFFICER", "APPLICANT", "UNDERWRITER", "COLLECTIONS", "AUDITOR", "MANAGER"];
const STATUSES = ["ACTIVE", "INACTIVE", "SUSPENDED"];
const INITIAL_USER_FORM = { userId: "", name: "", role: "LoanOfficer", email: "", phone: "", password: "", status: "ACTIVE" };

const roleBadge = {
  Admin: "bg-purple-100 text-purple-700",
  LoanOfficer: "bg-blue-100 text-blue-700",
  Underwriter: "bg-indigo-100 text-indigo-700",
  Collections: "bg-orange-100 text-orange-700",
  Manager: "bg-green-100 text-green-700",
  Auditor: "bg-gray-100 text-gray-700",
  Applicant: "bg-yellow-100 text-yellow-700"
};

const statusBadge = {
  ACTIVE: "bg-green-100 text-green-700",
  INACTIVE: "bg-red-100 text-red-700",
  SUSPENDED: "bg-red-100 text-red-700",
  DEFAULT: "bg-gray-100 text-gray-700"
};

const actionBadge = {
  USER_CREATED: "bg-green-100 text-green-700 border border-green-200",
  USER_DELETED: "bg-red-100 text-red-700 border border-red-200",
  USER_UPDATED: "bg-amber-100 text-amber-700 border border-amber-200",
  USER_LOGIN: "bg-blue-100 text-blue-700 border border-blue-200",

  APPLICATION_CREATED: "bg-green-100 text-green-700 border border-green-200",
  APPLICATION_UPDATED: "bg-amber-100 text-amber-700 border border-amber-200",
  APPLICATION_DELETED: "bg-red-100 text-red-700 border border-red-200",
  APPLICATION_STATUS_UPDATED: "bg-blue-100 text-blue-700 border border-blue-200",

  APPLICANT_CREATED: "bg-green-100 text-green-700 border border-green-200",
  APPLICANT_UPDATED: "bg-amber-100 text-amber-700 border border-amber-200",
  APPLICANT_DELETED: "bg-red-100 text-red-700 border border-red-200",
  APPLICANT_STATUS_UPDATED: "bg-blue-100 text-blue-700 border border-blue-200",
  APPLICANT_KYC_VERIFIED: "bg-green-100 text-green-700 border border-green-200",

  KYC_DOCUMENT_UPLOADED: "bg-blue-100 text-blue-700 border border-blue-200",
  KYC_DOCUMENT_VERIFIED: "bg-green-100 text-green-700 border border-green-200",
  KYC_DOCUMENT_DELETED: "bg-red-100 text-red-700 border border-red-200",
  KYC_DOCUMENT_REJECTED: "bg-red-100 text-red-700 border border-red-200",

  UPDATE: "bg-amber-100 text-amber-700 border border-amber-200",
  DELETE: "bg-red-100 text-red-700 border border-red-200",
  CREATED: "bg-green-100 text-green-700 border border-green-200",
  CREATE: "bg-green-100 text-green-700 border border-green-200",
  DEFAULT: "bg-gray-100 text-gray-700"
};

function getAuditLogUserId(entry) {
  return entry.userId || entry.userID || entry.user_id || entry.auditUserId || entry.user?.userId || entry.user?.id || entry.user?.userID || "N/A";
}

function getAuditActionBadge(action) {
  const normalized = String(action || "").toUpperCase();
  
  // FAILED takes highest priority - always RED
  if (normalized.includes("FAILED")) {
    return "bg-red-100 text-red-700 border border-red-200";
  }
  
  // USER_LOGIN and USER_SIGNUP 
  if (normalized.includes("USER_LOGIN") || normalized.includes("USER_SIGNUP")) {
    return "bg-yellow-100 text-yellow-700 border border-yellow-200";
  }
  
  // KYC_DOCUMENT_UPLOADED - PURPLE
  if (normalized.includes("KYC_DOCUMENT_UPLOADED")) {
    return "bg-purple-100 text-purple-700 border border-purple-200";
  }
  
  // CREATE or CREATED - GREEN
  if (normalized.includes("CREATE")) {
    return "bg-green-100 text-green-700 border border-green-200";
  }
  
  // UPDATED - BLUE
  if (normalized.includes("UPDATED")) {
    return "bg-blue-100 text-blue-700 border border-blue-200";
  }
  
  // DELETED - RED
  if (normalized.includes("DELETED")) {
    return "bg-red-100 text-red-700 border border-red-200";
  }
  
  // Default - GRAY
  return "bg-gray-100 text-gray-700 border border-gray-200";
}

export function Module41Identity() {
  const location = useLocation(); // To know the current URL and read query parameters for tab selection
  const params = new URLSearchParams(location.search); // Read the "tab" query parameter to determine which tab to show (users or audit)
  const tabParam = params.get("tab") || "users"; // Default to "users" tab if not specified

  // State Management
  const [tab, setTab] = useState(tabParam);  // Controls which tab is active: "users" or "audit"
  const [users, setUsers] = useState([]); 
  const [logs, setLogs] = useState([]); 
  const [search, setSearch] = useState(""); 
  const [roleFilter, setRoleFilter] = useState("all"); 
  const [statusFilter, setStatusFilter] = useState("all"); 
  const [pageUsers, setPageUsers] = useState(1); 
  const [pageAudit, setPageAudit] = useState(1);
  const [openActionUserId, setOpenActionUserId] = useState(null);
  const [showForm, setShowForm] = useState(false);  
  const [editing, setEditing] = useState(null);   
  const [form, setForm] = useState(INITIAL_USER_FORM);

  // Sync tab with URL
  useEffect(() => {
    setTab(tabParam); 
  }, [tabParam]);

  // Initial Data Fetch
  useEffect(() => {  
    refresh(); 
  }, []); 

  // Reset pagination on filter change
  useEffect(() => {
    setPageUsers(1);
    setPageAudit(1);
  }, [search, roleFilter, statusFilter, tab]); 
  
  // Asynchronously fetches users and audit logs from the API in parallel, updates state, and handles errors by setting empty arrays.
  async function refresh() {  
    try {
      const [usersData, auditData] = await Promise.all([getUsers(), getAuditLogs()]); 
      setUsers(Array.isArray(usersData) ? usersData : []);  
      setLogs(Array.isArray(auditData) ? [...auditData].reverse() : []); 
    } catch (error) {
      console.error("Failed to load Identity data:", error);
      setUsers([]);
      setLogs([]);
    }
  }

  // Form Submission 
  async function handleSubmit(e) {
    e.preventDefault(); 
    try {
      if (editing) {  
        await updateUser(editing.userId, form); 
      } else {
        await saveUser(form); 
      }
      setShowForm(false); 
      setEditing(null); 
      setForm(INITIAL_USER_FORM);
      await refresh(); 
    } catch (error) {
      console.error("Failed to save user:", error);
      alert("Unable to save user.");
    }
  }

  function resetForm() {
    if (editing) {
      setForm({
        userId: editing.userId,
        name: editing.name,
        role: editing.role,
        email: editing.email,
        phone: editing.phone,
        password: "",
        status: editing.status
      });
    } else {
      setForm(INITIAL_USER_FORM);
    }
  }

 
  function openEdit(u) {
    setEditing(u);
    setForm({ 
        userId: u.userId, name: u.name, role: u.role, email: u.email, 
        phone: u.phone, password: "", status: u.status 
    });
    setShowForm(true); 
  }

  const filteredUsers = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    return users.filter((u) => {
      const normalizedUserId = String(u.userId || "").toLowerCase();
      const normalizedName = String(u.name || "").toLowerCase();
      const normalizedEmail = String(u.email || "").toLowerCase();
      const normalizedRole = String(u.role || "").toLowerCase();

      const searchMatch = !searchTerm ||
        normalizedUserId === searchTerm ||
        normalizedUserId.includes(searchTerm) ||
        normalizedName.includes(searchTerm) ||
        normalizedEmail.includes(searchTerm) ||
        normalizedRole.includes(searchTerm);

      const roleMatch = roleFilter === "all" || String(u.role || "").toUpperCase() === roleFilter;
      const statusMatch = statusFilter === "all" || String(u.status) === statusFilter;
      return searchMatch && roleMatch && statusMatch;
    });
  }, [users, search, roleFilter, statusFilter]);

  const usersPageData = filteredUsers.slice((pageUsers - 1) * PAGE_SIZE, pageUsers * PAGE_SIZE);

  const totalUsersPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));

  const auditPageData = logs.slice((pageAudit - 1) * PAGE_SIZE, pageAudit * PAGE_SIZE);

  const totalAuditPages = Math.max(1, Math.ceil(logs.length / PAGE_SIZE));
  
  return (
    <div className="p-8">
      {/* Header  */}
      <div className="flex items-center justify-between mb-6">
        <div> 
          <h1 className="text-3xl font-bold text-blue-700">Identity & Access Management</h1>
          <p className="text-gray-500 mt-1">Manage users, roles and immutable audit logs</p>
        </div>
        {tab === "users" && (
          <button 
            onClick={() => { setEditing(null); setForm(INITIAL_USER_FORM); setShowForm(true); }}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* User Form Dialog */}
      <Dialog
        open={showForm && tab === "users"}
        onOpenChange={(open) => {
          if (!open) {
            setShowForm(false);
            setEditing(null);
            setForm(INITIAL_USER_FORM);
          } else {
            setShowForm(true);
          }
        }}
      >
        <DialogContent className="w-full max-w-4xl rounded-[18px] border border-slate-200 bg-white p-6 shadow-[0_30px_80px_rgba(15,23,42,0.12)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold text-slate-900">
              {editing ? `Edit User: ${form.userId}` : "New User"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            {editing && (
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-slate-700 mb-1">User ID (Auto-generated)</label>
                <input
                  disabled
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-500 cursor-not-allowed"
                  value={form.userId}
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Name</label>
              <input
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
              <input
                required
                type="email"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Phone</label>
              <input
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={form.phone}

                // Allow only digits and limit to 10 characters for phone number input
                onChange={(e) => {
                  const value = e.target.value;
                  if (/^\d{0,10}$/.test(value)) {
                    setForm({ ...form, phone: value });
                  }
                }}
                placeholder="Enter 10 digit number"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
              <input
                required={!editing}
                type="password"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder={editing ? "Leave blank to keep current" : "Enter password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Role</label>
              <select
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Status</label>
              <select
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <DialogFooter className="md:col-span-3 gap-3 pt-4">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-900 transition hover:bg-slate-50"
              >
                Reset
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-3 text-base font-semibold text-white transition hover:bg-blue-700"
              >
                Save
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Users Tab View */}
      {tab === "users" && (
        <>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-3 mb-4"> {/* Search and Filter Container */}
            <div className="flex items-center gap-3"> {/* Search input and filters */}
              <div className="flex items-center gap-2 border border-gray-400 rounded-lg px-3 py-2 w-60 md:w-72"> 
                <Search className="w-4 h-4 text-gray-700" /> 
                <input 
                  placeholder="Search users..." 
                  className="w-full text-base font-normal text-slate-900 outline-none placeholder:text-slate-400" 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)} 
                />
              </div>

              <div className="ml-auto flex items-center gap-3">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="border border-gray-400 rounded-lg px-3 py-2 text-sm font-semibold text-gray-700"
                >
                  <option value="all">All Roles</option>
                  {AVAILABLE_ROLES.filter((role) => role !== "ALL").map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>

                <select 
                  value={statusFilter} 
                  onChange={(e) => setStatusFilter(e.target.value)} 
                  className="border border-gray-400 rounded-lg px-3 py-2 text-sm font-semibold text-gray-700"
                >
                  <option value="all">All statuses</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                </select>
              </div>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-blue-600 text-white">
                <tr>
                  {["UserId", "Name", "Email", "Phone", "Role", "Status", "Actions"].map(h => (
                    <th key={h} className="px-4 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">


                {usersPageData.map((u) => (
                  <tr key={u.userId} className="hover:bg-blue-100"> 
                    <td className="px-4 py-3 font-medium text-xs text-gray-900">{u.userId}</td>
                    <td className="px-4 py-3 font-bold text-gray-900">{u.name}</td>
                    <td className="px-4 py-3 font-medium text-gray-600">{u.email}</td>
                    <td className="px-4 py-3 font-medium text-gray-600">{u.phone}</td>
                    <td className="px-4 py-3"> 
                         <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${roleBadge[u.role]}`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3"> 
                         <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${statusBadge[String(u.status || "").toUpperCase()] || statusBadge.DEFAULT}`}>{u.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="relative inline-flex">
                        <button
                          type="button"
                          onClick={() => setOpenActionUserId((current) => current === u.userId ? null : u.userId)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                          aria-label="Open actions menu"
                        >
                          <MoreVertical className="w-5 h-5" />
                        </button>
                        {openActionUserId === u.userId && (
                          <div className="absolute right-0 top-full mt-2 w-36 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg z-20">
                            <button
                              type="button"
                              onClick={() => {
                                openEdit(u);
                                setOpenActionUserId(null);
                              }}
                              className="w-full px-4 py-3 text-left text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                              Update
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No users found</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-3 flex items-center justify-between text-sm text-gray-600">
            <span>Showing {usersPageData.length} of {filteredUsers.length}</span> 
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setPageUsers(p => Math.max(1, p - 1))} 
                disabled={pageUsers === 1}
                className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> 
              </button>
              <span>Page {pageUsers} / {totalUsersPages}</span>
              <button 
                onClick={() => setPageUsers(p => Math.min(totalUsersPages, p + 1))} 
                disabled={pageUsers >= totalUsersPages}
                className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}

  {/* Audit Logs Tab View */}
  {tab === "audit" && (
  <>
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <table className="w-full text-left">
        <thead className="bg-blue-600 text-white">
          <tr>
            {/* Added Log ID to the header list */}
            {["Log ID", "Timestamp", "User Id", "Action", "Resource", "Details"].map(h => (
              <th key={h} className="px-4 py-3 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {/* Slices the audit logs for the current page. */}
         {auditPageData.map((l) => (
           <tr key={l.id || l.auditID || l.auditId} className="hover:bg-blue-100">
              {/* 1. Audit Log ID - Try common variations */}
              <td className="px-4 py-2 font-medium text-sm text-gray-700">
                {l.id || l.auditID || l.auditId}
              </td>
            
              <td className="px-4 py-2 font-medium text-sm text-gray-700 whitespace-nowrap">  
                {new Date(l.timestamp).toLocaleString()}
              </td>
            
              {/* 2. User ID - Check for userId vs userID vs user_id */}
              <td className="px-4 py-2 text-gray-700 font-medium text-sm">
                {getAuditLogUserId(l)}
              </td>
    
              <td className="px-4 py-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${getAuditActionBadge(l.action)}`}>
                    {String(l.action || "").replace(/_/g, ' ').toUpperCase()}
                  </span>
              </td>

              <td className="px-4 py-2 font-medium text-gray-600">{l.resource}</td>
              <td className="px-4 py-2 font-medium text-gray-500 truncate max-w-xs" title={l.details}>
                {l.details}
              </td>
            </tr>
          ))}
          {logs.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                No audit entries yet
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
    
    {/* Pagination (Note: colSpan updated to 6 if needed in any potential footer rows) */}
    <div className="mt-3 flex items-center justify-between text-sm text-gray-600">
      <span>Showing {auditPageData.length} of {logs.length}</span>
      <div className="flex items-center gap-2">
        <button 
          onClick={() => setPageAudit(p => Math.max(1, p - 1))} 
          disabled={pageAudit === 1}
          className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span>Page {pageAudit} / {totalAuditPages}</span>
        <button 
          onClick={() => setPageAudit(p => Math.min(totalAuditPages, p + 1))} 
          disabled={pageAudit >= totalAuditPages}
          className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  </>
  )}
</div>
  );
}