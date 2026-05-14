import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";

const API_BASE = "/api";

async function fetchScheduleDetails(scheduleId) {
  const res = await fetch(`${API_BASE}/loanAssistLite/schedules/${scheduleId}`);
  if (!res.ok) throw new Error(`Failed to fetch schedule: ${res.status}`);
  const json = await res.json();
  // data can be object directly or wrapped
  const raw = json.data ?? json;
  return raw;
}

function splitContactInfo(contactInfo) {
  if (!contactInfo) return { email: "N/A", phone: "N/A" };
  if (contactInfo.includes("|")) {
    const [email, phone] = contactInfo.split("|").map((s) => s.trim());
    return { email: email || "N/A", phone: phone || "N/A" };
  }
  return { email: contactInfo, phone: "N/A" };
}

function Section({ title, color = "blue", children }) {
  const colors = {
    blue: "bg-blue-600",
    green: "bg-green-600",
    purple: "bg-purple-600",
    orange: "bg-orange-500",
    indigo: "bg-indigo-600",
  };
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className={`${colors[color] ?? colors.blue} px-6 py-4`}>
        <h2 className="text-lg font-bold text-white">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</span>
      <span className="text-base font-medium text-gray-900 break-all">{value ?? "N/A"}</span>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    ACTIVE: "bg-green-100 text-green-700",
    PAID: "bg-blue-100 text-blue-700",
    OVERDUE: "bg-red-100 text-red-700",
    PENDING: "bg-yellow-100 text-yellow-700",
    APPROVED: "bg-green-100 text-green-700",
    DISBURSED: "bg-blue-100 text-blue-700",
    REJECTED: "bg-red-100 text-red-700",
    COMPLETED: "bg-blue-100 text-blue-700",
    IN_PROGRESS: "bg-indigo-100 text-indigo-700",
    CREATED: "bg-gray-100 text-gray-700",
    VERIFIED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
  };
  const cls = map[String(status).toUpperCase()] ?? "bg-gray-100 text-gray-700";
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${cls}`}>
      {status ?? "Unknown"}
    </span>
  );
}

function ScheduleDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchScheduleDetails(id)
      .then((d) => { setData(d); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading schedule details...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600 font-semibold text-lg mb-4">{error ?? "Schedule not found"}</p>
        <Link to="/disbursement-center" className="text-blue-600 hover:underline font-medium">← Back to Disbursement Center</Link>
      </div>
    );
  }

  const schedule = data.schedule ?? {};
  const loan = data.loan ?? {};
  const appDetails = data.applicationDetails ?? {};
  const application = appDetails.application ?? {};
  const applicant = appDetails.applicant ?? {};
  const product = appDetails.product ?? {};
  const { email, phone } = splitContactInfo(applicant.contactInfo);

  const fmt = (v) => (v != null ? `$${Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "N/A");

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Link to="/disbursement-center" className="text-blue-600 hover:underline text-sm font-medium">← Disbursement Center</Link>
            <span className="text-gray-400">/</span>
            <span className="text-sm text-gray-500 font-medium">Schedule #{schedule.scheduleId ?? id}</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Schedule Entry #{schedule.scheduleId ?? id}</h1>
          <p className="text-gray-500 mt-1">
            Loan ID: <span className="font-semibold text-gray-700">{loan.loanId ?? "N/A"}</span>
          </p>
        </div>
        <StatusBadge status={schedule.status} />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - main sections */}
        <div className="lg:col-span-2 space-y-6">
          {/* Schedule Details */}
          <Section title="📅 Schedule Details" color="blue">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Field label="Schedule ID" value={schedule.scheduleId} />
              <Field label="Loan ID" value={schedule.loanId} />
              <Field label="Due Date" value={schedule.dueDate} />
              <Field label="Principal Due" value={fmt(schedule.principalDue)} />
              <Field label="Interest Due" value={fmt(schedule.interestDue)} />
              <Field label="Fees Due" value={fmt(schedule.feesDue)} />
              <Field label="Total Due" value={fmt(schedule.totalDue)} />
              <Field label="Paid Amount" value={fmt(schedule.paidAmount)} />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</span>
                <StatusBadge status={schedule.status} />
              </div>
            </div>
          </Section>

          {/* Loan Details */}
          <Section title="🏦 Loan Details" color="indigo">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Field label="Loan ID" value={loan.loanId} />
              <Field label="Application ID" value={loan.applicationID} />
              <Field label="Product ID" value={loan.productID} />
              <Field label="Principal" value={fmt(loan.principal)} />
              <Field label="Term" value={loan.termMonths ? `${loan.termMonths} months` : "N/A"} />
              <Field label="Interest Rate" value={loan.interestRateAnnual ? `${loan.interestRateAnnual}% p.a.` : "N/A"} />
              <Field label="Start Date" value={loan.startDate} />
              <Field label="Maturity Date" value={loan.maturityDate} />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Loan Status</span>
                <StatusBadge status={loan.status} />
              </div>
            </div>
          </Section>

          {/* Application Details */}
          <Section title="📋 Application Details" color="green">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Field label="Application ID" value={application.applicationId} />
              <Field label="Applicant ID" value={application.applicantId} />
              <Field label="Product ID" value={application.productID} />
              <Field label="Requested Amount" value={fmt(application.requestedAmount)} />
              <Field label="Term" value={application.termMonths ? `${application.termMonths} months` : "N/A"} />
              <Field label="Purpose" value={application.purpose} />
              <Field label="Submitted At" value={application.submittedAt ? new Date(application.submittedAt).toLocaleDateString("en-US") : "N/A"} />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">App Status</span>
                <StatusBadge status={application.status} />
              </div>
            </div>
          </Section>
        </div>

        {/* Right column - sidebar */}
        <div className="space-y-6">
          {/* Applicant */}
          <Section title="👤 Applicant" color="purple">
            <div className="space-y-3">
              <Field label="Name" value={applicant.name} />
              <Field label="Date of Birth" value={applicant.dob} />
              <Field label="National ID" value={applicant.nationalId} />
              <Field label="Email" value={email} />
              <Field label="Phone" value={phone} />
              <Field label="Address" value={applicant.address} />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">KYC Status</span>
                <StatusBadge status={applicant.kycStatus} />
              </div>
            </div>
          </Section>

          {/* Product */}
          <Section title="📦 Product" color="orange">
            <div className="space-y-3">
              <Field label="Product Name" value={product.name} />
              <Field label="Product ID" value={product.productId} />
              <Field label="Min Amount" value={fmt(product.minAmount)} />
              <Field label="Max Amount" value={fmt(product.maxAmount)} />
              <Field label="Max Term" value={product.maxTermMonths ? `${product.maxTermMonths} months` : "N/A"} />
              <Field label="Interest Rate" value={product.interestRateAnnual ? `${product.interestRateAnnual}% p.a.` : "N/A"} />
              <Field label="Eligibility Notes" value={product.eligibilityNotes} />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Product Status</span>
                <StatusBadge status={product.status} />
              </div>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}

export { ScheduleDetails };
