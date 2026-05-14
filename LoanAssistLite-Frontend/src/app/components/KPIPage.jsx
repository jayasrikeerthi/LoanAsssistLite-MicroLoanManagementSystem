import { useState, useEffect } from 'react';
import {
  Activity,
  TrendingUp,
  Target,
  Loader,
  AlertCircle,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useReportingContext } from '../context/ReportingContext';
import { kpiService, reportService } from '../services/reportingService';
 
// Gauge Chart Component
function GaugeChart({ percentage, size = 200 }) {
  const circumference = 2 * Math.PI * (size / 2 - 10);
  const offset = circumference - (percentage / 100) * circumference;
 
  const getColor = (value) => {
    if (value >= 90) return '#10b981';
    if (value >= 70) return '#f59e0b';
    return '#ef4444';
  };
 
  return (
    <div className="flex justify-center">
      <svg width={size} height={size / 2 + 20} viewBox={`0 0 ${size} ${size / 2 + 20}`}>
        {/* Background arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - 10}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="10"
        />
        {/* Progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - 10}
          fill="none"
          stroke={getColor(percentage)}
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        {/* Text */}
        <text
          x={size / 2}
          y={size / 2 + 5}
          textAnchor="middle"
          fontSize="24"
          fontWeight="bold"
          fill="#1f2937"
        >
          {percentage.toFixed(1)}%
        </text>
      </svg>
    </div>
  );
}
 
