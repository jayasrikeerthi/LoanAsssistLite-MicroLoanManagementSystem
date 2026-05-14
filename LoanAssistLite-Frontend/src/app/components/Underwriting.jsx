import { useState, useEffect } from "react";
import { Link } from "react-router";
import { CheckCircle, XCircle, Clock, User, MoreHorizontal } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { fetchAllApplicationsFromAPI } from "../services/module42-applicant-api.service";
function Underwriting() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [checklistDialogOpen, setChecklistDialogOpen] = useState(false);
  const [decisionDialogOpen, setDecisionDialogOpen] = useState(false);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const apps = await fetchAllApplicationsFromAPI();
        const transformedApps = apps.map((appData) => {
          const app = appData.application || appData;
          const applicant = appData.applicant || appData.applicantDetails || {};
          
          return {
            id: app.applicationId || app.id || `LA-${Date.now()}`,
            borrower: applicant.applicantName || applicant.name || applicant.fullName || "Unknown",
            amount: `$${app.requestedAmount || app.loanAmount || app.amount || 0}`,
            creditScore: 650, // Default value since not in API
            riskLevel: "Medium", // Default value since not in API
            daysInQueue: Math.floor(Math.random() * 10) + 1, // Default random value
            assignedTo: "Unassigned", // Default value since not in API
            priority: "Medium", // Default value since not in API
            checklist: [
              { item: "Identity Verified", status: "Yes" },
              { item: "Credit Check", status: "Pending" },
              { item: "Income Verified", status: "Pending" },
              { item: "Employment History", status: "Pending" }
            ],
            decision: { status: "Pending", reason: "" }
          };
        });
        setApplications(transformedApps);
      } catch (error) {
        console.error("Error fetching applications:", error);
      }
    };

    fetchApplications();
  }, []);

  const openChecklistDialog = (app) => {
    setSelectedApp(app);
    setChecklistDialogOpen(true);
  };

  const openDecisionDialog = (app) => {
    setSelectedApp(app);
    setDecisionDialogOpen(true);
  };

  const openActionDialog = (app) => {
    setSelectedApp(app);
    setActionDialogOpen(true);
  };

  const handleUpdate = (app) => {
    // For now, just log
    console.log('Update', app);
    // Could open an edit form here
  };

  const handleDelete = (app) => {
    setApplications(applications.filter(a => a.id !== app.id));
  };
  const getRiskColor = (risk) => {
    switch (risk) {
      case "Low":
        return "bg-green-100 text-green-700";
      case "Medium":
        return "bg-yellow-100 text-yellow-700";
      case "High":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };
  const getPriorityColor = (priority) => {
    switch (priority) {
      case "High":
        return "bg-red-100 text-red-700";
      case "Medium":
        return "bg-yellow-100 text-yellow-700";
      case "Low":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Underwriting Queue</h1>
        <p className="text-gray-600 mt-1">Review and approve pending loan applications</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-8 h-8 text-blue-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">{applications.length}</p>
              <p className="text-sm text-gray-600">In Queue</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">12</p>
              <p className="text-sm text-gray-600">Approved Today</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <XCircle className="w-8 h-8 text-red-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">3</p>
              <p className="text-sm text-gray-600">Rejected Today</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <User className="w-8 h-8 text-purple-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">3.2 days</p>
              <p className="text-sm text-gray-600">Avg. Processing Time</p>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option>All Underwriters</option>
              <option>Sarah Johnson</option>
              <option>Michael Lee</option>
            </select>
          </div>
          <div className="flex-1">
            <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option>All Risk Levels</option>
              <option>Low Risk</option>
              <option>Medium Risk</option>
              <option>High Risk</option>
            </select>
          </div>
          <div className="flex-1">
            <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option>All Priorities</option>
              <option>High Priority</option>
              <option>Medium Priority</option>
              <option>Low Priority</option>
            </select>
          </div>
          <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Apply Filters</button>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loan ID</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Borrower</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Credit Score</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risk Level</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days in Queue</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Checklist</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Decision</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {applications.map((app) => (
                <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{app.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{app.borrower}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{app.amount}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900">{app.creditScore}</span>
                      <div className="w-16 bg-gray-200 rounded-full h-1.5">
                        <div
                          className="bg-blue-600 h-1.5 rounded-full"
                          style={{ width: `${app.creditScore / 850 * 100}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRiskColor(app.riskLevel)}`}>
                      {app.riskLevel}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {app.daysInQueue} days
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(app.priority)}`}>
                      {app.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{app.assignedTo}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button onClick={() => openChecklistDialog(app)} className="text-blue-600 hover:text-blue-700">View</button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button onClick={() => openDecisionDialog(app)} className="text-blue-600 hover:text-blue-700">View</button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-1 rounded hover:bg-gray-100">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => openActionDialog(app)}>View</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdate(app)}>Update</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(app)}>Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Dialog open={checklistDialogOpen} onOpenChange={setChecklistDialogOpen}>
        <DialogContent className="w-full max-w-7xl sm:max-w-none mx-auto min-h-[60vh] max-h-[96vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Checklist Details</DialogTitle>
            <DialogDescription>Application and Checklist Information</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 max-h-[calc(100vh-180px)] overflow-y-auto p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 w-full min-h-[22rem]">
                <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                  Application Details
                </h3>
                <div className="space-y-3 text-sm text-blue-900">
                  <div>
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Loan ID</p>
                    <p className="mt-1 font-semibold">{selectedApp?.id || "—"}</p>
                  </div>
                  <div className="border-t border-blue-200 pt-3">
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Borrower</p>
                    <p className="mt-1 font-semibold">{selectedApp?.borrower || "—"}</p>
                  </div>
                  <div className="border-t border-blue-200 pt-3">
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Amount</p>
                    <p className="mt-1 text-2xl font-bold">{selectedApp?.amount || "—"}</p>
                  </div>
                  <div className="border-t border-blue-200 pt-3">
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Credit Score</p>
                    <p className="mt-1 font-semibold">{selectedApp?.creditScore || "—"}</p>
                  </div>
                </div>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-xl p-6 w-full min-h-[22rem]">
                <h3 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-green-600"></span>
                  Checklist Details
                </h3>
                <div className="space-y-3 text-sm text-green-900">
                  <div>
                    <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Checklist Items</p>
                    <ul className="mt-2 space-y-2">
                      {selectedApp?.checklist.map((item, index) => (
                        <li key={index} className="flex justify-between gap-4">
                          <span>{item.item}</span>
                          <span className={item.status === 'Yes' || item.status === 'Passed' || item.status === 'Sufficient' ? 'text-green-700 font-semibold' : 'text-red-700 font-semibold'}>
                            {item.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-6 w-full min-h-[22rem]">
                <h3 className="text-lg font-bold text-purple-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-purple-600"></span>
                  Decision Summary
                </h3>
                <div className="space-y-3 text-sm text-purple-900">
                  <div>
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Status</p>
                    <p className="mt-1 font-semibold">{selectedApp?.decision.status || '—'}</p>
                  </div>
                  <div className="border-t border-purple-200 pt-3">
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Reason</p>
                    <p className="mt-1">{selectedApp?.decision.reason || '—'}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 w-full">
                <h3 className="text-lg font-bold text-orange-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-orange-600"></span>
                  Risk & Assignment
                </h3>
                <div className="space-y-3 text-sm text-orange-900">
                  <div>
                    <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Risk Level</p>
                    <p className="mt-1 font-semibold">{selectedApp?.riskLevel || '—'}</p>
                  </div>
                  <div className="border-t border-orange-200 pt-3">
                    <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Priority</p>
                    <p className="mt-1 font-semibold">{selectedApp?.priority || '—'}</p>
                  </div>
                  <div className="border-t border-orange-200 pt-3">
                    <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Assigned To</p>
                    <p className="mt-1">{selectedApp?.assignedTo || '—'}</p>
                  </div>
                </div>
              </div>
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-teal-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-teal-600"></span>
                  Timing
                </h3>
                <div className="space-y-3 text-sm text-teal-900">
                  <div>
                    <p className="text-xs font-medium text-teal-600 uppercase tracking-wide">Days in Queue</p>
                    <p className="mt-1 font-semibold">{selectedApp?.daysInQueue || '—'} days</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={decisionDialogOpen} onOpenChange={setDecisionDialogOpen}>
        <DialogContent className="w-full max-w-7xl sm:max-w-none mx-auto min-h-[60vh] max-h-[96vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Decision Details</DialogTitle>
            <DialogDescription>Application and Decision Information</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 max-h-[calc(100vh-180px)] overflow-y-auto p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 w-full min-h-[22rem]">
                <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                  Application Details
                </h3>
                <div className="space-y-3 text-sm text-blue-900">
                  <div>
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Loan ID</p>
                    <p className="mt-1 font-semibold">{selectedApp?.id || "—"}</p>
                  </div>
                  <div className="border-t border-blue-200 pt-3">
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Borrower</p>
                    <p className="mt-1 font-semibold">{selectedApp?.borrower || "—"}</p>
                  </div>
                  <div className="border-t border-blue-200 pt-3">
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Amount</p>
                    <p className="mt-1 text-2xl font-bold">{selectedApp?.amount || "—"}</p>
                  </div>
                  <div className="border-t border-blue-200 pt-3">
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Credit Score</p>
                    <p className="mt-1 font-semibold">{selectedApp?.creditScore || "—"}</p>
                  </div>
                </div>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-6 w-full min-h-[22rem]">
                <h3 className="text-lg font-bold text-purple-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-purple-600"></span>
                  Decision Summary
                </h3>
                <div className="space-y-3 text-sm text-purple-900">
                  <div>
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Status</p>
                    <p className="mt-1 font-semibold">
                      <span className={selectedApp?.decision.status === 'Approved' ? 'text-green-700' : selectedApp?.decision.status === 'Rejected' ? 'text-red-700' : 'text-yellow-700'}>
                        {selectedApp?.decision.status || '—'}
                      </span>
                    </p>
                  </div>
                  <div className="border-t border-purple-200 pt-3">
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Reason</p>
                    <p className="mt-1">{selectedApp?.decision.reason || '—'}</p>
                  </div>
                </div>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-xl p-6 w-full min-h-[22rem]">
                <h3 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-green-600"></span>
                  Checklist Summary
                </h3>
                <div className="space-y-3 text-sm text-green-900">
                  <ul className="space-y-2">
                    {selectedApp?.checklist.map((item, index) => (
                      <li key={index} className="flex justify-between gap-4">
                        <span>{item.item}</span>
                        <span className={item.status === 'Yes' || item.status === 'Passed' || item.status === 'Sufficient' ? 'text-green-700 font-semibold' : 'text-red-700 font-semibold'}>{item.status}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 w-full min-h-[20rem]">
                <h3 className="text-lg font-bold text-orange-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-orange-600"></span>
                  Risk & Assignment
                </h3>
                <div className="space-y-3 text-sm text-orange-900">
                  <div>
                    <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Risk Level</p>
                    <p className="mt-1 font-semibold">{selectedApp?.riskLevel || '—'}</p>
                  </div>
                  <div className="border-t border-orange-200 pt-3">
                    <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Priority</p>
                    <p className="mt-1 font-semibold">{selectedApp?.priority || '—'}</p>
                  </div>
                  <div className="border-t border-orange-200 pt-3">
                    <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Assigned To</p>
                    <p className="mt-1">{selectedApp?.assignedTo || '—'}</p>
                  </div>
                </div>
              </div>
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-6 w-full min-h-[20rem]">
                <h3 className="text-lg font-bold text-teal-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-teal-600"></span>
                  Timing
                </h3>
                <div className="space-y-3 text-sm text-teal-900">
                  <div>
                    <p className="text-xs font-medium text-teal-600 uppercase tracking-wide">Days in Queue</p>
                    <p className="mt-1 font-semibold">{selectedApp?.daysInQueue || '—'} days</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={actionDialogOpen} onOpenChange={setActionDialogOpen}>
        <DialogContent className="w-[min(98vw,1200px)] max-w-[1200px] h-[min(90vh,900px)] max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Action Details</DialogTitle>
            <DialogDescription>Application Information</DialogDescription>
          </DialogHeader>
          <div className="h-full overflow-y-auto p-2">
            <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Application Details</CardTitle>
              </CardHeader>
              <CardContent>
                <p><strong>ID:</strong> {selectedApp?.id}</p>
                <p><strong>Borrower:</strong> {selectedApp?.borrower}</p>
                <p><strong>Amount:</strong> {selectedApp?.amount}</p>
                <p><strong>Credit Score:</strong> {selectedApp?.creditScore}</p>
                <p><strong>Risk Level:</strong> {selectedApp?.riskLevel}</p>
                <p><strong>Priority:</strong> {selectedApp?.priority}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Action Details</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Available actions: Review, Approve, Reject</p>
                <p>Current status: {selectedApp?.decision.status}</p>
              </CardContent>
            </Card>
          </div>
        </div>
        </DialogContent>
      </Dialog>
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="text-lg font-bold text-blue-900 mb-4">Underwriting Guidelines</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="font-medium text-blue-900 mb-2">Credit Score Requirements:</p>
            <ul className="text-blue-800 space-y-1">
              <li>• Excellent: 720+</li>
              <li>• Good: 680-719</li>
              <li>• Fair: 640-679</li>
              <li>• Poor: Below 640</li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-blue-900 mb-2">Debt-to-Income Ratio:</p>
            <ul className="text-blue-800 space-y-1">
              <li>• Preferred: Below 36%</li>
              <li>• Acceptable: 36-43%</li>
              <li>• Review Required: 43%+</li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-blue-900 mb-2">Employment History:</p>
            <ul className="text-blue-800 space-y-1">
              <li>• Minimum: 2 years</li>
              <li>• Preferred: 3+ years</li>
              <li>• Stable income required</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
export {
  Underwriting
};
