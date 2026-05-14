import { getLoans, getScheduleEntries, getDisbursements } from "./module45-disbursement.service";
import { getActiveDelinquencies } from "./module46-collections.service";
import { getApplications } from "./module42-applicant.service";
const REPORTS_KEY = "la_reports";
const KPI_KEY = "la_kpis";
const BACKEND_KPI_BASE = "/loanAssistLite/kpi";
function uid() {
  return window.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}
async function backendFetch(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${response.status} ${response.statusText}: ${body}`);
  }
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
function getReports() {
  const raw = localStorage.getItem(REPORTS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getReportsByScope(scope) {
  return getReports().filter((r) => r.scope === scope);
}
function saveReport(data) {
  const report = { ...data, reportID: uid(), generatedAt: (/* @__PURE__ */ new Date()).toISOString() };
  const list = getReports();
  list.push(report);
  localStorage.setItem(REPORTS_KEY, JSON.stringify(list));
  return report;
}
function getKPIs() {
  const raw = localStorage.getItem(KPI_KEY);
  return raw ? JSON.parse(raw) : [];
}
function normalizeKpi(kpi) {
  return {
    ...kpi,
    kpiID: kpi.kpiID ?? kpi.kpiId,
    name: kpi.name || "",
    definition: kpi.definition || "",
    target: Number(kpi.target) || 0,
    currentValue: Number(kpi.currentValue) || 0,
    reportingPeriod: kpi.reportingPeriod || "",
    scope: kpi.scope || "Portfolio"
  };
}
async function getKPIsRemote() {
  try {
    const data = await backendFetch(`${BACKEND_KPI_BASE}/all`);
    return Array.isArray(data) ? data.map(normalizeKpi) : [];
  } catch {
    return getKPIs();
  }
}
function saveKPI(data) {
  return saveKPIRemote(data);
}
async function saveKPIRemote(data) {
  try {
    const body = {
      name: data.name,
      definition: data.definition,
      target: Number(data.target),
      currentValue: Number(data.currentValue),
      reportingPeriod: data.reportingPeriod,
      scope: data.scope || "Portfolio"
    };
    await backendFetch(`${BACKEND_KPI_BASE}/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    return await getKPIsRemote();
  } catch {
    const kpi = { ...data, kpiID: uid() };
    const list = getKPIs();
    list.push(kpi);
    localStorage.setItem(KPI_KEY, JSON.stringify(list));
    return kpi;
  }
}
async function updateKPIRemote(kpiID, patch) {
  const current = getKPIs().find((k) => String(k.kpiID) === String(kpiID));
  if (!current) return null;
  try {
    const body = {
      kpiId: Number(current.kpiID),
      name: patch.name ?? current.name,
      definition: patch.definition ?? current.definition,
      target: patch.target != null ? Number(patch.target) : Number(current.target),
      currentValue: patch.currentValue != null ? Number(patch.currentValue) : Number(current.currentValue),
      reportingPeriod: patch.reportingPeriod ?? current.reportingPeriod,
      scope: patch.scope ?? current.scope
    };
    await backendFetch(`${BACKEND_KPI_BASE}/update/${body.kpiId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    return normalizeKpi({ ...current, ...patch });
  } catch {
    return updateKPI(kpiID, patch);
  }
}
async function deleteKPIRemote(kpiID) {
  const id = Number(kpiID);
  if (!Number.isFinite(id)) return false;
  try {
    await backendFetch(`${BACKEND_KPI_BASE}/delete/${id}`, { method: "DELETE" });
    return true;
  } catch {
    const list = getKPIs().filter((k) => String(k.kpiID) !== String(kpiID));
    localStorage.setItem(KPI_KEY, JSON.stringify(list));
    return false;
  }
}
function updateKPI(kpiID, patch) {
  const list = getKPIs();
  const idx = list.findIndex((k) => k.kpiID === kpiID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  localStorage.setItem(KPI_KEY, JSON.stringify(list));
  return list[idx];
}
function getPortfolioSummary() {
  const loans = getLoans();
  const applications = getApplications();
  const scheduleEntries = getScheduleEntries();
  const disbursements = getDisbursements();
  const delinquencies = getActiveDelinquencies();
  const totalPortfolio = loans.filter((l) => l.status === "active").reduce((s, l) => s + l.principal, 0);
  const totalDisbursed = disbursements.reduce((s, d) => s + d.amount, 0);
  const activeLoans = loans.filter((l) => l.status === "active").length;
  const overdueEntries = scheduleEntries.filter((s) => s.status === "overdue");
  const overdueAmount = overdueEntries.reduce((s, e) => s + (e.totalDue - e.paidAmount), 0);
  const totalCollected = scheduleEntries.reduce((s, e) => s + e.paidAmount, 0);
  const pendingApplications = applications.filter((a) => a.status === "submitted" || a.status === "under_review").length;
  return {
    totalPortfolio,
    totalDisbursed,
    activeLoans,
    overdueAmount,
    overdueCount: delinquencies.length,
    totalCollected,
    pendingApplications,
    parRatio: totalPortfolio > 0 ? (overdueAmount / totalPortfolio * 100).toFixed(2) : "0.00"
  };
}
export {
  getKPIs,
  getKPIsRemote,
  saveKPI,
  saveKPIRemote,
  updateKPI,
  updateKPIRemote,
  deleteKPIRemote,
  getPortfolioSummary,
  getReports,
  getReportsByScope,
  saveReport
};
 
 