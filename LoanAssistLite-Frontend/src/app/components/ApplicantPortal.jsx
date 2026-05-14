import { useEffect, useState } from "react";
import { Building2, FileText, CheckCircle, Plus, LogOut, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router";
import { getSession, logout } from "../auth";
import {
  fetchApplicationsByApplicantFromAPI,
  fetchAllApplicationsFromAPI,
  resolveBackendApplicantId,
  statusToFrontend
} from "../services/module42-applicant-api.service";

const PAGE_SIZE = 10;

function ApplicantPortal() {
  const navigate = useNavigate();
  const [myApplications, setMyApplications] = useState([]);
  const [session, setSession] = useState(null);
  const [pageApplications, setPageApplications] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const userSession = getSession();
    if (!userSession || userSession.role !== "applicant") {
      navigate("/login");
      return;
    }
    setSession(userSession);

    // Fetch applications from API
    const loadApplications = async () => {
      setLoading(true);
      setError(null);
      try {
        const backendApplicantId = await resolveBackendApplicantId(userSession);
        const scopedApps = backendApplicantId ? await fetchApplicationsByApplicantFromAPI(backendApplicantId) : [];
        const appsFromAPI = scopedApps && scopedApps.length > 0 ? scopedApps : await fetchAllApplicationsFromAPI();

        const transformedApps = (appsFromAPI || []).map((item) => {
          const app = item.application || item;
          return {
            id: String(app.applicationId),
            applicantId: app.applicantId,
            productId: app.productId,
            productName: item.product?.name ?? app.productName ?? null,
            requestedAmount: app.requestedAmount,
            termMonths: app.termMonths,
            purpose: app.purpose,
            status: statusToFrontend(app.status),
            submittedAt: app.submittedAt
          };
        });
        setMyApplications(transformedApps);

        if (!scopedApps || scopedApps.length === 0) {
          setError("Showing backend applications data.");
        }
      } catch (err) {
        console.error("Failed to load applications from API:", err);
        setMyApplications([]);
        setError("Failed to load applications from backend.");
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, [navigate]);

  const getStatusColor = (status) => {
    switch (status) {
      case "approved": // Success (Completed)
        return "bg-[#2E7D32] text-white border-[#2E7D32]";
      case "under_review": // In Progress
        return "bg-[#03A9F4] text-white border-[#03A9F4]";
      case "pending": // Planned
        return "bg-[#FFB300] text-white border-[#FFB300]";
      case "rejected": // Error/Blocked
        return "bg-[#B71C1C] text-white border-[#B71C1C]";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  const getStatusLabel = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1).replace("_", " ");
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const pagedApplications = myApplications.slice((pageApplications - 1) * PAGE_SIZE, pageApplications * PAGE_SIZE);
  const totalApplicationPages = Math.max(1, Math.ceil(myApplications.length / PAGE_SIZE));

  if (!session) return null;

  return (
    <div className="min-h-screen bg-[#ECEFF1]">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-xl">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">LoanAssist Lite</h1>
              <p className="text-sm text-gray-600">Applicant Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-medium text-gray-900">{session.name}</p>
              <p className="text-xs text-gray-600">Applicant</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </div>
      <div className="max-w-6xl mx-auto py-8 px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <button
            onClick={() => navigate("/applicant/new")}
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow text-left"
          >
            <div className="p-3 bg-blue-100 rounded-lg w-fit mb-4">
              <Plus className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1">New Application</h3>
            <p className="text-sm text-gray-600">Apply for a new loan</p>
          </button>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="p-3 bg-yellow-100 rounded-lg w-fit mb-4">
              <FileText className="w-6 h-6 text-yellow-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1">Pending</h3>
            <p className="text-2xl font-bold text-yellow-600">
              {myApplications.filter((a) => a.status === "pending").length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="p-3 bg-green-100 rounded-lg w-fit mb-4">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1">Approved</h3>
            <p className="text-2xl font-bold text-green-600">
              {myApplications.filter((a) => a.status === "approved").length}
            </p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">My Applications</h2>
          </div>
          {myApplications.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Applications Yet</h3>
              <p className="text-gray-600 mb-6">You haven't submitted any loan applications yet.</p>
              <button
                onClick={() => navigate("/applicant/new")}
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Submit First Application
              </button>
            </div>
          ) : (
            <div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#FAFAFA] border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Application ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Product
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Term
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Purpose
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Submitted
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {pagedApplications.map((app, idx) => (
                      <tr
                        key={app.id}
                        className={`transition-colors ${
                          idx % 2 === 0 ? "bg-white" : "bg-[#FAFAFA]"
                        } hover:bg-[#B2DFDB]`}
                      >
                        <td className="px-6 py-4 text-sm font-medium text-blue-600">
                          {app.id ? app.id.slice(0, 8).toUpperCase() : "—"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {app.productName || (app.productId ? `#${app.productId}` : "—")}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          ${app.requestedAmount != null ? Number(app.requestedAmount).toLocaleString() : "0"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {app.termMonths != null ? `${app.termMonths} months` : "—"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">{app.purpose || "—"}</td>
                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                              app.status
                            )}`}
                          >
                            {getStatusLabel(app.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString("en-US") : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-6 py-3 border-t border-gray-200 flex items-center justify-between text-sm text-gray-600">
                <span>
                  Showing {pagedApplications.length} of {myApplications.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPageApplications((p) => Math.max(1, p - 1))}
                    disabled={pageApplications === 1}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span>
                    Page {pageApplications} / {totalApplicationPages}
                  </span>
                  <button
                    onClick={() => setPageApplications((p) => Math.min(totalApplicationPages, p + 1))}
                    disabled={pageApplications >= totalApplicationPages}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export { ApplicantPortal };
