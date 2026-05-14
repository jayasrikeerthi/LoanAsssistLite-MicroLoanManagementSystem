/**
 * Applicant Intake & KYC Module - API Service Layer
 * Handles all REST API calls to backend service on port 1236
 * Date: April 30, 2026
 */

const API_BASE_URL = import.meta.env.VITE_APP_API_BASE || "/loanAssistLite";

// ============================================
// UTILITY FUNCTIONS - Data Transformation
// ============================================

/**
 * Convert frontend status to backend format
 * Frontend: "pending", "under_review", "approved", "rejected"
 * Backend: "PENDING", "ACTIVE", "APPROVED", "REJECTED"
 */
export function statusToBackend(frontendStatus) {
  if (!frontendStatus) return "PENDING";
  const statusMap = {
    "pending": "PENDING",
    "under_review": "ACTIVE",
    "approved": "APPROVED",
    "rejected": "REJECTED"
  };
  return statusMap[frontendStatus.toLowerCase()] || "PENDING";
}

/**
 * Convert backend status to frontend format
 */
export function statusToFrontend(backendStatus) {
  if (!backendStatus) return "pending";
  const statusMap = {
    "PENDING": "pending",
    "ACTIVE": "under_review",
    "APPROVED": "approved",
    "REJECTED": "rejected"
  };
  return statusMap[backendStatus.toUpperCase()] || "pending";
}

/**
 * Convert frontend document type to backend format
 * Frontend: "id", "address", "income"
 * Backend: "ID", "ADDRESS", "INCOME"
 */
export function docTypeToBackend(frontendType) {
  if (!frontendType) return "ID";
  const typeMap = {
    "id": "ID",
    "address": "ADDRESS",
    "income": "INCOME"
  };
  return typeMap[frontendType.toLowerCase()] || "ID";
}

/**
 * Convert backend document type to frontend format
 */
export function docTypeToFrontend(backendType) {
  if (!backendType) return "id";
  const typeMap = {
    "ID": "id",
    "ADDRESS": "address",
    "INCOME": "income"
  };
  return typeMap[backendType.toUpperCase()] || "id";
}

/**
 * Convert backend doc status to frontend format
 */
export function docStatusToFrontend(backendStatus) {
  if (!backendStatus) return "uploaded";
  const statusMap = {
    "UPLOADED": "uploaded",
    "VERIFIED": "verified",
    "REJECTED": "rejected"
  };
  return statusMap[backendStatus.toUpperCase()] || "uploaded";
}

/**
 * Convert frontend doc status to backend format
 */
export function docStatusToBackend(frontendStatus) {
  if (!frontendStatus) return "UPLOADED";
  const statusMap = {
    "uploaded": "UPLOADED",
    "verified": "VERIFIED",
    "rejected": "REJECTED"
  };
  return statusMap[frontendStatus.toLowerCase()] || "UPLOADED";
}

/**
 * Format date for API calls (LocalDate format: yyyy-MM-dd)
 */
export function formatDateForAPI(date) {
  if (!date) return null;
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

function parseContactInfo(contactInfo) {
  if (!contactInfo) return { email: "", phone: "" };
  if (typeof contactInfo === "object" && contactInfo !== null) {
    return {
      email: contactInfo.email ?? "",
      phone: contactInfo.phone ?? ""
    };
  }
  if (typeof contactInfo === "string") {
    const parts = contactInfo.split("|").map((part) => part.trim()).filter(Boolean);
    const email = parts.find((part) => part.includes("@")) || "";
    const phone = parts.find((part) => part !== email) || "";
    return { email, phone };
  }
  return { email: "", phone: "" };
}

export async function resolveBackendApplicantId(session) {
  if (!session) return null;

  const preferred = Number(session.backendApplicantId);
  if (!Number.isNaN(preferred) && preferred > 0) {
    return preferred;
  }

  const fromSessionId = Number(session.id);
  if (!Number.isNaN(fromSessionId) && fromSessionId > 0) {
    return fromSessionId;
  }

  const applicants = await fetchAllApplicantsFromAPI();
  if (!applicants || applicants.length === 0) return null;

  const sessionName = (session.name || "").toLowerCase().trim();
  const sessionEmailUser = (session.email || "").split("@")[0].toLowerCase().trim();

  const byName = applicants.find((a) => (a.name || "").toLowerCase().trim() === sessionName);
  if (byName?.applicantId) return byName.applicantId;

  const byNameContains = applicants.find((a) => (a.name || "").toLowerCase().includes(sessionEmailUser));
  if (byNameContains?.applicantId) return byNameContains.applicantId;

  return applicants[0]?.applicantId ?? null;
}

// ============================================
// APPLICANT APIs
// ============================================

/**
 * Fetch all applicants from backend
 */
export async function fetchAllApplicantsFromAPI() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/Applicant/allApplicants`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching applicants from API:", error);
    throw error;
  }
}

// Fetch applicant by ID from backend
export async function fetchApplicantByIdFromAPI(applicantId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/Applicant/applicantId/${applicantId}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching applicant ${applicantId}:`, error);
    throw error;
  }
}


