import React, { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { Plus, Search, ChevronLeft, ChevronRight, AlertCircle, MoreVertical } from "lucide-react";
import {
  fetchAllPayments,
  createPayment,
  updatePayment,
  deletePayment,
  fetchAllDelinquencyRecords,
  createDelinquencyRecord,
  updateDelinquencyStatus,
  fetchAllCollectionActions,
  createCollectionAction
} from "../../services/module46-repayment-api.service";
import { fetchLoanWithDetails } from "../../services/module50-loans.service";

const PAGE_SIZE = 10;
const payBadge = {
  SUCCESS: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  FAILED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-600",
  INITIATED: "bg-blue-100 text-blue-700"
};
const delBadge = {
  ACTIVE: "bg-red-100 text-red-700",
  RESOLVED: "bg-green-100 text-green-700",
  CLOSED: "bg-gray-100 text-gray-600",
  DEFAULTED: "bg-orange-100 text-orange-700"
};

function Module46Collections() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const tabParam = params.get("tab") || "payments";

  const [tab, setTab] = useState(tabParam);
  const [payments, setPayments] = useState([]);
  const [delinquencies, setDelinquencies] = useState([]);
  const [actions, setActions] = useState([]);
  const [search, setSearch] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [delinquencyStatus, setDelinquencyStatus] = useState("all");
  const [pagePayments, setPagePayments] = useState(1);
  const [pageDelinquency, setPageDelinquency] = useState(1);
  const [pageActions, setPageActions] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [payForm, setPayForm] = useState({ loanID: "", amount: "", paidBy: "", method: "bank_transfer", reference: "" });
  const [delForm, setDelForm] = useState({ loanID: "", daysPastDue: "", outstandingAmount: "" });
  const [actForm, setActForm] = useState({ loanID: "", performedBy: "current-user", actionType: "Call", notes: "", outcome: "" });
  const [delDropdownOpen, setDelDropdownOpen] = useState(null);
  const [paymentDropdownOpen, setPaymentDropdownOpen] = useState(null);
  const [actionDropdownOpen, setActionDropdownOpen] = useState(null);
  const [viewRecord, setViewRecord] = useState(null);
  const [viewRecordTab, setViewRecordTab] = useState("");
  const [viewLoan, setViewLoan] = useState(null);
  const [viewLoanLoading, setViewLoanLoading] = useState(false);
  const [viewLoanError, setViewLoanError] = useState(null);
  const [editDelRecord, setEditDelRecord] = useState(null);
  const [editDelForm, setEditDelForm] = useState({ loanID: "", daysPastDue: "", outstandingAmount: "", status: "ACTIVE" });
  const [editPaymentRecord, setEditPaymentRecord] = useState(null);
  const [editPayForm, setEditPayForm] = useState({ loanID: "", amount: "", paidBy: "", method: "bank_transfer", reference: "" });

  useEffect(() => {
    const allowedTabs = ["payments", "delinquency", "actions"];
    setTab(allowedTabs.includes(tabParam) ? tabParam : "payments");
  }, [tabParam]);

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    setPagePayments(1);
    setPageDelinquency(1);
    setPageActions(1);
  }, [search, paymentStatus, delinquencyStatus, tab]);

  useEffect(() => {
    if (!viewRecord?.loanID) {
      setViewLoan(null);
      setViewLoanError(null);
      setViewLoanLoading(false);
      return;
    }

    let active = true;
    const loadLoan = async () => {
      try {
        setViewLoanLoading(true);
        setViewLoanError(null);
        const loan = await fetchLoanWithDetails(viewRecord.loanID);
        if (!active) return;
        if (loan) {
          setViewLoan(loan);
        } else {
          setViewLoan(null);
          setViewLoanError("Loan details unavailable");
        }
      } catch (err) {
        if (!active) return;
        setViewLoan(null);
        setViewLoanError(err.message || "Failed to load loan details");
      } finally {
        if (active) {
          setViewLoanLoading(false);
        }
      }
    };

    loadLoan();
    return () => {
      active = false;
    };
  }, [viewRecord]);

  async function refresh() {
    try {
      setLoading(true);
      setError(null);
      const [paymentsRes, delinquencyRes, actionsRes] = await Promise.all([
        fetchAllPayments(),
        fetchAllDelinquencyRecords(),
        fetchAllCollectionActions()
      ]);
      setPayments((paymentsRes || []).slice());
      setDelinquencies((delinquencyRes || []).slice());
      setActions((actionsRes || []).slice());
    } catch (err) {
      setError(err.message || "Failed to load repayment data");
    } finally {
      setLoading(false);
    }
  }

  const q = search.toLowerCase();
  const filteredPayments = payments.filter((p) =>
    [p.paymentID, p.paidBy].some((v) =>
      String(v).toLowerCase().includes(q)
    )
  );
  const filteredDelinquencies = delinquencies.filter((d) =>
    [d.loanID, d.daysPastDue, d.outstandingAmount, d.status].some((v) =>
      String(v).toLowerCase().includes(q)
    )
  );
  const filteredActions = actions.filter((a) =>
    [a.loanID, a.performedBy, a.actionType, a.notes, a.outcome || ""].some((v) =>
      String(v).toLowerCase().includes(q)
    )
  );

  const paymentRows = filteredPayments.filter(
    (p) => paymentStatus === "all" || String(p.status).toUpperCase() === paymentStatus
  );
  const paymentPageData = paymentRows.slice((pagePayments - 1) * PAGE_SIZE, pagePayments * PAGE_SIZE);
  const totalPaymentPages = Math.max(1, Math.ceil(paymentRows.length / PAGE_SIZE));

  const delinquencyRows = filteredDelinquencies.filter(
    (d) => delinquencyStatus === "all" || String(d.status).toUpperCase() === delinquencyStatus
  );
  const delinquencyPageData = delinquencyRows.slice((pageDelinquency - 1) * PAGE_SIZE, pageDelinquency * PAGE_SIZE);
  const totalDelinquencyPages = Math.max(1, Math.ceil(delinquencyRows.length / PAGE_SIZE));

  const actionsPageData = filteredActions.slice((pageActions - 1) * PAGE_SIZE, pageActions * PAGE_SIZE);
  const totalActionsPages = Math.max(1, Math.ceil(filteredActions.length / PAGE_SIZE));

  const tableTitle = tab === "payments" ? "Payments" : tab === "delinquency" ? "Delinquency" : "Actions";

  return (
    <div className="p-8">
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-900">Error</p>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {loading && (
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3 text-blue-800 text-sm">
          Loading repayment data...
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Repayment Tracking & Collections</h1>
          <p className="text-gray-500 mt-1">Post payments, track delinquencies and log collection actions</p>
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
          { label: "Total Payments", value: payments.length },
          {
            label: "Total Collected",
            value: `$${payments
              .filter((p) => String(p.status).toUpperCase() === "SUCCESS")
              .reduce((s, p) => s + Number(p.amount || 0), 0)
              .toLocaleString()}`
          },
          {
            label: "Active Delinquencies",
            value: delinquencies.filter((d) => String(d.status).toUpperCase() === "ACTIVE").length
          },
          { label: "Collection Actions", value: actions.length }
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {(showForm || editPaymentRecord) && tab === "payments" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">{editPaymentRecord ? "Edit Payment" : "Post Payment"}</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const formData = editPaymentRecord ? editPayForm : payForm;
                
                // Fetch loan details to get principal
                const loan = await fetchLoanWithDetails(Number(formData.loanID));
                if (!loan) {
                  throw new Error("Loan not found");
                }

                // Calculate outstanding balance (excluding current payment if editing)
                const successfulPayments = payments.filter(p => 
                  Number(p.loanID) === Number(formData.loanID) && 
                  String(p.status).toUpperCase() === "SUCCESS" &&
                  (!editPaymentRecord || p.paymentID !== editPaymentRecord.paymentID)
                );
                const totalPaid = successfulPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
                const outstandingBalance = Number(loan.principal || 0) - totalPaid;

                // Validate payment amount
                if (Number(formData.amount) > outstandingBalance) {
                  throw new Error("Payment amount exceeds the outstanding principal balance.");
                }

                if (editPaymentRecord) {
                  await updatePayment(editPaymentRecord.paymentID, {
                    loanID: Number(formData.loanID),
                    amount: Number(formData.amount),
                    paidBy: formData.paidBy,
                    method: formData.method,
                    reference: formData.reference,
                    status: editPaymentRecord.status || "SUCCESS"
                  });
                  setEditPaymentRecord(null);
                  setEditPayForm({ loanID: "", amount: "", paidBy: "", method: "bank_transfer", reference: "" });
                } else {
                  await createPayment({
                    loanID: Number(formData.loanID),
                    amount: Number(formData.amount),
                    paidBy: formData.paidBy,
                    method: formData.method,
                    reference: formData.reference,
                    status: "SUCCESS"
                  });
                  setShowForm(false);
                  setPayForm({ loanID: "", amount: "", paidBy: "", method: "bank_transfer", reference: "" });
                }
                await refresh();
              } catch (err) {
                setError(err.message || "Failed to save payment");
              }
            }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Loan ID</label>
              <input
                required
                type="number"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={editPaymentRecord ? editPayForm.loanID : payForm.loanID}
                onChange={(e) => {
                  if (editPaymentRecord) {
                    setEditPayForm({ ...editPayForm, loanID: e.target.value });
                  } else {
                    setPayForm({ ...payForm, loanID: e.target.value });
                  }
                }}
                disabled={!!editPaymentRecord}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
              <input
                required
                type="number"
                step="0.01"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={editPaymentRecord ? editPayForm.amount : payForm.amount}
                onChange={(e) => {
                  if (editPaymentRecord) {
                    setEditPayForm({ ...editPayForm, amount: e.target.value });
                  } else {
                    setPayForm({ ...payForm, amount: e.target.value });
                  }
                }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Paid By</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={editPaymentRecord ? editPayForm.paidBy : payForm.paidBy}
                onChange={(e) => {
                  if (editPaymentRecord) {
                    setEditPayForm({ ...editPayForm, paidBy: e.target.value });
                  } else {
                    setPayForm({ ...payForm, paidBy: e.target.value });
                  }
                }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Method</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={editPaymentRecord ? editPayForm.method : payForm.method}
                onChange={(e) => {
                  if (editPaymentRecord) {
                    setEditPayForm({ ...editPayForm, method: e.target.value });
                  } else {
                    setPayForm({ ...payForm, method: e.target.value });
                  }
                }}
              >
                {['cash', 'bank_transfer', 'mobile_money', 'cheque'].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reference</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={editPaymentRecord ? editPayForm.reference : payForm.reference}
                onChange={(e) => {
                  if (editPaymentRecord) {
                    setEditPayForm({ ...editPayForm, reference: e.target.value });
                  } else {
                    setPayForm({ ...payForm, reference: e.target.value });
                  }
                }}
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700"
              >
                {editPaymentRecord ? "Update" : "Post"}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (editPaymentRecord) {
                    setEditPaymentRecord(null);
                    setEditPayForm({ loanID: "", amount: "", paidBy: "", method: "bank_transfer", reference: "" });
                  } else {
                    setShowForm(false);
                    setPayForm({ loanID: "", amount: "", paidBy: "", method: "bank_transfer", reference: "" });
                  }
                }}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {showForm && tab === "delinquency" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Record Delinquency</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createDelinquencyRecord({
                  loanID: Number(delForm.loanID),
                  daysPastDue: Number(delForm.daysPastDue),
                  outstandingAmount: Number(delForm.outstandingAmount),
                  status: "ACTIVE"
                });
                setShowForm(false);
                setDelForm({ loanID: "", daysPastDue: "", outstandingAmount: "" });
                await refresh();
              } catch (err) {
                setError(err.message || "Failed to create delinquency");
              }
            }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Loan ID</label>
              <input
                required
                type="number"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={delForm.loanID}
                onChange={(e) => setDelForm({ ...delForm, loanID: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Days Past Due</label>
              <input
                required
                type="number"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={delForm.daysPastDue}
                onChange={(e) => setDelForm({ ...delForm, daysPastDue: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Outstanding Amount ($)</label>
              <input
                required
                type="number"
                step="0.01"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={delForm.outstandingAmount}
                onChange={(e) => setDelForm({ ...delForm, outstandingAmount: e.target.value })}
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm"
              >
                Record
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

      {showForm && tab === "actions" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Log Collection Action</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createCollectionAction({
                  loanID: Number(actForm.loanID),
                  performedBy: actForm.performedBy,
                  actionType: actForm.actionType,
                  notes: actForm.notes,
                  outcome: actForm.outcome
                });
                setShowForm(false);
                setActForm({ loanID: "", performedBy: "current-user", actionType: "Call", notes: "", outcome: "" });
                await refresh();
              } catch (err) {
                setError(err.message || "Failed to create collection action");
              }
            }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Loan ID</label>
              <input
                required
                type="number"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={actForm.loanID}
                onChange={(e) => setActForm({ ...actForm, loanID: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Action Type</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={actForm.actionType}
                onChange={(e) => setActForm({ ...actForm, actionType: e.target.value })}
              >
                {['Call', 'Visit', 'Notice', 'SMS', 'Email'].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Outcome</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={actForm.outcome}
                onChange={(e) => setActForm({ ...actForm, outcome: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={actForm.notes}
                onChange={(e) => setActForm({ ...actForm, notes: e.target.value })}
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm"
              >
                Log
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

      {viewRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
          <div className="w-full max-w-2xl rounded-[20px] border border-gray-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">
                  {viewRecordTab === "payments" ? "Payment Details" : viewRecordTab === "delinquency" ? "Delinquency Details" : "Collection Action Details"}
                </h2>
                <p className="text-sm text-gray-500 mt-1">Inspect the selected record.</p>
              </div>
              <button
                onClick={() => setViewRecord(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
              >
                ×
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 text-sm text-gray-700">
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                <h3 className="text-base font-semibold text-gray-900 mb-2">Loan Details</h3>
                {viewLoanLoading ? (
                  <p className="text-sm text-gray-500">Loading loan details...</p>
                ) : viewLoan ? (
                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-700">
                    <div className="font-medium">Loan ID</div>
                    <div>{viewLoan.loanId || viewRecord.loanID}</div>
                    <div className="font-medium">Status</div>
                    <div>{viewLoan.status || '—'}</div>
                    <div className="font-medium">Principal</div>
                    <div>${Number(viewLoan.principal || 0).toLocaleString()}</div>
                    <div className="font-medium">Term</div>
                    <div>{viewLoan.termMonths} months</div>
                    <div className="font-medium">Interest Rate</div>
                    <div>{viewLoan.interestRateAnnual}%</div>
                    <div className="font-medium">Start Date</div>
                    <div>{viewLoan.startDate ? new Date(viewLoan.startDate).toLocaleDateString() : '—'}</div>
                    <div className="font-medium">Maturity Date</div>
                    <div>{viewLoan.maturityDate ? new Date(viewLoan.maturityDate).toLocaleDateString() : '—'}</div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Loan details unavailable for Loan ID {viewRecord.loanID || '—'}.</p>
                )}
              </div>
              {viewRecordTab === "payments" && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Payment ID</span>
                    <span>{viewRecord.paymentID}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Loan ID</span>
                    <span>{viewRecord.loanID}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Amount</span>
                    <span>${Number(viewRecord.amount || 0).toLocaleString()}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Paid By</span>
                    <span>{viewRecord.paidBy || '—'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Date</span>
                    <span>{viewRecord.paidAt ? new Date(viewRecord.paidAt).toLocaleDateString() : '—'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Method</span>
                    <span>{viewRecord.method || '—'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Reference</span>
                    <span>{viewRecord.reference || '—'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Status</span>
                    <span>{viewRecord.status || '—'}</span>
                  </div>
                </>
              )}
              {viewRecordTab === "delinquency" && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Loan ID</span>
                    <span>{viewRecord.loanID}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Days Past Due</span>
                    <span>{viewRecord.daysPastDue} days</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Outstanding Amount</span>
                    <span>${Number(viewRecord.outstandingAmount || 0).toLocaleString()}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Created</span>
                    <span>{viewRecord.createdAt ? new Date(viewRecord.createdAt).toLocaleDateString() : '—'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Status</span>
                    <span>{viewRecord.status || '—'}</span>
                  </div>
                </>
              )}
              {viewRecordTab === "actions" && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Action ID</span>
                    <span>{viewRecord.actionID}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Loan ID</span>
                    <span>{viewRecord.loanID}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Performed By</span>
                    <span>{viewRecord.performedBy || '—'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Type</span>
                    <span>{viewRecord.actionType || '—'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Notes</span>
                    <span>{viewRecord.notes || '—'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Outcome</span>
                    <span>{viewRecord.outcome || '—'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <span className="font-medium">Date</span>
                    <span>{viewRecord.performedAt ? new Date(viewRecord.performedAt).toLocaleDateString() : '—'}</span>
                  </div>
                </>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setViewRecord(null)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.02em] text-gray-700">{tableTitle}</p>
          </div>
          <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 w-full md:w-80">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              placeholder={`Search ${tableTitle.toLowerCase()}…`}
              className="w-full text-base font-semibold text-black placeholder:text-black/60 outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {tab === "payments" && (
            <div className="flex items-center gap-2 md:ml-auto">
              <label className="text-sm font-medium text-gray-700" htmlFor="payment-status">
                Status
              </label>
              <select
                id="payment-status"
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
              >
                <option value="all">All</option>
                <option value="SUCCESS">SUCCESS</option>
                <option value="PENDING">PENDING</option>
                <option value="FAILED">FAILED</option>
                <option value="CANCELLED">CANCELLED</option>
                <option value="INITIATED">INITIATED</option>
              </select>
            </div>
          )}
          {tab === "delinquency" && (
            <div className="flex items-center gap-2 md:ml-auto">
              <label className="text-sm font-medium text-gray-700" htmlFor="delinquency-status">
                Status
              </label>
              <select
                id="delinquency-status"
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={delinquencyStatus}
                onChange={(e) => setDelinquencyStatus(e.target.value)}
              >
                <option value="all">All</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="RESOLVED">RESOLVED</option>
                <option value="CLOSED">CLOSED</option>
                <option value="DEFAULTED">DEFAULTED</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {tab === "payments" && (
        <>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-visible">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-blue-600 text-white">
                <tr>
                  {[
                    "Payment ID",
                    "Loan",
                    "Amount",
                    "Paid By",
                    "Date",
                    "Method",
                    "Reference",
                    "Status",
                    "Actions"
                  ].map((h) => (
                    <th
                      key={h}
                      className={`px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] ${["Status", "Actions"].includes(h) ? "text-center" : "text-left"}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paymentPageData.map((p) => (
                  <tr key={p.paymentID} className="hover:bg-blue-50">
                    <td className="px-4 py-3 text-base font-medium text-gray-900">{p.paymentID}</td>
                    <td className="px-4 py-3 text-base text-gray-700">{p.loanID}</td>
                    <td className="px-4 py-3 text-base font-semibold text-green-700">${Number(p.amount || 0).toLocaleString()}</td>
                    <td className="px-4 py-3 text-base text-gray-600">{p.paidBy || '—'}</td>
                    <td className="px-4 py-3 text-base text-gray-500">{p.paidAt ? new Date(p.paidAt).toLocaleDateString() : '—'}</td>
                    <td className="px-4 py-3 text-base text-gray-600">{p.method || '—'}</td>
                    <td className="px-4 py-3 text-base text-gray-500">{p.reference || '—'}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${payBadge[p.status] || 'bg-gray-100 text-gray-600'}`}>
                        {p.status || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="relative inline-flex justify-center">
                        <button
                          onClick={() => setPaymentDropdownOpen(paymentDropdownOpen === p.paymentID ? null : p.paymentID)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                          title="Actions"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {paymentDropdownOpen === p.paymentID && (
                          <div className="absolute right-0 z-[100] mt-1 w-32 rounded-xl border border-gray-200 bg-white shadow-lg">
                            <button
                              onClick={() => {
                                setViewRecord(p);
                                setViewRecordTab("payments");
                                setPaymentDropdownOpen(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                            >
                              View
                            </button>
                            <button
                              onClick={() => {
                                setEditPaymentRecord(p);
                                setEditPayForm({
                                  loanID: String(p.loanID || ""),
                                  amount: String(p.amount || ""),
                                  paidBy: p.paidBy || "",
                                  method: p.method || "bank_transfer",
                                  reference: p.reference || ""
                                });
                                setPaymentDropdownOpen(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-yellow-50 hover:text-yellow-700"
                            >
                              Edit
                            </button>
                            <button
                              onClick={async () => {
                                if (window.confirm("Are you sure you want to delete this payment?")) {
                                  try {
                                    await deletePayment(p.paymentID);
                                    await refresh();
                                  } catch (err) {
                                    setError(err.message || "Failed to delete payment");
                                  }
                                }
                                setPaymentDropdownOpen(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 hover:text-red-700"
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
          <div className="mt-3 flex items-center justify-between text-sm text-gray-600 bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
            <span>
              Showing {paymentPageData.length} of {paymentRows.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPagePayments((p) => Math.max(1, p - 1))}
                disabled={pagePayments === 1}
                className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>
                Page {pagePayments} / {totalPaymentPages}
              </span>
              <button
                onClick={() => setPagePayments((p) => Math.min(totalPaymentPages, p + 1))}
                disabled={pagePayments >= totalPaymentPages}
                className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {tab === "delinquency" && (
        <>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-visible">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-blue-600 text-white">
                <tr>
                  {[
                    "Loan ID",
                    "Days Past Due",
                    "Outstanding",
                    "Created",
                    "Status",
                    "Actions"
                  ].map((h) => (
                    <th
                      key={h}
                      className={`px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] ${["Status", "Actions"].includes(h) ? "text-center" : "text-left"}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {delinquencyPageData.map((d) => (
                  <tr key={d.delinquencyID} className="hover:bg-blue-50">
                    <td className="px-4 py-3 text-base text-gray-700">{d.loanID}</td>
                    <td className="px-4 py-3 text-base font-semibold text-red-600">{d.daysPastDue} days</td>
                    <td className="px-4 py-3 text-base font-semibold text-gray-900">${Number(d.outstandingAmount || 0).toLocaleString()}</td>
                    <td className="px-4 py-3 text-base text-gray-500">{d.createdAt ? new Date(d.createdAt).toLocaleDateString() : '—'}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${delBadge[d.status] || 'bg-gray-100 text-gray-600'}`}>
                        {d.status || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="relative inline-flex justify-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDelDropdownOpen(delDropdownOpen === d.delinquencyID ? null : d.delinquencyID);
                          }}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {delDropdownOpen === d.delinquencyID && (
                          <div className="absolute right-0 z-[100] mt-1 w-36 rounded-xl border border-gray-200 bg-white shadow-lg">
                            <button
                              onClick={() => {
                                setViewRecord(d);
                                setViewRecordTab("delinquency");
                                setDelDropdownOpen(null);
                              }}
                              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                            >
                              View
                            </button>
                            <button
                              onClick={() => {
                                setEditDelRecord(d);
                                setEditDelForm({
                                  loanID: String(d.loanID),
                                  daysPastDue: String(d.daysPastDue),
                                  outstandingAmount: String(d.outstandingAmount),
                                  status: d.status || "ACTIVE"
                                });
                                setDelDropdownOpen(null);
                              }}
                              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                            >
                              Update
                            </button>
                            <button
                              onClick={async () => {
                                setDelDropdownOpen(null);
                                if (!window.confirm("Delete this delinquency record?")) return;
                                try {
                                  const { updateDelinquencyRecord: upd } = await import(
                                    "../../services/module46-repayment-api.service"
                                  );
                                  await upd(d.delinquencyID, { ...d, status: "CLOSED" });
                                  await refresh();
                                } catch (err) {
                                  setError(err.message || "Failed to delete delinquency");
                                }
                              }}
                              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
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

          {editDelRecord && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setEditDelRecord(null)}>
              <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-lg font-semibold mb-4">Update Delinquency Record</h2>
                <form
                  onSubmit={async (ev) => {
                    ev.preventDefault();
                    try {
                      const { updateDelinquencyRecord: upd } = await import(
                        "../../services/module46-repayment-api.service"
                      );
                      await upd(editDelRecord.delinquencyID, {
                        loanID: Number(editDelForm.loanID),
                        daysPastDue: Number(editDelForm.daysPastDue),
                        outstandingAmount: Number(editDelForm.outstandingAmount),
                        status: editDelForm.status
                      });
                      setEditDelRecord(null);
                      await refresh();
                    } catch (err) {
                      setError(err.message || "Failed to update delinquency");
                    }
                  }}
                  className="grid grid-cols-1 gap-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Loan ID</label>
                    <input
                      type="number"
                      required
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                      value={editDelForm.loanID}
                      onChange={(e) => setEditDelForm({ ...editDelForm, loanID: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Days Past Due</label>
                    <input
                      type="number"
                      required
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                      value={editDelForm.daysPastDue}
                      onChange={(e) => setEditDelForm({ ...editDelForm, daysPastDue: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Outstanding Amount ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                      value={editDelForm.outstandingAmount}
                      onChange={(e) => setEditDelForm({ ...editDelForm, outstandingAmount: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                      value={editDelForm.status}
                      onChange={(e) => setEditDelForm({ ...editDelForm, status: e.target.value })}
                    >
                      {['ACTIVE', 'RESOLVED', 'CLOSED', 'DEFAULTED'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditDelRecord(null)}
                      className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between text-sm text-gray-600 bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
            <span>
              Showing {delinquencyPageData.length} of {delinquencyRows.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPageDelinquency((p) => Math.max(1, p - 1))}
                disabled={pageDelinquency === 1}
                className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>
                Page {pageDelinquency} / {totalDelinquencyPages}
              </span>
              <button
                onClick={() => setPageDelinquency((p) => Math.min(totalDelinquencyPages, p + 1))}
                disabled={pageDelinquency >= totalDelinquencyPages}
                className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {tab === "actions" && (
        <>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-visible">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-blue-600 text-white">
                <tr>
                  {[
                    "Action ID",
                    "Loan ID",
                    "Performed By",
                    "Type",
                    "Notes",
                    "Outcome",
                    "Date",
                    "Actions"
                  ].map((h) => (
                    <th
                      key={h}
                      className={`px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em] ${h === "Actions" ? "text-center" : "text-left"}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {actionsPageData.map((a) => (
                  <tr key={a.actionID} className="hover:bg-blue-50">
                    <td className="px-4 py-3 text-base font-medium text-gray-900">{a.actionID}</td>
                    <td className="px-4 py-3 text-base text-gray-700">{a.loanID}</td>
                    <td className="px-4 py-3 text-base text-gray-600">{a.performedBy || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold uppercase bg-blue-100 text-blue-700">
                        {a.actionType || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-base text-gray-500 max-w-xs truncate">{a.notes || '—'}</td>
                    <td className="px-4 py-3 text-base text-gray-600">{a.outcome || '—'}</td>
                    <td className="px-4 py-3 text-base text-gray-500">{a.performedAt ? new Date(a.performedAt).toLocaleDateString() : '—'}</td>
                    <td className="px-4 py-3 text-center">
                      <div className="relative inline-flex justify-center">
                        <button
                          onClick={() => setActionDropdownOpen(actionDropdownOpen === a.actionID ? null : a.actionID)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                          title="Actions"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {actionDropdownOpen === a.actionID && (
                          <div className="absolute right-0 z-[100] mt-1 w-32 rounded-xl border border-gray-200 bg-white shadow-lg">
                            <button
                              onClick={() => {
                                setViewRecord(a);
                                setViewRecordTab("actions");
                                setActionDropdownOpen(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                            >
                              View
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
          <div className="mt-3 flex items-center justify-between text-sm text-gray-600 bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
            <span>
              Showing {actionsPageData.length} of {filteredActions.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPageActions((p) => Math.max(1, p - 1))}
                disabled={pageActions === 1}
                className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>
                Page {pageActions} / {totalActionsPages}
              </span>
              <button
                onClick={() => setPageActions((p) => Math.min(totalActionsPages, p + 1))}
                disabled={pageActions >= totalActionsPages}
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

export { Module46Collections };