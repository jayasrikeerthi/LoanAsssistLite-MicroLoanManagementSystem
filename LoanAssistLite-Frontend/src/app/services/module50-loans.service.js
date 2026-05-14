/**
 * Module 50: Loans Service
 * Fetches loan data from backend API with aggregated application, applicant, and product details
 */

const API_BASE = "/api";
const LOANS_API = `${API_BASE}/loanAssistLite/loans`;

/**
 * Fetch all loans with application, applicant, and product details
 * @returns {Promise<Array>} Array of loans with full details
 */
export async function fetchAllLoansWithDetails() {
  try {
    const response = await fetch(`${LOANS_API}/all`);
    if (!response.ok) {
      throw new Error(`Failed to fetch loans: ${response.status}`);
    }
    const data = await response.json();
    const items = extractItems(data);
    return items.map((item) => mapLoanResponseToUi(item));
  } catch (error) {
    console.error("Error fetching loans:", error);
    return [];
  }
}

/**
 * Fetch a single loan by ID with all details
 * @param {number|string} loanId - The loan ID
 * @returns {Promise<Object>} Loan object with full details
 */
export async function fetchLoanWithDetails(loanId) {
  try {
    const response = await fetch(`${LOANS_API}/${loanId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch loan: ${response.status}`);
    }
    const data = await response.json();
    const item = extractSingleItem(data);
    return item ? mapLoanResponseToUi(item) : null;
  } catch (error) {
    console.error(`Error fetching loan ${loanId}:`, error);
    return null;
  }
}

/**
 * Fetch loans by application ID with all details
 * @param {number|string} applicationId - The application ID
 * @returns {Promise<Array>} Array of loans for the application
 */
export async function fetchLoansByApplicationId(applicationId) {
  try {
    const response = await fetch(`${LOANS_API}/application/${applicationId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch loans: ${response.status}`);
    }
    const data = await response.json();
    const items = extractItems(data);
    return items.map((item) => mapLoanResponseToUi(item));
  } catch (error) {
    console.error(`Error fetching loans for application ${applicationId}:`, error);
    return [];
  }
}

/**
 * Fetch loans by product ID with all details
 * @param {number|string} productId - The product ID
 * @returns {Promise<Array>} Array of loans for the product
 */
export async function fetchLoansByProductId(productId) {
  try {
    const response = await fetch(`${LOANS_API}/product/${productId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch loans: ${response.status}`);
    }
    const data = await response.json();
    const items = extractItems(data);
    return items.map((item) => mapLoanResponseToUi(item));
  } catch (error) {
    console.error(`Error fetching loans for product ${productId}:`, error);
    return [];
  }
}

function extractItems(response) {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.data)) return response.data;
  if (Array.isArray(response.content)) return response.content;
  return [];
}

function extractSingleItem(response) {
  if (!response) return null;
  if (Array.isArray(response) && response.length > 0) return response[0];
  if (response.data && !Array.isArray(response.data)) return response.data;
  return response;
}

/**
 * Transform backend loan response to UI format
 * @param {Object} item - The backend response item
 * @returns {Object} Transformed loan object with all details
 */
function mapLoanResponseToUi(item) {
  const envelope = item?.applicationDetails ?? item ?? {};
  const loan = item?.loan ?? envelope?.loan ?? {};
  const application = item?.application ?? envelope?.application ?? {};
  const product = item?.product ?? envelope?.product ?? {};
  const applicant = item?.applicant ?? envelope?.applicant ?? {};
  const contact = splitContactInfo(applicant.contactInfo);

  return {
    // Loan details
    id: String(loan.loanId ?? ""),
    loanId: String(loan.loanId ?? ""),
    principal: Number(loan.principal ?? 0),
    termMonths: Number(loan.termMonths ?? 0),
    interestRateAnnual: Number(loan.interestRateAnnual ?? 0),
    startDate: loan.startDate ?? "",
    maturityDate: loan.maturityDate ?? "",
    status: String(loan.status ?? ""),

    // Application details
    applicationId: String(application.applicationId ?? loan.applicationID ?? ""),
    requestedAmount: Number(application.requestedAmount ?? 0),
    applicationTermMonths: Number(application.termMonths ?? 0),
    purpose: String(application.purpose ?? ""),
    submittedAt: application.submittedAt ?? "",
    applicationStatus: String(application.status ?? ""),

    // Applicant details
    applicantId: String(applicant.applicantId ?? application.applicantId ?? ""),
    applicantName: String(applicant.name ?? "Unknown"),
    applicantEmail: String(contact.email ?? ""),
    applicantPhone: String(contact.phone ?? ""),
    applicantContactInfo: String(applicant.contactInfo ?? ""),
    dateOfBirth: applicant.dob ?? "",
    nationalId: applicant.nationalId ?? "",
    applicantAddress: applicant.address ?? "",
    kycStatus: applicant.kycStatus ?? "",

    // Product details
    productId: String(product.productId ?? loan.productID ?? ""),
    productName: String(product.name ?? ""),
    productMaxAmount: Number(product.maxAmount ?? 0),
    productMinAmount: Number(product.minAmount ?? 0),
    productMaxTerm: Number(product.maxTermMonths ?? 0),
    productInterestRate: Number(product.interestRateAnnual ?? 0),
    productStatus: String(product.status ?? ""),

    // Aggregated objects for detailed views
    loan,
    application,
    product,
    applicant,
  };
}

function splitContactInfo(contactInfo) {
  const text = String(contactInfo ?? "").trim();
  if (!text) return { email: "", phone: "" };

  const parts = text.split("|").map((p) => p.trim()).filter(Boolean);
  const emailPart = parts.find((p) => p.includes("@")) ?? "";
  const phonePart = parts.find((p) => /\+?\d[\d\s-]{6,}/.test(p)) ?? "";

  return {
    email: emailPart || text,
    phone: phonePart || (emailPart ? "" : text)
  };
}

/**
 * Create a new loan
 * @param {Object} loanData - Loan creation data
 * @returns {Promise<Object>} Created loan object
 */
export async function createLoan(loanData) {
  try {
    const response = await fetch(`${LOANS_API}/new`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(loanData),
    });

    if (!response.ok) {
      throw new Error(`Failed to create loan: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error creating loan:", error);
    throw error;
  }
}

/**
 * Update loan status
 * @param {number|string} loanId - The loan ID
 * @param {string} status - New status
 * @returns {Promise<Object>} Updated loan object
 */
export async function updateLoanStatus(loanId, status) {
  try {
    const response = await fetch(`${LOANS_API}/${loanId}/status/${status}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to update loan status: ${response.status}`);
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error("Error updating loan status:", error);
    throw error;
  }
}

/**
 * Delete a loan
 * @param {number|string} loanId - The loan ID to delete
 * @returns {Promise<Object>} Deletion response
 */
export async function deleteLoan(loanId) {
  try {
    const response = await fetch(`${LOANS_API}/${loanId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(`Failed to delete loan: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error deleting loan:", error);
    throw error;
  }
}
