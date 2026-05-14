import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

const API_BASE = "/api";

async function fetchDisbursementDetails(id) {
  const res = await fetch(`${API_BASE}/LoanAssistLite/disbursements/${id}`);
  if (!res.ok) throw new Error(`Failed to fetch disbursement: ${res.status}`);
  const json = await res.json();
  return json?.data ?? json;
}

function splitContactInfo(contactInfo) {
  if (!contactInfo) return { email: "N/A", phone: "N/A" };
  if (!String(contactInfo).includes("|")) return { email: contactInfo, phone: "N/A" };
  const [email, phone] = String(contactInfo).split("|").map((s) => s.trim());
  return { email: email || "N/A", phone: phone || "N/A" };
}

function Field({ label, value }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-base font-bold text-gray-700">{label}</span>
      <span className="text-lg font-normal text-gray-900 break-all">{value ?? "N/A"}</span>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="bg-blue-600 px-6 py-4">
        <h2 className="text-lg font-bold text-white">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function DisbursementDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError("");
    fetchDisbursementDetails(id)
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((e) => {
        setError(e?.message || "Failed to load disbursement details");
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading disbursement details...</div>;
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600 font-semibold text-lg mb-4">{error || "Disbursement not found"}</p>
        <Link to="/disbursement-center?tab=disbursements" className="text-blue-600 hover:underline">
          ← Back to Disbursement Center
        </Link>
      </div>
    );
  }

  const disbursement = data.disbursement ?? {};
  const loan = data.loan ?? {};
  const appDetails = data.applicationDetails ?? {};
  const application = appDetails.application ?? {};
  const applicant = appDetails.applicant ?? {};
  const product = appDetails.product ?? {};
  const { email, phone } = splitContactInfo(applicant.contactInfo);

  const fmtAmount = (v) => (v != null ? `$${Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "N/A");

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/disbursement-center?tab=disbursements" className="text-blue-600 hover:underline text-base font-semibold">
          ← Disbursement Center
        </Link>
        <span className="text-gray-400">/</span>
        <span className="text-xl font-bold text-gray-800">Disbursement #{disbursement.disbursementId ?? id}</span>
      </div>

      <Section title="💸 Disbursement Details">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Field label="Disbursement ID" value={disbursement.disbursementId} />
          <Field label="Loan ID" value={disbursement.loanId} />
          <Field label="Amount" value={fmtAmount(disbursement.amount)} />
          <Field label="Method" value={disbursement.method} />
          <Field label="Reference" value={disbursement.reference} />
          <Field label="Disbursed By" value={disbursement.disbursedBy} />
          <Field label="Disbursed At" value={disbursement.disbursedAt ? new Date(disbursement.disbursedAt).toLocaleString() : "N/A"} />
        </div>
      </Section>

      <Section title="🏦 Loan Details">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Field label="Loan ID" value={loan.loanId} />
          <Field label="Application ID" value={loan.applicationID ?? application.applicationId} />
          <Field label="Product ID" value={loan.productID ?? product.productId} />
          <Field label="Principal" value={fmtAmount(loan.principal)} />
          <Field label="Term" value={loan.termMonths ? `${loan.termMonths} months` : "N/A"} />
          <Field label="Interest" value={loan.interestRateAnnual != null ? `${loan.interestRateAnnual}%` : "N/A"} />
          <Field label="Start Date" value={loan.startDate} />
          <Field label="Maturity Date" value={loan.maturityDate} />
          <Field label="Loan Status" value={loan.status} />
        </div>
      </Section>

      <Section title="📋 Application Details">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Field label="Application ID" value={application.applicationId ?? loan.applicationID} />
          <Field label="Applicant ID" value={application.applicantId} />
          <Field label="Product ID" value={application.productID ?? product.productId} />
          <Field label="Requested Amount" value={fmtAmount(application.requestedAmount)} />
          <Field label="Term" value={application.termMonths ? `${application.termMonths} months` : "N/A"} />
          <Field label="Purpose" value={application.purpose} />
          <Field label="Submitted At" value={application.submittedAt ? new Date(application.submittedAt).toLocaleDateString() : "N/A"} />
          <Field label="Application Status" value={application.status} />
        </div>
      </Section>

      <Section title="👤 Applicant Details">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Field label="Name" value={applicant.name} />
          <Field label="Date of Birth" value={applicant.dob} />
          <Field label="National ID" value={applicant.nationalId} />
          <Field label="Address" value={applicant.address} />
          <Field label="Email" value={email} />
          <Field label="Phone" value={phone} />
          <Field label="KYC Status" value={applicant.kycStatus} />
        </div>
      </Section>

      <Section title="📦 Product Details">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Field label="Product ID" value={product.productId} />
          <Field label="Product Name" value={product.name} />
          <Field label="Min Amount" value={fmtAmount(product.minAmount)} />
          <Field label="Max Amount" value={fmtAmount(product.maxAmount)} />
          <Field label="Max Term" value={product.maxTermMonths ? `${product.maxTermMonths} months` : "N/A"} />
          <Field label="Interest Rate" value={product.interestRateAnnual != null ? `${product.interestRateAnnual}%` : "N/A"} />
          <Field label="Eligibility Notes" value={product.eligibilityNotes} />
          <Field label="Product Status" value={product.status} />
        </div>
      </Section>
    </div>
  );
}

export { DisbursementDetails };
