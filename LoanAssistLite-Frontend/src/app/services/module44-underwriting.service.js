import { updateApplicationStatus } from "./module42-applicant.service";
import { addAuditLog } from "./module41-identity.service";
const CHECKLIST_KEY = "la_underwriting_checklists";
const DECISIONS_KEY = "la_decisions";
const EXCEPTIONS_KEY = "la_exceptions";
function uid() {
  return window.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}
function getChecklists() {
  const raw = localStorage.getItem(CHECKLIST_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getChecklistsByApplication(applicationID) {
  return getChecklists().filter((c) => c.applicationID === applicationID);
}
function saveChecklist(data) {
  const item = { ...data, checklistID: uid() };
  const list = getChecklists();
  list.push(item);
  localStorage.setItem(CHECKLIST_KEY, JSON.stringify(list));
  return item;
}
function updateChecklistItem(checklistID, patch) {
  const list = getChecklists();
  const idx = list.findIndex((c) => c.checklistID === checklistID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  localStorage.setItem(CHECKLIST_KEY, JSON.stringify(list));
  return list[idx];
}
function getDecisions() {
  const raw = localStorage.getItem(DECISIONS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getDecisionByApplication(applicationID) {
  return getDecisions().find((d) => d.applicationID === applicationID) ?? null;
}
function saveDecision(data) {
  const decision = { ...data, decisionID: uid(), decisionDate: (/* @__PURE__ */ new Date()).toISOString() };
  const list = getDecisions();
  list.push(decision);
  localStorage.setItem(DECISIONS_KEY, JSON.stringify(list));
  const statusMap = {
    Approve: "approved",
    Decline: "declined",
    Refer: "referred"
  };
  updateApplicationStatus(data.applicationID, statusMap[data.decisionType]);
  addAuditLog({ userID: data.decisionBy, action: "DECISION", resource: "Application", details: `${data.decisionType} for ${data.applicationID}. ${data.notes}` });
  return decision;
}
function getExceptions() {
  const raw = localStorage.getItem(EXCEPTIONS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getExceptionsByApplication(applicationID) {
  return getExceptions().filter((e) => e.applicationID === applicationID);
}
function getOpenExceptions() {
  return getExceptions().filter((e) => e.status === "open");
}
function saveException(data) {
  const ex = { ...data, exceptionID: uid(), raisedAt: (/* @__PURE__ */ new Date()).toISOString() };
  const list = getExceptions();
  list.push(ex);
  localStorage.setItem(EXCEPTIONS_KEY, JSON.stringify(list));
  addAuditLog({ userID: data.raisedBy, action: "RAISE_EXCEPTION", resource: "Exception", details: `Exception on ${data.applicationID}: ${data.reason}` });
  return ex;
}
function updateExceptionStatus(exceptionID, status, resolutionNotes) {
  const list = getExceptions();
  const idx = list.findIndex((e) => e.exceptionID === exceptionID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], status, resolvedAt: (/* @__PURE__ */ new Date()).toISOString(), resolutionNotes };
  localStorage.setItem(EXCEPTIONS_KEY, JSON.stringify(list));
  return list[idx];
}
export {
  getChecklists,
  getChecklistsByApplication,
  getDecisionByApplication,
  getDecisions,
  getExceptions,
  getExceptionsByApplication,
  getOpenExceptions,
  saveChecklist,
  saveDecision,
  saveException,
  updateChecklistItem,
  updateExceptionStatus
};
