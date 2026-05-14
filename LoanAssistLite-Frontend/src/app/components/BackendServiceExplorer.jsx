import { useState, useEffect, useCallback } from "react";
import {
  Server, Zap, CheckCircle2, XCircle, Loader2, ChevronDown, ChevronRight,
  Play, RotateCw, Info, AlertCircle, Code2, Clock, Globe, Database
} from "lucide-react";
import { BACKEND_SERVICES, checkBackendHealth, executeEndpoint } from "../services/backend-services.config";

const METHOD_COLORS = {
  GET:    { bg: "bg-emerald-100 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  POST:   { bg: "bg-blue-100 text-blue-700 border-blue-200",         dot: "bg-blue-500" },
  PUT:    { bg: "bg-amber-100 text-amber-700 border-amber-200",       dot: "bg-amber-500" },
  DELETE: { bg: "bg-red-100 text-red-700 border-red-200",             dot: "bg-red-500" }
};

const SERVICE_ICON_COLORS = {
  blue:   "bg-blue-50 text-blue-600 border-blue-200",
  green:  "bg-green-50 text-green-600 border-green-200",
  purple: "bg-purple-50 text-purple-600 border-purple-200",
  orange: "bg-orange-50 text-orange-600 border-orange-200",
  teal:   "bg-teal-50 text-teal-600 border-teal-200",
  red:    "bg-red-50 text-red-600 border-red-200"
};

function HealthDot({ alive, loading }) {
  if (loading) return <Loader2 className="w-3.5 h-3.5 animate-spin text-gray-400" />;
  if (alive === true)  return <span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block animate-pulse" />;
  if (alive === false) return <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" />;
  return <span className="w-2.5 h-2.5 rounded-full bg-gray-300 inline-block" />;
}

function FieldInput({ field, value, onChange }) {
  const cls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300";

  if (field.type === "select") {
    return (
      <select
        className={cls}
        value={value || ""}
        onChange={(e) => onChange(field.key, e.target.value)}
      >
        <option value="">Select…</option>
        {(field.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  }
  if (field.type === "textarea") {
    return (
      <textarea
        className={cls + " resize-none"}
        rows={2}
        placeholder={field.placeholder || ""}
        value={value || ""}
        onChange={(e) => onChange(field.key, e.target.value)}
      />
    );
  }
  return (
    <input
      className={cls}
      type={field.type === "number" ? "number" : field.type === "email" ? "email" : field.type === "date" ? "date" : "text"}
      placeholder={field.placeholder || ""}
      required={field.required}
      value={value || ""}
      onChange={(e) => onChange(field.key, e.target.value)}
    />
  );
}

function EndpointPanel({ endpoint, baseUrl }) {
  const [formValues, setFormValues] = useState({});
  const [running, setRunning]       = useState(false);
  const [result, setResult]         = useState(null);

  const handleChange = (key, val) => setFormValues((prev) => ({ ...prev, [key]: val }));

  async function handleRun(e) {
    e.preventDefault();
    setRunning(true);
    setResult(null);
    try {
      const res = await executeEndpoint(endpoint, formValues, baseUrl);
      setResult(res);
    } catch (err) {
      setResult({ ok: false, status: 0, data: err.message });
    } finally {
      setRunning(false);
    }
  }

  const mc = METHOD_COLORS[endpoint.method] || METHOD_COLORS.GET;

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
      <div className="flex items-start gap-3 px-4 py-3 bg-gray-50 border-b border-gray-200">
        <span className={`shrink-0 mt-0.5 px-2 py-0.5 rounded text-xs font-bold border ${mc.bg}`}>
          {endpoint.method}
        </span>
        <div>
          <p className="text-sm font-semibold text-gray-900">{endpoint.label}</p>
          <p className="text-xs text-gray-500 mt-0.5">{endpoint.description}</p>
          <code className="text-xs text-gray-400 font-mono mt-1 block">{baseUrl + endpoint.path}</code>
        </div>
      </div>

      <form onSubmit={handleRun} className="px-4 py-3">
        <div className="flex flex-col gap-3">
          {endpoint.fields.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {endpoint.fields.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-0.5">*</span>}
                    {field.isPathParam && <span className="ml-1 text-xs text-purple-500 font-normal">(path)</span>}
                    {field.isQueryParam && <span className="ml-1 text-xs text-teal-500 font-normal">(query)</span>}
                  </label>
                  <FieldInput field={field} value={formValues[field.key]} onChange={handleChange} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-400 italic">No input parameters required for this endpoint.</p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={running}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
            >
              {running ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              {running ? "Running…" : "Execute"}
            </button>
          </div>
        </div>
      </form>

      {result && (
        <div className={`border-t px-4 py-3 ${result.ok ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
          <div className="flex items-center gap-2 mb-2">
            {result.ok ? (
              <CheckCircle2 className="w-4 h-4 text-green-600" />
            ) : (
              <XCircle className="w-4 h-4 text-red-500" />
            )}
            <span className={`text-xs font-semibold ${result.ok ? "text-green-700" : "text-red-600"}`}>
              HTTP {result.status} — {result.ok ? "Success" : "Error"}
            </span>
          </div>
          <pre className="text-xs bg-white border border-gray-200 rounded-lg p-3 overflow-auto max-h-64 font-mono text-gray-700 whitespace-pre-wrap">
            {typeof result.data === "string" ? result.data : JSON.stringify(result.data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

function ServiceCard({ service, health, healthLoading, isSelected, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  const [activeEndpoint, setActiveEndpoint] = useState(null);

  const h = health?.[service.id];
  const iconCls = SERVICE_ICON_COLORS[service.color] || SERVICE_ICON_COLORS.blue;

  return (
    <div className={`rounded-xl border-2 transition-all duration-200 ${isSelected ? `border-2 ${service.borderColor} shadow-md` : "border-gray-200 shadow-sm"} bg-white overflow-hidden`}>
      <button
        type="button"
        onClick={() => { onSelect(service.id); setExpanded(!isSelected || !expanded ? true : false); }}
        className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className={`flex items-center justify-center w-10 h-10 rounded-lg border ${iconCls} shrink-0`}>
            <Database className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-semibold text-gray-900">{service.label}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${service.badgeColor}`}>Port {service.port}</span>
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <HealthDot alive={h?.alive} loading={healthLoading} />
                {h?.alive === true ? "Online" : h?.alive === false ? "Offline" : "Unknown"}
                {h?.latency && <span className="text-gray-400">{h.latency}ms</span>}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5 truncate">{service.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs text-gray-400">{service.endpoints.length} endpoints</span>
          {isSelected && expanded ? (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronRight className="w-4 h-4 text-gray-500" />
          )}
        </div>
      </button>

      {isSelected && expanded && (
        <div className="border-t border-gray-100 px-4 py-4 flex flex-col gap-3">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Select Endpoint</p>
            <div className="flex flex-wrap gap-2">
              {service.endpoints.map((ep) => {
                const mc = METHOD_COLORS[ep.method] || METHOD_COLORS.GET;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => setActiveEndpoint(activeEndpoint?.id === ep.id ? null : ep)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                      activeEndpoint?.id === ep.id
                        ? `${mc.bg} border-current shadow-sm`
                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${mc.dot}`} />
                    <span className="text-gray-400 font-mono text-[10px]">{ep.method}</span>
                    {ep.label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeEndpoint && <EndpointPanel key={activeEndpoint.id} endpoint={activeEndpoint} baseUrl={service.baseUrl} />}
        </div>
      )}
    </div>
  );
}

function BackendServiceExplorer() {
  const [selectedServiceIds, setSelectedServiceIds] = useState([]);
  const [health, setHealth]               = useState({});
  const [healthLoading, setHealthLoading] = useState(false);
  const [lastHealthCheck, setLastHealthCheck] = useState(null);
  const [filterColor, setFilterColor]    = useState("all");
  const [searchQuery, setSearchQuery]    = useState("");
  const [backendServices, setBackendServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);

  useEffect(() => {
    try {
      setBackendServices(BACKEND_SERVICES);
    } catch (err) {
      console.error("Failed to load backend services:", err);
      setBackendServices([]);
    } finally {
      setServicesLoading(false);
    }
  }, []);

  const runHealthCheck = useCallback(async () => {
    setHealthLoading(true);
    try {
      const result = await checkBackendHealth();
      setHealth(result);
      setLastHealthCheck(new Date());
    } finally {
      setHealthLoading(false);
    }
  }, []);

  useEffect(() => { runHealthCheck(); }, [runHealthCheck]);

  function toggleService(id) {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function selectAll()   { setSelectedServiceIds(BACKEND_SERVICES.map((s) => s.id)); }
  function deselectAll() { setSelectedServiceIds([]); }

  const ports = [...new Set(BACKEND_SERVICES.map((s) => s.port))];
  const onlineCount  = Object.values(health).filter((h) => h.alive).length;
  const offlineCount = Object.values(health).filter((h) => !h.alive).length;

  const filteredServices = BACKEND_SERVICES.filter((s) => {
    if (filterColor !== "all" && String(s.port) !== filterColor) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !s.label.toLowerCase().includes(q) &&
        !s.description.toLowerCase().includes(q) &&
        !s.endpoints.some((e) => e.label.toLowerCase().includes(q) || e.description.toLowerCase().includes(q))
      ) return false;
    }
    return true;
  });

  return (
    <div className="p-8 min-h-screen bg-gray-50">
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Server className="w-7 h-7 text-blue-600" />
              Backend Service Explorer
            </h1>
            <p className="text-gray-500 mt-1">
              Auto-detected services from both backends — select a service and execute any endpoint interactively
            </p>
          </div>
          <button
            onClick={runHealthCheck}
            disabled={healthLoading}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 shadow-sm disabled:opacity-60"
          >
            {healthLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RotateCw className="w-4 h-4" />
            )}
            Refresh Health
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          {[
            { label: "Total Services",    value: BACKEND_SERVICES.length,                         icon: Server,       color: "text-blue-600" },
            { label: "Total Endpoints",   value: BACKEND_SERVICES.reduce((a, s) => a + s.endpoints.length, 0), icon: Zap, color: "text-purple-600" },
            { label: "Services Online",   value: onlineCount,                                     icon: CheckCircle2, color: "text-green-600" },
            { label: "Services Offline",  value: offlineCount,                                    icon: XCircle,      color: "text-red-500" }
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3 flex items-center gap-3">
              <stat.icon className={`w-6 h-6 ${stat.color} shrink-0`} />
              <div>
                <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3 mb-4 flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 w-full md:w-72">
          <Globe className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            placeholder="Search services or endpoints…"
            className="w-full text-sm outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600 font-medium">Backend:</span>
          <select
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            value={filterColor}
            onChange={(e) => setFilterColor(e.target.value)}
          >
            <option value="all">All backends</option>
            {ports.map((p) => <option key={p} value={String(p)}>Port {p}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-2 md:ml-auto">
          <button
            onClick={selectAll}
            className="px-3 py-1.5 text-xs rounded-lg bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100"
          >
            Select All
          </button>
          <button
            onClick={deselectAll}
            className="px-3 py-1.5 text-xs rounded-lg bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100"
          >
            Deselect All
          </button>
        </div>

        {lastHealthCheck && (
          <span className="hidden md:flex items-center gap-1 text-xs text-gray-400">
            <Clock className="w-3 h-3" />
            {`Checked ${lastHealthCheck.toLocaleTimeString()}`}
          </span>
        )}
      </div>

      <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 mb-4 text-sm text-blue-800">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold">How to use: </span>
          Click a service card to expand it, then pick an endpoint button. Fill in any required fields and click{" "}
          <strong>Execute</strong> to call the live backend and see the real response below the form.
        </div>
      </div>

      {filteredServices.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <AlertCircle className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-lg font-medium">No services match your search</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredServices.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              health={health}
              healthLoading={healthLoading}
              isSelected={selectedServiceIds.includes(service.id)}
              onSelect={toggleService}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export { BackendServiceExplorer };
