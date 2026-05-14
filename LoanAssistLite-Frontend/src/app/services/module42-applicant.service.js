import { addAuditLog } from "./module41-identity.service";
// Import API functions
import {
  fetchAllApplicantsFromAPI,
  fetchApplicantByIdFromAPI,
  createApplicantViaAPI,
  updateApplicantViaAPI,
  deleteApplicantViaAPI,
  fetchAllApplicationsFromAPI,
  fetchApplicationByIdFromAPI,
  createApplicationViaAPI,
  updateApplicationViaAPI,
  fetchApplicationsByApplicantFromAPI,
  fetchAllKYCDocumentsFromAPI,
  fetchKYCDocsByApplicantFromAPI,
  uploadKYCDocumentViaAPI,
  verifyKYCDocumentViaAPI
} from "./module42-applicant-api.service";

// Re-export all API functions
export {
  fetchAllApplicantsFromAPI,
  fetchApplicantByIdFromAPI,
  createApplicantViaAPI,
  updateApplicantViaAPI,
  deleteApplicantViaAPI,
  fetchAllApplicationsFromAPI,
  fetchApplicationByIdFromAPI,
  createApplicationViaAPI,
  updateApplicationViaAPI,
  fetchApplicationsByApplicantFromAPI,
  fetchAllKYCDocumentsFromAPI,
  fetchKYCDocsByApplicantFromAPI,
  uploadKYCDocumentViaAPI,
  verifyKYCDocumentViaAPI
};

const APPLICANTS_KEY = "la_applicants";
const APPLICATIONS_KEY = "la_applications_v2";
const KYC_DOCS_KEY = "la_kyc_documents";
const MAX_APPLICANTS = 5;

function uid() {
  return window.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

function normalizeUri(uri) {
  return uri.replace(/#/g, "").trim();
}

function getApplicants() {
  const raw = localStorage.getItem(APPLICANTS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getApplicantById(applicantID) {
  return getApplicants().find((a) => a.applicantID === applicantID) ?? null;
}
function saveApplicant(data) {
  const existing = getApplicants();
  if (existing.length >= MAX_APPLICANTS) {
    throw new Error(`Maximum applicant limit reached (${MAX_APPLICANTS}).`);
  }
  const applicant = { ...data, applicantID: uid(), createdAt:  new Date().toISOString() };
  const list = existing;
  list.push(applicant);
  localStorage.setItem(APPLICANTS_KEY, JSON.stringify(list));
  addAuditLog({ userID: applicant.applicantID, action: "CREATE_APPLICANT", resource: "Applicant", details: `Applicant ${applicant.name} created` });
  return applicant;
}

function updateApplicant(applicantID, patch) {
  const list = getApplicants();
  const idx = list.findIndex((a) => a.applicantID === applicantID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  localStorage.setItem(APPLICANTS_KEY, JSON.stringify(list));
  return list[idx];
}

function getApplications() {
  const raw = localStorage.getItem(APPLICATIONS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function getApplicationById(applicationID) {
  return getApplications().find((a) => a.applicationID === applicationID) ?? null;
}
function getApplicationsByApplicant(applicantID) {
  return getApplications().filter((a) => a.applicantID === applicantID);
}
function getApplicationsByStatus(status) {
  return getApplications().filter((a) => a.status === status);
}
function saveApplication(data) {
  const app = { ...data, applicationID: uid(), submittedAt: new Date().toISOString() };
  const list = getApplications();
  list.push(app);
  localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(list));
  addAuditLog({ userID: app.applicantID, action: "CREATE_APPLICATION", resource: "Application", details: `Application ${app.applicationID} submitted for $${app.requestedAmount}` });
  return app;
}
function updateApplicationStatus(applicationID, status) {
  const list = getApplications();
  const idx = list.findIndex((a) => a.applicationID === applicationID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], status };
  localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(list));
  addAuditLog({ userID: "system", action: "UPDATE_APPLICATION_STATUS", resource: "Application", details: `${applicationID} \u2192 ${status}` });
  return list[idx];
}
function getKYCDocuments() {
  const raw = localStorage.getItem(KYC_DOCS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getKYCDocsByApplicant(applicantID) {
  return getKYCDocuments().filter((d) => d.applicantID === applicantID);
}
function saveKYCDocument(data) {
  const doc = {
    ...data,
    fileURI: normalizeUri(data.fileURI),
    docID: uid(),
    uploadedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  const list = getKYCDocuments();
  list.push(doc);
  localStorage.setItem(KYC_DOCS_KEY, JSON.stringify(list));
  return doc;
}
function verifyKYCDocument(docID, verifiedBy) {
  const list = getKYCDocuments();
  const idx = list.findIndex((d) => d.docID === docID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], status: "verified", verifiedBy, verifiedAt: (/* @__PURE__ */ new Date()).toISOString() };
  localStorage.setItem(KYC_DOCS_KEY, JSON.stringify(list));
  addAuditLog({ userID: verifiedBy, action: "VERIFY_KYC_DOC", resource: "KYCDocument", details: `DocID ${docID} verified` });
  return list[idx];
}
export {
  getApplicantById,
  getApplicants,
  getApplicationById,
  getApplications,
  getApplicationsByApplicant,
  getApplicationsByStatus,
  getKYCDocsByApplicant,
  getKYCDocuments,
  saveApplicant,
  saveApplication,
  saveKYCDocument,
  updateApplicant,
  updateApplicationStatus,
  verifyKYCDocument
};
