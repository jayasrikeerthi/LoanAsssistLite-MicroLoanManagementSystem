import { useState, useEffect } from 'react';
import {
  Download,
  TrendingUp,
  DollarSign,
  Users,
  FileText,
  Calendar,
  Loader,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useReportingContext } from '../context/ReportingContext';
import { reportService } from '../services/reportingService';
import { exportToExcel, exportToPDF } from '../utils/exportUtils';
 
function ReportPage() {
  const { reportingPeriod, updateReportingPeriod } = useReportingContext();
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState([]);
  const [loanDetails, setLoanDetails] = useState([]);
  const [error, setError] = useState(null);
 
  // Mock aggregated data state
  const [summaryStats, setSummaryStats] = useState({
    totalPortfolioValue: 0,
    totalDisbursementAmount: 0,
    avgDelinquencyRate: 0,
    totalReports: 0,
  });
 
  const [chartData, setChartData] = useState({
    portfolioData: [],
    delinquencyData: [],
    disbursementData: [],
  });
 
  // Fetch reports and loan details on period change
  useEffect(() => {
    fetchReportData();
  }, [reportingPeriod]);
 
  const fetchReportData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch all reports
      const reportsData = await reportService.getReports(reportingPeriod);
      setReports(reportsData);
 
      // Process reports by scope for charts
      processReportData(reportsData);
    } catch (err) {
      console.error('Error fetching report data:', err);
      setError('Failed to load report data. Showing empty state.');
      // Set empty data instead of mock
      setChartData({
        portfolioData: [],
        delinquencyData: [],
        disbursementData: [],
      });
      setSummaryStats({
        totalPortfolioValue: 0,
        totalDisbursementAmount: 0,
        avgDelinquencyRate: 0,
        totalReports: 0,
      });
    } finally {
      setLoading(false);
    }
  };
 
  const processReportData = (reports) => {
    if (!reports || !Array.isArray(reports) || reports.length === 0) {
      setChartData({
        portfolioData: [],
        delinquencyData: [],
        disbursementData: [],
      });
      setSummaryStats({
        totalPortfolioValue: 0,
        totalDisbursementAmount: 0,
        avgDelinquencyRate: 0,
        totalReports: 0,
      });
      return;
    }
 
    const normalizeScope = (scope) => String(scope || '').trim().toUpperCase();
 
    // Group reports by normalized scope
    const portfolioReports = reports.filter(r => normalizeScope(r.scope) === 'PORTFOLIO');
    const delinquencyReports = reports.filter(r => normalizeScope(r.scope) === 'DELINQUENCY');
    const disbursementReports = reports.filter(r => normalizeScope(r.scope) === 'DISBURSEMENT');
 
    // Calculate summary statistics
    const totalPortfolioValue = portfolioReports.reduce((sum, r) => sum + (r.portfolioValue || 0), 0);
    const totalDisbursementAmount = disbursementReports.reduce((sum, r) => sum + (r.disbursementAmount || 0), 0);
    const avgDelinquencyRate = delinquencyReports.length > 0
      ? delinquencyReports.reduce((sum, r) => sum + (r.delinquencyRate || 0), 0) / delinquencyReports.length
      : 0;
 
    setSummaryStats({
      totalPortfolioValue,
      totalDisbursementAmount,
      avgDelinquencyRate,
      totalReports: reports.length,
    });
 
    // Generate chart data for each scope
    setChartData({
      portfolioData: portfolioReports.map(r => ({
        timePeriod: r.timePeriod || r.reportingPeriod,
        portfolioValue: r.portfolioValue || 0,
      })),
      delinquencyData: delinquencyReports.map(r => ({
        timePeriod: r.timePeriod || r.reportingPeriod,
        delinquencyRate: r.delinquencyRate || 0,
      })),
      disbursementData: disbursementReports.map(r => ({
        timePeriod: r.timePeriod || r.reportingPeriod,
        disbursementAmount: r.disbursementAmount || 0,
      })),
    });
  };
 
  const calculateCollectionRate = (loans) => {
    if (!loans || loans.length === 0) return 0;
    const collected = loans.filter(
      (l) => l.status === 'COMPLETED' || l.status === 'Completed'
    ).length;
    return ((collected / loans.length) * 100).toFixed(1);
  };
 
  const setMockData = () => {
    setSummaryStats({
      totalPortfolioValue: 2450000,
      totalDisbursementAmount: 2800000,
      avgDelinquencyRate: 6.5,
      totalReports: 45,
    });
 
    setChartData({
      portfolioData: [
        { timePeriod: 'Jan', portfolioValue: 1800000 },
        { timePeriod: 'Feb', portfolioValue: 1950000 },
        { timePeriod: 'Mar', portfolioValue: 2100000 },
        { timePeriod: 'Apr', portfolioValue: 2250000 },
        { timePeriod: 'May', portfolioValue: 2400000 },
        { timePeriod: 'Jun', portfolioValue: 2450000 },
      ],
      delinquencyData: [
        { timePeriod: 'Jan', delinquencyRate: 5.2 },
        { timePeriod: 'Feb', delinquencyRate: 6.1 },
        { timePeriod: 'Mar', delinquencyRate: 5.8 },
        { timePeriod: 'Apr', delinquencyRate: 7.2 },
        { timePeriod: 'May', delinquencyRate: 6.9 },
        { timePeriod: 'Jun', delinquencyRate: 6.5 },
      ],
      disbursementData: [
        { timePeriod: 'Jan', disbursementAmount: 180000 },
        { timePeriod: 'Feb', disbursementAmount: 220000 },
        { timePeriod: 'Mar', disbursementAmount: 195000 },
        { timePeriod: 'Apr', disbursementAmount: 240000 },
        { timePeriod: 'May', disbursementAmount: 265000 },
        { timePeriod: 'Jun', disbursementAmount: 280000 },
      ],
    });
  };
 
  const handleExportExcel = () => {
    const data = {
      summary: summaryStats,
      reports,
      charts: chartData,
    };
    exportToExcel(data, `Report_${reportingPeriod}`);
  };
 
  const handleExportPDF = () => {
    const data = {
      summary: summaryStats,
      reports,
      charts: chartData,
      period: reportingPeriod,
    };
    exportToPDF(data, `Report_${reportingPeriod}`);
  };
 
  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-gray-600 mt-1">
              Comprehensive insights into loan portfolio performance
            </p>
          </div>
          <div className="flex gap-3">
            <select
              value={reportingPeriod}
              onChange={(e) => updateReportingPeriod(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
            </select>
            <button
              onClick={handleExportExcel}
              className="flex items-center gap-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
            >
              <Download className="w-5 h-5" />
              Export Excel
            </button>
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              <Download className="w-5 h-5" />
              Export PDF
            </button>
          </div>
        </div>
      </div>
 
      {error && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800">
          {error}
        </div>
      )}
 
      {loading && (
        <div className="flex items-center justify-center h-96">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      )}
 
      {!loading && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <DollarSign className="w-10 h-10 opacity-80" />
                <TrendingUp className="w-6 h-6" />
              </div>
              <p className="text-blue-100 text-sm mb-1">Total Portfolio Value</p>
              <p className="text-3xl font-bold">
                ${(summaryStats.totalPortfolioValue / 1000000).toFixed(2)}M
              </p>
            </div>
 
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <FileText className="w-10 h-10 opacity-80" />
                <TrendingUp className="w-6 h-6" />
              </div>
              <p className="text-green-100 text-sm mb-1">Active Loans</p>
              <p className="text-3xl font-bold">{summaryStats.activeLoans}</p>
            </div>
 
            <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl shadow-lg p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <Users className="w-10 h-10 opacity-80" />
                <TrendingUp className="w-6 h-6" />
              </div>
              <p className="text-yellow-100 text-sm mb-1">Total Borrowers</p>
              <p className="text-3xl font-bold">{summaryStats.totalBorrowers}</p>
            </div>
 
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <Calendar className="w-10 h-10 opacity-80" />
                <div className="flex items-center">
                  <span className="text-sm">{summaryStats.collectionRate}%</span>
                </div>
              </div>
              <p className="text-purple-100 text-sm mb-1">Collection Rate</p>
              <p className="text-3xl font-bold">
                ${(summaryStats.totalPortfolioValue * (summaryStats.collectionRate / 100) / 1000).toFixed(0)}K
              </p>
            </div>
          </div>
 
          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Portfolio Graph */}
            {chartData && chartData.portfolioData && chartData.portfolioData.length > 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Portfolio Value Over Time</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData.portfolioData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="timePeriod" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Portfolio Value']} />
                    <Legend />
                    <Line type="monotone" dataKey="portfolioValue" stroke="#3b82f6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-6 flex items-center justify-center h-80">
                <p className="text-gray-500">No portfolio data available</p>
              </div>
            )}
 
            {/* Delinquency Graph */}
            {chartData && chartData.delinquencyData && chartData.delinquencyData.length > 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Delinquency Rate Over Time</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={chartData.delinquencyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="timePeriod" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value}%`, 'Delinquency Rate']} />
                    <Legend />
                    <Area type="monotone" dataKey="delinquencyRate" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-6 flex items-center justify-center h-80">
                <p className="text-gray-500">No delinquency data available</p>
              </div>
            )}
 
            {/* Disbursement Graph */}
            {chartData && chartData.disbursementData && chartData.disbursementData.length > 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Disbursement Amount Over Time</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData.disbursementData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="timePeriod" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Disbursement Amount']} />
                    <Legend />
                    <Bar dataKey="disbursementAmount" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-6 flex items-center justify-center h-80">
                <p className="text-gray-500">No disbursement data available</p>
              </div>
            )}
          </div>
 
          {reports && reports.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <h3 className="text-xl font-semibold mb-4">Report Records</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Report ID</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Scope</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Period</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Generated At</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Generated By</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Report URI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((report) => (
                      <tr key={report.reportId} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 text-gray-700">{report.reportId}</td>
                        <td className="py-3 px-4 text-gray-700">{report.scope}</td>
                        <td className="py-3 px-4 text-gray-700">{report.reportingPeriod || reportingPeriod}</td>
                        <td className="py-3 px-4 text-gray-700">{report.generatedAt ? new Date(report.generatedAt).toLocaleString() : '-'}</td>
                        <td className="py-3 px-4 text-gray-700">{report.generatedBy ?? '-'}</td>
                        <td className="py-3 px-4 text-blue-600 underline">
                          {report.reportURI ? (
                            <a href={report.reportURI} target="_blank" rel="noreferrer">View</a>
                          ) : (
                            '-'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
 
export { ReportPage };
 
 