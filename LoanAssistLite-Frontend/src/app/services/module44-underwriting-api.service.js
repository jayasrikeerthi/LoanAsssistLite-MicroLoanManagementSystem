/**
 * ApplicationAndUnderwriting API Service Layer
 * Handles all REST API calls to backend microservice on port 1212
 * Manages: Underwriting Checklists, Decisions, Exceptions
 */

const API_BASE_URL = import.meta.env.VITE_APP_API_BASE || "/loanAssistLite";

// ============================================
// UTILITY FUNCTIONS - Data Transformation
// ============================================

/**
 * Transform backend status to frontend format
 * Backend: "PENDING", "COMPLETED", "PASS", "FAIL", "NA"
 * Frontend: "pending", "pass", "fail", "na"
 */
export function checklistStatusToFrontend(backendStatus) {
  if (!backendStatus) return "pending";
  const statusMap = {
    "PENDING": "pending",
    "COMPLETED": "pass",
    "PASS": "pass",
    "FAIL": "fail",
    "NA": "na"
  };
  return statusMap[backendStatus.toUpperCase()] || "pending";
}

/**
 * Transform frontend status to backend format
 */
export function checklistStatusToBackend(frontendStatus) {
  if (!frontendStatus) return "PENDING";
  const statusMap = {
    "pending": "PENDING",
    "pass": "COMPLETED",
    "fail": "FAIL",
    "na": "NA"
  };
  return statusMap[frontendStatus.toLowerCase()] || "PENDING";
}

/**
 * Transform decision type (both use same values, just for clarity)
 */
export function decisionTypeToFrontend(backendType) {
  return backendType; // Approve, Decline, Refer (same in both)
}

/**
 * Transform exception status
 * Backend: "OPEN", "RESOLVED", "ESCALATED", "CLOSED"
 * Frontend: "open", "resolved", "escalated", "closed"
 */
export function exceptionStatusToFrontend(backendStatus) {
  if (!backendStatus) return "open";
  return backendStatus.toLowerCase();
}

export function exceptionStatusToBackend(frontendStatus) {
  if (!frontendStatus) return "OPEN";
  return frontendStatus.toUpperCase();
}

// ============================================
// UNDERWRITING CHECKLIST APIs
// ============================================

/**
 * Fetch all underwriting checklists (aggregated with applicant/application/product)
 * Returns array of aggregated objects with full context
 */
export async function fetchAllUnderwritingChecklists() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/underwriting-checklists/fetchAllUnderWriting-Checklists`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    // Backend returns { message, data: [...] }
    // Each item has: { applicant, application, product, overallStatus, underwritingChecklist: [...] }
    return result.data || [];
  } catch (error) {
    console.error("Error fetching underwriting checklists:", error);
    throw error;
  }
}

/**
 * Fetch underwriting details for a specific application
 */
export async function fetchUnderwritingByApplicationId(applicationId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/underwriting-checklists/application/${applicationId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result.data || null;
  } catch (error) {
    console.error(`Error fetching underwriting for application ${applicationId}:`, error);
    throw error;
  }
}

/**
 * Create a new underwriting checklist item
 */
export async function createUnderwritingChecklist(checklistData) {
  try {
    // Transform frontend data to backend format
    const payload = {
      applicationId: checklistData.applicationID,
      item: checklistData.item,
      status: checklistStatusToBackend(checklistData.status),
      notes: checklistData.notes || ""
    };

    const response = await fetch(
      `${API_BASE_URL}/underwriting-checklists/createUnderWriting-Checklists`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error creating underwriting checklist:", error);
    throw error;
  }
}

/**
 * Update underwriting checklist item
 */
export async function updateUnderwritingChecklist(checklistId, checklistData) {
  try {
    const payload = {
      applicationId: checklistData.applicationID,
      item: checklistData.item,
      status: checklistStatusToBackend(checklistData.status),
      notes: checklistData.notes || "",
      reviewedBy: checklistData.reviewedBy || null,
      reviewedAt: checklistData.reviewedAt || null
    };

    const response = await fetch(
      `${API_BASE_URL}/underwriting-checklists/updateUnderWriting-Checklists/${checklistId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error(`Error updating underwriting checklist ${checklistId}:`, error);
    throw error;
  }
}

