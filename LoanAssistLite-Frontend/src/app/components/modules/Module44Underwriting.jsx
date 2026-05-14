import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { Plus, CheckCircle, XCircle, AlertTriangle, ClipboardList, Search, ChevronLeft, ChevronRight, AlertCircle, MoreVertical } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  fetchAllUnderwritingChecklists,
  createUnderwritingChecklist,
  updateUnderwritingChecklist,
  deleteUnderwritingChecklist,
  fetchAllDecisions,
  createDecision,
  updateDecision,
  deleteDecision,
  fetchAllExceptions,
  createException,
  updateExceptionStatus,
  deleteException,
  checklistStatusToFrontend,
  checklistStatusToBackend,
  exceptionStatusToFrontend,
  exceptionStatusToBackend
} from "../../services/module44-underwriting-api.service";
import { fetchAllApplicationsFromAPI } from "../../services/module42-applicant-api.service";
const PAGE_SIZE = 10;
const decBadge = {
  Approve: "bg-green-100 text-green-700",
  APPROVE: "bg-green-100 text-green-700",
  Approved: "bg-green-100 text-green-700",
  APPROVED: "bg-green-100 text-green-700",
  Decline: "bg-red-100 text-red-700",
  DECLINE: "bg-red-100 text-red-700",
  Rejected: "bg-red-100 text-red-700",
  REJECTED: "bg-red-100 text-red-700",
  Refer: "bg-yellow-100 text-yellow-700",
  REFER: "bg-yellow-100 text-yellow-700",
  Pending: "bg-yellow-100 text-yellow-700",
  PENDING: "bg-yellow-100 text-yellow-700"
};
const exBadge = { open: "bg-red-100 text-red-700", resolved: "bg-green-100 text-green-700", escalated: "bg-orange-100 text-orange-700", closed: "bg-gray-100 text-gray-600" };
const clBadge = { pending: "bg-yellow-100 text-yellow-700", pass: "bg-green-100 text-green-700", fail: "bg-red-100 text-red-700", na: "bg-gray-100 text-gray-500" };
function Module44Underwriting() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const tabParam = params.get("tab") || "checklist";
  
  const [tab, setTab] = useState(tabParam);
  const [checklists, setChecklists] = useState([]);
  const [decisions, setDecisions] = useState([]);
  const [exceptions, setExceptions] = useState([]);
  const [applications, setApplications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [checklistStatus, setChecklistStatus] = useState("all");
  const [exceptionStatus, setExceptionStatus] = useState("all");
  const [pageChecklist, setPageChecklist] = useState(1);
  const [pageDecisions, setPageDecisions] = useState(1);
  const [pageExceptions, setPageExceptions] = useState(1);
  const [openChecklistActionId, setOpenChecklistActionId] = useState(null);
  const [openDecisionActionId, setOpenDecisionActionId] = useState(null);
  const [openExceptionActionId, setOpenExceptionActionId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [decForm, setDecForm] = useState({ applicationID: "", decisionBy: "current-user", decisionType: "Approve", conditions: "", notes: "" });
  const [exForm, setExForm] = useState({ applicationID: "", reason: "", raisedBy: "current-user", assignedTo: "", status: "open" });  const [selectedItem, setSelectedItem] = useState(null);
  const [checklistDialogOpen, setChecklistDialogOpen] = useState(false);
  const [decisionDialogOpen, setDecisionDialogOpen] = useState(false);
  const [exceptionDialogOpen, setExceptionDialogOpen] = useState(false);
  const [updateChecklistDialogOpen, setUpdateChecklistDialogOpen] = useState(false);
  const [updateDecisionDialogOpen, setUpdateDecisionDialogOpen] = useState(false);
  const [updateExceptionDialogOpen, setUpdateExceptionDialogOpen] = useState(false);  const [clForm, setClForm] = useState({ applicationID: "", item: "", notes: "" });
  
  useEffect(() => {
    const allowedTabs = ["checklist", "decisions", "exceptions"];
    setTab(allowedTabs.includes(tabParam) ? tabParam : "checklist");
  }, [tabParam]);
  
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    setPageChecklist(1);
    setPageDecisions(1);
    setPageExceptions(1);
  }, [search, checklistStatus, exceptionStatus, tab]);
  
  async function refresh() {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch all underwriting data from backend
      const underwritingData = await fetchAllUnderwritingChecklists();
      console.log("Underwriting data:", underwritingData);
      
      // Transform aggregated backend data into flat arrays
      const flatChecklists = [];
      underwritingData.forEach((item) => {
        if (item.underwritingChecklist && Array.isArray(item.underwritingChecklist)) {
          item.underwritingChecklist.forEach((cl) => {
            flatChecklists.push({
              checklistID: cl.checklistId,
              applicationID: cl.applicationId,
              item: cl.item,
              status: checklistStatusToFrontend(cl.status),
              reviewedBy: cl.reviewedBy,
              reviewedAt: cl.reviewedAt,
              notes: cl.notes
            });
          });
        }
      });
      
      const allDecisions = await fetchAllDecisions();
      const transformedDecisions = (allDecisions || []).map((d, idx) => {
        const decision = d?.decision || d;
        return {
          decisionID: decision?.decisionId ?? d?.decisionId ?? `decision-${idx}`,
          applicationID: decision?.applicationId ?? d?.application?.applicationId ?? "—",
          decisionType: decision?.decisionType ?? d?.overallStatus ?? "Refer",
          decisionBy: decision?.decisionBy ?? "—",
          notes: decision?.notes ?? "",
          conditions: decision?.conditions ?? "",
          decisionDate: decision?.decisionDate ?? null
        };
      });
      
      const allExceptions = await fetchAllExceptions();
      const transformedExceptions = (allExceptions || []).map((e) => ({
        exceptionID: e.exceptionId,
        applicationID: e.applicationId ?? e.exceptionCode ?? "—",
        reason: e.reason ?? e.exceptionMessage ?? "—",
        raisedBy: e.raisedBy ?? e.sourceService ?? "—",
        status: exceptionStatusToFrontend(e.status ?? "OPEN"),
        raisedAt: e.raisedAt ?? e.createdAt ?? null,
        resolutionNotes: e.resolutionNotes,
        assignedTo: e.assignedTo ?? "—"
      }));
      
      const allApps = await fetchAllApplicationsFromAPI();
      console.log("Fetched applications:", allApps);
      const transformedAppsFromAPI = (allApps || []).map((a) => {
        const app = a.application || a;
        const applicant = a.applicant || a.applicantDetails || {};
        const product = a.product || a.productDetails || {};
        return {
          applicationID: app.applicationId || app.id || app.applicationID,
          applicantName: applicant.applicantName || applicant.name || applicant.fullName || applicant.applicantFullName || "N/A",
          nationalID: applicant.nationalId || applicant.nationalID || applicant.idNumber || applicant.id || "N/A",
          contactInfo: applicant.contactInfo || applicant.contactNumber || applicant.phoneNumber || applicant.phone || "N/A",
          dateOfBirth: applicant.dateOfBirth || applicant.dob || applicant.birthDate || "N/A",
          requestedAmount: app.requestedAmount || app.loanAmount || app.amount || 0,
          status: app.status || app.applicationStatus || "N/A",
          purpose: app.loanPurpose || app.purpose || app.loanType || "N/A",
          productName: product.productName || product.name || product.product || app.productName || app.product || "N/A",
          productID: product.productId || product.id || product.productID || product.code || app.productId || app.productID || "N/A",
          interestRate: product.interestRateAnnual || product.interestRate || product.rate || product.interest || app.interestRate || app.rate || "N/A",
          term: app.termMonths || app.term || app.loanTerm || app.duration || "N/A"
        };
      });
      
      const transformedAppsFromUnderwriting = underwritingData.map((item) => {
        const app = item.application || {};
        const applicant = item.applicant || app.applicant || {};
        const product = item.product || app.product || {};
        return {
          applicationID: app.applicationId || app.id || app.applicationID,
          applicantName: applicant.applicantName || applicant.name || applicant.fullName || applicant.applicantFullName || "N/A",
          nationalID: applicant.nationalId || applicant.nationalID || applicant.idNumber || applicant.id || "N/A",
          contactInfo: applicant.contactInfo || applicant.contactNumber || applicant.phoneNumber || applicant.phone || "N/A",
          dateOfBirth: applicant.dateOfBirth || applicant.dob || applicant.birthDate || "N/A",
          requestedAmount: app.requestedAmount || app.loanAmount || app.amount || 0,
          status: app.status || app.applicationStatus || "N/A",
          purpose: app.loanPurpose || app.purpose || app.loanType || "N/A",
          productName: product.productName || product.name || product.product || app.productName || app.product || "N/A",
          productID: product.productId || product.id || product.productID || product.code || app.productId || app.productID || "N/A",
          interestRate: product.interestRateAnnual || product.interestRate || product.rate || product.interest || app.interestRate || app.rate || "N/A",
          term: app.termMonths || app.term || app.loanTerm || app.duration || "N/A"
        };
      });
      
      // Merge applications from API and underwriting, remove duplicates
      const allTransformedApps = [...transformedAppsFromAPI, ...transformedAppsFromUnderwriting];
      const uniqueApps = allTransformedApps.filter((app, index, self) => 
        index === self.findIndex(a => a.applicationID === app.applicationID)
      );
      
      console.log("Transformed applications:", uniqueApps);
      
      setChecklists(flatChecklists);
      setDecisions(transformedDecisions);
      setExceptions(transformedExceptions);
      setApplications(uniqueApps);
    } catch (err) {
      console.error("Error refreshing underwriting data:", err);
      setError(err.message || "Failed to load underwriting data");
    } finally {
      setLoading(false);
    }
  }
  function getApplicantName(appID) {
    const app = applications.find((a) => a.applicationID === appID);
    if (!app) return appID;
    const amount = app.requestedAmount ? app.requestedAmount.toLocaleString() : "0";
    return `${app.applicantName} - ${app.productName} (${appID} - $${amount})`;
  }

  function getApplicationDetails(appID) {
    return applications.find((a) => a.applicationID === appID) || {
      applicationID: appID,
      applicantName: 'N/A',
      nationalID: 'N/A',
      contactInfo: 'N/A',
      dateOfBirth: 'N/A',
      requestedAmount: 0,
      status: 'N/A',
      purpose: 'N/A',
      productName: 'N/A',
      productID: 'N/A',
      interestRate: 'N/A',
      term: 'N/A'
    };
  }

  const openChecklistDialog = (item) => {
    setSelectedItem(item);
    setChecklistDialogOpen(true);
  };

  const openDecisionDialog = (item) => {
    setSelectedItem(item);
    setDecisionDialogOpen(true);
  };

  const openExceptionDialog = (item) => {
    setSelectedItem(item);
    setExceptionDialogOpen(true);
  };
  
  async function handleSaveChecklist(e) {
    e.preventDefault();
    try {
      if (editingId?.type === "checklist") {
        await updateUnderwritingChecklist(editingId.id, { ...clForm });
      } else {
        await createUnderwritingChecklist({
          ...clForm,
          status: "pending",
          reviewedBy: null,
          reviewedAt: null
        });
      }
      setShowForm(false);
      setEditingId(null);
      setClForm({ applicationID: "", item: "", notes: "" });
      await refresh();
    } catch (err) {
      setError("Failed to save checklist item");
    }
  }
  
  async function handleSaveDecision(e) {
    e.preventDefault();
    try {
      if (editingId?.type === "decision") {
        await updateDecision(editingId.id, { ...decForm });
      } else {
        await createDecision(decForm);
      }
      setShowForm(false);
      setEditingId(null);
      setDecForm({ applicationID: "", decisionBy: "current-user", decisionType: "Approve", conditions: "", notes: "" });
      await refresh();
    } catch (err) {
      setError("Failed to save decision");
    }
  }
  
  async function handleSaveException(e) {
    e.preventDefault();
    try {
      if (editingId?.type === "exception") {
        await updateExceptionStatus(editingId.id, {
          reason: exForm.reason,
          exceptionCode: exForm.applicationID && String(exForm.applicationID).startsWith("APP-") ? exForm.applicationID : `APP-${exForm.applicationID ?? "NA"}`,
          assignedTo: exForm.assignedTo,
          status: exForm.status,
          raisedBy: exForm.raisedBy
        });
      } else {
        await createException({ ...exForm, status: "open" });
      }
      setShowForm(false);
      setUpdateExceptionDialogOpen(false);
      setEditingId(null);
      setExForm({ applicationID: "", reason: "", raisedBy: "current-user", assignedTo: "", status: "open" });
      await refresh();
    } catch (err) {
      setError("Failed to save exception");
    }
  }
  
  async function handleUpdateChecklist(checklistID, newStatus) {
    try {
      const checklist = checklists.find((c) => c.checklistID === checklistID);
      if (!checklist) return;
      await updateUnderwritingChecklist(checklistID, {
        ...checklist,
        status: newStatus,
        reviewedBy: 522,
        reviewedAt: new Date().toISOString()
      });
      await refresh();
    } catch (err) {
      setError("Failed to update checklist");
    }
  }

  function handleEditChecklist(item) {
    setClForm({ applicationID: item.applicationID ?? "", item: item.item ?? "", notes: item.notes ?? "" });
    setEditingId({ type: "checklist", id: item.checklistID });
    setUpdateChecklistDialogOpen(true);
    setOpenChecklistActionId(null);
  }

  async function handleDeleteChecklist(checklistID) {
    if (!window.confirm("Delete this checklist item?")) return;
    try {
      await deleteUnderwritingChecklist(checklistID);
      setOpenChecklistActionId(null);
      await refresh();
    } catch (err) {
      setError("Failed to delete checklist");
    }
  }

  function handleEditDecision(item) {
    setDecForm({ applicationID: item.applicationID ?? "", decisionBy: item.decisionBy ?? "current-user", decisionType: item.decisionType ?? "Approve", conditions: item.conditions ?? "", notes: item.notes ?? "" });
    setEditingId({ type: "decision", id: item.decisionID });
    setUpdateDecisionDialogOpen(true);
    setOpenDecisionActionId(null);
  }

  async function handleDeleteDecision(decisionID) {
    if (!window.confirm("Delete this decision?")) return;
    try {
      await deleteDecision(decisionID);
      setOpenDecisionActionId(null);
      await refresh();
    } catch (err) {
      setError("Failed to delete decision");
    }
  }
  
  async function handleUpdateException(exceptionID, newStatus) {
    try {
      const exception = exceptions.find((e) => e.exceptionID === exceptionID);
      if (!exception) return;
      await updateExceptionStatus(exceptionID, {
        ...exception,
        status: newStatus,
        resolutionNotes: "Resolved by underwriter"
      });
      await refresh();
    } catch (err) {
      setError("Failed to update exception");
    }
  }

  function handleEditException(item) {
    setExForm({ applicationID: item.applicationID ?? "", reason: item.reason ?? "", raisedBy: item.raisedBy ?? "current-user", assignedTo: item.assignedTo ?? "", status: item.status ?? "open" });
    setEditingId({ type: "exception", id: item.exceptionID });
    setShowForm(false);
    setUpdateExceptionDialogOpen(true);
    setOpenExceptionActionId(null);
  }

  async function handleDeleteException(exceptionID) {
    if (!window.confirm("Delete this exception?")) return;
    try {
      await deleteException(exceptionID);
      setOpenExceptionActionId(null);
      await refresh();
    } catch (err) {
      setError("Failed to delete exception");
    }
  }
  const q = search.toLowerCase();
  const filteredChecklists = checklists.filter((c) => [c.applicationID, c.item, c.status, c.reviewedBy || "", c.notes || ""].some((value) => String(value).toLowerCase().includes(q)));
  const filteredDecisions = decisions.filter((d) => [d.applicationID, d.decisionType, d.decisionBy, d.conditions || "", d.notes || ""].some((value) => String(value).toLowerCase().includes(q)));
  const filteredExceptions = exceptions.filter((ex) => [ex.applicationID, ex.reason, ex.raisedBy, ex.assignedTo || "", ex.status].some((value) => String(value).toLowerCase().includes(q)));
  const checklistRows = filteredChecklists.filter((c) => checklistStatus === "all" || c.status === checklistStatus);
  const checklistPageData = checklistRows.slice((pageChecklist - 1) * PAGE_SIZE, pageChecklist * PAGE_SIZE);
  const totalChecklistPages = Math.max(1, Math.ceil(checklistRows.length / PAGE_SIZE));
  const decisionsPageData = filteredDecisions.slice((pageDecisions - 1) * PAGE_SIZE, pageDecisions * PAGE_SIZE);
  const totalDecisionsPages = Math.max(1, Math.ceil(filteredDecisions.length / PAGE_SIZE));
  const exceptionRows = filteredExceptions.filter((ex) => exceptionStatus === "all" || ex.status === exceptionStatus);
  const exceptionsPageData = exceptionRows.slice((pageExceptions - 1) * PAGE_SIZE, pageExceptions * PAGE_SIZE);
  const totalExceptionsPages = Math.max(1, Math.ceil(exceptionRows.length / PAGE_SIZE));
  return (
    <div className="p-8">
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-900">Error</p>
            <p className="text-sm text-red-700">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-xs text-red-600 hover:text-red-800 mt-2"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {loading && (
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-800 text-sm">
          Loading underwriting data...
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-blue-700">Application Workflow & Underwriting</h1>
          <p className="text-gray-500 mt-1">Checklists, credit decisions and exception management</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Checklist Items", value: checklists.length, color: "blue" },
          { label: "Decisions Made", value: decisions.length, color: "green" },
          { label: "Open Exceptions", value: exceptions.filter((e) => e.status === "open").length, color: "red" },
          { label: "Approvals", value: decisions.filter((d) => d.decisionType === "Approve").length, color: "green" }
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <Dialog open={showForm && tab === "checklist"} onOpenChange={(open) => {
    if (!open) {
      setShowForm(false);
      setEditingId(null);
      setClForm({ applicationID: "", item: "", notes: "" });
    }
  }}>
        <DialogContent className="w-full max-w-[700px] max-h-[92vh] rounded-[12px] border border-slate-200 bg-white p-8 shadow-[0_30px_80px_rgba(15,23,42,0.12)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-3xl font-semibold text-slate-900">
              {editingId?.type === "checklist" ? "Update Checklist Item" : "Add Checklist Item"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveChecklist} className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Application</label>
              <select
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={clForm.applicationID}
                onChange={(e) => setClForm({ ...clForm, applicationID: e.target.value })}
              >
                <option value="">Select...</option>
                {applications.map((a) => (
                  <option key={a.applicationID} value={a.applicationID}>
                    {getApplicantName(a.applicationID)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Checklist Item</label>
              <input
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="e.g. Income verified"
                value={clForm.item}
                onChange={(e) => setClForm({ ...clForm, item: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Notes</label>
              <input
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={clForm.notes}
                onChange={(e) => setClForm({ ...clForm, notes: e.target.value })}
              />
            </div>
            <DialogFooter className="sm:col-span-2 flex justify-end gap-3 pt-2">
              <button type="submit" className="rounded-xl bg-blue-600 px-5 py-3 text-base font-semibold text-white transition hover:bg-blue-700">
                {editingId?.type === "checklist" ? "Update" : "Save"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showForm && tab === "decisions"} onOpenChange={(open) => {
    if (!open) {
      setShowForm(false);
      setEditingId(null);
      setDecForm({ applicationID: "", decisionType: "", conditions: "", notes: "" });
    }
  }}>
        <DialogContent className="w-full max-w-[700px] max-h-[92vh] rounded-[12px] border border-slate-200 bg-white p-8 shadow-[0_30px_80px_rgba(15,23,42,0.12)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-3xl font-semibold text-slate-900">
              {editingId?.type === "decision" ? "Update Decision" : "Make Decision"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveDecision} className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Application</label>
              <select
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={decForm.applicationID}
                onChange={(e) => setDecForm({ ...decForm, applicationID: e.target.value })}
              >
                <option value="">Select...</option>
                {applications.map((a) => (
                  <option key={a.applicationID} value={a.applicationID}>
                    {getApplicantName(a.applicationID)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Decision</label>
              <select
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={decForm.decisionType}
                onChange={(e) => setDecForm({ ...decForm, decisionType: e.target.value })}
              >
                {["Approve", "Decline", "Refer"].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Conditions</label>
              <input
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={decForm.conditions}
                onChange={(e) => setDecForm({ ...decForm, conditions: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Notes</label>
              <input
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={decForm.notes}
                onChange={(e) => setDecForm({ ...decForm, notes: e.target.value })}
              />
            </div>
            <DialogFooter className="sm:col-span-2 flex justify-end gap-3 pt-2">
              <button type="submit" className="rounded-xl bg-blue-600 px-5 py-3 text-base font-semibold text-white transition hover:bg-blue-700">
                {editingId?.type === "decision" ? "Update" : "Submit"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showForm && tab === "exceptions"} onOpenChange={(open) => {
    if (!open) {
      setShowForm(false);
      setEditingId(null);
      setExForm({ applicationID: "", reason: "", raisedBy: "current-user", assignedTo: "", status: "open" });
    }
  }}>
        <DialogContent className="w-full max-w-[700px] max-h-[92vh] rounded-[12px] border border-slate-200 bg-white p-8 shadow-[0_30px_80px_rgba(15,23,42,0.12)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-3xl font-semibold text-slate-900">
              {editingId?.type === "exception" ? "Update Exception" : "Raise Exception"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveException} className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Application</label>
              <select
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={exForm.applicationID}
                onChange={(e) => setExForm({ ...exForm, applicationID: e.target.value })}
              >
                <option value="">Select...</option>
                {applications.map((a) => (
                  <option key={a.applicationID} value={a.applicationID}>
                    {getApplicantName(a.applicationID)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Reason</label>
              <input
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={exForm.reason}
                onChange={(e) => setExForm({ ...exForm, reason: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Assigned To (userID)</label>
              <input
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={exForm.assignedTo}
                onChange={(e) => setExForm({ ...exForm, assignedTo: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Status</label>
              <select
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={exForm.status}
                onChange={(e) => setExForm({ ...exForm, status: e.target.value })}
              >
                <option value="open">Open</option>
                <option value="resolved">Resolved</option>
                <option value="escalated">Escalated</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <DialogFooter className="sm:col-span-2 flex justify-end gap-3 pt-2">
              <button type="submit" className="rounded-xl bg-blue-600 px-5 py-3 text-base font-semibold text-white transition hover:bg-blue-700">
                {editingId?.type === "exception" ? "Update" : "Raise"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-visible">
        <div className="border-b border-gray-200">
          <nav className="flex">
            <div className="px-6 py-3 text-sm font-medium border-b-2 border-blue-500 text-blue-600">
              {tab === "checklist" && `Checklists (${checklists.length})`}
              {tab === "decisions" && `Decisions (${decisions.length})`}
              {tab === "exceptions" && `Exceptions (${exceptions.length})`}
            </div>
          </nav>
        </div>

        <div className="p-6">
          {tab === "checklist" && (
            <div className="space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                <div className="relative w-full lg:w-[32rem] flex-none">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search checklists..."
                    className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-1.5 text-lg text-black placeholder:text-black/70"
                  />
                </div>
                <div className="flex items-center gap-2 lg:ml-auto">
                  <select
                    value={checklistStatus}
                    onChange={(e) => setChecklistStatus(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-medium"
                  >
                    <option value="all">All statuses</option>
                    <option value="pending">Pending</option>
                    <option value="pass">Pass</option>
                    <option value="fail">Fail</option>
                    <option value="na">N/A</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-100">
                  <thead className="bg-blue-600 text-white">
                    <tr>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Application</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Item</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Status</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Notes</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {checklistPageData.map((c) => (
                      <tr key={c.checklistID} className="hover:bg-blue-50">
                        <td className="px-4 py-3 text-gray-700">
                          {getApplicantName(c.applicationID)}
                        </td>
                        <td className="px-4 py-3 font-medium text-gray-900">{c.item}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${clBadge[c.status]}`}>
                            {checklistStatusToFrontend(c.status)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-700">{c.notes || "—"}</td>
                        <td className="px-4 py-3">
                          <div className="relative inline-flex justify-end">
                            <button
                              onClick={() => setOpenChecklistActionId((curr) => curr === c.checklistID ? null : c.checklistID)}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                              title="Actions"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {openChecklistActionId === c.checklistID && (
                              <div className="absolute right-0 z-20 mt-1 w-32 rounded-xl border border-gray-200 bg-white shadow-lg">
                                <button
                                  onClick={() => {
                                    openChecklistDialog(c);
                                    setOpenChecklistActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  View
                                </button>
                                <button
                                  onClick={() => {
                                    handleEditChecklist(c);
                                    setOpenChecklistActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  Update
                                </button>
                                <button
                                  onClick={() => {
                                    handleDeleteChecklist(c.checklistID);
                                    setOpenChecklistActionId(null);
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

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Page {pageChecklist} / {totalChecklistPages}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPageChecklist((p) => Math.max(1, p - 1))}
                    disabled={pageChecklist <= 1}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPageChecklist((p) => Math.min(totalChecklistPages, p + 1))}
                    disabled={pageChecklist >= totalChecklistPages}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === "decisions" && (
            <div className="space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                <div className="relative w-full lg:w-[32rem] flex-none">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search decisions..."
                    className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-1.5 text-base text-black placeholder:text-gray-500"
                  />
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-100">
                  <thead className="bg-blue-600 text-white">
                    <tr>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Application</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Decision</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Decision By</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Date</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Conditions</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {decisionsPageData.map((d) => (
                      <tr key={d.decisionID} className="hover:bg-blue-50">
                        <td className="px-4 py-3 text-gray-700">
                          {getApplicantName(d.applicationID)}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${decBadge[d.decisionType]}`}>
                            {d.decisionType}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-700">{d.decisionBy}</td>
                        <td className="px-4 py-3 text-gray-700">
                          {new Date(d.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-gray-700">{d.conditions || "—"}</td>
                        <td className="px-4 py-3">
                          <div className="relative inline-flex justify-end">
                            <button
                              onClick={() => setOpenDecisionActionId((curr) => curr === d.decisionID ? null : d.decisionID)}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                              title="Actions"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {openDecisionActionId === d.decisionID && (
                              <div className="absolute right-0 z-20 mt-1 w-32 rounded-xl border border-gray-200 bg-white shadow-lg">
                                <button
                                  onClick={() => {
                                    openDecisionDialog(d);
                                    setOpenDecisionActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  View
                                </button>
                                <button
                                  onClick={() => {
                                    handleEditDecision(d);
                                    setOpenDecisionActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  Update
                                </button>
                                <button
                                  onClick={() => {
                                    handleDeleteDecision(d.decisionID);
                                    setOpenDecisionActionId(null);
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

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Page {pageDecisions} / {totalDecisionsPages}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPageDecisions((p) => Math.max(1, p - 1))}
                    disabled={pageDecisions <= 1}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPageDecisions((p) => Math.min(totalDecisionsPages, p + 1))}
                    disabled={pageDecisions >= totalDecisionsPages}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === "exceptions" && (
            <div className="space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                <div className="relative w-full lg:w-[32rem] flex-none">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search exceptions..."
                    className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-1.5 text-base text-black placeholder:text-gray-500"
                  />
                </div>
                <div className="flex items-center gap-2 lg:ml-auto">
                  <select
                    value={exceptionStatus}
                    onChange={(e) => setExceptionStatus(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-2 text-sm font-medium"
                  >
                    <option value="all">All statuses</option>
                    <option value="open">Open</option>
                    <option value="resolved">Resolved</option>
                    <option value="escalated">Escalated</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-100">
                  <thead className="bg-blue-600 text-white">
                    <tr>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Application</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Reason</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Raised By</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Assigned To</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Status</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {exceptionsPageData.map((ex) => (
                      <tr key={ex.exceptionID} className="hover:bg-blue-50">
                        <td className="px-4 py-3 text-gray-700">
                          {getApplicantName(ex.applicationID)}
                        </td>
                        <td className="px-4 py-3 font-medium text-gray-900">{ex.reason}</td>
                        <td className="px-4 py-3 text-gray-700">{ex.raisedBy}</td>
                        <td className="px-4 py-3 text-gray-700">{ex.assignedTo || "—"}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${exBadge[ex.status]}`}>
                            {exceptionStatusToFrontend(ex.status)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="relative inline-flex justify-end">
                            <button
                              onClick={() => setOpenExceptionActionId((curr) => curr === ex.exceptionID ? null : ex.exceptionID)}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                              title="Actions"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {openExceptionActionId === ex.exceptionID && (
                              <div className="absolute right-0 z-20 mt-1 min-w-[10rem] rounded-xl border border-gray-200 bg-white shadow-lg">
                                <button
                                  onClick={() => {
                                    handleEditException(ex);
                                    setOpenExceptionActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  Update
                                </button>
                                <button
                                  onClick={() => {
                                    handleUpdateException(ex.exceptionID, "resolved");
                                    setOpenExceptionActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-green-700 hover:bg-green-50 hover:text-green-900"
                                >
                                  Resolve
                                </button>
                                <button
                                  onClick={() => {
                                    handleDeleteException(ex.exceptionID);
                                    setOpenExceptionActionId(null);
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

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Page {pageExceptions} / {totalExceptionsPages}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPageExceptions((p) => Math.max(1, p - 1))}
                    disabled={pageExceptions <= 1}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPageExceptions((p) => Math.min(totalExceptionsPages, p + 1))}
                    disabled={pageExceptions >= totalExceptionsPages}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
<Dialog open={checklistDialogOpen} onOpenChange={setChecklistDialogOpen}>
  {/* 1. Changed max-width to 7xl for a proper dashboard feel.
    2. Added flex-col and h-full to manage internal scrolling better.
  */}
  <DialogContent className="w-[95vw] max-w-7xl sm:max-w-none h-[90vh] flex flex-col p-0 overflow-hidden">
    <DialogHeader className="p-6 border-b">
      <DialogTitle className="text-2xl">Checklist Details</DialogTitle>
      <DialogDescription>
        Application and Checklist Information
      </DialogDescription>
    </DialogHeader>

    {/* 3. Main Scrollable Container 
      4. Responsive Padding: p-4 on mobile, p-8 on desktop
    */}
    <div className="flex-1 overflow-y-auto p-4 md:p-8">
      <div className="space-y-8">
        
        {/* 5. TOP ROW GRID: 
           - Mobile: 1 col 
           - Tablet (md): 2 cols
           - Desktop (lg): 3 cols 
        */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Application Details */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 shadow-sm min-h-[22rem]">
            <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-600"></span> {/* Fixed w-200 to w-3 */}
              Application Details
            </h3>
            <div className="space-y-4 text-sm text-blue-900">
              <div>
                <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Application ID</p>
                <p className="mt-1 text-base font-bold">{selectedItem?.applicationID || 'N/A'}</p>
              </div>
              <div className="border-t border-blue-200 pt-3">
                <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Status</p>
                <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.status || 'N/A'}</p>
              </div>
              <div className="border-t border-blue-200 pt-3">
                <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Requested Amount</p>
                <p className="mt-1 text-3xl font-extrabold text-blue-900">
                  ${getApplicationDetails(selectedItem?.applicationID)?.requestedAmount?.toLocaleString() || '0'}
                </p>
              </div>
              <div className="border-t border-blue-200 pt-3">
                <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Term (Months)</p>
                <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.term || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Applicant Details */}
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-6 shadow-sm min-h-[22rem]">
            <h3 className="text-lg font-bold text-purple-900 mb-4 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-purple-600"></span>
              Applicant Details
            </h3>
            <div className="space-y-4 text-sm text-purple-900">
              <div>
                <p className="text-xs font-semibold text-purple-600 uppercase tracking-wider">Full Name</p>
                <p className="mt-1 text-base font-bold">{getApplicationDetails(selectedItem?.applicationID)?.applicantName || 'N/A'}</p>
              </div>
              <div className="border-t border-purple-200 pt-3">
                <p className="text-xs font-semibold text-purple-600 uppercase tracking-wider">National ID</p>
                <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.nationalID || 'N/A'}</p>
              </div>
              <div className="border-t border-purple-200 pt-3">
                <p className="text-xs font-semibold text-purple-600 uppercase tracking-wider">Date of Birth</p>
                <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.dateOfBirth || 'N/A'}</p>
              </div>
              <div className="border-t border-purple-200 pt-3">
                <p className="text-xs font-semibold text-purple-600 uppercase tracking-wider">Contact Info</p>
                <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.contactInfo || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Checklist Details */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-6 shadow-sm min-h-[22rem] md:col-span-2 lg:col-span-1">
            <h3 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-green-600"></span>
              Checklist Details
            </h3>
            <div className="space-y-4 text-sm text-green-900">
              <div>
                <p className="text-xs font-semibold text-green-600 uppercase tracking-wider">Item</p>
                <p className="mt-1 font-semibold">{selectedItem?.item || 'N/A'}</p>
              </div>
              <div className="border-t border-green-200 pt-3">
                <p className="text-xs font-semibold text-green-600 uppercase tracking-wider">Status</p>
                <div className="mt-2">
                  <span className={`inline-flex px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${clBadge[selectedItem?.status]}`}>
                    {checklistStatusToFrontend(selectedItem?.status)}
                  </span>
                </div>
              </div>
              <div className="border-t border-green-200 pt-3">
                <p className="text-xs font-semibold text-green-600 uppercase tracking-wider">Notes</p>
                <p className="mt-1 font-medium leading-relaxed italic break-words">{selectedItem?.notes || 'No notes available.'}</p>
              </div>
              <div className="border-t border-green-200 pt-3">
                <p className="text-xs font-semibold text-green-600 uppercase tracking-wider">Reviewed By</p>
                <p className="mt-1 font-semibold">User ID: {selectedItem?.reviewedBy || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 6. BOTTOM ROW GRID: 2 Columns on XL screens 
        */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 shadow-sm min-h-[20rem]">
            <h3 className="text-lg font-bold text-orange-900 mb-4 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-orange-600"></span>
              Product Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-orange-900">
              <div>
                <p className="text-xs font-semibold text-orange-600 uppercase">Product Name</p>
                <p className="mt-1 font-bold">{getApplicationDetails(selectedItem?.applicationID)?.productName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-orange-600 uppercase">Product ID</p>
                <p className="mt-1 font-mono font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.productID || 'N/A'}</p>
              </div>
              <div className="sm:col-span-2 border-t border-orange-200 pt-3">
                <p className="text-xs font-semibold text-orange-600 uppercase">Interest Rate</p>
                <p className="mt-1 text-xl font-bold">{getApplicationDetails(selectedItem?.applicationID)?.interestRate || 'N/A'}%</p>
              </div>
            </div>
          </div>

          <div className="bg-teal-50 border border-teal-200 rounded-xl p-6 shadow-sm min-h-[20rem]">
            <h3 className="text-lg font-bold text-teal-900 mb-4 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-teal-600"></span>
              Loan Purpose
            </h3>
            <div className="text-sm text-teal-900">
              <p className="text-xs font-semibold text-teal-600 uppercase tracking-wider">Purpose</p>
              <p className="mt-2 text-lg font-medium leading-snug">
                {getApplicationDetails(selectedItem?.applicationID)?.purpose || 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DialogContent>
</Dialog>
      <Dialog open={decisionDialogOpen} onOpenChange={setDecisionDialogOpen}>
        <DialogContent className="w-[95vw] max-w-7xl sm:max-w-none h-[90vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="p-6 border-b">
            <DialogTitle className="text-2xl">Decision Details</DialogTitle>
            <DialogDescription>Application and Decision Information</DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto p-4 md:p-8">
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 shadow-sm min-h-[22rem]">
                <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                  Application Details
                </h3>
                <div className="space-y-3 text-sm text-blue-900">
                  <div>
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Application ID</p>
                    <p className="mt-1 font-semibold">{selectedItem?.applicationID || 'N/A'}</p>
                  </div>
                  <div className="border-t border-blue-200 pt-3">
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Status</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.status || 'N/A'}</p>
                  </div>
                  <div className="border-t border-blue-200 pt-3">
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Requested Amount</p>
                    <p className="mt-1 text-2xl font-bold text-blue-900">${getApplicationDetails(selectedItem?.applicationID)?.requestedAmount?.toLocaleString() || 'N/A'}</p>
                  </div>
                  <div className="border-t border-blue-200 pt-3">
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Term (Months)</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.term || 'N/A'}</p>
                  </div>
                </div>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-6 shadow-sm min-h-[22rem]">
                <h3 className="text-lg font-bold text-purple-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-purple-600"></span>
                  Applicant Details
                </h3>
                <div className="space-y-3 text-sm text-purple-900">
                  <div>
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Full Name</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.applicantName || 'N/A'}</p>
                  </div>
                  <div className="border-t border-purple-200 pt-3">
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">National ID</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.nationalID || 'N/A'}</p>
                  </div>
                  <div className="border-t border-purple-200 pt-3">
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Date of Birth</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.dateOfBirth || 'N/A'}</p>
                  </div>
                  <div className="border-t border-purple-200 pt-3">
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Contact Info</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.contactInfo || 'N/A'}</p>
                  </div>
                </div>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-xl p-6 shadow-sm min-h-[22rem]">
                <h3 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-green-600"></span>
                  Decision Details
                </h3>
                <div className="space-y-3 text-sm text-green-900">
                  <div>
                    <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Decision</p>
                    <p className="mt-1"><span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${decBadge[selectedItem?.decisionType]}`}>{selectedItem?.decisionType || 'N/A'}</span></p>
                  </div>
                  <div className="border-t border-green-200 pt-3">
                    <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Decision By</p>
                    <p className="mt-1 font-semibold">{selectedItem?.decisionBy || 'N/A'}</p>
                  </div>
                  <div className="border-t border-green-200 pt-3">
                    <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Conditions</p>
                    <p className="mt-1 font-semibold break-words">{selectedItem?.conditions || 'N/A'}</p>
                  </div>
                  <div className="border-t border-green-200 pt-3">
                    <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Notes</p>
                    <p className="mt-1 font-semibold break-words">{selectedItem?.notes || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 shadow-sm min-h-[20rem]">
                <h3 className="text-lg font-bold text-orange-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-orange-600"></span>
                  Product Details
                </h3>
                <div className="space-y-3 text-sm text-orange-900">
                  <div>
                    <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Product Name</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.productName || 'N/A'}</p>
                  </div>
                  <div className="border-t border-orange-200 pt-3">
                    <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Product ID</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.productID || 'N/A'}</p>
                  </div>
                  <div className="border-t border-orange-200 pt-3">
                    <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Interest Rate</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.interestRate || 'N/A'}</p>
                  </div>
                </div>
              </div>
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-6 shadow-sm min-h-[20rem]">
                <h3 className="text-lg font-bold text-teal-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-teal-600"></span>
                  Loan Purpose
                </h3>
                <div className="space-y-3 text-sm text-teal-900">
                  <div>
                    <p className="text-xs font-medium text-teal-600 uppercase tracking-wide">Purpose</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.purpose || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={exceptionDialogOpen} onOpenChange={setExceptionDialogOpen}>
        <DialogContent className="w-[min(98vw,1400px)] max-w-[1400px] h-[min(96vh,960px)] max-h-[96vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Exception Details</DialogTitle>
            <DialogDescription>Application and Exception Information</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 max-h-[calc(100vh-220px)] overflow-y-auto pr-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                  Application Details
                </h3>
                <div className="space-y-3 text-sm text-blue-900">
                  <div>
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Application ID</p>
                    <p className="mt-1 font-semibold">{selectedItem?.applicationID || 'N/A'}</p>
                  </div>
                  <div className="border-t border-blue-200 pt-3">
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Status</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.status || 'N/A'}</p>
                  </div>
                  <div className="border-t border-blue-200 pt-3">
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Requested Amount</p>
                    <p className="mt-1 text-2xl font-bold text-blue-900">${getApplicationDetails(selectedItem?.applicationID)?.requestedAmount?.toLocaleString() || 'N/A'}</p>
                  </div>
                  <div className="border-t border-blue-200 pt-3">
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Term (Months)</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.term || 'N/A'}</p>
                  </div>
                </div>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-purple-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-purple-600"></span>
                  Applicant Details
                </h3>
                <div className="space-y-3 text-sm text-purple-900">
                  <div>
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Full Name</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.applicantName || 'N/A'}</p>
                  </div>
                  <div className="border-t border-purple-200 pt-3">
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">National ID</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.nationalID || 'N/A'}</p>
                  </div>
                  <div className="border-t border-purple-200 pt-3">
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Date of Birth</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.dateOfBirth || 'N/A'}</p>
                  </div>
                  <div className="border-t border-purple-200 pt-3">
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Contact Info</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.contactInfo || 'N/A'}</p>
                  </div>
                </div>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-red-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-600"></span>
                  Exception Details
                </h3>
                <div className="space-y-3 text-sm text-red-900">
                  <div>
                    <p className="text-xs font-medium text-red-600 uppercase tracking-wide">Reason</p>
                    <p className="mt-1 font-semibold break-words">{selectedItem?.reason || 'N/A'}</p>
                  </div>
                  <div className="border-t border-red-200 pt-3">
                    <p className="text-xs font-medium text-red-600 uppercase tracking-wide">Status</p>
                    <p className="mt-1"><span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${exBadge[selectedItem?.status]}`}>{exceptionStatusToFrontend(selectedItem?.status)}</span></p>
                  </div>
                  <div className="border-t border-red-200 pt-3">
                    <p className="text-xs font-medium text-red-600 uppercase tracking-wide">Raised By</p>
                    <p className="mt-1 font-semibold">{selectedItem?.raisedBy || 'N/A'}</p>
                  </div>
                  <div className="border-t border-red-200 pt-3">
                    <p className="text-xs font-medium text-red-600 uppercase tracking-wide">Assigned To</p>
                    <p className="mt-1 font-semibold">{selectedItem?.assignedTo || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-orange-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-orange-600"></span>
                  Product Details
                </h3>
                <div className="space-y-3 text-sm text-orange-900">
                  <div>
                    <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Product Name</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.productName || 'N/A'}</p>
                  </div>
                  <div className="border-t border-orange-200 pt-3">
                    <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Product ID</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.productID || 'N/A'}</p>
                  </div>
                  <div className="border-t border-orange-200 pt-3">
                    <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Interest Rate</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.interestRate || 'N/A'}</p>
                  </div>
                </div>
              </div>
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-teal-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-teal-600"></span>
                  Loan Purpose
                </h3>
                <div className="space-y-3 text-sm text-teal-900">
                  <div>
                    <p className="text-xs font-medium text-teal-600 uppercase tracking-wide">Purpose</p>
                    <p className="mt-1 font-semibold">{getApplicationDetails(selectedItem?.applicationID)?.purpose || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={updateChecklistDialogOpen} onOpenChange={setUpdateChecklistDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Update Checklist Item</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveChecklist} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Application</label>
              <select
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={clForm.applicationID}
                onChange={(e) => setClForm({ ...clForm, applicationID: e.target.value })}
              >
                <option value="">Select...</option>
                {applications.map((a) => (
                  <option key={a.applicationID} value={a.applicationID}>
                    {getApplicantName(a.applicationID)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Checklist Item</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="e.g. Income verified"
                value={clForm.item}
                onChange={(e) => setClForm({ ...clForm, item: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                rows="3"
                value={clForm.notes}
                onChange={(e) => setClForm({ ...clForm, notes: e.target.value })}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => {
                  const currentItem = checklists.find((c) => c.checklistID === editingId?.id);
                  if (currentItem) {
                    setClForm({
                      applicationID: currentItem.applicationID ?? "",
                      item: currentItem.item ?? "",
                      notes: currentItem.notes ?? ""
                    });
                  }
                }}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm"
              >
                Reset
              </button>
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                Update
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={updateDecisionDialogOpen} onOpenChange={setUpdateDecisionDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Update Decision</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveDecision} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Application</label>
              <select
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={decForm.applicationID}
                onChange={(e) => setDecForm({ ...decForm, applicationID: e.target.value })}
              >
                <option value="">Select...</option>
                {applications.map((a) => (
                  <option key={a.applicationID} value={a.applicationID}>
                    {getApplicantName(a.applicationID)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Decision</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={decForm.decisionType}
                onChange={(e) => setDecForm({ ...decForm, decisionType: e.target.value })}
              >
                {["Approve", "Decline", "Refer"].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Conditions</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={decForm.conditions}
                onChange={(e) => setDecForm({ ...decForm, conditions: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                rows="3"
                value={decForm.notes}
                onChange={(e) => setDecForm({ ...decForm, notes: e.target.value })}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setUpdateDecisionDialogOpen(false)}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm"
              >
                Cancel
              </button>
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                Update
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>      <Dialog open={updateExceptionDialogOpen} onOpenChange={(open) => {
          setUpdateExceptionDialogOpen(open);
          if (!open) {
            setEditingId(null);
            setExForm({ applicationID: "", reason: "", raisedBy: "current-user", assignedTo: "", status: "open" });
          }
        }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Update Exception</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveException} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Application</label>
              <select
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={exForm.applicationID}
                onChange={(e) => setExForm({ ...exForm, applicationID: e.target.value })}
              >
                <option value="">Select...</option>
                {applications.map((a) => (
                  <option key={a.applicationID} value={a.applicationID}>
                    {getApplicantName(a.applicationID)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
              <textarea
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                rows="3"
                value={exForm.reason}
                onChange={(e) => setExForm({ ...exForm, reason: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Assigned To (userID)</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={exForm.assignedTo}
                onChange={(e) => setExForm({ ...exForm, assignedTo: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={exForm.status}
                onChange={(e) => setExForm({ ...exForm, status: e.target.value })}
              >
                <option value="open">Open</option>
                <option value="resolved">Resolved</option>
                <option value="escalated">Escalated</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                Update
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export {
  Module44Underwriting
};