// Progress Bar Component
function ProgressBar({ label, current, target, percentage }) {
  const getColor = (value) => {
    if (value >= 90) return 'bg-green-500';
    if (value >= 70) return 'bg-yellow-500';
    return 'bg-red-500';
  };
 
  return (
    <div className="mb-6">
      <div className="flex justify-between mb-2">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="text-sm text-gray-600">
          {current} / {target} ({percentage.toFixed(1)}%)
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div
          className={`h-full ${getColor(percentage)} transition-all duration-500`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  );
}
 
function KPIPage() {
  const { reportingPeriod, updateReportingPeriod } = useReportingContext();
  const [loading, setLoading] = useState(false);
  const [kpis, setKpis] = useState([]);
  const [reports, setReports] = useState([]);
  const [kpiMetrics, setKpiMetrics] = useState([]);
  const [error, setError] = useState(null);
 
  // Fetch KPIs and reports on period change
  useEffect(() => {
    fetchKPIData();
  }, [reportingPeriod]);
 
  const fetchKPIData = async () => {
    setLoading(true);
    setError(null);
    try {
      const kpisData = await kpiService.getAllKpis(reportingPeriod);
      const reportsData = await reportService.getReports(reportingPeriod);
 
      const safeKpis = Array.isArray(kpisData) ? kpisData : [];
      const safeReports = Array.isArray(reportsData) ? reportsData : [];
 
      setKpis(safeKpis);
      setReports(safeReports);
      processKPIMetrics(safeKpis, safeReports);
    } catch (err) {
      console.error('Error fetching KPI data:', err);
      setError('Failed to load KPI data. Showing 0 values.');
      setKpis([]);
      setReports([]);
      setKpiMetrics([]);
    } finally {
      setLoading(false);
    }
  };
 
  const processKPIMetrics = (kpis, reports) => {
    const safeKpis = Array.isArray(kpis) ? kpis : [];
    const safeReports = Array.isArray(reports) ? reports : [];
    if (safeKpis.length === 0) {
      setKpiMetrics([]);
      return;
    }
 
    const metrics = safeKpis.map((kpi) => {
      const targetValue = Number(kpi.target) || 0;
      const currentValueFromKpi = Number(kpi.currentValue);
      const derivedReportValue = calculateCurrentValue(kpi.scope, safeReports);
      const currentValue = Number.isFinite(currentValueFromKpi) ? currentValueFromKpi : (Number.isFinite(derivedReportValue) ? derivedReportValue : 0);
      const safeCurrentValue = Number.isFinite(currentValue) ? currentValue : 0;
 
      const kpiScore = targetValue > 0 ? (safeCurrentValue / targetValue) * 100 : 0;
      const onTrack = targetValue > 0 ? safeCurrentValue <= targetValue : safeCurrentValue === 0;
      const achievement = targetValue > 0 ? ((safeCurrentValue / targetValue) * 100).toFixed(1) : '0.0';
 
      return {
        ...kpi,
        target: targetValue,
        currentValue: safeCurrentValue,
        kpiScore: Math.min(kpiScore, 100),
        onTrack,
        achievement,
      };
    });
 
    setKpiMetrics(metrics);
  };
 
  const calculateCurrentValue = (scope, reports) => {
    // Derive current value from reports based on scope
    if (!reports || reports.length === 0) return 0;
 
    switch (scope?.toUpperCase()) {
      case 'DISBURSEMENT':
        return reports.reduce((sum, r) => sum + (r.totalAmount || 0), 0);
      case 'PORTFOLIO':
        return reports.length; // Count of loans
      case 'COLLECTIONS':
        return reports.reduce((sum, r) => sum + (r.collectedAmount || 0), 0);
      case 'DELINQUENCY':
        return reports.filter((r) => r.delinquent === true || r.status === 'DELINQUENT')
          .length;
      default:
        return 0;
    }
  };
 
  const setMockKPIData = () => {
    const mockKpis = [
      {
        kpiId: 1,
        name: 'Loan Disbursement Target',
        definition: 'Total loan amount disbursed in the period',
        target: 1000000,
        currentValue: 950000,
        reportingPeriod: reportingPeriod,
        scope: 'DISBURSEMENT',
        lastUpdatedAt: new Date().toISOString(),
      },
      {
        kpiId: 2,
        name: 'Collection Rate',
        definition: 'Percentage of collections against portfolio',
        target: 95,
        currentValue: 85,
        reportingPeriod: reportingPeriod,
        scope: 'COLLECTIONS',
        lastUpdatedAt: new Date().toISOString(),
      },
      {
        kpiId: 3,
        name: 'Portfolio Size',
        definition: 'Total number of active loans',
        target: 200,
        currentValue: 176,
        reportingPeriod: reportingPeriod,
        scope: 'PORTFOLIO',
        lastUpdatedAt: new Date().toISOString(),
      },
      {
        kpiId: 4,
        name: 'Delinquency Rate',
        definition: 'Percentage of delinquent loans',
        target: 5,
        currentValue: 8,
        reportingPeriod: reportingPeriod,
        scope: 'DELINQUENCY',
        lastUpdatedAt: new Date().toISOString(),
      },
    ];
 
    processKPIMetrics(mockKpis, []);
  };
 
  // Generate comparison data for table
  const getComparisonTableData = () => {
    return kpiMetrics.map((kpi) => ({
      name: kpi.name,
      target: kpi.target,
      current: kpi.currentValue,
      achievement: kpi.achievement,
      status: kpi.onTrack ? 'On Track' : 'Off Track',
    }));
  };
 
  // Generate KPI trend data
  const getKPITrendData = () => {
    return kpiMetrics.map((kpi) => ({
      name: kpi.name,
      target: kpi.target,
      current: kpi.currentValue,
      achievement: parseFloat(kpi.achievement),
    }));
  };
 
  const getStatusColor = (onTrack) => {
    return onTrack ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200';
  };
 
  const getStatusTextColor = (onTrack) => {
    return onTrack ? 'text-green-700' : 'text-red-700';
  };
 
  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">KPI Dashboard</h1>
            <p className="text-gray-600 mt-1">
              Key Performance Indicators tracking and achievement metrics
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
          </div>
        </div>
      </div>
 
      {error && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 flex gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
 
      {loading && (
        <div className="flex items-center justify-center h-96">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      )}
 
      {!loading && kpiMetrics && kpiMetrics.length > 0 && (
        <>
          {/* KPI Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {kpiMetrics.map((kpi) => (
              <div
                key={kpi.kpiId}
                className={`rounded-xl shadow-lg p-6 border-2 ${getStatusColor(kpi.onTrack)}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 flex-1">{kpi.name}</h3>
                  <Activity
                    className={`w-6 h-6 ${getStatusTextColor(kpi.onTrack)}`}
                  />
                </div>
                <div className="flex items-baseline gap-2 mb-2">
                  <p className="text-2xl font-bold text-gray-900">{kpi.achievement}%</p>
                  <span className={`text-sm font-medium ${getStatusTextColor(kpi.onTrack)}`}>
                    {kpi.onTrack ? '✓ On Track' : '✗ Off Track'}
                  </span>
                </div>
                <p className="text-xs text-gray-600">
                  Current: {typeof kpi.currentValue === 'number'
                    ? kpi.currentValue.toLocaleString()
                    : 0}{' '}
                  / Target: {typeof kpi.target === 'number'
                    ? kpi.target.toLocaleString()
                    : 0}
                </p>
              </div>
            ))}
          </div>
 
          {/* Gauge Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {kpiMetrics.map((kpi) => (
              <div key={`gauge-${kpi.kpiId}`} className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4 text-center text-gray-900">
                  {kpi.name}
                </h3>
                <GaugeChart percentage={parseFloat(kpi.achievement)} size={180} />
                <p className="text-center text-sm text-gray-600 mt-2">{kpi.definition}</p>
              </div>
            ))}
          </div>
 
          {/* Progress Bars */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-6 text-gray-900">
              KPI Progress Tracking
            </h2>
            {kpiMetrics.map((kpi) => (
              <ProgressBar
                key={`progress-${kpi.kpiId}`}
                label={kpi.name}
                current={typeof kpi.currentValue === 'number' ? kpi.currentValue : 0}
                target={typeof kpi.target === 'number' ? kpi.target : 1}
                percentage={parseFloat(kpi.achievement)}
              />
            ))}
          </div>
 
          {/* KPI vs Target Comparison Chart */}
          {getKPITrendData().length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-semibold mb-4 text-gray-900">
                Target vs Current Values
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={getKPITrendData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="target" fill="#3b82f6" name="Target" />
                  <Bar dataKey="current" fill="#10b981" name="Current" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
 
          {/* Achievement Rate Chart */}
          {getKPITrendData().length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-semibold mb-4 text-gray-900">
                KPI Achievement Rate
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={getKPITrendData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip formatter={(value) => `${value.toFixed(1)}%`} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="achievement"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    name="Achievement %"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
 
          {/* Comparison Table */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-900">
              KPI Comparison Table
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      KPI Name
                    </th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">
                      Target
                    </th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">
                      Current
                    </th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">
                      Achievement %
                    </th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {getComparisonTableData().map((row, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900">{row.name}</td>
                      <td className="text-right py-3 px-4 text-gray-700">
                        {typeof row.target === 'number'
                          ? row.target.toLocaleString()
                          : row.target}
                      </td>
                      <td className="text-right py-3 px-4 text-gray-700">
                        {typeof row.current === 'number'
                          ? row.current.toLocaleString()
                          : row.current}
                      </td>
                      <td className="text-right py-3 px-4 font-semibold text-gray-900">
                        {row.achievement}%
                      </td>
                      <td className="text-center py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                            row.status === 'On Track'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {row.status === 'On Track' ? (
                            <span>✓</span>
                          ) : (
                            <span>✗</span>
                          )}
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
 
      {!loading && kpiMetrics.length === 0 && (
        <div className="text-center py-12">
          <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No KPI data available for the selected period</p>
        </div>
      )}
    </div>
  );
}
 
export { KPIPage };
 
 