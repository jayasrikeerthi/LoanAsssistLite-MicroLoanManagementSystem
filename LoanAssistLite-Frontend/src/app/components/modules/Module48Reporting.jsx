import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useLocation } from "react-router";
import { Plus, BarChart2, Target, Download, RefreshCw, Search, ChevronLeft, ChevronRight, MoreVertical } from "lucide-react";
import { getReports, saveReport, getKPIsRemote, saveKPIRemote, getPortfolioSummary } from "../../services/module48-reporting.service";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
const PAGE_SIZE = 10;
const scopeBadge = {
  Portfolio: "bg-blue-100 text-blue-700",
  Delinquency: "bg-red-100 text-red-700",
  Disbursement: "bg-green-100 text-green-700",
  Collections: "bg-orange-100 text-orange-700",
  KYC: "bg-purple-100 text-purple-700",
  AuditTrail: "bg-gray-100 text-gray-700",
  Cashflow: "bg-indigo-100 text-indigo-700"
};
const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];
function Module48Reporting() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const tabParam = params.get("tab") || "dashboard";
  
  const [tab, setTab] = useState(tabParam);
  const [reports, setReports] = useState([]);
  const [kpis, setKpis] = useState([]);
  const [summary, setSummary] = useState(getPortfolioSummary());
  const [query, setQuery] = useState("");
  const [reportStatus, setReportStatus] = useState("all");
  const [pageReports, setPageReports] = useState(1);
  const [openReportActionId, setOpenReportActionId] = useState(null);
  
  useEffect(() => {
    const allowedTabs = ["dashboard", "reports", "kpis"];
    setTab(allowedTabs.includes(tabParam) ? tabParam : "dashboard");
  }, [tabParam]);
  const [showForm, setShowForm] = useState(false);
  const [repForm, setRepForm] = useState({ scope: "Portfolio", parametersJSON: "{}", generatedBy: "current-user", reportURI: "" });
  const [kpiForm, setKpiForm] = useState({ name: "", definition: "", target: "", currentValue: "", unit: "%", reportingPeriod: "" });
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    setPageReports(1);
  }, [query, reportStatus, tab]);
  async function refresh() {
    setReports(getReports().slice().reverse());
    setKpis(await getKPIsRemote());
    setSummary(getPortfolioSummary());
  }
  function handleRepSubmit(e) {
    e.preventDefault();
    saveReport(repForm);
    setShowForm(false);
    refresh();
  }
  async function handleKpiSubmit(e) {
    e.preventDefault();
    await saveKPIRemote({ ...kpiForm, target: Number(kpiForm.target), currentValue: Number(kpiForm.currentValue) });
    setShowForm(false);
    setKpiForm({ name: "", definition: "", target: "", currentValue: "", unit: "%", reportingPeriod: "" });
    await refresh();
  }
  const kpiChartData = kpis.map((k) => ({ name: k.name.split(" ").slice(0, 3).join(" "), target: k.target, actual: k.currentValue }));
  const q = query.toLowerCase();
  const filteredReports = reports.filter((r) => [r.reportID, r.scope, r.parametersJSON, r.generatedBy, r.reportURI].some((value) => String(value).toLowerCase().includes(q)));
  const reportRows = filteredReports.filter((r) => reportStatus === "all" || "generated" === reportStatus);
  const reportsPageData = reportRows.slice((pageReports - 1) * PAGE_SIZE, pageReports * PAGE_SIZE);
  const totalReportsPages = Math.max(1, Math.ceil(reportRows.length / PAGE_SIZE));
  const portPieData = [
    { name: "Active", value: summary.activeLoans },
    { name: "Overdue", value: summary.overdueCount }
  ];
  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reporting & Dashboards</h1>
          <p className="text-gray-500 mt-1">Portfolio dashboards, KPIs, reports and audit trail exports</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={refresh}
            className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700"
            title="New Report or KPI"
          >
            <Plus className="w-7 h-7" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Loans", value: summary.totalLoans, icon: BarChart2 },
          { label: "Active Loans", value: summary.activeLoans, icon: Target },
          { label: "Total Portfolio", value: `$${summary.totalPortfolio?.toLocaleString()}`, icon: BarChart2 },
          { label: "Overdue", value: summary.overdueCount, icon: Target }
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <Icon className="w-6 h-6 text-blue-500" />
                <div>
                  <p className="text-sm font-semibold text-gray-700">{s.label}</p>
                  <p className="text-lg font-bold text-blue-600">{s.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showForm && tab === "reports" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Generate New Report</h2>
          <form onSubmit={handleRepSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Scope</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={repForm.scope}
                onChange={(e) => setRepForm({ ...repForm, scope: e.target.value })}
              >
                {Object.keys(scopeBadge).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Parameters (JSON)</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={repForm.parametersJSON}
                onChange={(e) => setRepForm({ ...repForm, parametersJSON: e.target.value })}
                placeholder='{"startDate": "2024-01-01"}'
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Report URI</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={repForm.reportURI}
                onChange={(e) => setRepForm({ ...repForm, reportURI: e.target.value })}
                placeholder="path/to/report.pdf"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                Generate Report
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {showForm && tab === "kpis" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Add New KPI</h2>
          <form onSubmit={handleKpiSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={kpiForm.name}
                onChange={(e) => setKpiForm({ ...kpiForm, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={kpiForm.unit}
                onChange={(e) => setKpiForm({ ...kpiForm, unit: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target</label>
              <input
                type="number"
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={kpiForm.target}
                onChange={(e) => setKpiForm({ ...kpiForm, target: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Value</label>
              <input
                type="number"
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={kpiForm.currentValue}
                onChange={(e) => setKpiForm({ ...kpiForm, currentValue: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Definition</label>
              <textarea
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                rows={3}
                value={kpiForm.definition}
                onChange={(e) => setKpiForm({ ...kpiForm, definition: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reporting Period</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={kpiForm.reportingPeriod}
                onChange={(e) => setKpiForm({ ...kpiForm, reportingPeriod: e.target.value })}
                placeholder="Monthly, Quarterly, etc."
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                Save KPI
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex">
            <button
              onClick={() => setTab("dashboard")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                tab === "dashboard"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setTab("reports")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                tab === "reports"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Reports ({reports.length})
            </button>
            <button
              onClick={() => setTab("kpis")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                tab === "kpis"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              KPIs ({kpis.length})
            </button>
          </nav>
        </div>

        <div className="p-6">
          {tab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className="text-lg font-semibold mb-4">Portfolio Overview</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={portPieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {portPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className="text-lg font-semibold mb-4">KPI Performance</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={kpiChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="target" fill="#3B82F6" name="Target" />
                      <Bar dataKey="actual" fill="#10B981" name="Actual" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {tab === "reports" && (
            <div className="space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                <div className="relative w-full lg:w-[32rem] flex-none">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search reports..."
                    className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-1.5 text-lg font-extrabold text-black placeholder:font-extrabold placeholder:text-black/70"
                  />
                </div>
                <div className="flex items-center gap-2 lg:ml-auto">
                  <select
                    value={reportStatus}
                    onChange={(e) => setReportStatus(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-medium"
                  >
                    <option value="all">All statuses</option>
                    <option value="generated">Generated</option>
                  </select>
                  <button
                    onClick={() => {
                      const csv = reports.map(r => [r.reportID, r.scope, r.generatedBy, r.reportURI].join(',')).join('\n');
                      const blob = new Blob([csv], { type: 'text/csv' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'reports.csv';
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="inline-flex items-center justify-center p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Report ID</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Scope</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Generated By</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Date</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">URI</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportsPageData.map((r) => (
                      <tr key={r.reportID} className="border-b border-gray-100">
                        <td className="py-3 px-4 font-medium text-gray-900">{r.reportID}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${scopeBadge[r.scope]}`}>
                            {r.scope}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-700">{r.generatedBy}</td>
                        <td className="py-3 px-4 text-gray-700">
                          {new Date(r.generatedAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-gray-700">{r.reportURI || "—"}</td>
                        <td className="py-3 px-4">
                          <div className="relative inline-flex justify-end">
                            <button
                              onClick={() => setOpenReportActionId((curr) => curr === r.reportID ? null : r.reportID)}
                              className="p-2 rounded-md text-gray-600 hover:bg-gray-100"
                              title="Actions"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {openReportActionId === r.reportID && (
                              <div className="absolute right-0 z-20 mt-1 w-32 rounded-md border border-gray-200 bg-white shadow-lg">
                                <button
                                  onClick={() => {
                                    if (r.reportURI) window.open(r.reportURI, '_blank');
                                    setOpenReportActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  View
                                </button>
                                <button
                                  onClick={() => {
                                    const csv = [Object.keys(r).join(','), Object.values(r).join(',')].join('\n');
                                    const blob = new Blob([csv], { type: 'text/csv' });
                                    const url = URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = `report-${r.reportID}.csv`;
                                    a.click();
                                    URL.revokeObjectURL(url);
                                    setOpenReportActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-green-600 hover:bg-green-100"
                                >
                                  Export
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Page {pageReports} / {totalReportsPages}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPageReports((p) => Math.max(1, p - 1))}
                    disabled={pageReports <= 1}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPageReports((p) => Math.min(totalReportsPages, p + 1))}
                    disabled={pageReports >= totalReportsPages}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === "kpis" && (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Name</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Target</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Current</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Unit</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Period</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Definition</th>
                    </tr>
                  </thead>
                  <tbody>
                    {kpis.map((k) => (
                      <tr key={k.kpiID} className="border-b border-gray-100">
                        <td className="py-3 px-4 font-medium text-gray-900">{k.name}</td>
                        <td className="py-3 px-4 text-gray-700">{k.target}{k.unit}</td>
                        <td className="py-3 px-4 text-gray-700">{k.currentValue}{k.unit}</td>
                        <td className="py-3 px-4 text-gray-700">{k.unit}</td>
                        <td className="py-3 px-4 text-gray-700">{k.reportingPeriod}</td>
                        <td className="py-3 px-4 text-gray-700">{k.definition}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export {
  Module48Reporting
};
