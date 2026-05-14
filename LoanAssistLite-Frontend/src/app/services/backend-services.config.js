/**
 * backend-services.config.js
 *
 * Auto-derived service registry from backend analysis of:
 *   - Applicant Intake & KYC Capture (port 1236)
 *   - ApplicationAndUnderwriting (port 1212)
 *
 * Structure:
 *  BACKEND_SERVICES[] → each service has:
 *    id, label, description, port, baseUrl, color, icon (tailwind), endpoints[]
 *
 *  Each endpoint has:
 *    id, label, description, method, path, fields[]
 *    Each field: { key, label, type, required, options?, placeholder? }
 *
 * NOTE: This file is the single source of truth between backend and frontend.
 *       When a backend service is added/removed, update this file only.
 */

export const BACKEND_SERVICES = [
  // ─────────────────────────────────────────────────────────────────────────
  // SERVICE 1: Applicant Service
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "applicant",
    label: "Applicant Service",
    description: "Manage applicant profiles, KYC status, and verification lifecycle",
    port: 1236,
    baseUrl: "/loanAssistLite/applicant",
    color: "blue",
    badgeColor: "bg-blue-100 text-blue-700",
    borderColor: "border-blue-200",
    headerColor: "bg-blue-600",
    endpoints: [
      {
        id: "applicant_create",
        label: "Create Applicant",
        description: "Register a new applicant in the system",
        method: "POST",
        path: "/newApplicant",
        fields: [
          { key: "name", label: "Full Name", type: "text", required: true, placeholder: "e.g. John Doe" },
          { key: "email", label: "Email", type: "email", required: true, placeholder: "john@example.com" },
          { key: "phone", label: "Phone", type: "text", required: false, placeholder: "+1-555-0000" },
          { key: "address", label: "Address", type: "text", required: false, placeholder: "123 Main St" },
          { key: "kycStatus", label: "KYC Status", type: "select", required: false,
            options: ["PENDING", "VERIFIED", "INCOMPLETE"],
            placeholder: "Select KYC status" },
          { key: "dateOfBirth", label: "Date of Birth", type: "date", required: false }
        ]
      },
      {
        id: "applicant_getAll",
        label: "Get All Applicants",
        description: "Fetch a list of all applicants",
        method: "GET",
        path: "/all",
        fields: []
      },
      {
        id: "applicant_getById",
        label: "Get Applicant by ID",
        description: "Fetch a single applicant by their ID",
        method: "GET",
        path: "/{applicantId}",
        fields: [
          { key: "applicantId", label: "Applicant ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "applicant_update",
        label: "Update Applicant",
        description: "Update an existing applicant's details",
        method: "PUT",
        path: "/{applicantId}",
        fields: [
          { key: "applicantId", label: "Applicant ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true },
          { key: "name", label: "Full Name", type: "text", required: false, placeholder: "John Doe" },
          { key: "email", label: "Email", type: "email", required: false, placeholder: "john@example.com" },
          { key: "phone", label: "Phone", type: "text", required: false, placeholder: "+1-555-0000" },
          { key: "address", label: "Address", type: "text", required: false, placeholder: "123 Main St" }
        ]
      },
      {
        id: "applicant_delete",
        label: "Delete Applicant",
        description: "Permanently delete an applicant record",
        method: "DELETE",
        path: "/{applicantId}",
        fields: [
          { key: "applicantId", label: "Applicant ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "applicant_updateKycStatus",
        label: "Update KYC Status",
        description: "Manually set the KYC status for an applicant",
        method: "PUT",
        path: "/{applicantId}/kyc/{kycStatus}",
        fields: [
          { key: "applicantId", label: "Applicant ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true },
          { key: "kycStatus", label: "New KYC Status", type: "select", required: true,
            options: ["PENDING", "VERIFIED", "INCOMPLETE"], isPathParam: true }
        ]
      },
      {
        id: "applicant_verifyKyc",
        label: "Verify KYC Documents",
        description: "Trigger KYC document verification check for an applicant",
        method: "PUT",
        path: "/{applicantId}/verify-kyc",
        fields: [
          { key: "applicantId", label: "Applicant ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "applicant_findByKycStatus",
        label: "Find by KYC Status",
        description: "Search applicants by their KYC status",
        method: "GET",
        path: "/kyc-status",
        fields: [
          { key: "status", label: "KYC Status", type: "select", required: true,
            options: ["PENDING", "VERIFIED", "INCOMPLETE"], isQueryParam: true }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────────────────
  // SERVICE 2: Application Service
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "application",
    label: "Application Service",
    description: "Create and manage loan applications through their full lifecycle",
    port: 1236,
    baseUrl: "/loanAssistLite/applications",
    color: "green",
    badgeColor: "bg-green-100 text-green-700",
    borderColor: "border-green-200",
    headerColor: "bg-green-600",
    endpoints: [
      {
        id: "application_create",
        label: "Create Application",
        description: "Submit a new loan application",
        method: "POST",
        path: "/newApplication",
        fields: [
          { key: "applicantId", label: "Applicant ID", type: "number", required: true, placeholder: "e.g. 1" },
          { key: "productId", label: "Product ID", type: "number", required: true, placeholder: "e.g. 1" },
          { key: "requestedAmount", label: "Requested Amount ($)", type: "number", required: true, placeholder: "e.g. 5000" },
          { key: "loanTermMonths", label: "Loan Term (months)", type: "number", required: false, placeholder: "e.g. 12" },
          { key: "notes", label: "Notes", type: "textarea", required: false, placeholder: "Additional notes..." }
        ]
      },
      {
        id: "application_getAll",
        label: "Get All Applications",
        description: "Fetch all loan applications with applicant and product details",
        method: "GET",
        path: "/allApplications",
        fields: []
      },
      {
        id: "application_getById",
        label: "Get Application by ID",
        description: "Fetch a single application with full details",
        method: "GET",
        path: "/{applicationId}",
        fields: [
          { key: "applicationId", label: "Application ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "application_update",
        label: "Update Application",
        description: "Modify an existing loan application",
        method: "PUT",
        path: "/{applicationId}",
        fields: [
          { key: "applicationId", label: "Application ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true },
          { key: "requestedAmount", label: "Requested Amount ($)", type: "number", required: false, placeholder: "e.g. 5000" },
          { key: "loanTermMonths", label: "Loan Term (months)", type: "number", required: false, placeholder: "e.g. 12" },
          { key: "notes", label: "Notes", type: "textarea", required: false, placeholder: "Additional notes..." }
        ]
      },
      {
        id: "application_delete",
        label: "Delete Application",
        description: "Remove a loan application",
        method: "DELETE",
        path: "/{applicationId}",
        fields: [
          { key: "applicationId", label: "Application ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "application_updateStatus",
        label: "Update Application Status",
        description: "Change the status of a loan application",
        method: "PUT",
        path: "/{applicationId}/status/{status}",
        fields: [
          { key: "applicationId", label: "Application ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true },
          { key: "status", label: "New Status", type: "select", required: true,
            options: ["PENDING", "ACTIVE", "APPROVED", "REJECTED"], isPathParam: true }
        ]
      },
      {
        id: "application_submit",
        label: "Submit Application",
        description: "Formally submit an application for review",
        method: "PUT",
        path: "/{applicationId}/submit",
        fields: [
          { key: "applicationId", label: "Application ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "application_findByApplicant",
        label: "Find by Applicant ID",
        description: "Get all applications for a specific applicant",
        method: "GET",
        path: "/applicant/{applicantId}",
        fields: [
          { key: "applicantId", label: "Applicant ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "application_findByProduct",
        label: "Find by Product ID",
        description: "Get all applications linked to a specific product",
        method: "GET",
        path: "/product/{productId}",
        fields: [
          { key: "productId", label: "Product ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────────────────
  // SERVICE 3: KPI Service
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "kpi",
    label: "KPI Service",
    description: "Fetch and manage KPI definitions, targets, and achievement metrics",
    port: 9021,
    baseUrl: "/loanAssistLite/kpi",
    color: "teal",
    badgeColor: "bg-teal-100 text-teal-700",
    borderColor: "border-teal-200",
    headerColor: "bg-teal-600",
    endpoints: [
      {
        id: "kpi_create",
        label: "Create KPI",
        description: "Create a new KPI definition",
        method: "POST",
        path: "/add",
        fields: [
          { key: "name", label: "Name", type: "text", required: true, placeholder: "e.g. Portfolio Yield" },
          { key: "definition", label: "Definition", type: "textarea", required: true, placeholder: "Describe the KPI" },
          { key: "target", label: "Target", type: "number", required: true, placeholder: "e.g. 12.5" },
          { key: "currentValue", label: "Current Value", type: "number", required: true, placeholder: "e.g. 10.8" },
          { key: "reportingPeriod", label: "Reporting Period", type: "text", required: true, placeholder: "e.g. 2025-Q1" },
          { key: "scope", label: "Scope", type: "select", required: false, options: ["Portfolio", "Delinquency", "Disbursement", "Collections", "KYC", "AuditTrail", "Cashflow"] }
        ]
      },
      {
        id: "kpi_getAll",
        label: "Get All KPIs",
        description: "Fetch all KPI metrics from the KPI service",
        method: "GET",
        path: "/all",
        fields: []
      },
      {
        id: "kpi_getById",
        label: "Get KPI by ID",
        description: "Fetch a KPI by its identifier",
        method: "GET",
        path: "/{kpiId}",
        fields: [
          { key: "kpiId", label: "KPI ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "kpi_update",
        label: "Update KPI",
        description: "Update KPI values or metadata",
        method: "PUT",
        path: "/update/{kpiId}",
        fields: [
          { key: "kpiId", label: "KPI ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true },
          { key: "name", label: "Name", type: "text", required: false, placeholder: "e.g. Portfolio Yield" },
          { key: "definition", label: "Definition", type: "textarea", required: false, placeholder: "Describe the KPI" },
          { key: "target", label: "Target", type: "number", required: false, placeholder: "e.g. 12.5" },
          { key: "currentValue", label: "Current Value", type: "number", required: false, placeholder: "e.g. 10.8" },
          { key: "reportingPeriod", label: "Reporting Period", type: "text", required: false, placeholder: "e.g. 2025-Q1" },
          { key: "scope", label: "Scope", type: "select", required: false, options: ["Portfolio", "Delinquency", "Disbursement", "Collections", "KYC", "AuditTrail", "Cashflow"] }
        ]
      },
      {
        id: "kpi_delete",
        label: "Delete KPI",
        description: "Remove a KPI from the KPI service",
        method: "DELETE",
        path: "/delete/{kpiId}",
        fields: [
          { key: "kpiId", label: "KPI ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────────────────
  // SERVICE 3: KYC Document Service
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "kyc",
    label: "KYC Document Service",
    description: "Upload, verify, and manage Know Your Customer documents",
    port: 1236,
    baseUrl: "/loanAssistLite/kyc",
    color: "purple",
    badgeColor: "bg-purple-100 text-purple-700",
    borderColor: "border-purple-200",
    headerColor: "bg-purple-600",
    endpoints: [
      {
        id: "kyc_upload",
        label: "Upload KYC Document",
        description: "Upload a KYC document for an applicant",
        method: "POST",
        path: "/upload",
        fields: [
          { key: "applicantId", label: "Applicant ID", type: "number", required: true, placeholder: "e.g. 1" },
          { key: "docType", label: "Document Type", type: "select", required: true,
            options: ["ID", "ADDRESS", "INCOME"] },
          { key: "documentUrl", label: "Document URL", type: "text", required: true, placeholder: "https://docs.example.com/id-123.pdf" },
          { key: "fileSize", label: "File Size (bytes)", type: "number", required: false, placeholder: "e.g. 204800" }
        ]
      },
      {
        id: "kyc_getAll",
        label: "Get All KYC Documents",
        description: "Fetch all KYC documents in the system",
        method: "GET",
        path: "/all",
        fields: []
      },
      {
        id: "kyc_getById",
        label: "Get Document by ID",
        description: "Fetch a specific KYC document",
        method: "GET",
        path: "/{docId}",
        fields: [
          { key: "docId", label: "Document ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "kyc_getByApplicant",
        label: "Get Documents by Applicant",
        description: "Fetch all KYC documents for an applicant",
        method: "GET",
        path: "/applicant/{applicantId}",
        fields: [
          { key: "applicantId", label: "Applicant ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "kyc_verify",
        label: "Verify Document",
        description: "Mark a KYC document as verified",
        method: "PUT",
        path: "/{docId}/verify",
        fields: [
          { key: "docId", label: "Document ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true },
          { key: "verifiedBy", label: "Verified By (User ID)", type: "number", required: true, placeholder: "e.g. 522", isQueryParam: true }
        ]
      },
      {
        id: "kyc_reject",
        label: "Reject Document",
        description: "Reject a KYC document with a reason",
        method: "PUT",
        path: "/{docId}/reject",
        fields: [
          { key: "docId", label: "Document ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true },
          { key: "rejectedBy", label: "Rejected By (User ID)", type: "number", required: true, placeholder: "e.g. 522", isQueryParam: true },
          { key: "reason", label: "Rejection Reason", type: "text", required: true, placeholder: "e.g. Expired document", isQueryParam: true }
        ]
      },
      {
        id: "kyc_delete",
        label: "Delete Document",
        description: "Remove a KYC document record",
        method: "DELETE",
        path: "/{docId}",
        fields: [
          { key: "docId", label: "Document ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────────────────
  // SERVICE 4: Decision Service
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "decision",
    label: "Decision Service",
    description: "Record and manage credit decisions (Approve / Decline / Refer) for loan applications",
    port: 1212,
    baseUrl: "/loanAssistLite/decisions",
    color: "orange",
    badgeColor: "bg-orange-100 text-orange-700",
    borderColor: "border-orange-200",
    headerColor: "bg-orange-600",
    endpoints: [
      {
        id: "decision_create",
        label: "Create Decision",
        description: "Record a credit decision for an application",
        method: "POST",
        path: "/createDecisions",
        fields: [
          { key: "applicationId", label: "Application ID", type: "number", required: true, placeholder: "e.g. 1" },
          { key: "decisionType", label: "Decision Type", type: "select", required: true,
            options: ["Approve", "Decline", "Refer"] },
          { key: "decisionBy", label: "Decision By (User ID)", type: "number", required: true, placeholder: "e.g. 522" },
          { key: "conditions", label: "Conditions", type: "text", required: false, placeholder: "e.g. Requires co-signer" },
          { key: "notes", label: "Notes", type: "textarea", required: false, placeholder: "Additional notes..." }
        ]
      },
      {
        id: "decision_getAll",
        label: "Get All Decisions",
        description: "Fetch all credit decisions with application details",
        method: "GET",
        path: "/fetchAllDecisions",
        fields: []
      },
      {
        id: "decision_getById",
        label: "Get Decision by ID",
        description: "Fetch a specific decision record",
        method: "GET",
        path: "/{decisionId}",
        fields: [
          { key: "decisionId", label: "Decision ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "decision_getByApplication",
        label: "Get Decision by Application",
        description: "Fetch the decision for a specific application",
        method: "GET",
        path: "/application/{applicationId}",
        fields: [
          { key: "applicationId", label: "Application ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "decision_update",
        label: "Update Decision",
        description: "Modify an existing credit decision",
        method: "PUT",
        path: "/{decisionId}",
        fields: [
          { key: "decisionId", label: "Decision ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true },
          { key: "decisionType", label: "Decision Type", type: "select", required: false,
            options: ["Approve", "Decline", "Refer"] },
          { key: "conditions", label: "Conditions", type: "text", required: false, placeholder: "e.g. Requires co-signer" },
          { key: "notes", label: "Notes", type: "textarea", required: false, placeholder: "Additional notes..." }
        ]
      },
      {
        id: "decision_delete",
        label: "Delete Decision",
        description: "Remove a credit decision record",
        method: "DELETE",
        path: "/{decisionId}",
        fields: [
          { key: "decisionId", label: "Decision ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────────────────
  // SERVICE 5: Underwriting Checklist Service
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "underwriting",
    label: "Underwriting Checklist Service",
    description: "Create and track underwriting checklist items for loan applications",
    port: 1212,
    baseUrl: "/loanAssistLite/underwriting-checklists",
    color: "teal",
    badgeColor: "bg-teal-100 text-teal-700",
    borderColor: "border-teal-200",
    headerColor: "bg-teal-600",
    endpoints: [
      {
        id: "checklist_create",
        label: "Create Checklist Item",
        description: "Add a new underwriting checklist item",
        method: "POST",
        path: "/createUnderWriting-Checklists",
        fields: [
          { key: "applicationId", label: "Application ID", type: "number", required: true, placeholder: "e.g. 1" },
          { key: "item", label: "Checklist Item", type: "text", required: true, placeholder: "e.g. Income verified" },
          { key: "status", label: "Status", type: "select", required: false,
            options: ["PENDING", "PASS", "FAIL", "NA"] },
          { key: "reviewedBy", label: "Reviewed By (User ID)", type: "number", required: false, placeholder: "e.g. 522" },
          { key: "notes", label: "Notes", type: "textarea", required: false, placeholder: "Additional notes..." }
        ]
      },
      {
        id: "checklist_getAll",
        label: "Get All Checklists",
        description: "Fetch all underwriting checklist items grouped by application",
        method: "GET",
        path: "/fetchAllUnderWriting-Checklists",
        fields: []
      },
      {
        id: "checklist_getById",
        label: "Get Checklist by ID",
        description: "Fetch a single checklist item",
        method: "GET",
        path: "/{checklistId}",
        fields: [
          { key: "checklistId", label: "Checklist ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "checklist_getByApplication",
        label: "Get Checklist by Application",
        description: "Fetch all checklist items for an application",
        method: "GET",
        path: "/application/{applicationId}",
        fields: [
          { key: "applicationId", label: "Application ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "checklist_update",
        label: "Update Checklist Item",
        description: "Modify an existing checklist item",
        method: "PUT",
        path: "/{checklistId}",
        fields: [
          { key: "checklistId", label: "Checklist ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true },
          { key: "item", label: "Checklist Item", type: "text", required: false, placeholder: "e.g. Income verified" },
          { key: "status", label: "Status", type: "select", required: false,
            options: ["PENDING", "PASS", "FAIL", "NA"] },
          { key: "notes", label: "Notes", type: "textarea", required: false, placeholder: "Additional notes..." }
        ]
      },
      {
        id: "checklist_delete",
        label: "Delete Checklist Item",
        description: "Remove a checklist item",
        method: "DELETE",
        path: "/{checklistId}",
        fields: [
          { key: "checklistId", label: "Checklist ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      }
    ]
  },

  // ─────────────────────────────────────────────────────────────────────────
  // SERVICE 6: Exception Service
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "exception",
    label: "Exception Service",
    description: "Raise, track, and resolve underwriting exceptions and escalations",
    port: 1212,
    baseUrl: "/loanAssistLite/exceptions",
    color: "red",
    badgeColor: "bg-red-100 text-red-700",
    borderColor: "border-red-200",
    headerColor: "bg-red-600",
    endpoints: [
      {
        id: "exception_create",
        label: "Create Exception",
        description: "Raise a new exception in the underwriting workflow",
        method: "POST",
        path: "/createExceptions",
        fields: [
          { key: "exceptionCode", label: "Exception Code", type: "text", required: true, placeholder: "e.g. APP-1001" },
          { key: "exceptionMessage", label: "Exception Message", type: "textarea", required: true, placeholder: "Describe the exception..." },
          { key: "sourceService", label: "Source Service", type: "text", required: true, placeholder: "e.g. UNDERWRITING-SERVICE" }
        ]
      },
      {
        id: "exception_getAll",
        label: "Get All Exceptions",
        description: "Fetch all raised exceptions",
        method: "GET",
        path: "/fetchAllExceptions",
        fields: []
      },
      {
        id: "exception_getById",
        label: "Get Exception by ID",
        description: "Fetch a specific exception record",
        method: "GET",
        path: "/{exceptionId}",
        fields: [
          { key: "exceptionId", label: "Exception ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "exception_update",
        label: "Update Exception",
        description: "Update an exception's details or status",
        method: "PUT",
        path: "/{exceptionId}",
        fields: [
          { key: "exceptionId", label: "Exception ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true },
          { key: "exceptionCode", label: "Exception Code", type: "text", required: false, placeholder: "e.g. APP-1001" },
          { key: "exceptionMessage", label: "Exception Message", type: "textarea", required: false, placeholder: "Updated message..." },
          { key: "sourceService", label: "Source Service", type: "text", required: false, placeholder: "e.g. UNDERWRITING-SERVICE" }
        ]
      },
      {
        id: "exception_delete",
        label: "Delete Exception",
        description: "Remove an exception record",
        method: "DELETE",
        path: "/{exceptionId}",
        fields: [
          { key: "exceptionId", label: "Exception ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      }
    ]
  },
  // ─────────────────────────────────────────────────────────────────────────
  // SERVICE 8: Document Service
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "document",
    label: "Document Service",
    description: "Manage document uploads, storage, and verification",
    port: 3232,
    baseUrl: "/loanAssistLite/document",
    color: "purple",
    badgeColor: "bg-purple-100 text-purple-700",
    borderColor: "border-purple-200",
    headerColor: "bg-purple-600",
    endpoints: [
      {
        id: "document_upload",
        label: "Upload Document",
        description: "Upload a new document with file",
        method: "POST",
        path: "/upload",
        fields: [
          { key: "ownerId", label: "Owner ID", type: "number", required: true, placeholder: "e.g. 1" },
          { key: "ownerType", label: "Owner Type", type: "select", required: true,
            options: ["Applicant", "Loan"],
            placeholder: "Select owner type" },
          { key: "docType", label: "Document Type", type: "select", required: true,
            options: ["ID", "Address Proof", "Income Proof", "Loan Agreement", "Disbursement Receipt", "Payment Receipt", "Collateral", "Other"],
            placeholder: "Select document type" },
          { key: "uploadedBy", label: "Uploaded By", type: "text", required: true, placeholder: "e.g. admin" },
          { key: "file", label: "File", type: "file", required: true, placeholder: "Select file to upload" }
        ]
      },
      {
        id: "document_fetch_all",
        label: "Fetch All Documents",
        description: "Retrieve all documents",
        method: "GET",
        path: "/fetchAll",
        fields: []
      },
      {
        id: "document_fetch_by_id",
        label: "Fetch Document by ID",
        description: "Retrieve a specific document",
        method: "GET",
        path: "/fetchDocumentById/{id}",
        fields: [
          { key: "id", label: "Document ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "document_delete",
        label: "Delete Document",
        description: "Remove a document",
        method: "DELETE",
        path: "/deleteDocument/{id}",
        fields: [
          { key: "id", label: "Document ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true }
        ]
      },
      {
        id: "document_update_status",
        label: "Update Document Status",
        description: "Update verification status",
        method: "PATCH",
        path: "/updateDocumentStatus/{id}",
        fields: [
          { key: "id", label: "Document ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true },
          { key: "status", label: "Status", type: "select", required: true,
            options: ["PENDING", "VERIFIED", "REJECTED"],
            placeholder: "Select status", isQueryParam: true }
        ]
      },
      {
        id: "document_update_verified_by",
        label: "Update Verified By",
        description: "Set who verified the document",
        method: "PATCH",
        path: "/updateVerifiedBy/{id}",
        fields: [
          { key: "id", label: "Document ID", type: "number", required: true, placeholder: "e.g. 1", isPathParam: true },
          { key: "verifiedBy", label: "Verified By", type: "number", required: true, placeholder: "e.g. 20", isQueryParam: true }
        ]
      }
    ]
  }
];

/**
 * Getter kept for compatibility with existing component imports.
 */
export function getBACKEND_SERVICES() {
  return BACKEND_SERVICES;
}

/**
 * Helper: check backend health
 * Returns a map { serviceId → { alive: boolean, latency: number } }
 */
export async function checkBackendHealth() {
  const probes = [
    { id: "applicant", url: "/loanAssistLite/applicant/all" },
    { id: "application", url: "/loanAssistLite/applications/allApplications" },
    { id: "kpi", url: "/loanAssistLite/kpi/all" },
    { id: "document", url: "/loanAssistLite/document/fetchAll" },
    { id: "kyc", url: "/loanAssistLite/kyc/all" },
    { id: "decision", url: "/loanAssistLite/decisions/fetchAllDecisions" },
    { id: "underwriting", url: "/loanAssistLite/underwriting-checklists/fetchAllUnderWriting-Checklists" },
    { id: "exception", url: "/loanAssistLite/exceptions/fetchAllExceptions" }
  ];

  const results = {};
  await Promise.all(
    probes.map(async ({ id, url }) => {
      const start = Date.now();
      try {
        const res = await fetch(url, { method: "GET", signal: AbortSignal.timeout(4000) });
        results[id] = { alive: res.ok || res.status < 500, latency: Date.now() - start };
      } catch {
        results[id] = { alive: false, latency: null };
      }
    })
  );
  return results;
}

/**
 * Execute a service endpoint call dynamically
 * @param {object} endpoint - endpoint definition from BACKEND_SERVICES
 * @param {object} formValues - key-value pairs from the form
 * @param {string} baseUrl - service base URL
 */
export async function executeEndpoint(endpoint, formValues, baseUrl) {
  // Build the URL by replacing path params
  let url = baseUrl + endpoint.path;
  const bodyFields = {};
  const queryParams = new URLSearchParams();

  endpoint.fields.forEach((f) => {
    const value = formValues[f.key];
    if (value === undefined || value === "") return;

    if (f.isPathParam) {
      url = url.replace(`{${f.key}}`, encodeURIComponent(value));
    } else if (f.isQueryParam) {
      queryParams.append(f.key, value);
    } else {
      bodyFields[f.key] = f.type === "number" ? Number(value) : value;
    }
  });

  const queryString = queryParams.toString();
  if (queryString) url += "?" + queryString;

  const isReadOnly = endpoint.method === "GET" || endpoint.method === "DELETE";

  const response = await fetch(url, {
    method: endpoint.method,
    headers: isReadOnly ? undefined : { "Content-Type": "application/json" },
    body: isReadOnly || Object.keys(bodyFields).length === 0 ? undefined : JSON.stringify(bodyFields)
  });

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }

  return { status: response.status, ok: response.ok, data };
}
