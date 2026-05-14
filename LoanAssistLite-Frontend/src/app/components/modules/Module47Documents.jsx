import { jsx, jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useLocation } from "react-router";
import { CheckCircle, XCircle, Upload, Search, ChevronLeft, ChevronRight, MoreVertical, X } from "lucide-react";
import { getDocuments, saveDocument, verifyDocument, rejectDocument, uploadDocumentRemote, deleteDocumentRemote, updateDocumentStatusRemote, updateVerifiedByRemote, getDocumentViewUrl } from "../../services/module47-documents.service";
const PAGE_SIZE = 10;
const statusBadge = {
  pending: "bg-yellow-100 text-yellow-700",
  verified: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700"
};
const ownerBadge = {
  Applicant: "bg-blue-100 text-blue-700",
  Loan: "bg-purple-100 text-purple-700"
};
const docTypes = ["ID", "Address Proof", "Income Proof", "Loan Agreement", "Disbursement Receipt", "Payment Receipt", "Collateral", "Other"];
function Module47Documents() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const tabParam = params.get("tab") || "all";
  
  const [documents, setDocuments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterOwner, setFilterOwner] = useState("all");
  const [pageDocuments, setPageDocuments] = useState(1);
  const [form, setForm] = useState({ ownerType: "Applicant", ownerID: "", docType: "ID", file: null, uploadedBy: "current-user", notes: "" });
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [showViewer, setShowViewer] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({ status: "pending", verifiedBy: "" });
  const [openMenuId, setOpenMenuId] = useState(null);
  
  useEffect(() => {
    if (tabParam === "applicants") {
      setFilterOwner("Applicant");
      setFilterStatus("all");
      return;
    }
    if (tabParam === "loans") {
      setFilterOwner("Loan");
      setFilterStatus("all");
      return;
    }
    if (tabParam === "pending") {
      setFilterOwner("all");
      setFilterStatus("pending");
      return;
    }
    setFilterOwner("all");
    setFilterStatus("all");
  }, [tabParam]);
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    setPageDocuments(1);
  }, [query, filterStatus, filterOwner]);
  async function refresh() {
    const docs = await getDocuments();
    setDocuments(docs.slice().sort((a, b) => String(a.documentID).localeCompare(String(b.documentID), undefined, { numeric: true })));
  }
  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.file) return;
    await uploadDocumentRemote(Number(form.ownerID), form.ownerType, form.docType, form.uploadedBy, form.file);
    setShowForm(false);
    setForm({ ownerType: "Applicant", ownerID: "", docType: "ID", file: null, uploadedBy: "current-user", notes: "" });
    refresh();
  }
  const q = query.toLowerCase();
  const filtered = documents.filter(
    (d) =>
      (filterStatus === "all" || String(d.status).toLowerCase() === filterStatus.toLowerCase()) &&
      (filterOwner === "all" || d.ownerType === filterOwner) &&
      [d.documentID, d.ownerType, d.ownerID, d.docType, d.fileURI, d.status].some((value) => String(value).toLowerCase().includes(q))
  );
  const documentsPageData = filtered.slice((pageDocuments - 1) * PAGE_SIZE, pageDocuments * PAGE_SIZE);
  const totalDocumentPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Document Management</h1>
          <p className="text-gray-500 mt-1">Store, verify and track documents with tamper-evident SHA-256 hashes</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
        >
          <Upload className="w-6 h-6" />

        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Documents", value: documents.length, icon: CheckCircle },
          { label: "Verified", value: documents.filter((d) => d.status === "verified").length, icon: CheckCircle },
          { label: "Pending", value: documents.filter((d) => d.status === "pending").length, icon: XCircle },
          { label: "Rejected", value: documents.filter((d) => d.status === "rejected").length, icon: XCircle }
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

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Upload Document</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Owner Type</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={form.ownerType}
                onChange={(e) => setForm({ ...form, ownerType: e.target.value })}
              >
                <option value="Applicant">Applicant</option>
                <option value="Loan">Loan</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Owner ID</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="Applicant or Loan ID"
                value={form.ownerID}
                onChange={(e) => setForm({ ...form, ownerID: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={form.docType}
                onChange={(e) => setForm({ ...form, docType: e.target.value })}
              >
                {docTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">File</label>
              <input
                required
                type="file"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                onChange={(e) => setForm({ ...form, file: e.target.files[0] })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                Upload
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
              onClick={() => {
                setFilterOwner("all");
                setFilterStatus("all");
              }}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                filterOwner === "all" && filterStatus === "all"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              All ({documents.length})
            </button>
            <button
              onClick={() => {
                setFilterOwner("Applicant");
                setFilterStatus("all");
              }}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                filterOwner === "Applicant" && filterStatus === "all"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Applicants ({documents.filter((d) => d.ownerType === "Applicant").length})
            </button>
            <button
              onClick={() => {
                setFilterOwner("Loan");
                setFilterStatus("all");
              }}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                filterOwner === "Loan" && filterStatus === "all"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Loans ({documents.filter((d) => d.ownerType === "Loan").length})
            </button>
            <button
              onClick={() => {
                setFilterOwner("all");
                setFilterStatus("pending");
              }}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${
                filterStatus === "pending"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Pending ({documents.filter((d) => d.status === "pending").length})
            </button>
          </nav>
        </div>

        <div className="p-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4">
            <div className="relative w-full lg:w-[32rem] flex-none">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                placeholder="Search documents..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-1.5 text-lg font-extrabold text-black  "
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Document ID</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Owner</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Type</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Uploaded</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documentsPageData.map((d) => (
                  <tr key={d.documentID} className="border-b border-gray-100">
                    <td className="py-3 px-4 font-medium text-gray-900">{d.documentID}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col">
                        <span className={`px-2 py-1 text-xs rounded-full w-fit ${ownerBadge[d.ownerType]}`}>
                          {d.ownerType}
                        </span>
                        <span className="text-gray-700 text-sm">{d.ownerID}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-700">{d.docType}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${statusBadge[d.status] || "bg-gray-100 text-gray-700"}`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-700">
                      {d.uploadedAt ? new Date(d.uploadedAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="py-3 px-4">
                      <div className="relative inline-flex justify-end">
                        <button
                          onClick={() => setOpenMenuId(openMenuId === d.documentID ? null : d.documentID)}
                          className="p-2 rounded-md text-gray-600 hover:bg-gray-100"
                          title="Actions"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {openMenuId === d.documentID && (
                          <div className="absolute right-0 z-20 mt-1 w-32 rounded-md border border-gray-200 bg-white shadow-lg">
                            <button
                              onClick={() => {
                                setSelectedDoc(d);
                                setShowViewer(true);
                                setOpenMenuId(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                            >
                              View
                            </button>
                            {d.status === "pending" && (
                              <>
                                <button
                                  onClick={() => {
                                    verifyDocument(d.documentID);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-green-700 hover:bg-green-50 hover:text-green-900"
                                >
                                  Verify
                                </button>
                                <button
                                  onClick={() => {
                                    rejectDocument(d.documentID);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-100"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => {
                                setSelectedDoc(d);
                                setEditForm({ status: d.status, verifiedBy: d.verifiedBy || "" });
                                setShowEdit(true);
                                setOpenMenuId(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                            >
                              Update
                            </button>
                            <button
                              onClick={() => {
                                deleteDocumentRemote(d.documentID);
                                refresh();
                                setOpenMenuId(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-100"
                            >
                              Delete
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

          <div className="flex items-center justify-between mt-4">
            <span className="text-sm text-gray-500">
              Page {pageDocuments} / {totalDocumentPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPageDocuments((p) => Math.max(1, p - 1))}
                disabled={pageDocuments <= 1}
                className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPageDocuments((p) => Math.min(totalDocumentPages, p + 1))}
                disabled={pageDocuments >= totalDocumentPages}
                className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {showViewer && selectedDoc && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Document Viewer</h3>
              <button
                onClick={() => setShowViewer(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><strong>Document ID:</strong> {selectedDoc.documentID}</div>
                <div><strong>Owner:</strong> {selectedDoc.ownerType} {selectedDoc.ownerID}</div>
                <div><strong>Type:</strong> {selectedDoc.docType}</div>
                <div><strong>Status:</strong> {selectedDoc.status}</div>
                <div><strong>Uploaded:</strong> {selectedDoc.uploadedAt ? new Date(selectedDoc.uploadedAt).toLocaleString() : "—"}</div>
                <div><strong>Verified By:</strong> {selectedDoc.verifiedBy || "—"}</div>
              </div>
              {selectedDoc.fileURI && (
                <div className="border rounded-lg p-4">
                  <iframe
                    src={getDocumentViewUrl(selectedDoc.documentID)}
                    className="w-full h-96 border-0"
                    title="Document Preview"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showEdit && selectedDoc && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Edit Document Status</h3>
              <button
                onClick={() => setShowEdit(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateDocumentStatusRemote(selectedDoc.documentID, editForm.status);
                if (editForm.verifiedBy) {
                  updateVerifiedByRemote(selectedDoc.documentID, editForm.verifiedBy);
                }
                setShowEdit(false);
                refresh();
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                >
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Verified By</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  value={editForm.verifiedBy}
                  onChange={(e) => setEditForm({ ...editForm, verifiedBy: e.target.value })}
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                  Update
                </button>
                <button
                  type="button"
                  onClick={() => setShowEdit(false)}
                  className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
export {
  Module47Documents
};