export async function createApplicantViaAPI(applicantData) {
  try {
    // Format data for backend
    const payload = {
      name: applicantData.name,
      contactInfo: applicantData.contactInfo || "",
      address: applicantData.address,
      dob: formatDateForAPI(applicantData.dob ?? applicantData.dateOfBirth),
      nationalId: applicantData.nationalId,
      kycStatus: applicantData.kycStatus || "PENDING"
    };

    if (applicantData.nationalId) {
      payload.nationalId = applicantData.nationalId;
    }

    const response = await fetch(
      `${API_BASE_URL}/Applicant/newApplicant`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error creating applicant via API:", error);
    throw error;
  }
}

/**
 * Update applicant via API
 */
export async function updateApplicantViaAPI(applicantId, applicantData) {
  try {
    const sourceContact = typeof applicantData.contactInfo === "string" && applicantData.contactInfo.trim()
      ? applicantData.contactInfo
      : `${applicantData.email ?? ""}${applicantData.phone ? ` | ${applicantData.phone}` : ""}`;
    const parsedContact = parseContactInfo(sourceContact);
    const payload = {
      name: applicantData.name,
      contactInfo: sourceContact,
      address: applicantData.address,
      dob: formatDateForAPI(applicantData.dob ?? applicantData.dateOfBirth),
      nationalId: applicantData.nationalId,
      kycStatus: applicantData.kycStatus || "PENDING"
    };

    const response = await fetch(
      `${API_BASE_URL}/Applicant/update/${applicantId}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error updating applicant ${applicantId}:`, error);
    throw error;
  }
}

/**
 * Delete applicant via API
 */
export async function deleteApplicantViaAPI(applicantId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/Applicant/delete/${applicantId}`,
      {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.text();
  } catch (error) {
    console.error(`Error deleting applicant ${applicantId}:`, error);
    throw error;
  }
}

/**
 * Update applicant KYC status via API
 */
export async function updateApplicantKYCStatusViaAPI(applicantId, status) {
  try {
    const backendStatus = statusToBackend(status);
    const response = await fetch(
      `${API_BASE_URL}/Applicant/updatestatus/${applicantId}/${backendStatus}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.text();
  } catch (error) {
    console.error(`Error updating KYC status for applicant ${applicantId}:`, error);
    throw error;
  }
}

/**
 * Verify applicant KYC documents via API
 */
export async function verifyApplicantKYCViaAPI(applicantId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/Applicant/verify/${applicantId}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error verifying KYC for applicant ${applicantId}:`, error);
    throw error;
  }
}

// ============================================
// APPLICATION APIs
// ============================================

/**
 * Fetch all applications from backend
 * Returns: List of RequiredResponseDTO (includes applicant + product info)
 */
export async function fetchAllApplicationsFromAPI() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/applications/allApplications`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    const data = await response.json();
    // Handle both array and object with value property
    return Array.isArray(data) ? data : (data.value || []);
  } catch (error) {
    console.error("Error fetching applications from API:", error);
    throw error;
  }
}

/**
 * Fetch application by ID from backend
 */
