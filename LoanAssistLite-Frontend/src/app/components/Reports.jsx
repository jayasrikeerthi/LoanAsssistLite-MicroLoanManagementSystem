import { useState } from "react";
import { Download, TrendingUp, DollarSign, Users, FileText, Calendar } from "lucide-react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
 
function Reports() {
  const [dateRange, setDateRange] = useState("6months");
 
  const portfolioPerformance = [
    { month: "Jan", disbursed: 18e4, collected: 165e3, outstanding: 15e3 },
    { month: "Feb", disbursed: 22e4, collected: 185e3, outstanding: 35e3 },
    { month: "Mar", disbursed: 195e3, collected: 21e4, outstanding: 2e4 },
    { month: "Apr", disbursed: 24e4, collected: 225e3, outstanding: 35e3 },
    { month: "May", disbursed: 265e3, collected: 24e4, outstanding: 45e3 },
    { month: "Jun", disbursed: 28e4, collected: 255e3, outstanding: 5e4 }
  ];
 
  const loansByStatus = [
    { name: "Active", value: 156, color: "#10b981" },
    { name: "Pending", value: 23, color: "#f59e0b" },
    { name: "Completed", value: 89, color: "#3b82f6" },
    { name: "Defaulted", value: 8, color: "#ef4444" }
  ];
 
  const loansByPurpose = [
    { purpose: "Business", count: 85, amount: 45e4 },
    { purpose: "Education", count: 42, amount: 18e4 },
    { purpose: "Medical", count: 28, amount: 12e4 },
    { purpose: "Agriculture", count: 35, amount: 21e4 },
    { purpose: "Housing", count: 45, amount: 34e4 },
    { purpose: "Other", count: 41, amount: 15e4 }
  ];
 
  const repaymentTrends = [
    { month: "Jan", onTime: 92, late: 6, missed: 2 },
    { month: "Feb", onTime: 88, late: 8, missed: 4 },
    { month: "Mar", onTime: 94, late: 4, missed: 2 },
    { month: "Apr", onTime: 91, late: 7, missed: 2 },
    { month: "May", onTime: 89, late: 8, missed: 3 },
    { month: "Jun", onTime: 93, late: 5, missed: 2 }
  ];
 
  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-gray-600 mt-1">Comprehensive insights into loan portfolio performance</p>
          </div>
          <div className="flex gap-3">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="1month">Last Month</option>
              <option value="3months">Last 3 Months</option>
              <option value="6months">Last 6 Months</option>
              <option value="1year">Last Year</option>
            </select>
            <button className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
              <Download className="w-5 h-5" />
              Export Report
            </button>
          </div>
        </div>
      </div>
 
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <DollarSign className="w-10 h-10 opacity-80" />
            <TrendingUp className="w-6 h-6" />
          </div>
          <p className="text-blue-100 text-sm mb-1">Total Portfolio Value</p>
          <p className="text-3xl font-bold">$2.45M</p>
          <p className="text-blue-100 text-sm mt-2">+12.5% from last period</p>
        </div>
 
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <FileText className="w-10 h-10 opacity-80" />
            <TrendingUp className="w-6 h-6" />
          </div>
          <p className="text-green-100 text-sm mb-1">Active Loans</p>
          <p className="text-3xl font-bold">156</p>
          <p className="text-green-100 text-sm mt-2">+8 new this month</p>
        </div>
 
        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <Users className="w-10 h-10 opacity-80" />
            <TrendingUp className="w-6 h-6" />
          </div>
          <p className="text-yellow-100 text-sm mb-1">Total Borrowers</p>
          <p className="text-3xl font-bold">276</p>
          <p className="text-yellow-100 text-sm mt-2">+15 this month</p>
        </div>
 
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <Calendar className="w-10 h-10 opacity-80" />
            <div className="flex items-center">
              <span className="text-sm">94.2%</span>
            </div>
          </div>
          <p className="text-purple-100 text-sm mb-1">Collection Rate</p>
          <p className="text-3xl font-bold">$255K</p>
          <p className="text-purple-100 text-sm mt-2">Collected this month</p>
        </div>
      </div>
 
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-4">Portfolio Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={portfolioPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `$${(value / 1000).toFixed(0)}K`} />
              <Area type="monotone" dataKey="disbursed" stackId="1" stroke="#3b82f6" fill="#3b82f6" />
              <Area type="monotone" dataKey="collected" stackId="1" stroke="#10b981" fill="#10b981" />
              <Area type="monotone" dataKey="outstanding" stackId="1" stroke="#f59e0b" fill="#f59e0b" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
 
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-4">Loans by Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={loansByStatus}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {loansByStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
 
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-4">Loans by Purpose</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={loansByPurpose}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="purpose" />
              <YAxis />
              <Tooltip formatter={(value) => `$${(value / 1000).toFixed(0)}K`} />
              <Bar dataKey="amount" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
 
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-4">Repayment Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={repaymentTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="onTime" stroke="#10b981" strokeWidth={2} />
              <Line type="monotone" dataKey="late" stroke="#f59e0b" strokeWidth={2} />
              <Line type="monotone" dataKey="missed" stroke="#ef4444" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
 
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-4">Detailed Loan Purpose Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-700">Purpose</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Number of Loans</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Total Amount</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Average Amount</th>
              </tr>
            </thead>
            <tbody>
              {loansByPurpose.map((item) => (
                <tr key={item.purpose} className="border-b border-gray-100">
                  <td className="py-3 px-4 font-medium text-gray-900">{item.purpose}</td>
                  <td className="py-3 px-4 text-gray-700">{item.count}</td>
                  <td className="py-3 px-4 text-gray-700">${(item.amount / 1000).toFixed(0)}K</td>
                  <td className="py-3 px-4 text-gray-700">${(item.amount / item.count / 1000).toFixed(0)}K</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
 
export { Reports };
 
 