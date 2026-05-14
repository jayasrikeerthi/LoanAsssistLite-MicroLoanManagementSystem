import { getScheduleByLoan, updateScheduleEntry } from "./module45-disbursement.service";
import { addAuditLog } from "./module41-identity.service";
const PAYMENTS_KEY = "la_payments";
const DELINQUENCY_KEY = "la_delinquency_records";
const COLLECTION_KEY = "la_collection_actions";
function uid() {
  return window.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}
function getPayments() {
  const raw = localStorage.getItem(PAYMENTS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getPaymentsByLoan(loanID) {
  return getPayments().filter((p) => p.loanID === loanID);
}
function postPayment(data) {
  const schedule = getScheduleByLoan(data.loanID).filter((s) => s.status !== "paid" && s.status !== "waived");
  let remaining = data.amount;
  const applied = [];
  for (const entry of schedule) {
    if (remaining <= 0) break;
    const outstanding = entry.totalDue - entry.paidAmount;
    const apply = Math.min(remaining, outstanding);
    const newPaid = entry.paidAmount + apply;
    const newStatus = newPaid >= entry.totalDue ? "paid" : "partial";
    updateScheduleEntry(entry.scheduleID, { paidAmount: parseFloat(newPaid.toFixed(2)), status: newStatus });
    applied.push({ scheduleID: entry.scheduleID, amount: parseFloat(apply.toFixed(2)) });
    remaining -= apply;
  }
  const payment = {
    ...data,
    paymentID: uid(),
    paidAt: (/* @__PURE__ */ new Date()).toISOString(),
    appliedToJSON: JSON.stringify(applied),
    status: "posted"
  };
  const list = getPayments();
  list.push(payment);
  localStorage.setItem(PAYMENTS_KEY, JSON.stringify(list));
  addAuditLog({ userID: "system", action: "POST_PAYMENT", resource: "Payment", details: `$${data.amount} posted to loan ${data.loanID}` });
  return payment;
}
function reversePayment(paymentID) {
  const list = getPayments();
  const idx = list.findIndex((p) => p.paymentID === paymentID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], status: "reversed" };
  localStorage.setItem(PAYMENTS_KEY, JSON.stringify(list));
  addAuditLog({ userID: "system", action: "REVERSE_PAYMENT", resource: "Payment", details: `Payment ${paymentID} reversed` });
  return list[idx];
}
function getDelinquencyRecords() {
  const raw = localStorage.getItem(DELINQUENCY_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getDelinquencyByLoan(loanID) {
  return getDelinquencyRecords().filter((d) => d.loanID === loanID);
}
function getActiveDelinquencies() {
  return getDelinquencyRecords().filter((d) => d.status === "active");
}
function saveDelinquencyRecord(data) {
  const rec = { ...data, delinquencyID: uid(), createdAt: (/* @__PURE__ */ new Date()).toISOString() };
  const list = getDelinquencyRecords();
  list.push(rec);
  localStorage.setItem(DELINQUENCY_KEY, JSON.stringify(list));
  return rec;
}
function updateDelinquencyStatus(delinquencyID, status) {
  const list = getDelinquencyRecords();
  const idx = list.findIndex((d) => d.delinquencyID === delinquencyID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], status, resolvedAt: status === "resolved" ? (/* @__PURE__ */ new Date()).toISOString() : void 0 };
  localStorage.setItem(DELINQUENCY_KEY, JSON.stringify(list));
  return list[idx];
}
function getCollectionActions() {
  const raw = localStorage.getItem(COLLECTION_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getCollectionActionsByLoan(loanID) {
  return getCollectionActions().filter((a) => a.loanID === loanID);
}
function saveCollectionAction(data) {
  const action = { ...data, actionID: uid(), performedAt: (/* @__PURE__ */ new Date()).toISOString() };
  const list = getCollectionActions();
  list.push(action);
  localStorage.setItem(COLLECTION_KEY, JSON.stringify(list));
  addAuditLog({ userID: data.performedBy, action: `COLLECTION_${data.actionType.toUpperCase()}`, resource: "CollectionAction", details: `Loan ${data.loanID}: ${data.notes}` });
  return action;
}
export {
  getActiveDelinquencies,
  getCollectionActions,
  getCollectionActionsByLoan,
  getDelinquencyByLoan,
  getDelinquencyRecords,
  getPayments,
  getPaymentsByLoan,
  postPayment,
  reversePayment,
  saveCollectionAction,
  saveDelinquencyRecord,
  updateDelinquencyStatus
};
