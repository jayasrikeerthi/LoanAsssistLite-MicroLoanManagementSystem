import { useParams, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  FileText,
  Download,
  CheckCircle,
  XCircle,
  Clock,
  Loader,
  AlertCircle
} from "lucide-react";
import { fetchLoanWithDetails } from "../services/module50-loans.service";

function LoanDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadLoan = async () => {
      if (!id) {
        setError("No loan ID provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const loanData = await fetchLoanWithDetails(id);
        if (loanData) {
          setLoan(loanData);
        } else {
          setError("Loan not found");
        }
      } catch (err) {
        console.error("Error loading loan:", err);
        setError("Failed to load loan details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadLoan();
  }, [id]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "active":
      case "disbursed":
        return "bg-blue-100 text-blue-700";
      case "in_progress":
        return "bg-purple-100 text-purple-700";
      case "under_review":
      case "pending":
      case "pending_review":
        return "bg-yellow-100 text-yellow-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const statusLabel = loan
    ? loan.status.charAt(0).toUpperCase() + loan.status.slice(1).replace("_", " ")
    : "Unknown";

  const repaymentSchedule = loan
    ? Array.from({ length: 6 }, (_, index) => {
        const principal = Number(
          (loan.principal / loan.termMonths).toFixed(2)
        );
        const interest = Number((loan.principal * 0.02).toFixed(2));
        return {
          month: index + 1,
          dueDate: new Date(
            new Date(loan.startDate).getTime() +
              (index + 1) * 30 * 24 * 60 * 60 * 1e3
          ).toLocaleDateString("en-US"),
          principal,
          interest,
          total: Number((principal + interest).toFixed(2)),
          status: "Scheduled"
        };
      })
    : [];

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading loan details...</p>
        </div>
      </div>
    );
  }

  if (error || !loan) {
    return (
      <div className="p-8 min-h-screen bg-gray-50">
        <button
          onClick={() => navigate("/loans")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Loans
        </button>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
          <div className="flex items-center justify-center mb-4 text-red-600">
            <AlertCircle className="w-12 h-12" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Loan</h1>
          <p className="text-gray-600 mb-6">
            {error || "The requested loan could not be loaded."}
          </p>
          <button
            onClick={() => navigate("/loans")}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Return to Loan List
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <button
          onClick={() => navigate("/loans")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 text-2xl"
        >
          <ArrowLeft className="w-6 h-6" />
          Back to Loans
        </button>
        <div className="flex items-center justify-between mb-6">
          <span className="font-bold text-2xl text-blue-900">Loan ID: {loan.loanId}</span>
          <span className={`px-6 py-3 rounded-full text-2xl font-bold ${getStatusColor(loan.status)} border border-gray-200 shadow-sm`}>
            {statusLabel}
          </span>
        </div>
      </div>
      {/* Loan Details section moved to top */}
      <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100 mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Loan Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xl">
          <div className="flex items-start gap-3">
            <DollarSign className="w-6 h-6 text-gray-400 mt-1" />
            <div>
              <p className="font-bold text-gray-700 text-xl">Principal</p>
              <p className="text-gray-900 text-xl font-normal">
                ${Number(loan.principal || 0).toLocaleString()}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Calendar className="w-6 h-6 text-gray-400 mt-1" />
            <div>
              <p className="font-bold text-gray-700 text-xl">Term Months</p>
              <p className="text-gray-900 text-xl font-normal">{loan.termMonths} months</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <DollarSign className="w-6 h-6 text-gray-400 mt-1" />
            <div>
              <p className="font-bold text-gray-700 text-xl">Interest Rate (Annual)</p>
              <p className="text-gray-900 text-xl font-normal">{loan.interestRateAnnual}%</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Calendar className="w-6 h-6 text-gray-400 mt-1" />
            <div>
              <p className="font-bold text-gray-700 text-xl">Start Date</p>
              <p className="text-gray-900 text-xl font-normal">
                {loan.startDate ? new Date(loan.startDate).toLocaleDateString("en-US") : "N/A"}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Calendar className="w-6 h-6 text-gray-400 mt-1" />
            <div>
              <p className="font-bold text-gray-700 text-xl">Maturity Date</p>
              <p className="text-gray-900 text-xl font-normal">
                {loan.maturityDate ? new Date(loan.maturityDate).toLocaleDateString("en-US") : "N/A"}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* APPLICANT INFORMATION */}
          <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Applicant Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xl">
              <div className="flex items-start gap-3">
                <User className="w-6 h-6 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Full Name</p>
                  <p className="text-gray-900 text-xl font-normal">{loan.applicantName || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Email</p>
                  <p className="text-gray-900 text-xl font-normal">
                    {loan.applicantEmail || loan.applicantContactInfo || "N/A"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Phone</p>
                  <p className="text-gray-900 text-xl font-normal">
                    {loan.applicantPhone || loan.applicantContactInfo || "N/A"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Address</p>
                  <p className="text-gray-900 text-xl font-normal">{loan.applicantAddress || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Date of Birth</p>
                  <p className="text-gray-900 text-xl font-normal">{loan.dateOfBirth || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">National ID</p>
                  <p className="text-gray-900 text-xl font-normal">{loan.nationalId || "N/A"}</p>
                </div>
              </div>
            </div>
          </div>

          {/* APPLICATION DETAILS */}
          <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Application Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xl">
              <div className="flex items-start gap-3">
                <DollarSign className="w-6 h-6 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Requested Amount</p>
                  <p className="text-gray-900 text-xl font-normal">
                    ${Number(loan.requestedAmount || 0).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="w-6 h-6 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Term Months</p>
                  <p className="text-gray-900 text-xl font-normal">
                    {loan.applicationTermMonths || loan.termMonths || 0} months
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileText className="w-6 h-6 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Purpose</p>
                  <p className="text-gray-900 text-xl font-normal">{loan.purpose || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="w-6 h-6 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Submitted At</p>
                  <p className="text-gray-900 text-xl font-normal">
                    {loan.submittedAt ? new Date(loan.submittedAt).toLocaleDateString("en-US") : "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* PRODUCT DETAILS */}
          <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Product Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xl">
              <div className="flex items-start gap-3">
                <Briefcase className="w-6 h-6 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Product Name</p>
                  <p className="text-gray-900 text-xl font-normal">{loan.productName || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <DollarSign className="w-6 h-6 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Min Amount</p>
                  <p className="text-gray-900 text-xl font-normal">
                    ${Number(loan.productMinAmount || 0).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <DollarSign className="w-6 h-6 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Max Amount</p>
                  <p className="text-gray-900 text-xl font-normal">
                    ${Number(loan.productMaxAmount || 0).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="w-6 h-6 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Max Term (Months)</p>
                  <p className="text-gray-900 text-xl font-normal">{loan.productMaxTerm || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <DollarSign className="w-6 h-6 text-gray-400 mt-1" />
                <div>
                  <p className="font-bold text-gray-700 text-xl">Interest Rate (Annual)</p>
                  <p className="text-gray-900 text-xl font-normal">{loan.productInterestRate}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* REPAYMENT SCHEDULE */}
          <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Repayment Schedule</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xl">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-2 text-left font-bold text-gray-700 uppercase text-xl">Month</th>
                    <th className="px-4 py-2 text-right font-bold text-gray-700 uppercase text-xl">Due Date</th>
                    <th className="px-4 py-2 text-right font-bold text-gray-700 uppercase text-xl">Principal</th>
                    <th className="px-4 py-2 text-right font-bold text-gray-700 uppercase text-xl">Interest</th>
                    <th className="px-4 py-2 text-right font-bold text-gray-700 uppercase text-xl">Total</th>
                    <th className="px-4 py-2 text-left font-bold text-gray-700 uppercase text-xl">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {repaymentSchedule.map((schedule) => (
                    <tr key={schedule.month}>
                      <td className="px-4 py-3 text-gray-900 text-xl font-normal">{schedule.month}</td>
                      <td className="px-4 py-3 text-right text-gray-900 text-xl font-normal">{schedule.dueDate}</td>
                      <td className="px-4 py-3 text-right text-gray-900 text-xl font-normal">
                        ${schedule.principal.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-900 text-xl font-normal">
                        ${schedule.interest.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-gray-900 text-xl font-normal">
                        ${schedule.total.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-gray-600 text-xl font-normal">{schedule.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* SIDEBAR */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Loan Summary</h3>
            <div className="space-y-4">
              <div className="border-b pb-4">
                <p className="font-bold text-gray-700 text-xl mb-1">Loan Amount</p>
                <p className="text-gray-900 text-xl font-normal">
                  ${Number(loan.principal || 0).toLocaleString()}
                </p>
              </div>
              <div className="border-b pb-4">
                <p className="font-bold text-gray-700 text-xl mb-1">Loan Status</p>
                <p className={`inline-block px-3 py-1 rounded-full text-xl font-bold ${getStatusColor(loan.status)}`}>
                  {statusLabel}
                </p>
              </div>
              <div className="border-b pb-4">
                <p className="font-bold text-gray-700 text-xl mb-1">Interest Rate</p>
                <p className="text-gray-900 text-xl font-normal">{loan.interestRateAnnual}% per annum</p>
              </div>
              <div className="border-b pb-4">
                <p className="font-bold text-gray-700 text-xl mb-1">Loan Term</p>
                <p className="text-gray-900 text-xl font-normal">{loan.termMonths} months</p>
              </div>
              <div>
                <p className="font-bold text-gray-700 text-xl mb-1">Monthly Payment</p>
                <p className="text-blue-600 text-2xl font-bold">
                  ${(repaymentSchedule[0]?.total || 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { LoanDetails };
