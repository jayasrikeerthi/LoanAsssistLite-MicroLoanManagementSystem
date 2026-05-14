import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  AlertCircle,
  Clock,
  Plus,
  MoreVertical
} from "lucide-react";
import { fetchAllApplicationsFromAPI, statusToFrontend } from "../services/module42-applicant-api.service";
import { fetchAllLoansWithDetails } from "../services/module50-loans.service";
import { fetchAllPayments } from "../services/module46-repayment-api.service";

function Dashboard() {
  const [openActionId, setOpenActionId] = useState(null);
  const [stats, setStats] = useState([
    {
      label: "Total Loans",
      value: "0",
      change: "+0",
      trend: "up",
      icon: DollarSign,
      color: "blue"
    },
    {
      label: "Total Applications",
      value: "0",
      change: "+0",
      trend: "up",
      icon: FileText,
      color: "green"
    },
    {
      label: "Pending Applications",
      value: "0",
      change: "+0",
      trend: "up",
      icon: Clock,
      color: "yellow"
    },
    {
      label: "Total Payments",
      value: "0",
      change: "+0",
      trend: "up",
      icon: AlertCircle,
      color: "red"
    }
  ]);
  const [recentLoans, setRecentLoans] = useState([]);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const appsData = await fetchAllApplicationsFromAPI();
        const loansData = await fetchAllLoansWithDetails();
        const paymentsData = await fetchAllPayments();

        const totalLoans = Array.isArray(loansData) ? loansData.length : 0;
        const totalApplications = Array.isArray(appsData) ? appsData.length : 0;
        const pendingApps = (appsData || []).filter((a) => {
          const status = String(a.application?.status || a.status || "").toUpperCase();
          return status === "PENDING";
        }).length;
        const totalPayments = Array.isArray(paymentsData) ? paymentsData.length : 0;

        setStats([
          {
            label: "Total Loans",
            value: String(totalLoans),
            change: `+${totalLoans}`,
            trend: "up",
            icon: DollarSign,
            color: "blue"
          },
          {
            label: "Total Applications",
            value: String(totalApplications),
            change: `+${totalApplications}`,
            trend: "up",
            icon: FileText,
            color: "green"
          },
          {
            label: "Pending Applications",
            value: String(pendingApps),
            change: `+${pendingApps}`,
            trend: "up",
            icon: Clock,
            color: "yellow"
          },
          {
            label: "Total Payments",
            value: String(totalPayments),
            change: `+${totalPayments}`,
            trend: "up",
            icon: AlertCircle,
            color: "red"
          }
        ]);

        // Format recent loans for table
        const mapped = (appsData || []).slice(0, 5).map((item) => {
          const app = item.application || item;
          const applicant = item.applicant || {};
          const uiStatus = statusToFrontend(app.status);
          const labelMap = {
            approved: "Approved",
            under_review: "Under Review",
            pending: "Pending",
            rejected: "Rejected",
            draft: "Pending"
          };
          return {
            id: `APP-${app.applicationId}`,
            borrower: applicant.name || `Applicant ${app.applicantId}`,
            amount: `$${Number(app.requestedAmount || 0).toLocaleString()}`,
            status: labelMap[uiStatus] || "Pending",
            date: app.submittedAt ? String(app.submittedAt).slice(0, 10) : "-"
          };
        });

        setRecentLoans(mapped);
      } catch (e) {
        console.error("Failed to load dashboard data from backend", e);
      }
    };

    loadDashboardData();
  }, []);
  const handleDeleteLoan = (loanId) => {
    setRecentLoans((prev) => prev.filter((loan) => loan.id !== loanId));
    setOpenActionId(null);
  };
  const getBorrowerInitials = (name) => {
    return String(name ?? "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "NA";
  };
  const getStatusColor = (status) => {
    switch (status) {
      case "Approved":
      case "Completed":
        return "bg-[#2E7D32] text-white";
      case "Under Review":
      case "In Progress":
        return "bg-[#03A9F4] text-white";
      case "Pending":
      case "Planned":
        return "bg-[#FFB300] text-white";
      case "Rejected":
      case "Blocked":
        return "bg-[#B71C1C] text-white";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };
  return <div className="p-8 bg-[#ECEFF1]">
      {
    /* Header */
  }
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-blue-700">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's your loan portfolio overview</p>
        </div>
        <Link
    to="/loans/new"
    aria-label="New Loan Application"
    title="New Loan Application"
    className="inline-flex items-center justify-center bg-blue-600 text-white w-11 h-11 rounded-lg hover:bg-blue-100 transition-colors shadow-lg"
  >
          <Plus className="w-5 h-5" />
        </Link>
      </div>
 
      {
    /* Stats Grid */
  }
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
    const Icon = stat.icon;
    return <div key={index} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"> 
              <div className="mb-1 flex items-center justify-between gap-3"> 
                <h3 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
                  <Icon className={`w-6 h-6 text-${stat.color}-600`} />
                  <span>{stat.value}</span>
                </h3>
                <div className={`flex items-center gap-1 text-sm ${stat.trend === "up" ? "text-green-600" : "text-red-600"}`}>
                  {stat.trend === "up" ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  <span>{stat.change}</span>
                </div>
              </div>
              <p className="text-base font-medium text-gray-600">
                {stat.label}
              </p>
            </div>;
  })}
      </div>
 
      {
    /* Recent Loans Table */
  }
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Recent Loan Applications</h3>
          <Link to="/loans" className="text-blue-600 hover:text-blue-100 text-sm font-medium">
            View All →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#FAFAFA]">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                  Loan ID
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                  Borrower
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentLoans.map((loan, idx) => <tr key={loan.id} className={`transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-[#FAFAFA]'} hover:bg-[#B2DFDB]`}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {loan.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
                        {getBorrowerInitials(loan.borrower)}
                      </span>
                      <span>{loan.borrower}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {loan.amount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(loan.status)}`}>
                      {loan.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {loan.date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="relative inline-block text-left">
                      <button
    type="button"
    aria-label="Open actions"
    onClick={() => setOpenActionId((prev) => prev === loan.id ? null : loan.id)}
    className="rounded-md p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-100"
  >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      {openActionId === loan.id ? <div className="absolute right-0 z-10 mt-1 min-w-24 rounded-md border border-gray-200 bg-white py-1 shadow-lg">
                          <Link
    to={`/loans/${loan.id}`}
    onClick={() => setOpenActionId(null)}
    className="block px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
  >
                            View
                          </Link>
                          <button
    type="button"
    onClick={() => setOpenActionId(null)}
    className="block w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-50"
  >
                            Update
                          </button>
                          <button
    type="button"
    onClick={() => handleDeleteLoan(loan.id)}
    className="block w-full px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50"
  >
                            Delete
                          </button>
                        </div> : null}
                    </div>
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>;
}
export {
  Dashboard
};
 
 
 