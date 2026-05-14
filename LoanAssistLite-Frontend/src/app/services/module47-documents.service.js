import { addAuditLog } from "./module41-identity.service";
const DOCUMENTS_KEY = "la_documents";
const BACKEND_DOCUMENT_BASE = "/loanAssistLite/document";
function uid() {
  return window.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}
function normalizeUri(uri) {
  return uri.replace(/#/g, "").trim();
}
async function hashContent(content) {
  try {
    const buffer = new TextEncoder().encode(content);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return "hash-unavailable-" + Date.now();
  }
}
async function getDocumentsRemote() {
  try {
    const data = await backendFetch(`${BACKEND_DOCUMENT_BASE}/fetchAll`);
    return Array.isArray(data) ? data.map(normalizeDocument) : [];
  } catch {
    return getDocumentsLocal();
  }
}
function getDocumentsLocal() {
  const raw = localStorage.getItem(DOCUMENTS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function normalizeDocument(doc) {
  return {
    ...doc,
    documentID: doc.documentID ?? doc.documentId,
    ownerID: doc.ownerID ?? doc.ownerId,
    ownerType: doc.ownerType || "Applicant",
    docType: doc.docType || "",
    uploadedBy: doc.uploadedBy || "",
    fileURI: doc.fileURI ?? doc.fileUri ?? "",
    hash: doc.hash || "",
    uploadedAt: doc.uploadedAt || new Date().toISOString(),
    status: doc.status || "pending",
    verifiedBy: doc.verifiedBy || null,
    verifiedAt: doc.verifiedAt || null,
    version: doc.version || 1
  };
}
async function uploadDocumentRemote(ownerId, ownerType, docType, uploadedBy, file) {
  try {
    const formData = new FormData();
    formData.append("ownerId", ownerId.toString());
    formData.append("ownerType", ownerType);
    formData.append("docType", docType);
    formData.append("uploadedBy", uploadedBy);
    formData.append("file", file);

    const response = await fetch(`${BACKEND_DOCUMENT_BASE}/upload`, {
      method: "POST",
      body: formData
    });
    if (!response.ok) {
      const body = await response.text();
      throw new Error(`${response.status} ${response.statusText}: ${body}`);
    }
    const data = await response.json();
    return normalizeDocument(data);
  } catch (error) {
    // Fallback to local
    const fileContent = await file.text();
    const hash = await hashContent(fileContent);
    const doc = {
      documentID: uid(),
      ownerId: Number(ownerId),
      ownerType,
      docType,
      uploadedBy,
      fileURI: file.name,
      hash,
      uploadedAt: new Date().toISOString(),
      status: "pending",
      version: 1
    };
    const list = getDocuments();
    list.push(doc);
    localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(list));
    addAuditLog({ userID: uploadedBy, action: "UPLOAD_DOCUMENT", resource: "Document", details: `${docType} for ${ownerType} ${ownerId}` });
    return doc;
  }
}
async function getDocumentByIdRemote(documentID) {
  try {
    const data = await backendFetch(`${BACKEND_DOCUMENT_BASE}/fetchDocumentById/${documentID}`);
    return normalizeDocument(data);
  } catch {
    return getDocumentByIdLocal(documentID);
  }
}
function getDocumentByIdLocal(documentID) {
  return getDocumentsLocal().find((d) => d.documentID === documentID) ?? null;
}
async function deleteDocumentRemote(documentID) {
  try {
    await backendFetch(`${BACKEND_DOCUMENT_BASE}/deleteDocument/${documentID}`, { method: "DELETE" });
    return true;
  } catch {
    const list = getDocuments().filter((d) => d.documentID !== documentID);
    localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(list));
    return false;
  }
}
async function updateDocumentStatusRemote(documentID, status, verifiedBy) {
  try {
    const url = `${BACKEND_DOCUMENT_BASE}/updateDocumentStatus/${documentID}?status=${encodeURIComponent(status)}`;
    const data = await backendFetch(url, { method: "PATCH" });
    return data;
  } catch {
    return setDocumentStatus(documentID, status);
  }
}
async function updateVerifiedByRemote(documentID, verifiedBy) {
  try {
    const url = `${BACKEND_DOCUMENT_BASE}/updateVerifiedBy/${documentID}?verifiedBy=${verifiedBy}`;
    const data = await backendFetch(url, { method: "PATCH" });
    return data;
  } catch {
    // Fallback: update local
    const list = getDocuments();
    const idx = list.findIndex((d) => d.documentID === documentID);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], verifiedBy, verifiedAt: new Date().toISOString() };
    localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(list));
    return list[idx];
  }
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
async function getDocuments() {
  return await getDocumentsRemote();
}
function getDocumentsByOwner(ownerType, ownerID) {
  return getDocuments().filter((d) => d.ownerType === ownerType && d.ownerID === ownerID);
}
async function getDocumentById(documentID) {
  return await getDocumentByIdRemote(documentID);
}
async function saveDocument(data, fileContent = "") {
  return uploadDocumentRemote(data.ownerID, data.ownerType, data.docType, data.uploadedBy, data.file || new File([fileContent], data.fileURI));
}
function verifyDocument(documentID, verifiedBy) {
  return updateDocumentStatusRemote(documentID, "verified", verifiedBy);
}
function rejectDocument(documentID, verifiedBy, notes) {
  return updateDocumentStatusRemote(documentID, "rejected", verifiedBy);
}
function setDocumentStatus(documentID, status) {
  const list = getDocuments();
  const idx = list.findIndex((d) => d.documentID === documentID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], status };
  localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(list));
  return list[idx];
}
function getDocumentViewUrl(documentID) {
  // Construct the URL to view/download document from backend
  // The backend document service should have a viewFile or download endpoint
  return `${BACKEND_DOCUMENT_BASE}/viewFile/${documentID}`;
}
export {
  getDocumentById,
  getDocuments,
  getDocumentsByOwner,
  rejectDocument,
  saveDocument,
  setDocumentStatus,
  verifyDocument,
  getDocumentsRemote,
  uploadDocumentRemote,
  getDocumentByIdRemote,
  deleteDocumentRemote,
  updateDocumentStatusRemote,
  updateVerifiedByRemote,
  getDocumentViewUrl
};
