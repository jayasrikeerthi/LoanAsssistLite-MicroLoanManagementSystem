import { addAuditLog } from "./module41-identity.service";
const LOANS_KEY = "la_loans";
const SCHEDULE_KEY = "la_schedule_entries";
const DISBURSEMENT_KEY = "la_disbursements";
const API_BASE = "";
const LOANS_API = `${API_BASE}/loanAssistLite/loans`;
const DISBURSEMENTS_API = `${API_BASE}/loanAssistLite/disbursements`;
const SCHEDULES_API = `${API_BASE}/loanAssistLite/schedules`;
function uid() {
  return window.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}
function getLoans() {
  const raw = localStorage.getItem(LOANS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getLoanById(loanID) {
  return getLoans().find((l) => l.loanID === loanID) ?? null;
}
function getLoansByStatus(status) {
  return getLoans().filter((l) => l.status === status);
}
function saveLoan(data) {
  const loan = { ...data, loanID: uid(), createdAt: (/* @__PURE__ */ new Date()).toISOString() };
  const list = getLoans();
  list.push(loan);
  localStorage.setItem(LOANS_KEY, JSON.stringify(list));
  addAuditLog({ userID: "system", action: "CREATE_LOAN", resource: "Loan", details: `Loan ${loan.loanID} created for $${loan.principal}` });
  return loan;
}
function updateLoanStatus(loanID, status) {
  const list = getLoans();
  const idx = list.findIndex((l) => l.loanID === loanID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], status };
  localStorage.setItem(LOANS_KEY, JSON.stringify(list));
  return list[idx];
}
function deleteLoan(loanID) {
  const list = getLoans().filter((l) => l.loanID !== loanID);
  localStorage.setItem(LOANS_KEY, JSON.stringify(list));
  addAuditLog({ userID: "system", action: "DELETE_LOAN", resource: "Loan", details: `Loan ${loanID} deleted` });
  return true;
}
function getScheduleEntries() {
  const raw = localStorage.getItem(SCHEDULE_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getScheduleByLoan(loanID) {
  return getScheduleEntries().filter((s) => s.loanID === loanID).sort((a, b) => a.installmentNo - b.installmentNo);
}
function saveScheduleEntry(data) {
  const entry = { ...data, scheduleID: uid() };
  const list = getScheduleEntries();
  list.push(entry);
  localStorage.setItem(SCHEDULE_KEY, JSON.stringify(list));
  return entry;
}
function updateScheduleEntry(scheduleID, patch) {
  const list = getScheduleEntries();
  const idx = list.findIndex((s) => s.scheduleID === scheduleID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  localStorage.setItem(SCHEDULE_KEY, JSON.stringify(list));
  return list[idx];
}
function generateAmortisationSchedule(loan) {
  const monthlyRate = loan.interestRateAnnual / 100 / 12;
  const n = loan.termMonths;
  const P = loan.principal;
  const emi = monthlyRate === 0 ? P / n : P * monthlyRate * Math.pow(1 + monthlyRate, n) / (Math.pow(1 + monthlyRate, n) - 1);
  let balance = P;
  const entries = [];
  const startDate = new Date(loan.startDate);
  for (let i = 1; i <= n; i++) {
    const interest = balance * monthlyRate;
    const principal = emi - interest;
    const dueDate = new Date(startDate);
    dueDate.setMonth(dueDate.getMonth() + i);
    const entry = saveScheduleEntry({
      loanID: loan.loanID,
      installmentNo: i,
      dueDate: dueDate.toISOString().slice(0, 10),
      principalDue: parseFloat(principal.toFixed(2)),
      interestDue: parseFloat(interest.toFixed(2)),
      feesDue: 0,
      totalDue: parseFloat(emi.toFixed(2)),
      paidAmount: 0,
      status: "scheduled"
    });
    entries.push(entry);
    balance -= principal;
  }
  return entries;
}
function getDisbursements() {
  const raw = localStorage.getItem(DISBURSEMENT_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getDisbursementsByLoan(loanID) {
  return getDisbursements().filter((d) => d.loanID === loanID);
}
function saveDisbursement(data) {
  const d = { ...data, disbursementID: uid(), disbursedAt: (/* @__PURE__ */ new Date()).toISOString() };
  const list = getDisbursements();
  list.push(d);
  localStorage.setItem(DISBURSEMENT_KEY, JSON.stringify(list));
  updateLoanStatus(data.loanID, "active");
  addAuditLog({ userID: data.disbursedBy, action: "DISBURSE_LOAN", resource: "Disbursement", details: `Loan ${data.loanID} disbursed $${data.amount} via ${data.method}` });
  return d;
}
function toBackendLoanStatus(status) {
  if (typeof status === "string") {
    const normalized = status.toUpperCase();
    if (["CREATED", "PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"].includes(normalized)) {
      return normalized;
    }
  }
  const map = {
    pending_disbursement: "PENDING",
    active: "IN_PROGRESS",
    closed: "COMPLETED",
    defaulted: "CANCELLED",
    written_off: "CANCELLED"
  };
  return map[status] ?? "PENDING";
}
function fromBackendLoanStatus(status) {
  return String(status || "PENDING").toUpperCase();
}
function fromBackendScheduleStatus(status) {
  return String(status || "PENDING").toUpperCase();
}
function toLocalDateTimeString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${y}-${m}-${d}T${hh}:${mm}:${ss}`;
}
async function apiGet(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  return response.json();
}
async function apiSend(url, method, body) {
  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    let details = "";
    try {
      details = await response.text();
    } catch {
    }
    throw new Error(`Request failed (${response.status})${details ? `: ${details}` : ""}`);
  }
  return response.json().catch(() => ({}));
}
function mapLoanAggregateToUi(item) {
  const loan = item?.loan ?? {};
  const application = item?.application ?? null;
  const product = item?.product ?? null;
  return {
    loanID: String(loan.loanId ?? ""),
    applicationID: String(loan.applicationID ?? ""),
    productID: String(loan.productID ?? ""),
    principal: Number(loan.principal ?? 0),
    termMonths: Number(loan.termMonths ?? 0),
    interestRateAnnual: Number(loan.interestRateAnnual ?? 0),
    startDate: loan.startDate ?? "",
    maturityDate: loan.maturityDate ?? "",
    status: fromBackendLoanStatus(loan.status),
    application,
    product
  };
}
function mapDisbursementAggregateToUi(item) {
  const d = item?.disbursement ?? {};
  return {
    disbursementID: String(d.disbursementId ?? ""),
    loanID: String(d.loanId ?? ""),
    amount: Number(d.amount ?? 0),
    disbursedBy: d.disbursedBy ?? "",
    disbursedAt: d.disbursedAt ?? "",
    method: d.method ?? "",
    reference: d.reference ?? ""
  };
}
function mapScheduleAggregateToUi(item, index) {
  const s = item?.schedule ?? {};
  return {
    scheduleID: String(s.scheduleId ?? ""),
    loanID: String(s.loanId ?? ""),
    installmentNo: index + 1,
    dueDate: s.dueDate ?? "",
    principalDue: Number(s.principalDue ?? 0),
    interestDue: Number(s.interestDue ?? 0),
    feesDue: Number(s.feesDue ?? 0),
    totalDue: Number(s.totalDue ?? 0),
    paidAmount: Number(s.paidAmount ?? 0),
    status: fromBackendScheduleStatus(s.status)
  };
}
async function fetchLoansFromApi() {
  const result = await apiGet(`${LOANS_API}/all`);
  return Array.isArray(result?.data) ? result.data.map(mapLoanAggregateToUi) : [];
}
async function fetchDisbursementsFromApi() {
  const result = await apiGet(`${DISBURSEMENTS_API}/all`);
  return Array.isArray(result?.data) ? result.data.map(mapDisbursementAggregateToUi) : [];
}
async function fetchAllSchedulesFromApi() {
  const result = await apiGet(`${SCHEDULES_API}/all`);
  return Array.isArray(result?.data) ? result.data.map(mapScheduleAggregateToUi) : [];
}

async function fetchScheduleByLoanFromApi(loanID) {
  const result = await apiGet(`${SCHEDULES_API}/loan/${encodeURIComponent(loanID)}`);
  return Array.isArray(result?.data) ? result.data.map(mapScheduleAggregateToUi) : [];
}
async function createLoanInApi(data) {
  return apiSend(`${LOANS_API}/new`, "POST", {
    applicationID: Number(data.applicationID),
    productID: Number(data.productID),
    principal: Number(data.principal),
    termMonths: Number(data.termMonths),
    interestRateAnnual: Number(data.interestRateAnnual),
    startDate: data.startDate,
    maturityDate: data.maturityDate,
    status: toBackendLoanStatus(data.status)
  });
}
async function updateLoanInApi(loanID, data) {
  return apiSend(`${LOANS_API}/${loanID}/update`, "PUT", {
    principal: Number(data.principal),
    termMonths: Number(data.termMonths),
    interestRateAnnual: Number(data.interestRateAnnual),
    startDate: data.startDate,
    status: data.status
  });
}
async function createScheduleInApi(data) {
  return apiSend(`${SCHEDULES_API}/new`, "POST", {
    loanID: Number(data.loanID),
    installmentNo: Number(data.installmentNo),
    dueDate: data.dueDate,
    totalDue: Number(data.totalDue),
    paidAmount: Number(data.paidAmount || 0),
    status: data.status || "PENDING"
  });
}
async function updateScheduleInApi(scheduleID, data) {
  return apiSend(`${SCHEDULES_API}/${scheduleID}`, "PUT", {
    installmentNo: Number(data.installmentNo),
    dueDate: data.dueDate,
    totalDue: Number(data.totalDue),
    paidAmount: Number(data.paidAmount || 0),
    status: data.status
  });
}
async function deleteLoanInApi(loanID) {
  return apiSend(`${LOANS_API}/${loanID}`, "DELETE");
}
async function createDisbursementInApi(data) {
  const methodMap = {
    bank_transfer: "Bank Transfer",
    cash: "Cash",
    mobile_money: "Mobile Money",
    cheque: "Cheque"
  };
  return apiSend(`${DISBURSEMENTS_API}/new`, "POST", {
    loanId: Number(data.loanID),
    amount: Number(data.amount),
    disbursedBy: data.disbursedBy || "loan-officer",
    disbursedAt: data.disbursedAt || toLocalDateTimeString(data.date ? new Date(data.date) : undefined),
    method: methodMap[data.method] ?? data.method,
    reference: data.reference || ""
  });
}
async function updateDisbursementInApi(disbursementID, data) {
  const methodMap = {
    bank_transfer: "Bank Transfer",
    cash: "Cash",
    mobile_money: "Mobile Money",
    cheque: "Cheque"
  };
  return apiSend(`${DISBURSEMENTS_API}/${disbursementID}`, "PUT", {
    loanId: Number(data.loanID),
    amount: Number(data.amount),
    disbursedBy: data.disbursedBy || "loan-officer",
    disbursedAt: data.disbursedAt,
    method: methodMap[data.method] ?? data.method,
    reference: data.reference || ""
  });
}
export {
  createDisbursementInApi,
  createLoanInApi,
  createScheduleInApi,
  deleteLoan,
  deleteLoanInApi,
  fetchAllSchedulesFromApi,
  fetchDisbursementsFromApi,
  fetchLoansFromApi,
  fetchScheduleByLoanFromApi,
  generateAmortisationSchedule,
  getDisbursements,
  getDisbursementsByLoan,
  getLoanById,
  getLoans,
  getLoansByStatus,
  getScheduleByLoan,
  getScheduleEntries,
  saveDisbursement,
  saveLoan,
  saveScheduleEntry,
  updateDisbursementInApi,
  updateLoanInApi,
  updateLoanStatus,
  updateScheduleEntry,
  updateScheduleInApi
};