/**
 * Delete underwriting checklist item
 */
export async function deleteUnderwritingChecklist(checklistId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/underwriting-checklists/${checklistId}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error(`Error deleting underwriting checklist ${checklistId}:`, error);
    throw error;
  }
}

// ============================================
// DECISION APIs
// ============================================

/**
 * Fetch all decisions
 */
export async function fetchAllDecisions() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/decisions/fetchAllDecisions`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result.data || [];
  } catch (error) {
    console.error("Error fetching decisions:", error);
    throw error;
  }
}

/**
 * Fetch decisions for a specific application
 */
export async function fetchDecisionsByApplicationId(applicationId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/decisions/application/${applicationId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result.data || null;
  } catch (error) {
    console.error(`Error fetching decisions for application ${applicationId}:`, error);
    throw error;
  }
}

/**
 * Create a new decision
 */
export async function createDecision(decisionData) {
  try {
    const decisionBy = Number(decisionData.decisionBy);
    const payload = {
      applicationId: Number(decisionData.applicationID),
      decisionType: decisionData.decisionType, // "Approve", "Decline", "Refer"
      decisionBy: Number.isNaN(decisionBy) ? 1 : decisionBy,
      notes: decisionData.notes || "",
      conditions: decisionData.conditions || ""
    };

    const response = await fetch(
      `${API_BASE_URL}/decisions/createDecisions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error creating decision:", error);
    throw error;
  }
}

/**
 * Update an existing decision
 */
export async function updateDecision(decisionId, decisionData) {
  try {
    const decisionBy = Number(decisionData.decisionBy);
    const payload = {
      applicationId: Number(decisionData.applicationID),
      decisionType: decisionData.decisionType,
      decisionBy: Number.isNaN(decisionBy) ? 1 : decisionBy,
      notes: decisionData.notes || "",
      conditions: decisionData.conditions || ""
    };

    const response = await fetch(
      `${API_BASE_URL}/decisions/${decisionId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error(`Error updating decision ${decisionId}:`, error);
    throw error;
  }
}

/**
 * Delete decision
 */
export async function deleteDecision(decisionId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/decisions/${decisionId}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error(`Error deleting decision ${decisionId}:`, error);
    throw error;
  }
}

// ============================================
// EXCEPTION APIs
// ============================================

/**
 * Fetch all exceptions
 */
export async function fetchAllExceptions() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/exceptions/fetchAllExceptions`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result.data || [];
  } catch (error) {
    console.error("Error fetching exceptions:", error);
    throw error;
  }
}

/**
 * Fetch exceptions for a specific application
 */
export async function fetchExceptionsByApplicationId(applicationId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/exceptions/getByApplicationId/${applicationId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result.data || [];
  } catch (error) {
    console.error(`Error fetching exceptions for application ${applicationId}:`, error);
    throw error;
  }
}

/**
 * Create a new exception
 */
export async function createException(exceptionData) {
  try {
    const rawCode = String(exceptionData.applicationID ?? "").trim();
    const payload = {
      exceptionCode: rawCode ? `APP-${rawCode}` : "APP-NA",
      exceptionMessage: exceptionData.reason,
      sourceService: exceptionData.raisedBy || "frontend"
    };

    const response = await fetch(
      `${API_BASE_URL}/exceptions/createExceptions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error creating exception:", error);
    throw error;
  }
}

/**
 * Update exception status
 */
export async function updateExceptionStatus(exceptionId, exceptionData) {
  try {
    const payload = {
      exceptionCode: exceptionData.exceptionCode || `APP-${exceptionData.applicationID ?? "NA"}`,
      exceptionMessage: exceptionData.reason || exceptionData.exceptionMessage || "",
      sourceService: exceptionData.raisedBy || exceptionData.sourceService || "frontend",
      assignedTo: exceptionData.assignedTo || "",
      status: exceptionData.status || "OPEN"
    };

    const response = await fetch(
      `${API_BASE_URL}/exceptions/${exceptionId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error(`Error updating exception ${exceptionId}:`, error);
    throw error;
  }
}

/**
 * Delete exception
 */
export async function deleteException(exceptionId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/exceptions/${exceptionId}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error(`Error deleting exception ${exceptionId}:`, error);
    throw error;
  }
}
