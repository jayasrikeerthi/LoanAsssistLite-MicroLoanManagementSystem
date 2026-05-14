import { useState } from "react";
import { Link } from "react-router";
import { Search, AlertTriangle, DollarSign, Phone, Mail, Calendar } from "lucide-react";

function Collections() {
  const [filter, setFilter] = useState("all");
  const overdueLoans = [
    {
      id: "LA-2023-145",
      borrower: "Robert Martinez",
      phone: "(555) 234-5678",
      email: "robert.m@email.com",
      loanAmount: "$5,000",
      outstandingBalance: "$2,300",
      lastPayment: "2026-02-15",
      daysOverdue: 45,
      missedPayments: 2,
      status: "Critical",
      nextAction: "Legal Notice"
    },
    {
      id: "LA-2023-178",
      borrower: "Jennifer Lee",
      phone: "(555) 345-6789",
      email: "j.lee@email.com",
      loanAmount: "$3,500",
      outstandingBalance: "$1,200",
      lastPayment: "2026-03-01",
      daysOverdue: 30,
      missedPayments: 1,
      status: "Warning",
      nextAction: "Phone Call"
    },
    {
      id: "LA-2023-189",
      borrower: "William Brown",
      phone: "(555) 456-7890",
      email: "w.brown@email.com",
      loanAmount: "$7,000",
      outstandingBalance: "$3,800",
      lastPayment: "2026-03-10",
      daysOverdue: 20,
      missedPayments: 1,
      status: "Warning",
      nextAction: "Email Reminder"
    },
    {
      id: "LA-2023-201",
      borrower: "Amanda Davis",
      phone: "(555) 567-8901",
      email: "a.davis@email.com",
      loanAmount: "$4,200",
      outstandingBalance: "$850",
      lastPayment: "2026-03-20",
      daysOverdue: 10,
      missedPayments: 1,
      status: "Monitor",
      nextAction: "SMS Alert"
    },
    {
      id: "LA-2023-212",
      borrower: "Christopher Wilson",
      phone: "(555) 678-9012",
      email: "c.wilson@email.com",
      loanAmount: "$6,500",
      outstandingBalance: "$4,100",
      lastPayment: "2026-01-28",
      daysOverdue: 60,
      missedPayments: 3,
      status: "Critical",
      nextAction: "Court Action"
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "Critical":
        return "bg-[#B71C1C] text-white border-[#B71C1C]";
      case "Warning":
        return "bg-[#FFB300] text-white border-[#FFB300]";
      case "Monitor":
        return "bg-[#03A9F4] text-white border-[#03A9F4]";
      case "Completed":
        return "bg-[#2E7D32] text-white border-[#2E7D32]";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  return (
    <div className="p-8 bg-[#ECEFF1]">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Collections Management</h1>
        <p className="text-gray-600 mt-1">Track and manage overdue loan payments</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">12</p>
              <p className="text-sm text-gray-600">Overdue Loans</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">$45,280</p>
              <p className="text-sm text-gray-600">Total Outstanding</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">$12,500</p>
              <p className="text-sm text-gray-600">Recovered This Month</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">32 days</p>
              <p className="text-sm text-gray-600">Avg. Days Overdue</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by borrower or loan ID..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="critical">Critical</option>
            <option value="warning">Warning</option>
            <option value="monitor">Monitor</option>
          </select>
          <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option>Sort by Days Overdue</option>
            <option>Sort by Amount</option>
            <option>Sort by Last Payment</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {overdueLoans.map((loan, idx) => (
          <div
            key={loan.id}
            className={`${idx % 2 === 0 ? 'bg-white' : 'bg-[#FAFAFA]'} rounded-xl shadow-sm p-6 border-l-4 ${
              loan.status === "Critical"
                ? "border-l-[#B71C1C]"
                : loan.status === "Warning"
                ? "border-l-[#FFB300]"
                : loan.status === "Monitor"
                ? "border-l-[#03A9F4]"
                : loan.status === "Completed"
                ? "border-l-[#2E7D32]"
                : "border-l-gray-200"
            }`}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-gray-900">{loan.borrower}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(loan.status)}`}>
                    {loan.status}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Loan ID</p>
                    <p className="font-medium text-gray-900">{loan.id}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Outstanding Balance</p>
                    <p className="font-bold text-red-600">{loan.outstandingBalance}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Days Overdue</p>
                    <p className="font-medium text-gray-900">{loan.daysOverdue} days</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Missed Payments</p>
                    <p className="font-medium text-gray-900">{loan.missedPayments}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    <span>{loan.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    <span>{loan.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Last Payment: {loan.lastPayment}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2 lg:w-48">
                <p className="text-xs text-gray-600">Next Action:</p>
                <p className="text-sm font-medium text-gray-900 mb-2">{loan.nextAction}</p>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                  <Phone className="w-4 h-4 inline mr-2" />
                  Call Borrower
                </button>
                <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm">
                  <Mail className="w-4 h-4 inline mr-2" />
                  Send Email
                </button>
                <Link
                  to={`/loans/${loan.id}`}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-center text-sm"
                >
                  View Details
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
        <h3 className="text-lg font-bold text-blue-900 mb-4">Collection Strategy & Best Practices</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="font-medium text-blue-900 mb-2">1-15 Days Overdue</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Automated SMS reminder</li>
              <li>• Email notification</li>
              <li>• Setup payment plan option</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-blue-900 mb-2">16-45 Days Overdue</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Direct phone call</li>
              <li>• Payment arrangement discussion</li>
              <li>• Warning letter sent</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-blue-900 mb-2">45+ Days Overdue</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Legal notice issued</li>
              <li>• Escalate to collections agency</li>
              <li>• Consider legal action</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export {
  Collections
};
