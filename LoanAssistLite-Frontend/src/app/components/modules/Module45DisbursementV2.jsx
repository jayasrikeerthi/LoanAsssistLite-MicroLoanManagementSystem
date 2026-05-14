import { useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  Plus,
  Calendar,
  DollarSign,
  TrendingUp,
  Search,
  Download,
  MoreVertical,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../ui/dialog";
import {
  createDisbursementInApi,
  createLoanInApi,
  createScheduleInApi,
  deleteLoanInApi,
  fetchAllSchedulesFromApi,
  fetchDisbursementsFromApi,
  fetchLoansFromApi,
  fetchScheduleByLoanFromApi,
  updateDisbursementInApi,
  updateLoanInApi,
  updateScheduleInApi
} from "../../services/module45-disbursement.service";
const PAGE_SIZE = 10;
const statusBadge = {
  CREATED: "bg-blue-100 text-blue-700 border-blue-200",
  PENDING: "bg-yellow-100 text-yellow-700 border-yellow-200",
  IN_PROGRESS: "bg-green-100 text-green-700 border-green-200",
  COMPLETED: "bg-gray-100 text-gray-700 border-gray-200",
  CANCELLED: "bg-red-200 text-red-800 border-red-300"
};
function exportToCsv(filename, rows) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map(
      (row) => headers.map((h) => {
        const value = row[h] ?? "";
        const safe = String(value).replace(/"/g, '""');
        return /[",\n]/.test(safe) ? `"${safe}"` : safe;
      }).join(",")
    )
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
function Module45DisbursementV2() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const tabParam = params.get("tab") || "loans";
  
  const [tab, setTab] = useState(tabParam);
  const [loans, setLoans] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [disbursements, setDisbursements] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState("");
  const [query, setQuery] = useState("");
  const [loanStatusFilter, setLoanStatusFilter] = useState("all");
  const [scheduleStatusFilter, setScheduleStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [showScheduleEntryForm, setShowScheduleEntryForm] = useState(false);
  const [showDisbursementForm, setShowDisbursementForm] = useState(false);
  const [loanForm, setLoanForm] = useState({ applicationID: "", productID: "", principal: "", termMonths: "", interestRateAnnual: "", startDate: "" });
  const [disbForm, setDisbForm] = useState({ loanID: "", amount: "", date: "", disbursedBy: "current-user", method: "Bank Transfer", reference: "" });
  const [pageLoans, setPageLoans] = useState(1);
  const [pageSchedule, setPageSchedule] = useState(1);
  const [pageDisbursements, setPageDisbursements] = useState(1);
  const [openActionLoanId, setOpenActionLoanId] = useState(null);
  const [openActionScheduleId, setOpenActionScheduleId] = useState(null);
  const [openActionDisbursementId, setOpenActionDisbursementId] = useState(null);
  const [showLoanEditModal, setShowLoanEditModal] = useState(false);
  const [editingLoan, setEditingLoan] = useState(null);
  const [loanEditForm, setLoanEditForm] = useState({ loanID: "", principal: "", termMonths: "", interestRateAnnual: "", startDate: "", status: "" });
  const [showScheduleEditModal, setShowScheduleEditModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [scheduleEditForm, setScheduleEditForm] = useState({ installmentNo: "", dueDate: "", totalDue: "", paidAmount: "", status: "PENDING" });
  const [showDisbursementEditModal, setShowDisbursementEditModal] = useState(false);
  const [editingDisbursement, setEditingDisbursement] = useState(null);
  const [disbursementEditForm, setDisbursementEditForm] = useState({ loanID: "", amount: "", date: "", method: "Bank Transfer", reference: "" });
  const [scheduleEntryForm, setScheduleEntryForm] = useState({ loanID: "", installmentNo: "", dueDate: "", totalDue: "", paidAmount: "", status: "PENDING" });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setTab(tabParam);
  }, [tabParam]);
  const applications = useMemo(() => {
    const map = new Map();
    loans.forEach((l) => {
      const app = l.application;
      if (app?.applicationId != null) {
        map.set(String(app.applicationId), app);
      }
    });
    return Array.from(map.values());
  }, [loans]);
  const products = useMemo(() => {
    const map = new Map();
    loans.forEach((l) => {
      const product = l.product;
      if (product?.productId != null) {
        map.set(String(product.productId), {
          productID: String(product.productId),
          name: product.name,
          interestRateAnnual: Number(product.interestRateAnnual ?? 0)
        });
      }
    });
    return Array.from(map.values());
  }, [loans]);
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    setPageLoans(1);
    setPageSchedule(1);
    setPageDisbursements(1);
  }, [query, loanStatusFilter, scheduleStatusFilter, tab, selectedLoan]);
  async function refresh(loanToLoad = selectedLoan) {
    setIsLoading(true);
    setError("");
    try {
      const [ls, ds, allSchedules] = await Promise.all([
        fetchLoansFromApi(),
        fetchDisbursementsFromApi(),
        fetchAllSchedulesFromApi()
      ]);
      setLoans(ls);
      setDisbursements(ds);
      // If a specific loan is selected, filter schedules for that loan
      if (loanToLoad) {
        setSchedule(allSchedules.filter((s) => String(s.loanID) === String(loanToLoad)));
      } else {
        // Otherwise show all schedules
        setSchedule(allSchedules);
      }
    } catch (e) {
      setError(e?.message ?? "Failed to load backend data");
    } finally {
      setIsLoading(false);
    }
  }
  async function handleLoanSubmit(e) {
    e.preventDefault();
    const product = products.find((p) => String(p.productID) === String(loanForm.productID));
    const startDate = loanForm.startDate;
    const termMonths = Number(loanForm.termMonths);
    const maturityDate = new Date(startDate);
    maturityDate.setMonth(maturityDate.getMonth() + termMonths);
    setError("");
    try {
      await createLoanInApi({
        applicationID: loanForm.applicationID,
        productID: loanForm.productID,
        principal: Number(loanForm.principal),
        termMonths,
        interestRateAnnual: Number(loanForm.interestRateAnnual || product?.interestRateAnnual || 12),
        startDate,
        maturityDate: maturityDate.toISOString().slice(0, 10),
        status: "PENDING"
      });
      setShowForm(false);
      setLoanForm({ applicationID: "", productID: "", principal: "", termMonths: "", interestRateAnnual: "", startDate: "" });
      await refresh();
    } catch (e) {
      setError(e?.message ?? "Failed to create loan");
    }
  }
  async function handleDisbSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await createDisbursementInApi({ ...disbForm, amount: Number(disbForm.amount) });
      setShowDisbursementForm(false);
      setDisbForm({ loanID: "", amount: "", date: "", disbursedBy: "current-user", method: "Bank Transfer", reference: "" });
      await refresh(selectedLoan);
    } catch (e) {
      setError(e?.message ?? "Failed to record disbursement");
    }
  }
  async function viewSchedule(loanID) {
    setOpenActionLoanId(null);
    setSelectedLoan(loanID);
    // Refresh data to get latest schedules, then switch to schedule tab
    try {
      const [ls, ds, allSchedules] = await Promise.all([
        fetchLoansFromApi(),
        fetchDisbursementsFromApi(),
        fetchAllSchedulesFromApi()
      ]);
      setLoans(ls);
      setDisbursements(ds);
      // Filter schedules for the selected loan
      setSchedule(allSchedules.filter((s) => String(s.loanID) === String(loanID)));
    } catch (e) {
      console.error("Error loading schedules:", e);
      setError(e?.message ?? "Failed to load schedules");
    }
    setTab("schedule");
  }
  function viewLoanDetails(loanID) {
    setOpenActionLoanId(null);
    navigate(`/loans/${loanID}`);
  }
  function openEditLoan(loan) {
    setOpenActionLoanId(null);
    setEditingLoan(loan);
    setLoanEditForm({
      loanID: loan.loanID,
      principal: String(loan.principal ?? ""),
      termMonths: String(loan.termMonths ?? ""),
      interestRateAnnual: String(loan.interestRateAnnual ?? ""),
      startDate: loan.startDate ?? "",
      status: loan.status ?? ""
    });
    setShowLoanEditModal(true);
  }
  function openEditSchedule(schedule) {
    setOpenActionScheduleId(null);
    setEditingSchedule(schedule);
    setScheduleEditForm({
      installmentNo: String(schedule.installmentNo ?? ""),
      dueDate: schedule.dueDate ?? "",
      totalDue: String(schedule.totalDue ?? ""),
      paidAmount: String(schedule.paidAmount ?? ""),
      status: schedule.status ?? "PENDING"
    });
    setShowScheduleEditModal(true);
  }
  function openEditDisbursement(disbursement) {
    setOpenActionDisbursementId(null);
    setEditingDisbursement(disbursement);
    setDisbursementEditForm({
      loanID: String(disbursement.loanID ?? ""),
      amount: String(disbursement.amount ?? ""),
      date: disbursement.disbursedAt ? disbursement.disbursedAt.slice(0, 10) : "",
      method: disbursement.method ?? "Bank Transfer",
      reference: disbursement.reference ?? ""
    });
    setShowDisbursementEditModal(true);
  }
  async function deleteLoan(loanID) {
    if (window.confirm("Are you sure you want to delete this loan?")) {
      try {
        await deleteLoanInApi(loanID);
        setLoans(loans.filter(l => l.loanID !== loanID));
        setOpenActionLoanId(null);
        alert("Loan deleted successfully");
      } catch (error) {
        console.error("Failed to delete loan:", error);
        alert("Failed to delete loan: " + error.message);
      }
    }
  }
  function viewScheduleDetails(scheduleID) {
    setOpenActionScheduleId(null);
    navigate(`/schedules/${scheduleID}`);
  }
  function viewDisbursementDetails(disbursementID) {
    setOpenActionDisbursementId(null);
    navigate(`/disbursements/${disbursementID}`);
  }
  async function handleUpdateLoan(e) {
    e.preventDefault();
    if (!editingLoan) return;
    try {
      setIsLoading(true);
      setError("");
      const updateData = {
        principal: Number(loanEditForm.principal || 0),
        termMonths: Number(loanEditForm.termMonths || 0),
        interestRateAnnual: Number(loanEditForm.interestRateAnnual || 0),
        startDate: loanEditForm.startDate || editingLoan.startDate,
        status: loanEditForm.status || editingLoan.status
      };
      await updateLoanInApi(editingLoan.loanID, updateData);
      // Refresh loans list
      const updatedLoans = await fetchLoansFromApi();
      setLoans(updatedLoans);
      setShowLoanEditModal(false);
      setEditingLoan(null);
    } catch (err) {
      console.error("Error updating loan:", err);
      setError("Failed to update loan. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }
  async function handleUpdateDisbursement(e) {
    e.preventDefault();
    if (!editingDisbursement) return;
    try {
      setIsLoading(true);
      setError("");
      const updateData = {
        loanID: disbursementEditForm.loanID,
        amount: Number(disbursementEditForm.amount || 0),
        disbursedAt: disbursementEditForm.date ? `${disbursementEditForm.date}T00:00:00` : editingDisbursement.disbursedAt,
        method: disbursementEditForm.method,
        reference: disbursementEditForm.reference
      };
      await updateDisbursementInApi(editingDisbursement.disbursementID, updateData);
      const updatedDisbursements = await fetchDisbursementsFromApi();
      setDisbursements(updatedDisbursements);
      setShowDisbursementEditModal(false);
      setEditingDisbursement(null);
    } catch (err) {
      console.error("Error updating disbursement:", err);
      setError("Failed to update disbursement. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }
  async function handleUpdateSchedule(e) {
    e.preventDefault();
    if (!editingSchedule) return;
    try {
      setIsLoading(true);
      setError("");
      const updateData = {
        installmentNo: Number(scheduleEditForm.installmentNo || 0),
        dueDate: scheduleEditForm.dueDate || editingSchedule.dueDate,
        totalDue: Number(scheduleEditForm.totalDue || 0),
        paidAmount: Number(scheduleEditForm.paidAmount || 0),
        status: scheduleEditForm.status || editingSchedule.status
      };
      await updateScheduleInApi(editingSchedule.scheduleID, updateData);
      // Refresh schedules list
      const updatedSchedules = await fetchAllSchedulesFromApi();
      setSchedule(updatedSchedules.filter((s) => !selectedLoan || String(s.loanID) === String(selectedLoan)));
      setShowScheduleEditModal(false);
      setEditingSchedule(null);
    } catch (err) {
      console.error("Error updating schedule:", err);
      setError("Failed to update schedule entry. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }
  async function handleScheduleEntrySubmit(e) {
    e.preventDefault();
    try {
      setIsLoading(true);
      setError("");
      const scheduleData = {
        loanID: scheduleEntryForm.loanID,
        installmentNo: Number(scheduleEntryForm.installmentNo),
        dueDate: scheduleEntryForm.dueDate,
        totalDue: Number(scheduleEntryForm.totalDue),
        paidAmount: Number(scheduleEntryForm.paidAmount || 0),
        status: scheduleEntryForm.status
      };
      await createScheduleInApi(scheduleData);
      setShowScheduleEntryForm(false);
      setScheduleEntryForm({ loanID: "", installmentNo: "", dueDate: "", totalDue: "", paidAmount: "", status: "PENDING" });
      await refresh(selectedLoan);
    } catch (err) {
      console.error("Error creating schedule entry:", err);
      setError("Failed to create schedule entry. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }
  const filteredLoans = useMemo(() => {
    const q = query.toLowerCase();
    return loans.filter((l) => {
      const statusMatch = loanStatusFilter === "all" || l.status === loanStatusFilter;
      const searchMatch = String(l.loanID).toLowerCase().includes(q) || String(l.applicationID).toLowerCase().includes(q) || String(l.principal).includes(q);
      return statusMatch && searchMatch;
    });
  }, [loans, query, loanStatusFilter]);
  const filteredSchedule = useMemo(() => {
    const q = query.toLowerCase();
    return schedule.filter((s) => {
      const searchMatch = String(s.dueDate).toLowerCase().includes(q) || String(s.status).toLowerCase().includes(q);
      const statusMatch = scheduleStatusFilter === "all" || String(s.status) === scheduleStatusFilter;
      return searchMatch && statusMatch;
    });
  }, [schedule, query, scheduleStatusFilter]);
  const availableScheduleStatuses = useMemo(() => {
    return Array.from(new Set(schedule.map((s) => String(s.status || "")).filter(Boolean)));
  }, [schedule]);
  const filteredDisbursements = useMemo(() => {
    const q = query.toLowerCase();
    return disbursements.filter((d) => String(d.loanID).toLowerCase().includes(q) || String(d.reference ?? "").toLowerCase().includes(q) || String(d.method ?? "").toLowerCase().includes(q));
  }, [disbursements, query]);
  const loansPageData = filteredLoans.slice((pageLoans - 1) * PAGE_SIZE, pageLoans * PAGE_SIZE);
  const schedulePageData = filteredSchedule.slice((pageSchedule - 1) * PAGE_SIZE, pageSchedule * PAGE_SIZE);
  const disbursementPageData = filteredDisbursements.slice((pageDisbursements - 1) * PAGE_SIZE, pageDisbursements * PAGE_SIZE);
  const totalLoansPages = Math.max(1, Math.ceil(filteredLoans.length / PAGE_SIZE));
  const totalSchedulePages = Math.max(1, Math.ceil(filteredSchedule.length / PAGE_SIZE));
  const totalDisbursementPages = Math.max(1, Math.ceil(filteredDisbursements.length / PAGE_SIZE));
  return (
    <div className="p-4 md:p-8 space-y-6 [&_*]:!text-xl">
      {showForm && (
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="w-full max-w-4xl min-h-[700px] sm:min-h-[650px]">
            <DialogHeader>
              <DialogTitle className="text-3xl font-semibold">Add New Loan</DialogTitle>
            </DialogHeader>
            {error && <p className="text-base font-medium text-red-600 mb-4">{error}</p>}
            <form onSubmit={handleLoanSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-base">
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Application</label>
                <select
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={loanForm.applicationID}
                  onChange={(e) => setLoanForm({ ...loanForm, applicationID: e.target.value })}
                  required
                >
                  <option value="">Select an application</option>
                  {applications.map((app) => (
                    <option key={app.applicationId} value={app.applicationId}>
                      {`App ${app.applicationId}`}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Product</label>
                <select
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={loanForm.productID}
                  onChange={(e) => setLoanForm({ ...loanForm, productID: e.target.value })}
                  required
                >
                  <option value="">Select a product</option>
                  {products.map((p) => (
                    <option key={p.productID} value={p.productID}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Principal</label>
                <input
                  type="number"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={loanForm.principal}
                  onChange={(e) => setLoanForm({ ...loanForm, principal: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Term (months)</label>
                <input
                  type="number"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={loanForm.termMonths}
                  onChange={(e) => setLoanForm({ ...loanForm, termMonths: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Annual Interest Rate (%)</label>
                <input
                  type="number"
                  step="0.01"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={loanForm.interestRateAnnual}
                  onChange={(e) => setLoanForm({ ...loanForm, interestRateAnnual: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={loanForm.startDate}
                  onChange={(e) => setLoanForm({ ...loanForm, startDate: e.target.value })}
                  required
                />
              </div>
              <DialogFooter className="lg:col-span-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setLoanForm({ applicationID: "", productID: "", principal: "", termMonths: "", interestRateAnnual: "", startDate: "" });
                    setError("");
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-base font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-lg bg-blue-600 px-5 py-3 text-base font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Creating..." : "Create Loan"}
                </button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
      {showLoanEditModal && (
        <Dialog open={showLoanEditModal} onOpenChange={setShowLoanEditModal}>
          <DialogContent className="w-full max-w-4xl min-h-[700px] sm:min-h-[650px]">
            <DialogHeader>
              <DialogTitle className="text-3xl font-semibold">Update Loan Details</DialogTitle>
            </DialogHeader>
            {error && <p className="text-base font-medium text-red-600 mb-4">{error}</p>}
            <form onSubmit={handleUpdateLoan} className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-base">
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Loan ID</label>
                <input
                  readOnly
                  className="w-full rounded-lg border border-gray-300 bg-gray-100 px-4 py-3 text-base text-gray-700"
                  value={loanEditForm.loanID}
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={loanEditForm.startDate}
                  onChange={(e) => setLoanEditForm({ ...loanEditForm, startDate: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Principal</label>
                <input
                  type="number"
                  min="0"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={loanEditForm.principal}
                  onChange={(e) => setLoanEditForm({ ...loanEditForm, principal: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Term Months</label>
                <input
                  type="number"
                  min="0"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={loanEditForm.termMonths}
                  onChange={(e) => setLoanEditForm({ ...loanEditForm, termMonths: e.target.value })}
                />
              </div>
              <div className="lg:col-span-2">
                <label className="block text-base font-medium text-gray-700 mb-2">Interest Rate (%)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={loanEditForm.interestRateAnnual}
                  onChange={(e) => setLoanEditForm({ ...loanEditForm, interestRateAnnual: e.target.value })}
                />
              </div>
              <div className="lg:col-span-2">
                <label className="block text-base font-medium text-gray-700 mb-2">Status</label>
                <select
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={loanEditForm.status}
                  onChange={(e) => setLoanEditForm({ ...loanEditForm, status: e.target.value })}
                >
                  <option value="">Select Status</option>
                  <option value="CREATED">Created</option>
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <DialogFooter className="lg:col-span-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (editingLoan) {
                      setLoanEditForm({
                        loanID: editingLoan.loanID,
                        principal: String(editingLoan.principal ?? ""),
                        termMonths: String(editingLoan.termMonths ?? ""),
                        interestRateAnnual: String(editingLoan.interestRateAnnual ?? ""),
                        startDate: editingLoan.startDate ?? "",
                        status: editingLoan.status ?? ""
                      });
                    }
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-base font-medium text-gray-700 hover:bg-gray-50"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-lg bg-blue-600 px-5 py-3 text-base font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Saving..." : "Save changes"}
                </button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
      {showScheduleEditModal && (
        <Dialog open={showScheduleEditModal} onOpenChange={setShowScheduleEditModal}>
          <DialogContent className="w-full max-w-4xl min-h-[600px] sm:min-h-[550px]">
            <DialogHeader>
              <DialogTitle className="text-3xl font-semibold">Update Schedule Entry</DialogTitle>
            </DialogHeader>
            {error && <p className="text-base font-medium text-red-600 mb-4">{error}</p>}
            <form onSubmit={handleUpdateSchedule} className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-base">
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Installment Number</label>
                <input
                  type="number"
                  min="1"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={scheduleEditForm.installmentNo}
                  onChange={(e) => setScheduleEditForm({ ...scheduleEditForm, installmentNo: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Due Date</label>
                <input
                  type="date"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={scheduleEditForm.dueDate}
                  onChange={(e) => setScheduleEditForm({ ...scheduleEditForm, dueDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Total Due ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={scheduleEditForm.totalDue}
                  onChange={(e) => setScheduleEditForm({ ...scheduleEditForm, totalDue: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Paid Amount ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={scheduleEditForm.paidAmount}
                  onChange={(e) => setScheduleEditForm({ ...scheduleEditForm, paidAmount: e.target.value })}
                />
              </div>
              <div className="lg:col-span-2">
                <label className="block text-base font-medium text-gray-700 mb-2">Status</label>
                <select
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={scheduleEditForm.status}
                  onChange={(e) => setScheduleEditForm({ ...scheduleEditForm, status: e.target.value })}
                >
                  <option value="PENDING">Pending</option>
                  <option value="PAID">Paid</option>
                  <option value="OVERDUE">Overdue</option>
                  <option value="PARTIAL">Partial</option>
                  <option value="WAIVED">Waived</option>
                </select>
              </div>
              <DialogFooter className="lg:col-span-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (editingSchedule) {
                      setScheduleEditForm({
                        installmentNo: String(editingSchedule.installmentNo ?? ""),
                        dueDate: editingSchedule.dueDate ?? "",
                        totalDue: String(editingSchedule.totalDue ?? ""),
                        paidAmount: String(editingSchedule.paidAmount ?? ""),
                        status: editingSchedule.status ?? "PENDING"
                      });
                    }
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-base font-medium text-gray-700 hover:bg-gray-50"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowScheduleEditModal(false);
                    setScheduleEditForm({ installmentNo: "", dueDate: "", totalDue: "", paidAmount: "", status: "PENDING" });
                    setError("");
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-base font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-lg bg-blue-600 px-5 py-3 text-base font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Saving..." : "Save changes"}
                </button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
      {showScheduleEntryForm && (
        <Dialog open={showScheduleEntryForm} onOpenChange={setShowScheduleEntryForm}>
          <DialogContent className="w-full max-w-4xl min-h-[600px] sm:min-h-[550px]">
            <DialogHeader>
              <DialogTitle className="text-3xl font-semibold">Add Schedule Entry</DialogTitle>
            </DialogHeader>
            {error && <p className="text-base font-medium text-red-600 mb-4">{error}</p>}
            <form onSubmit={handleScheduleEntrySubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-base">
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Loan ID</label>
                <select
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={scheduleEntryForm.loanID}
                  onChange={(e) => setScheduleEntryForm({ ...scheduleEntryForm, loanID: e.target.value })}
                  required
                >
                  <option value="">Select a loan</option>
                  {loans.map((loan) => (
                    <option key={loan.loanID} value={loan.loanID}>
                      {loan.loanID}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Installment Number</label>
                <input
                  type="number"
                  min="1"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={scheduleEntryForm.installmentNo}
                  onChange={(e) => setScheduleEntryForm({ ...scheduleEntryForm, installmentNo: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Due Date</label>
                <input
                  type="date"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={scheduleEntryForm.dueDate}
                  onChange={(e) => setScheduleEntryForm({ ...scheduleEntryForm, dueDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Total Due ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={scheduleEntryForm.totalDue}
                  onChange={(e) => setScheduleEntryForm({ ...scheduleEntryForm, totalDue: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Paid Amount ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={scheduleEntryForm.paidAmount}
                  onChange={(e) => setScheduleEntryForm({ ...scheduleEntryForm, paidAmount: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Status</label>
                <select
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={scheduleEntryForm.status}
                  onChange={(e) => setScheduleEntryForm({ ...scheduleEntryForm, status: e.target.value })}
                >
                  <option value="PENDING">Pending</option>
                  <option value="PAID">Paid</option>
                  <option value="OVERDUE">Overdue</option>
                  <option value="PARTIAL">Partial</option>
                  <option value="WAIVED">Waived</option>
                </select>
              </div>
              <DialogFooter className="lg:col-span-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowScheduleEntryForm(false);
                    setScheduleEntryForm({ loanID: "", installmentNo: "", dueDate: "", totalDue: "", paidAmount: "", status: "PENDING" });
                    setError("");
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-base font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-lg bg-blue-600 px-5 py-3 text-base font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Creating..." : "Create Schedule Entry"}
                </button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
      {showDisbursementForm && (
        <Dialog open={showDisbursementForm} onOpenChange={setShowDisbursementForm}>
          <DialogContent className="w-full max-w-4xl min-h-[600px] sm:min-h-[550px]">
            <DialogHeader>
              <DialogTitle className="text-3xl font-semibold">Add Disbursement</DialogTitle>
            </DialogHeader>
            {error && <p className="text-base font-medium text-red-600 mb-4">{error}</p>}
            <form onSubmit={handleDisbSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-base">
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Loan ID</label>
                <select
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={disbForm.loanID}
                  onChange={(e) => setDisbForm({ ...disbForm, loanID: e.target.value })}
                  required
                >
                  <option value="">Select a loan</option>
                  {loans.map((loan) => (
                    <option key={loan.loanID} value={loan.loanID}>
                      {loan.loanID}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Amount</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={disbForm.amount}
                  onChange={(e) => setDisbForm({ ...disbForm, amount: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={disbForm.date}
                  onChange={(e) => setDisbForm({ ...disbForm, date: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Method</label>
                <select
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={disbForm.method}
                  onChange={(e) => setDisbForm({ ...disbForm, method: e.target.value })}
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="Mobile Money">Mobile Money</option>
                  <option value="Cheque">Cheque</option>
                  <option value="NEFT">NEFT</option>
                </select>
              </div>
              <div className="lg:col-span-2">
                <label className="block text-base font-medium text-gray-700 mb-2">Reference</label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={disbForm.reference}
                  onChange={(e) => setDisbForm({ ...disbForm, reference: e.target.value })}
                />
              </div>
              <DialogFooter className="lg:col-span-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowDisbursementForm(false);
                    setDisbForm({ loanID: "", amount: "", date: "", disbursedBy: "current-user", method: "Bank Transfer", reference: "" });
                    setError("");
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-base font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-lg bg-blue-600 px-5 py-3 text-base font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Saving..." : "Save Disbursement"}
                </button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
      {showDisbursementEditModal && (
        <Dialog open={showDisbursementEditModal} onOpenChange={setShowDisbursementEditModal}>
          <DialogContent className="w-full max-w-4xl min-h-[600px] sm:min-h-[550px]">
            <DialogHeader>
              <DialogTitle className="text-3xl font-semibold">Update Disbursement</DialogTitle>
            </DialogHeader>
            {error && <p className="text-base font-medium text-red-600 mb-4">{error}</p>}
            <form onSubmit={handleUpdateDisbursement} className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-base">
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Loan ID</label>
                <select
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={disbursementEditForm.loanID}
                  onChange={(e) => setDisbursementEditForm({ ...disbursementEditForm, loanID: e.target.value })}
                  required
                >
                  <option value="">Select a loan</option>
                  {loans.map((loan) => (
                    <option key={loan.loanID} value={loan.loanID}>
                      {loan.loanID}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Amount</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={disbursementEditForm.amount}
                  onChange={(e) => setDisbursementEditForm({ ...disbursementEditForm, amount: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={disbursementEditForm.date}
                  onChange={(e) => setDisbursementEditForm({ ...disbursementEditForm, date: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Method</label>
                <select
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={disbursementEditForm.method}
                  onChange={(e) => setDisbursementEditForm({ ...disbursementEditForm, method: e.target.value })}
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="Mobile Money">Mobile Money</option>
                  <option value="Cheque">Cheque</option>
                  <option value="NEFT">NEFT</option>
                </select>
              </div>
              <div className="lg:col-span-2">
                <label className="block text-base font-medium text-gray-700 mb-2">Reference</label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
                  value={disbursementEditForm.reference}
                  onChange={(e) => setDisbursementEditForm({ ...disbursementEditForm, reference: e.target.value })}
                />
              </div>
              <DialogFooter className="lg:col-span-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (editingDisbursement) {
                      setDisbursementEditForm({
                        loanID: String(editingDisbursement.loanID ?? ""),
                        amount: String(editingDisbursement.amount ?? ""),
                        date: editingDisbursement.disbursedAt ? editingDisbursement.disbursedAt.slice(0, 10) : "",
                        method: editingDisbursement.method ?? "Bank Transfer",
                        reference: editingDisbursement.reference ?? ""
                      });
                    }
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-base font-medium text-gray-700 hover:bg-gray-50"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDisbursementEditModal(false);
                    setDisbursementEditForm({ loanID: "", amount: "", date: "", method: "Bank Transfer", reference: "" });
                    setEditingDisbursement(null);
                    setError("");
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-base font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-lg bg-blue-600 px-5 py-3 text-base font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Saving..." : "Save changes"}
                </button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Disbursement Center</h1>
          <p className="text-lg font-medium text-gray-500 mt-1">Create loans, view schedules, and manage disbursements with consistent table controls.</p>
        </div>
        {error && <p className="text-base font-medium text-red-600">{error}</p>}
        {isLoading && <p className="text-base font-medium text-gray-500">Loading backend data...</p>}
        <button
          onClick={() => {
            if (tab === "loans") {
              setShowForm(true);
            } else if (tab === "schedule") {
              setShowScheduleEntryForm(true);
            } else if (tab === "disbursements") {
              setShowDisbursementForm(true);
            }
          }}
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-3.5 rounded-lg hover:bg-blue-700 text-xl font-bold"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Loans", value: loans.length, icon: TrendingUp },
          { label: "Active Loans", value: loans.filter((l) => l.status === "IN_PROGRESS").length, icon: Calendar },
          { label: "Total Principal", value: `$${loans.reduce((s, l) => s + l.principal, 0).toLocaleString()}`, icon: DollarSign },
          { label: "Disbursements", value: disbursements.length, icon: DollarSign }
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <Icon className="w-6 h-6 text-blue-500" />
                <p className="text-sm font-semibold text-gray-700">{s.label}</p>
                <p className="text-lg font-bold text-blue-600">{s.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative w-full lg:w-[32rem] flex-none">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${tab}...`}
              className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-1.5 text-lg font-extrabold text-black placeholder:font-extrabold placeholder:text-black/70"
            />
          </div>
          <div className="flex items-center gap-2 lg:ml-auto">
            {tab === "loans" && (
              <select
                value={loanStatusFilter}
                onChange={(e) => setLoanStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-medium"
              >
                <option value="all">All statuses</option>
                <option value="CREATED">CREATED</option>
                <option value="PENDING">PENDING</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            )}
            {tab === "schedule" && (
              <select
                value={scheduleStatusFilter}
                onChange={(e) => setScheduleStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-medium"
              >
                <option value="all">All statuses</option>
                {availableScheduleStatuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            )}
            <button
              onClick={() => {
                if (tab === "loans") {
                  exportToCsv("disbursement-loans", filteredLoans.map((l) => ({ LoanID: l.loanID, Principal: l.principal, TermMonths: l.termMonths, Rate: l.interestRateAnnual, Status: l.status })));
                } else if (tab === "schedule") {
                  exportToCsv("disbursement-schedule", filteredSchedule.map((s) => ({ Installment: s.installmentNo, DueDate: s.dueDate, TotalDue: s.totalDue, Paid: s.paidAmount, Status: s.status })));
                } else {
                  exportToCsv("disbursements", filteredDisbursements.map((d) => ({ LoanID: d.loanID, Amount: d.amount, Date: d.disbursedAt, Method: d.method, Reference: d.reference })));
                }
              }}
              title="Export"
              aria-label="Export"
              className="inline-flex items-center justify-center p-2 hover:bg-gray-100 rounded-lg"
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="border-b border-gray-200">
          <nav className="flex">
            <button
              onClick={() => setTab("loans")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                tab === "loans"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Loans ({filteredLoans.length})
            </button>
            <button
              onClick={() => setTab("schedule")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                tab === "schedule"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Schedule ({filteredSchedule.length})
            </button>
            <button
              onClick={() => setTab("disbursements")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                tab === "disbursements"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Disbursements ({filteredDisbursements.length})
            </button>
          </nav>
        </div>

        {tab === "loans" && (
          <>
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-blue-600 text-white">
                  <tr>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Loan</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left hidden md:table-cell">Start Date</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Principal</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left hidden md:table-cell">Term</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left hidden md:table-cell">Rate</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Status</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loansPageData.map((l) => (
                    <tr key={l.loanID} className="hover:bg-blue-50">
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {String(l.loanID)}
                      </td>
                      <td className="px-4 py-3 text-gray-700 hidden md:table-cell">{l.startDate || "—"}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">${l.principal.toLocaleString()}</td>
                      <td className="px-4 py-3 text-gray-700 hidden md:table-cell">{l.termMonths}m</td>
                      <td className="px-4 py-3 text-gray-700 hidden md:table-cell">{l.interestRateAnnual}%</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${statusBadge[l.status] ?? "bg-gray-100 text-gray-700 border-gray-200"}`}>
                          {String(l.status || "")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="relative inline-flex justify-end">
                          <button
                            onClick={() => setOpenActionLoanId((curr) => curr === l.loanID ? null : l.loanID)}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                            title="Actions"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {openActionLoanId === l.loanID && (
                            <div className="absolute right-0 z-50 mt-1 w-32 rounded-xl border border-gray-200 bg-white shadow-lg">
                              <button
                                onClick={() => openEditLoan(l)}
                                className="w-full px-4 py-2.5 text-left text-base text-blue-700 hover:bg-blue-100 hover:text-blue-900 border-b border-gray-200 cursor-pointer transition-colors font-medium"
                              >
                                Update
                              </button>
                              <button
                                onClick={() => viewLoanDetails(l.loanID)}
                                className="w-full px-4 py-2.5 text-left text-base text-gray-700 hover:bg-blue-100 hover:text-blue-700 border-b border-gray-200 cursor-pointer transition-colors font-medium"
                              >
                                View
                              </button>
                              <button
                                onClick={() => deleteLoan(l.loanID)}
                                className="w-full px-4 py-2.5 text-left text-base text-red-600 hover:bg-red-100 cursor-pointer transition-colors font-medium"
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
            <div className="flex items-center justify-between text-base text-gray-600">
              <span className="text-sm text-gray-500">Showing {loansPageData.length} of {filteredLoans.length} records</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPageLoans((p) => Math.max(1, p - 1))}
                  disabled={pageLoans === 1}
                  className="flex items-center justify-center w-8 h-8 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalLoansPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPageLoans(p)}
                    className={`w-8 h-8 rounded border text-sm font-semibold ${
                      pageLoans === p ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPageLoans((p) => Math.min(totalLoansPages, p + 1))}
                  disabled={pageLoans >= totalLoansPages}
                  className="flex items-center justify-center w-8 h-8 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}

        {tab === "schedule" && (
          <>
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-blue-600 text-white">
                  <tr>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Installment</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Due Date</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Total Due</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Paid</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Status</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {schedulePageData.map((s) => (
                    <tr key={s.installmentNo} className="hover:bg-blue-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{s.installmentNo}</td>
                      <td className="px-4 py-3 text-gray-700">{s.dueDate}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">${s.totalDue?.toLocaleString()}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">${s.paidAmount?.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${statusBadge[s.status] ?? "bg-gray-100 text-gray-700 border-gray-200"}`}>
                          {String(s.status || "")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="relative inline-flex justify-end">
                          <button
                            onClick={() => setOpenActionScheduleId((curr) => curr === s.installmentNo ? null : s.installmentNo)}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                            title="Actions"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {openActionScheduleId === s.installmentNo && (
                            <div className="absolute right-0 z-50 mt-1 w-32 rounded-xl border border-gray-200 bg-white shadow-lg">
                              <button
                                onClick={() => openEditSchedule(s)}
                                className="w-full px-4 py-2.5 text-left text-base text-blue-700 hover:bg-blue-100 hover:text-blue-900 border-b border-gray-200 cursor-pointer transition-colors font-medium"
                              >
                                Update
                              </button>
                              <button
                                onClick={() => viewScheduleDetails(s.installmentNo)}
                                className="w-full px-4 py-2.5 text-left text-base text-gray-700 hover:bg-blue-100 hover:text-blue-700 border-b border-gray-200 cursor-pointer transition-colors font-medium"
                              >
                                View
                              </button>
                              <button
                                onClick={() => { setOpenActionScheduleId(null); }}
                                className="w-full px-4 py-2.5 text-left text-base text-red-600 hover:bg-red-100 cursor-pointer transition-colors font-medium"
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
            <div className="flex items-center justify-between text-base text-gray-600">
              <span className="text-sm text-gray-500">Showing {schedulePageData.length} of {filteredSchedule.length} records</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPageSchedule((p) => Math.max(1, p - 1))}
                  disabled={pageSchedule === 1}
                  className="flex items-center justify-center w-8 h-8 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalSchedulePages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPageSchedule(p)}
                    className={`w-8 h-8 rounded border text-sm font-semibold ${
                      pageSchedule === p ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPageSchedule((p) => Math.min(totalSchedulePages, p + 1))}
                  disabled={pageSchedule >= totalSchedulePages}
                  className="flex items-center justify-center w-8 h-8 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}

        {tab === "disbursements" && (
          <>
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-blue-600 text-white">
                  <tr>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Loan ID</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Amount</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Date</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Method</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Reference</th>
                    <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] text-left">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {disbursementPageData.map((d) => (
                    <tr key={d.disbursementID} className="hover:bg-blue-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{d.loanID}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">${d.amount?.toLocaleString()}</td>
                      <td className="px-4 py-3 text-gray-700">{d.disbursedAt}</td>
                      <td className="px-4 py-3 text-gray-700">{d.method}</td>
                      <td className="px-4 py-3 text-gray-700">{d.reference || "—"}</td>
                      <td className="px-4 py-3">
                        <div className="relative inline-flex justify-end">
                          <button
                            onClick={() => setOpenActionDisbursementId((curr) => curr === d.disbursementID ? null : d.disbursementID)}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                            title="Actions"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {openActionDisbursementId === d.disbursementID && (
                            <div className="absolute right-0 z-50 mt-1 w-32 rounded-xl border border-gray-200 bg-white shadow-lg">
                              <button
                                onClick={() => openEditDisbursement(d)}
                                className="w-full px-4 py-2.5 text-left text-base text-blue-700 hover:bg-blue-100 hover:text-blue-900 border-b border-gray-200 cursor-pointer transition-colors font-medium"
                              >
                                Update
                              </button>
                              <button
                                onClick={() => viewDisbursementDetails(d.disbursementID)}
                                className="w-full px-4 py-2.5 text-left text-base text-gray-700 hover:bg-blue-100 hover:text-blue-700 border-b border-gray-200 cursor-pointer transition-colors font-medium"
                              >
                                View
                              </button>
                              <button
                                onClick={() => { setOpenActionDisbursementId(null); }}
                                className="w-full px-4 py-2.5 text-left text-base text-red-600 hover:bg-red-100 cursor-pointer transition-colors font-medium"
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
            <div className="flex items-center justify-between text-base text-gray-600">
              <span className="text-sm text-gray-500">Showing {disbursementPageData.length} of {filteredDisbursements.length} records</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPageDisbursements((p) => Math.max(1, p - 1))}
                  disabled={pageDisbursements === 1}
                  className="flex items-center justify-center w-8 h-8 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalDisbursementPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPageDisbursements(p)}
                    className={`w-8 h-8 rounded border text-sm font-semibold ${
                      pageDisbursements === p ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPageDisbursements((p) => Math.min(totalDisbursementPages, p + 1))}
                  disabled={pageDisbursements >= totalDisbursementPages}
                  className="flex items-center justify-center w-8 h-8 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
export {
  Module45DisbursementV2
};