export async function fetchApplicationByIdFromAPI(applicationId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/applications/applicationId/${applicationId}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching application ${applicationId}:`, error);
    throw error;
  }
}

/**
 * Create application via API
 */
export async function createApplicationViaAPI(applicationData) {
  try {
    const payload = {
      applicantId: parseInt(applicationData.applicantId, 10),
      productId: parseInt(applicationData.productId, 10),
      requestedAmount: parseFloat(applicationData.requestedAmount),
      loanTermMonths: parseInt(applicationData.termMonths, 10),
      purpose: applicationData.purpose,
      status: statusToBackend(applicationData.status)
    };

    const response = await fetch(
      `${API_BASE_URL}/applications/newApplication`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error creating application via API:", error);
    throw error;
  }
}

/**
 * Update application via API
 */
export async function updateApplicationViaAPI(applicationId, applicationData) {
  try {
    const payload = {
      applicantId: parseInt(applicationData.applicantId, 10),
      productId: parseInt(applicationData.productId, 10),
      requestedAmount: parseFloat(applicationData.requestedAmount),
      termMonths: parseInt(applicationData.termMonths, 10),
      purpose: applicationData.purpose,
      status: statusToBackend(applicationData.status)
    };

    const response = await fetch(
      `${API_BASE_URL}/applications/update/${applicationId}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error updating application ${applicationId}:`, error);
    throw error;
  }
}

/**
 * Update application status via API
 */
export async function updateApplicationStatusViaAPI(applicationId, status) {
  try {
    const backendStatus = statusToBackend(status);
    const response = await fetch(
      `${API_BASE_URL}/applications/updateStatus/${applicationId}/status/${backendStatus}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error updating application status:`, error);
    throw error;
  }
}

/**
 * Fetch applications by applicant ID
 */
export async function fetchApplicationsByApplicantFromAPI(applicantId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/applications/applicantId/${applicantId}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    const data = await response.json();
    // Handle both array and object with value property
    return Array.isArray(data) ? data : (data.value || []);
  } catch (error) {
    console.error(`Error fetching applications for applicant ${applicantId}:`, error);
    throw error;
  }
}

/**
 * Fetch full application details by application ID
 */
export async function fetchFullApplicationDetailsFromAPI(applicationId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/applications/${applicationId}/allDetails`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching full application details:`, error);
    throw error;
  }
}

/**
 * Delete application via API
 */
export async function deleteApplicationViaAPI(applicationId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/applications/delete/${applicationId}`,
      {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.text();
  } catch (error) {
    console.error(`Error deleting application ${applicationId}:`, error);
    throw error;
  }
}

// ============================================
// KYC DOCUMENT APIs
// ============================================

/**
 * Fetch all KYC documents from backend
 */
export async function fetchAllKYCDocumentsFromAPI() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/kyc/all`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching KYC documents from API:", error);
    throw error;
  }
}

/**
 * Fetch KYC document by ID
 */
export async function fetchKYCDocumentByIdFromAPI(docId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/kyc/${docId}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching KYC document ${docId}:`, error);
    throw error;
  }
}

/**
 * Fetch KYC documents by applicant ID
 */
export async function fetchKYCDocsByApplicantFromAPI(applicantId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/kyc/applicant/${applicantId}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching KYC docs for applicant ${applicantId}:`, error);
    throw error;
  }
}

/**
 * Upload KYC document via API
 */
export async function uploadKYCDocumentViaAPI(kycDocumentData) {
  try {
    const payload = {
      applicantId: parseInt(kycDocumentData.applicantId, 10),
      applicationId: kycDocumentData.applicationId ? parseInt(kycDocumentData.applicationId, 10) : undefined,
      docType: docTypeToBackend(kycDocumentData.docType),
      fileURI: kycDocumentData.fileURI,
      status: docStatusToBackend(kycDocumentData.status || "UPLOADED")
    };

    const response = await fetch(
      `${API_BASE_URL}/kyc/upload`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error uploading KYC document via API:", error);
    throw error;
  }
}

/**
 * Verify KYC document via API
 */
export async function verifyKYCDocumentViaAPI(docId, verifiedBy) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/kyc/${docId}/verify?verifiedBy=${verifiedBy}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error verifying KYC document ${docId}:`, error);
    throw error;
  }
}

/**
 * Fetch KYC documents by applicant and document type
 */
export async function fetchKYCDocsByApplicantAndTypeFromAPI(applicantId, docType) {
  try {
    const backendDocType = docTypeToBackend(docType);
    const response = await fetch(
      `${API_BASE_URL}/kyc/applicant/${applicantId}/type/${backendDocType}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      }
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching KYC docs for applicant ${applicantId} with type ${docType}:`, error);
    throw error;
  }
}
