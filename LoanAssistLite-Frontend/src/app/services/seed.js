import { saveUser } from "./module41-identity.service";
import { saveApplicant, saveApplication, saveKYCDocument } from "./module42-applicant.service";
import { saveProduct, savePricingVersion } from "./module43-products.service";
import { saveChecklist, saveDecision, saveException } from "./module44-underwriting.service";
import { saveLoan, generateAmortisationSchedule, saveDisbursement } from "./module45-disbursement.service";
import { postPayment, saveDelinquencyRecord, saveCollectionAction } from "./module46-collections.service";
import { saveDocument } from "./module47-documents.service";
import { saveReport, saveKPI } from "./module48-reporting.service";
import { saveTask, pushNotification } from "./module49-notifications.service";
const SEED_FLAG = "la_seeded_v2";
async function seedAllData() {
  if (localStorage.getItem(SEED_FLAG)) return;
  const u1 = saveUser({ name: "Alice Mendez", role: "LoanOfficer", email: "alice@loanassist.io", phone: "555-0101", status: "active" });
  const u2 = saveUser({ name: "Brian Okafor", role: "Underwriter", email: "brian@loanassist.io", phone: "555-0102", status: "active" });
  const u3 = saveUser({ name: "Carol Nguyen", role: "Collections", email: "carol@loanassist.io", phone: "555-0103", status: "active" });
  const u4 = saveUser({ name: "David Reyes", role: "Manager", email: "david@loanassist.io", phone: "555-0104", status: "active" });
  const u5 = saveUser({ name: "Emma Kaur", role: "Admin", email: "emma@loanassist.io", phone: "555-0105", status: "active" });
  const u6 = saveUser({ name: "Frank Adeyemi", role: "Auditor", email: "frank@loanassist.io", phone: "555-0106", status: "active" });
  const a1 = saveApplicant({ name: "James Wilson", dob: "1988-04-12", nationalID: "NID-001", address: "12 Oak St, Springfield", contactInfo: JSON.stringify({ email: "james@email.com", phone: "555-1001" }), kycStatus: "verified" });
  const a2 = saveApplicant({ name: "Sarah Chen", dob: "1993-07-22", nationalID: "NID-002", address: "34 Maple Ave, Riverton", contactInfo: JSON.stringify({ email: "sarah@email.com", phone: "555-1002" }), kycStatus: "verified" });
  const a3 = saveApplicant({ name: "Michael Chang", dob: "1979-11-05", nationalID: "NID-003", address: "78 Pine Rd, Lakewood", contactInfo: JSON.stringify({ email: "mchang@email.com", phone: "555-1003" }), kycStatus: "pending" });
  const a4 = saveApplicant({ name: "Patricia Moore", dob: "1995-02-18", nationalID: "NID-004", address: "90 Elm Blvd, Westfield", contactInfo: JSON.stringify({ email: "pat@email.com", phone: "555-1004" }), kycStatus: "verified" });
  const a5 = saveApplicant({ name: "Thomas Anderson", dob: "1985-09-30", nationalID: "NID-005", address: "22 Cedar Ln, Eastbrook", contactInfo: JSON.stringify({ email: "tom@email.com", phone: "555-1005" }), kycStatus: "verified" });
  const p1 = saveProduct({ name: "Micro Business Loan", minAmount: 1e3, maxAmount: 5e4, maxTermMonths: 24, interestRateAnnual: 12.5, interestMethod: "reducing_balance", feeStructureJSON: JSON.stringify({ originationFee: 2 }), eligibilityNotes: "Small business proof required", gracePeriodDays: 7, status: "active" });
  const p2 = saveProduct({ name: "Personal Loan", minAmount: 500, maxAmount: 2e4, maxTermMonths: 36, interestRateAnnual: 15, interestMethod: "reducing_balance", feeStructureJSON: JSON.stringify({ processingFee: 1.5 }), eligibilityNotes: "Min 6 months employment", gracePeriodDays: 5, status: "active" });
  const p3 = saveProduct({ name: "Emergency Loan", minAmount: 200, maxAmount: 1e4, maxTermMonths: 12, interestRateAnnual: 18, interestMethod: "flat", feeStructureJSON: JSON.stringify({ emergencyFee: 3 }), eligibilityNotes: "Existing customer only", gracePeriodDays: 3, status: "active" });
  const p4 = saveProduct({ name: "Agricultural Loan", minAmount: 2e3, maxAmount: 8e4, maxTermMonths: 18, interestRateAnnual: 10, interestMethod: "reducing_balance", feeStructureJSON: JSON.stringify({ landAssessmentFee: 1 }), eligibilityNotes: "Land collateral required", gracePeriodDays: 14, status: "active" });
  savePricingVersion({ productID: p1.productID, effectiveFrom: "2024-01-01", effectiveTo: null, interestRateAnnual: 12.5, feesJSON: JSON.stringify({ originationFee: 2 }) });
  savePricingVersion({ productID: p2.productID, effectiveFrom: "2024-01-01", effectiveTo: null, interestRateAnnual: 15, feesJSON: JSON.stringify({ processingFee: 1.5 }) });
  saveKYCDocument({ applicantID: a1.applicantID, docType: "ID", fileURI: "/docs/a1-id.pdf", verifiedBy: u1.userID, verifiedAt: "2024-03-01T09:00:00Z", status: "verified" });
  saveKYCDocument({ applicantID: a1.applicantID, docType: "Income", fileURI: "/docs/a1-income.pdf", verifiedBy: u1.userID, verifiedAt: "2024-03-01T09:15:00Z", status: "verified" });
  saveKYCDocument({ applicantID: a2.applicantID, docType: "ID", fileURI: "/docs/a2-id.pdf", verifiedBy: u1.userID, verifiedAt: "2024-03-05T10:00:00Z", status: "verified" });
  saveKYCDocument({ applicantID: a3.applicantID, docType: "ID", fileURI: "/docs/a3-id.pdf", verifiedBy: null, verifiedAt: null, status: "pending" });
  const app1 = saveApplication({ applicantID: a1.applicantID, productID: p1.productID, requestedAmount: 15e3, termMonths: 12, purpose: "Expand grocery shop inventory", status: "approved" });
  const app2 = saveApplication({ applicantID: a2.applicantID, productID: p2.productID, requestedAmount: 8e3, termMonths: 24, purpose: "Home renovation", status: "under_review" });
  const app3 = saveApplication({ applicantID: a3.applicantID, productID: p1.productID, requestedAmount: 25e3, termMonths: 18, purpose: "Purchase welding equipment", status: "submitted" });
  const app4 = saveApplication({ applicantID: a4.applicantID, productID: p3.productID, requestedAmount: 3e3, termMonths: 6, purpose: "Medical emergency expenses", status: "approved" });
  const app5 = saveApplication({ applicantID: a5.applicantID, productID: p4.productID, requestedAmount: 4e4, termMonths: 18, purpose: "Farm equipment purchase", status: "disbursed" });
  const ITEMS = ["Identity verified", "Address confirmed", "Income validated", "Credit history checked", "Collateral assessed"];
  for (const item of ITEMS) {
    saveChecklist({ applicationID: app1.applicationID, item, status: "pass", reviewedBy: u1.userID, reviewedAt: "2024-03-02T08:00:00Z", notes: "" });
  }
  saveChecklist({ applicationID: app2.applicationID, item: "Identity verified", status: "pass", reviewedBy: u1.userID, reviewedAt: "2024-03-06T09:00:00Z", notes: "" });
  saveChecklist({ applicationID: app2.applicationID, item: "Income validated", status: "pending", reviewedBy: null, reviewedAt: null, notes: "Waiting for employer letter" });
  saveDecision({ applicationID: app1.applicationID, decisionBy: u2.userID, decisionType: "Approve", conditions: "No outstanding issues", notes: "All checks passed." });
  saveDecision({ applicationID: app4.applicationID, decisionBy: u2.userID, decisionType: "Approve", conditions: "Emergency waiver applied", notes: "Approved under emergency policy." });
  saveException({ applicationID: app2.applicationID, reason: "Income docs missing for second employer", raisedBy: u1.userID, assignedTo: u2.userID, status: "open" });
  saveException({ applicationID: app3.applicationID, reason: "Requested amount exceeds product limit", raisedBy: u1.userID, assignedTo: u2.userID, status: "open" });
  const loan1 = saveLoan({ applicationID: app1.applicationID, productID: p1.productID, principal: 15e3, termMonths: 12, interestRateAnnual: 12.5, startDate: "2024-04-01", maturityDate: "2025-03-31", status: "active" });
  generateAmortisationSchedule(loan1);
  saveDisbursement({ loanID: loan1.loanID, amount: 15e3, disbursedBy: u1.userID, method: "bank_transfer", reference: "TXN-001" });
  const loan2 = saveLoan({ applicationID: app4.applicationID, productID: p3.productID, principal: 3e3, termMonths: 6, interestRateAnnual: 18, startDate: "2024-04-15", maturityDate: "2024-10-14", status: "active" });
  generateAmortisationSchedule(loan2);
  saveDisbursement({ loanID: loan2.loanID, amount: 3e3, disbursedBy: u1.userID, method: "cash", reference: "CASH-002" });
  const loan3 = saveLoan({ applicationID: app5.applicationID, productID: p4.productID, principal: 4e4, termMonths: 18, interestRateAnnual: 10, startDate: "2024-02-01", maturityDate: "2025-07-31", status: "active", disbursedAt: "2024-02-01" });
  generateAmortisationSchedule(loan3);
  saveDisbursement({ loanID: loan3.loanID, amount: 4e4, disbursedBy: u1.userID, method: "bank_transfer", reference: "TXN-003" });
  postPayment({ loanID: loan1.loanID, amount: 1340, paidBy: a1.applicantID, method: "bank_transfer", reference: "PAY-001" });
  postPayment({ loanID: loan1.loanID, amount: 1340, paidBy: a1.applicantID, method: "bank_transfer", reference: "PAY-002" });
  postPayment({ loanID: loan2.loanID, amount: 524, paidBy: a4.applicantID, method: "cash", reference: "PAY-003" });
  postPayment({ loanID: loan3.loanID, amount: 2427, paidBy: a5.applicantID, method: "bank_transfer", reference: "PAY-004" });
  postPayment({ loanID: loan3.loanID, amount: 2427, paidBy: a5.applicantID, method: "bank_transfer", reference: "PAY-005" });
  saveDelinquencyRecord({ loanID: loan2.loanID, daysPastDue: 15, outstandingAmount: 524, status: "active" });
  saveCollectionAction({ loanID: loan2.loanID, performedBy: u3.userID, actionType: "Call", notes: "Called borrower \u2013 promised to pay by end of week", outcome: "Promise to Pay" });
  saveCollectionAction({ loanID: loan2.loanID, performedBy: u3.userID, actionType: "Notice", notes: "Formal notice sent via email", outcome: "Notice Sent" });
  await saveDocument({ ownerType: "Applicant", ownerID: a1.applicantID, docType: "Loan Agreement", fileURI: "/docs/loan-agreement-a1.pdf", uploadedBy: u1.userID, verifiedBy: u1.userID, verifiedAt: "2024-04-01T08:00:00Z", status: "verified", notes: "" }, "signed-loan-agreement-content");
  await saveDocument({ ownerType: "Loan", ownerID: loan1.loanID, docType: "Disbursement Receipt", fileURI: "/docs/receipt-l1.pdf", uploadedBy: u1.userID, verifiedBy: null, verifiedAt: null, status: "pending", notes: "" }, "receipt-content");
  await saveDocument({ ownerType: "Applicant", ownerID: a3.applicantID, docType: "Income Proof", fileURI: "/docs/income-a3.pdf", uploadedBy: a3.applicantID, verifiedBy: null, verifiedAt: null, status: "pending", notes: "" }, "");
  saveReport({ scope: "Portfolio", parametersJSON: JSON.stringify({ period: "2024-Q1" }), generatedBy: u4.userID, reportURI: "/reports/portfolio-q1-2024.csv" });
  saveReport({ scope: "Delinquency", parametersJSON: JSON.stringify({ asOf: "2024-04-01" }), generatedBy: u4.userID, reportURI: "/reports/delinquency-apr24.csv" });
  saveReport({ scope: "Disbursement", parametersJSON: JSON.stringify({ month: "2024-03" }), generatedBy: u4.userID, reportURI: "/reports/disbursement-mar24.csv" });
  saveKPI({ name: "Portfolio at Risk (PAR30)", definition: "Outstanding balance of loans >30 DPD / Total portfolio", target: 5, currentValue: 3.2, unit: "%", reportingPeriod: "2024-Q1" });
  saveKPI({ name: "Disbursement Volume", definition: "Total amount disbursed in the period", target: 2e5, currentValue: 58e3, unit: "$", reportingPeriod: "2024-Q1" });
  saveKPI({ name: "Repayment Rate", definition: "Payments collected / Payments due", target: 95, currentValue: 91.4, unit: "%", reportingPeriod: "2024-Q1" });
  saveKPI({ name: "Active Loans", definition: "Number of loans with status = active", target: 200, currentValue: 3, unit: "count", reportingPeriod: "2024-Q1" });
  saveKPI({ name: "Avg Days to Decision", definition: "Average calendar days from submission to decision", target: 3, currentValue: 1.8, unit: "days", reportingPeriod: "2024-Q1" });
  saveTask({ assignedTo: u1.userID, relatedEntityID: app2.applicationID, relatedEntityType: "Application", description: "Collect missing income documents from Sarah Chen", dueDate: "2026-04-20", status: "pending", priority: "high" });
  saveTask({ assignedTo: u1.userID, relatedEntityID: app3.applicationID, relatedEntityType: "Application", description: "Review KYC docs for Michael Chang", dueDate: "2026-04-18", status: "pending", priority: "medium" });
  saveTask({ assignedTo: u2.userID, relatedEntityID: app2.applicationID, relatedEntityType: "Exception", description: "Resolve income exception for application APP-002", dueDate: "2026-04-17", status: "in_progress", priority: "high" });
  saveTask({ assignedTo: u3.userID, relatedEntityID: loan2.loanID, relatedEntityType: "Loan", description: "Follow up on overdue payment \u2013 Patricia Moore", dueDate: "2026-04-16", status: "pending", priority: "high" });
  saveTask({ assignedTo: u4.userID, relatedEntityID: app2.applicationID, relatedEntityType: "Application", description: "Approve exception raised on Sarah Chen application", dueDate: "2026-04-19", status: "pending", priority: "medium" });
  pushNotification({ userID: u1.userID, entityID: app2.applicationID, message: "Application APP-002 has a pending exception awaiting resolution.", category: "Application" });
  pushNotification({ userID: u1.userID, entityID: app3.applicationID, message: "New application submitted by Michael Chang requires KYC review.", category: "Application" });
  pushNotification({ userID: u2.userID, entityID: app2.applicationID, message: "Exception escalated: Income docs missing for Sarah Chen.", category: "Application" });
  pushNotification({ userID: u3.userID, entityID: loan2.loanID, message: "Loan is 15 days past due \u2013 immediate follow-up required.", category: "Collection" });
  pushNotification({ userID: u4.userID, entityID: loan3.loanID, message: "Agricultural loan disbursed successfully to Thomas Anderson ($40,000).", category: "Payment" });
  localStorage.setItem(SEED_FLAG, "1");
  console.info("[LoanAssist] Demo data seeded successfully \u2713");
}
function clearAllData() {
  const keys = Object.keys(localStorage).filter((k) => k.startsWith("la_"));
  keys.forEach((k) => localStorage.removeItem(k));
  console.info("[LoanAssist] All data cleared.");
}
export {
  clearAllData,
  seedAllData
};
