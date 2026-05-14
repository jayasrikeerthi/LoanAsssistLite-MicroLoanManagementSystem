import { useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  Plus,
  Search,
  MoreVertical,
  FileText,
  Download,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "../ui/dialog";
import {
  fetchAllApplicantsFromAPI,
  fetchApplicantByIdFromAPI,
  createApplicantViaAPI,
  updateApplicantViaAPI,
  deleteApplicantViaAPI,
  fetchAllApplicationsFromAPI,
  createApplicationViaAPI,
  updateApplicationViaAPI,
  deleteApplicationViaAPI,
  fetchAllKYCDocumentsFromAPI,
  verifyKYCDocumentViaAPI,
  updateApplicantKYCStatusViaAPI,
  statusToFrontend,
  docStatusToFrontend
} from "../../services/module42-applicant-api.service"; 
import { getActiveProducts } from "../../services/module43-products.service";
import { fetchProductByIdFromApi } from "../../services/module43-products-api.service";
const PAGE_SIZE = 10;
const kycBadge = {
  pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
  verified: "bg-green-100 text-green-700 border-green-200",
  rejected: "bg-red-100 text-red-700 border-red-200"
};
const appBadge = {
  draft: "bg-gray-100 text-gray-700 border-gray-200",
  submitted: "bg-blue-100 text-blue-700 border-blue-200",
  under_review: "bg-indigo-100 text-indigo-700 border-indigo-200",
  approved: "bg-green-100 text-green-700 border-green-200",
  declined: "bg-red-100 text-red-700 border-red-200",
  referred: "bg-purple-100 text-purple-700 border-purple-200",
  disbursed: "bg-emerald-100 text-emerald-700 border-emerald-200"
};
// Utility function to export data to CSV
function exportToCsv(filename, rows) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map(
      (row) => headers.map((h) => {
        const value = row[h] ?? "";
        const safe = String(value).replace(/"/g, '""');
        return /[",\n]/.test(safe) ? `"${safe}"` : safe;
      }).join(",")
    )
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
function Module42ApplicantV2() {
  const location = useLocation();
  const navigate = useNavigate(); 
  const params = new URLSearchParams(location.search);
  const tabParam = params.get("tab") || "applicants";
  const [tab, setTab] = useState(tabParam);
  const [applicants, setApplicants] = useState([]);
  const [applications, setApplications] = useState([]);
  const [kyc, setKyc] = useState([]);
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [kycStatusFilterApplicants, setKycStatusFilterApplicants] = useState("all");
  const [kycFilter, setKycFilter] = useState("all");
  const [applicationFilter, setApplicationFilter] = useState("all");
  const [pageApplicants, setPageApplicants] = useState(1);
  const [pageApplications, setPageApplications] = useState(1);
  const [pageKyc, setPageKyc] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [originalApplicantData, setOriginalApplicantData] = useState(null);
  const [openApplicantActionId, setOpenApplicantActionId] = useState(null);
  const [editingApplicantId, setEditingApplicantId] = useState(null);
  const [openAppActionId, setOpenAppActionId] = useState(null);
  const [openKycActionId, setOpenKycActionId] = useState(null);
  const [editingKyc, setEditingKyc] = useState(null);
  const [kycEditForm, setKycEditForm] = useState({ docType: "", fileURI: "", status: "" });
  const [viewingApplication, setViewingApplication] = useState(null);
  const [viewingProductDetail, setViewingProductDetail] = useState(null);
  const [editingApplication, setEditingApplication] = useState(null);
  const [appEditForm, setAppEditForm] = useState({ applicantID: "", productID: "", requestedAmount: "", termMonths: "", purpose: "", status: "" });
  const [applicationForm, setApplicationForm] = useState({ applicantID: "", productID: "", requestedAmount: "", termMonths: "", purpose: "" });
  const [applicantForm, setApplicantForm] = useState({ name: "", dob: "", nationalID: "", address: "", email: "", phone: "", contactInfo: "" });
  const [showApplicationViewModal, setShowApplicationViewModal] = useState(false);
  const [showKycViewModal, setShowKycViewModal] = useState(false);
  const [viewingKycDetail, setViewingKycDetail] = useState(null);
  const [viewingApplicantDetail, setViewingApplicantDetail] = useState(null);
  const [kycViewError, setKycViewError] = useState("");
  const [loadingKycView, setLoadingKycView] = useState(false);
  const [showKycUploadModal, setShowKycUploadModal] = useState(false);
  const [kycUploadForm, setKycUploadForm] = useState({ applicantID: "", docType: "", file: null });
  const [uploadingKyc, setUploadingKyc] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const nameRegex = /^[A-Za-z\s]+$/;
  const isApplicantNameValid = applicantForm.name.trim().length > 0 && nameRegex.test(applicantForm.name);
  const showNameValidationError = applicantForm.name.trim().length > 0 && !nameRegex.test(applicantForm.name);

  function buildContactInfoString(contactInfo, email, phone) {
    if (typeof contactInfo === "string" && contactInfo.trim()) {
      return contactInfo;
    }
    const normalizedEmail = String(email || "").trim();
    const normalizedPhone = String(phone || "").trim();
    return [normalizedEmail, normalizedPhone].filter(Boolean).join(" | ");
  }
  const [showApplicationEditModal, setShowApplicationEditModal] = useState(false);
  useEffect(() => {
    const allowedTabs = ["applicants", "applications", "kyc"];
    setTab(allowedTabs.includes(tabParam) ? tabParam : "applicants");
  }, [tabParam]);
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    setPageApplicants(1);
    setPageApplications(1);
    setPageKyc(1);
  }, [query, applicationFilter, kycFilter, kycStatusFilterApplicants, tab]);
  async function refresh() {
    let apiApplicants = [];
    let apiApplications = [];
    let apiKyc = [];
    try {
      [apiApplicants, apiApplications, apiKyc] = await Promise.all([
        fetchAllApplicantsFromAPI(),
        fetchAllApplicationsFromAPI(),
        fetchAllKYCDocumentsFromAPI()
      ]);
      
      setApplicants((apiApplicants || []).map((a) => {
        const rawContact = a.contactInfo;
        let email = "";
        let phone = "";
        let contactInfo = "";

        if (typeof rawContact === "object" && rawContact !== null) {
          email = rawContact.email ?? "";
          phone = rawContact.phone ?? "";
          contactInfo = [email, phone].filter(Boolean).join(" | ");
        } else if (typeof rawContact === "string") {
          contactInfo = rawContact;
          try {
            const parsed = JSON.parse(rawContact);
            if (typeof parsed === "object" && parsed !== null) {
              email = parsed.email ?? "";
              phone = parsed.phone ?? "";
              contactInfo = [email, phone].filter(Boolean).join(" | ") || contactInfo;
            }
          } catch (err) {
            // keep raw string when parsing fails
          }
        }

        if (!contactInfo) {
          email = email || a.email || "";
          phone = phone || a.phone || "";
          contactInfo = buildContactInfoString(rawContact, a.email, a.phone);
        }

        return {
          applicantID: a.applicantId,
          name: a.name,
          dob: a.dob ?? a.dateOfBirth ?? "",
          nationalID: a.nationalId,
          address: a.address,
          email,
          phone,
          contactInfo,
          kycStatus: (a.kycStatus || "PENDING").toUpperCase()
        };
      }));

      setApplications((apiApplications || []).map((item) => {
        const app = item.application || item;
        const product = item.product || null;
        return {
          applicationID: app.applicationId,
          applicantID: app.applicantId,
          productID: app.productId,
          productName: product?.name ?? null,
          requestedAmount: app.requestedAmount,
          termMonths: app.termMonths,
          purpose: app.purpose,
          status: statusToFrontend(app.status),
          submittedAt: app.submittedAt
        };
      }));

      setKyc((apiKyc || []).map((d) => {
        const mappedStatus = docStatusToFrontend(d.status);
        return {
          docID: d.docId,
          applicantID: d.applicantId,
          docType: (d.docType || "ID").toUpperCase(),
          fileURI: d.fileURI,
          status: mappedStatus === "uploaded" ? "pending" : mappedStatus,
          uploadedAt: d.uploadedAt,
          verifiedBy: d.verifiedBy,
          verifiedAt: d.verifiedAt
        };
      }));
    } catch (error) {
      console.error("Failed to load Applicant/KYC data from backend", error);
      setApplicants([]);
      setApplications([]);
      setKyc([]);
    }

    const localProducts = getActiveProducts();
    const productsFromApplications = (apiApplications || [])
      .map((item) => item.product)
      .filter(Boolean)
      .map((p) => ({
        productID: p.productID ?? p.productId,
        name: p.name,
        status: (p.status || "ACTIVE").toUpperCase()
      }));

    setProducts([
      ...productsFromApplications,
      ...localProducts
    ]);
  }
  async function handleSaveApplicant(e) {
    e.preventDefault();
    if (!isApplicantNameValid) {
      return;
    }
    try {
      const payload = {
        name: applicantForm.name,
        dob: applicantForm.dob || originalApplicantData?.dob || "",
        nationalId: applicantForm.nationalID,
        address: applicantForm.address,
        contactInfo: applicantForm.contactInfo || "",
        kycStatus: "PENDING"
      };
      if (editingApplicantId) {
        await updateApplicantViaAPI(editingApplicantId, payload);
        alert("Applicant updated successfully!");
        setShowUpdateModal(false);
      } else {
        await createApplicantViaAPI(payload);
        setShowForm(false);
      }
      setEditingApplicantId(null);
      setOriginalApplicantData(null);
      setApplicantForm({ name: "", dob: "", nationalID: "", address: "", email: "", phone: "", contactInfo: "" });
      await refresh();
    } catch (error) {
      console.error("Unable to save applicant", error);
      alert("Failed to save applicant: " + error.message);
    }
  }

  function handleEditApplicant(a) {
    setApplicantForm({
      name: a.name || "",
      dob: a.dob || a.dateOfBirth || "",
      nationalID: a.nationalID || "",
      address: a.address || "",
      email: a.email || "",
      phone: a.phone || "",
      contactInfo: a.contactInfo || ""
    });
    setEditingApplicantId(a.applicantID);
    setOpenApplicantActionId(null);
    setShowForm(true);
  }

  async function handleDeleteApplicant(applicantID) {
    try {
      await deleteApplicantViaAPI(applicantID);
      setOpenApplicantActionId(null);
      await refresh();
    } catch (error) {
      console.error("Unable to delete applicant", error);
    }
  }
  
  function handleViewApplication(a) {
    setViewingApplication(a);
    setViewingProductDetail(null);
    setOpenAppActionId(null); 
    
    // Try to get product from local products array first
    const localProduct = products.find(p => p.productID === a.productID);
    if (localProduct) {
      setViewingProductDetail(localProduct);
    }
    
    // Then fetch from API for complete details
    if (a.productID) {
      fetchProductByIdFromApi(a.productID).then((p) => {
        if (p) setViewingProductDetail(p);
      }).catch(() => {});
    }
    setShowApplicationViewModal(true);
  }

  function handleEditApplication(a) {
    setAppEditForm({
      applicantID: a.applicantID,
      productID: a.productID,
      requestedAmount: a.requestedAmount,
      termMonths: a.termMonths,
      purpose: a.purpose,
      status: a.status
    });
    setEditingApplication(a);
    setOpenAppActionId(null);
    setShowApplicationEditModal(true);
  }

  async function handleDeleteApplication(applicationID) {
    try {
      await deleteApplicationViaAPI(applicationID);
      setOpenAppActionId(null);
      await refresh();
    } catch (error) {
      console.error("Unable to delete application", error);
    }
  }

  async function handleUpdateApplication(e) {
    e.preventDefault();
    try {
      await updateApplicationViaAPI(editingApplication.applicationID, {
        applicantId: appEditForm.applicantID,
        productId: appEditForm.productID,
        requestedAmount: Number(appEditForm.requestedAmount),
        termMonths: Number(appEditForm.termMonths),
        purpose: appEditForm.purpose,
        status: appEditForm.status
      });
      setEditingApplication(null);
      setShowApplicationEditModal(false);
      await refresh();
    } catch (error) {
      console.error("Unable to update application", error);
    }
  }

  function handleEditKyc(d) {
    setKycEditForm({ docType: d.docType, fileURI: d.fileURI, status: d.status });
    setEditingKyc(d);
    setOpenKycActionId(null);
  }

  async function handleUpdateKyc(e) {
    e.preventDefault();
    try {
      if (kycEditForm.status === "VERIFIED") {
        await verifyKYCDocumentViaAPI(editingKyc.docID, 1);
      } else {
        await updateApplicantKYCStatusViaAPI(editingKyc.applicantID, kycEditForm.status.toUpperCase());
      }
      setEditingKyc(null);
      await refresh();
    } catch (error) {
      console.error("Unable to update KYC", error);
    }
  }

  async function handleVerifyKyc(docID) {
    try {
      await verifyKYCDocumentViaAPI(docID, 1);
      setOpenKycActionId(null);
      await refresh();
    } catch (error) {
      console.error("Unable to verify KYC", error);
    }
  }

  async function handleDeleteKyc(docID) {
    try {
      const response = await fetch(`/loanAssistLite/kyc/documents/${docID}`, {
        method: "DELETE"
      });
      if (!response.ok) throw new Error("Failed to delete KYC document");
      setOpenKycActionId(null);
      await refresh();
    } catch (error) {
      console.error("Unable to delete KYC", error);
    }
  }

  async function handleViewKycDocument(doc) {
    setKycViewError("");
    setLoadingKycView(true);
    setViewingKycDetail(null);
    setViewingApplicantDetail(null);
    try {
      const applicant = await fetchApplicantByIdFromAPI(doc.applicantID);
      setViewingApplicantDetail(applicant);
      setViewingKycDetail(doc);
      setShowKycViewModal(true);
    } catch (error) {
      const message = error?.message || "Failed to load applicant details.";
      setKycViewError(message);
      console.error("Unable to load applicant details", error);
      alert("Failed to load applicant details: " + message);
    } finally {
      setLoadingKycView(false);
    }
  }


  async function handleUploadKyc(e) {
    e.preventDefault();
    if (!kycUploadForm.applicantID || !kycUploadForm.docType || !kycUploadForm.file) {
      alert("Please fill in all required fields");
      return;
    }

    setUploadingKyc(true);
    setSuccessMessage("");
    try {
      const formData = new FormData();
      formData.append("file", kycUploadForm.file);
      formData.append("applicantId", String(kycUploadForm.applicantID));
      formData.append("docType", kycUploadForm.docType);

      const uploadResponse = await fetch(`/loanAssistLite/kyc/upload`, {
        method: "POST",
        body: formData
      });

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        throw new Error(errorText || `File upload failed: ${uploadResponse.statusText}`);
      }

      await uploadResponse.json();
      setShowKycUploadModal(false);
      setKycUploadForm({ applicantID: "", docType: "", file: null });
      setSuccessMessage("KYC document uploaded successfully.");
      await refresh();
    } catch (error) {
      console.error("Unable to upload KYC document", error);
      alert("Failed to upload KYC document: " + error.message);
    } finally {
      setUploadingKyc(false);
    }
  }

  async function handleSaveApplication(e) {
    e.preventDefault();
    await createApplicationViaAPI({
      applicantId: applicationForm.applicantID,
      productId: applicationForm.productID,
      requestedAmount: Number(applicationForm.requestedAmount),
      termMonths: Number(applicationForm.termMonths),
      purpose: applicationForm.purpose,
      status: "submitted"
    });
    setShowForm(false);
    setApplicationForm({ applicantID: "", productID: "", requestedAmount: "", termMonths: "", purpose: "" });
    await refresh();
  }
  const filteredApplicants = useMemo(() => {
    const q = query.trim();
    if (!q) return applicants.filter((a) => kycStatusFilterApplicants === "all" || a.kycStatus.toLowerCase() === kycStatusFilterApplicants.toLowerCase());
    
    const isNumeric = /^\d+$/.test(q);
    const qUpper = q.toUpperCase();
    
    return applicants.filter((a) => {
      const applicantIDStr = String(a.applicantID || "").trim();
      const nameStr = String(a.name || "").trim().toUpperCase();
      const nationalIDStr = String(a.nationalID || "").trim().toUpperCase();
      const contactStr = String(a.contactInfo || "").trim().toUpperCase();
      
      let searchMatch;
      if (isNumeric) {
        // For numeric queries, match Applicant ID exactly (strict match)
        searchMatch = applicantIDStr === q;
      } else {
        // For text queries, search across name, national ID, and contact info
        searchMatch = nameStr.includes(qUpper) || nationalIDStr.includes(qUpper) || contactStr.includes(qUpper);
      }
      
      const kycStatusMatch = kycStatusFilterApplicants === "all" || a.kycStatus.toLowerCase() === kycStatusFilterApplicants.toLowerCase();
      return searchMatch && kycStatusMatch;
    });
  }, [applicants, query, kycStatusFilterApplicants]);
  const filteredApplications = useMemo(() => {
    const q = query.toUpperCase().trim();
    return applications.filter((a) => {
      const ap = applicants.find((x) => x.applicantID === a.applicantID);
      const pr = products.find((x) => String(x.productID ?? x.productId) === String(a.productID));
      const productText = (a.productName || pr?.name || "").toUpperCase();
      const isNumeric = /^\d+$/.test(q);
      const searchMatch = q === "" || (isNumeric ? String(a.applicationID) === q : ap?.name.toUpperCase().includes(q));
      const statusMatch = applicationFilter === "all" || a.status === applicationFilter;
      return searchMatch && statusMatch;
    });
  }, [applications, applicants, products, query, applicationFilter]);
  const filteredKyc = useMemo(() => {
    const q = query.toUpperCase();
    return kyc.filter((d) => {
      const ap = applicants.find((a) => a.applicantID === d.applicantID);
      const searchMatch = d.docType.toUpperCase().includes(q) || d.fileURI.toUpperCase().includes(q) || ap?.name.toUpperCase().includes(q) || false;
      const statusMatch = kycFilter === "all" || d.status === kycFilter;
      return searchMatch && statusMatch;
    });
  }, [kyc, applicants, query, kycFilter]);
  const applicantsPageData = filteredApplicants.slice((pageApplicants - 1) * PAGE_SIZE, pageApplicants * PAGE_SIZE);
  const applicationsPageData = filteredApplications.slice((pageApplications - 1) * PAGE_SIZE, pageApplications * PAGE_SIZE);
  const kycPageData = filteredKyc.slice((pageKyc - 1) * PAGE_SIZE, pageKyc * PAGE_SIZE);
  const totalApplicantsPages = Math.max(1, Math.ceil(filteredApplicants.length / PAGE_SIZE));
  const totalApplicationsPages = Math.max(1, Math.ceil(filteredApplications.length / PAGE_SIZE));
  const totalKycPages = Math.max(1, Math.ceil(filteredKyc.length / PAGE_SIZE));
  return (
    <div className="p-4 md:p-8 space-y-6">
      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg flex justify-between items-center">
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage("")} className="text-green-700 hover:text-green-900">&times;</button>
        </div>
      )}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-blue-700">
            {tab === "applicants" ? "Applicants" : tab === "applications" ? "Applications" : tab === "kyc" ? "KYC Documents" : "Applicants, Applications & KYC"}
          </h1>
          <p className="text-gray-500 mt-1">Modern intake and verification workspace with clean tabular controls.</p>
        </div>
        <button
          onClick={() => {
            if (tab === "applications") {
              navigate("/loans/new");
            } else if (tab === "kyc") {
              setSuccessMessage("");
              setKycUploadForm({ applicantID: "", docType: "", file: null });
              setShowKycUploadModal(true);
            } else {
              setEditingApplicantId(null);
              setApplicantForm({ name: "", dob: "", nationalID: "", address: "", email: "", phone: "" });
              setShowForm(true);
            }
          }}
          className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Applicants", value: applicants.length, icon: FileText },
          { label: "Applications", value: applications.length, icon: FileText },
          { label: "KYC Documents", value: kyc.length, icon: FileText },
          { label: "Verified KYC", value: kyc.filter((d) => d.status === "verified").length, icon: FileText }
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

      <Dialog open={showForm && tab === "applicants"} onOpenChange={(open) => setShowForm(open)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              {editingApplicantId ? "Update Applicant" : "Add New Applicant"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveApplicant} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">Name</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={applicantForm.name}
                onChange={(e) => setApplicantForm({ ...applicantForm, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">Date of Birth</label>
              <input
                type="date"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={applicantForm.dob}
                onChange={(e) => setApplicantForm({ ...applicantForm, dob: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">National ID</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={applicantForm.nationalID}
                onChange={(e) => setApplicantForm({ ...applicantForm, nationalID: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-base font-medium text-gray-700 mb-2">Contact</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={applicantForm.contactInfo}
                onChange={(e) => setApplicantForm({ ...applicantForm, contactInfo: e.target.value })}
                placeholder="Enter email and phone (e.g., ria@gmail.com | +91-9989524211)"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-base font-medium text-gray-700 mb-2">Address</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={applicantForm.address}
                onChange={(e) => setApplicantForm({ ...applicantForm, address: e.target.value })}
              />
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={!isApplicantNameValid}
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${isApplicantNameValid ? "bg-blue-600 hover:bg-blue-700" : "bg-blue-300 cursor-not-allowed"}`}
              >
                {editingApplicantId ? "Update" : "Save"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showUpdateModal} onOpenChange={setShowUpdateModal}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Update Applicant</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveApplicant} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">Name</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={applicantForm.name}
                onChange={(e) => setApplicantForm({ ...applicantForm, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">Date of Birth</label>
              <input
                type="date"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={applicantForm.dob}
                onChange={(e) => setApplicantForm({ ...applicantForm, dob: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">National ID</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={applicantForm.nationalID}
                onChange={(e) => setApplicantForm({ ...applicantForm, nationalID: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-base font-medium text-gray-700 mb-2">Contact</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={applicantForm.contactInfo}
                onChange={(e) => setApplicantForm({ ...applicantForm, contactInfo: e.target.value })}
                placeholder="Enter email and phone (e.g., ria@gmail.com | +91-9989524211)"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-base font-medium text-gray-700 mb-2">Address</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={applicantForm.address}
                onChange={(e) => setApplicantForm({ ...applicantForm, address: e.target.value })}
              />
            </div>
            <div className="md:col-span-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => originalApplicantData && setApplicantForm(originalApplicantData)}
                className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg text-base hover:bg-gray-200 font-medium"
              >
                Reset
              </button>
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-3 rounded-lg text-base hover:bg-blue-700 font-medium"
              >
                Update
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showApplicationViewModal} onOpenChange={setShowApplicationViewModal}>
        <DialogContent className="sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold">Application Details</DialogTitle>
          </DialogHeader>
          {viewingApplication && (
            <div className="space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto pr-4">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Application Details Card */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center">
                    <span className="w-3 h-3 bg-blue-600 rounded-full mr-2"></span>
                    Application Details
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Application ID</p>
                      <p className="text-sm text-blue-900 font-semibold mt-1">{viewingApplication.applicationID || "—"}</p>
                    </div>
                    <div className="border-t border-blue-200 pt-3">
                      <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Status</p>
                      <p className="mt-1">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${appBadge[viewingApplication.status] || appBadge.draft}`}>
                          {viewingApplication.status || "draft"}
                        </span>
                      </p>
                    </div>
                    <div className="border-t border-blue-200 pt-3">
                      <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Requested Amount</p>
                      <p className="text-2xl font-bold text-blue-900 mt-1">${viewingApplication.requestedAmount?.toLocaleString() || "0"}</p>
                    </div>
                    <div className="border-t border-blue-200 pt-3">
                      <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Term (Months)</p>
                      <p className="text-xl font-bold text-blue-900 mt-1">{viewingApplication.termMonths || "0"}</p>
                    </div>
                    <div className="border-t border-blue-200 pt-3">
                      <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Purpose</p>
                      <p className="text-sm text-blue-900 mt-1">{viewingApplication.purpose || "—"}</p>
                    </div>
                  </div>
                </div>

                {/* Applicant Details Card */}
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-purple-900 mb-4 flex items-center">
                    <span className="w-3 h-3 bg-purple-600 rounded-full mr-2"></span>
                    Applicant Details
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Full Name</p>
                      <p className="text-sm text-purple-900 font-semibold mt-1">
                        {applicants.find((app) => app.applicantID === viewingApplication.applicantID)?.name || "—"}
                      </p>
                    </div>
                    <div className="border-t border-purple-200 pt-3">
                      <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">National ID</p>
                      <p className="text-sm text-purple-900 font-semibold mt-1">
                        {applicants.find((app) => app.applicantID === viewingApplication.applicantID)?.nationalID || "—"}
                      </p>
                    </div>
                    <div className="border-t border-purple-200 pt-3">
                      <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">ContactInfo</p>
                      <p className="text-sm text-purple-900 mt-1">
                        {applicants.find((app) => app.applicantID === viewingApplication.applicantID)?.contactInfo || "—"}
                      </p>
                    </div>
                    <div className="border-t border-purple-200 pt-3">
                      <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Date of Birth</p>
                      <p className="text-sm text-purple-900 mt-1">
                        {applicants.find((app) => app.applicantID === viewingApplication.applicantID)?.dob || "—"}
                      </p>
                    </div>
                    <div className="border-t border-purple-200 pt-3">
                      <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">Applicant ID</p>
                      <p className="text-sm text-purple-900 font-mono mt-1">{viewingApplication.applicantID || "—"}</p>
                    </div>
                  </div>
                </div>

                {/* Product Details Card */}
                <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-green-900 mb-4 flex items-center">
                    <span className="w-3 h-3 bg-green-600 rounded-full mr-2"></span>
                    Product Details
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Product Name</p>
                      <p className="text-sm text-green-900 font-semibold mt-1">{viewingProductDetail?.productName || viewingProductDetail?.name || viewingApplication.productName || "—"}</p>
                    </div>
                    <div className="border-t border-green-200 pt-3">
                      <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Product ID</p>
                      <p className="text-sm text-green-900 font-mono mt-1">{viewingApplication.productID || "—"}</p>
                    </div>
                    <div className="border-t border-green-200 pt-3">
                      <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Interest Rate</p>
                      <p className="text-xl font-bold text-green-900 mt-1">
                        {(viewingProductDetail?.interestRateAnnual ?? viewingProductDetail?.interestRate ?? viewingProductDetail?.interestRateAnnual) != null
                          ? `${viewingProductDetail?.interestRateAnnual ?? viewingProductDetail?.interestRate}%`
                          : "—"}
                      </p>
                    </div>
                    <div className="border-t border-green-200 pt-3">
                      <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Min Loan Amount</p>
                      <p className="text-sm text-green-900 mt-1">
                        ${((viewingProductDetail?.minAmount ?? viewingProductDetail?.minLoanAmount ?? viewingProductDetail?.minimumAmount) != null)
                          ? Number(viewingProductDetail?.minAmount ?? viewingProductDetail?.minLoanAmount ?? viewingProductDetail?.minimumAmount).toLocaleString()
                          : "—"}
                      </p>
                    </div>
                    <div className="border-t border-green-200 pt-3">
                      <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Max Loan Amount</p>
                      <p className="text-sm text-green-900 mt-1">
                        ${((viewingProductDetail?.maxAmount ?? viewingProductDetail?.maxLoanAmount ?? viewingProductDetail?.maximumAmount) != null)
                          ? Number(viewingProductDetail?.maxAmount ?? viewingProductDetail?.maxLoanAmount ?? viewingProductDetail?.maximumAmount).toLocaleString()
                          : "—"}
                      </p>
                    </div>
                    <div className="border-t border-green-200 pt-3">
                      <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Max Term (Months)</p>
                      <p className="text-sm text-green-900 font-semibold mt-1">
                        {viewingProductDetail?.maxTermMonths ?? viewingProductDetail?.maxTerm ?? viewingProductDetail?.maximumTermMonths ?? "—"}
                      </p>
                    </div>
                    {viewingProductDetail?.description && (
                      <div className="border-t border-green-200 pt-3">
                        <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Description</p>
                        <p className="text-sm text-green-900 mt-1">{viewingProductDetail.description}</p>
                      </div>
                    )}
                    {viewingProductDetail?.eligibilityNotes && (
                      <div className="border-t border-green-200 pt-3">
                        <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Eligibility Notes</p>
                        <p className="text-sm text-green-900 mt-1">{viewingProductDetail.eligibilityNotes}</p>
                      </div>
                    )}
                    {viewingProductDetail?.status && (
                      <div className="border-t border-green-200 pt-3">
                        <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Product Status</p>
                        <p className="text-sm text-green-900 font-semibold mt-1 capitalize">{viewingProductDetail.status}</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showKycViewModal} onOpenChange={(open) => {
          if (!open) {
            setShowKycViewModal(false);
            setViewingKycDetail(null);
            setViewingApplicantDetail(null);
            setKycViewError("");
          }
        }}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold">KYC Document Details</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto pr-2">
            {loadingKycView && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-800">Loading applicant details...</div>
            )}
            {kycViewError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">{kycViewError}</div>
            )}
            {viewingKycDetail && viewingApplicantDetail && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Applicant Information</h3>
                    <div className="space-y-3 text-sm text-gray-700">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Name</p>
                        <p className="mt-1 font-semibold text-gray-900">{viewingApplicantDetail.name || "—"}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Date of Birth</p>
                        <p className="mt-1 text-gray-900">{viewingApplicantDetail.dob || "—"}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">National ID</p>
                        <p className="mt-1 text-gray-900">{viewingApplicantDetail.nationalId || "—"}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Contact</p>
                        <p className="mt-1 text-gray-900">{viewingApplicantDetail.contactInfo || viewingApplicantDetail.email || viewingApplicantDetail.phone || "—"}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Address</p>
                        <p className="mt-1 text-gray-900">{viewingApplicantDetail.address || "—"}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Document Summary</h3>
                    <div className="space-y-3 text-sm text-gray-700">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Document ID</p>
                        <p className="mt-1 font-semibold text-gray-900">{viewingKycDetail.docID}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Document Type</p>
                        <p className="mt-1 text-gray-900">{viewingKycDetail.docType || "—"}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Status</p>
                        <p className="mt-1 text-gray-900">{viewingKycDetail.status || "—"}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Uploaded</p>
                        <p className="mt-1 text-gray-900">{viewingKycDetail.uploadedAt ? new Date(viewingKycDetail.uploadedAt).toLocaleDateString() : "—"}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showApplicationEditModal} onOpenChange={setShowApplicationEditModal}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Update Application</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateApplication} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">Applicant</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={appEditForm.applicantID}
                onChange={(e) => setAppEditForm({ ...appEditForm, applicantID: e.target.value })}
              >
                <option value="">Select Applicant</option>
                {applicants.map((a) => (
                  <option key={a.applicantID} value={a.applicantID}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">Product</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={appEditForm.productID}
                onChange={(e) => setAppEditForm({ ...appEditForm, productID: e.target.value })}
              >
                <option value="">Select Product</option>
                {products.map((p) => (
                  <option key={p.productID} value={p.productID}>
                    {p.productName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">Requested Amount</label>
              <input
                type="number"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={appEditForm.requestedAmount}
                onChange={(e) => setAppEditForm({ ...appEditForm, requestedAmount: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">Term (Months)</label>
              <input
                type="number"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={appEditForm.termMonths}
                onChange={(e) => setAppEditForm({ ...appEditForm, termMonths: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">Status</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={appEditForm.status}
                onChange={(e) => setAppEditForm({ ...appEditForm, status: e.target.value })}
              >
                <option value="draft">Draft</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="declined">Declined</option>
                <option value="referred">Referred</option>
                <option value="disbursed">Disbursed</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-base font-medium text-gray-700 mb-2">Purpose</label>
              <textarea
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={appEditForm.purpose}
                onChange={(e) => setAppEditForm({ ...appEditForm, purpose: e.target.value })}
                rows="3"
              />
            </div>
            <DialogFooter className="md:col-span-2">
              <button
                type="button"
                onClick={() => {
                  if (editingApplication) {
                    setAppEditForm({
                      applicantID: editingApplication.applicantID,
                      productID: editingApplication.productID,
                      requestedAmount: editingApplication.requestedAmount,
                      termMonths: editingApplication.termMonths,
                      purpose: editingApplication.purpose,
                      status: editingApplication.status
                    });
                  }
                }}
                className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg text-base hover:bg-gray-200 font-medium"
              >
                Reset
              </button>
              <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded-lg text-base hover:bg-blue-700 font-medium">
                Update
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* KYC Upload Dialog */}
      <Dialog open={showKycUploadModal} onOpenChange={setShowKycUploadModal}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Upload KYC Document</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUploadKyc} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">Applicant *</label>
              <select
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={kycUploadForm.applicantID}
                onChange={(e) => setKycUploadForm({ ...kycUploadForm, applicantID: e.target.value })}
              >
                <option value="">Select Applicant</option>
                {applicants.map((a) => (
                  <option key={a.applicantID} value={a.applicantID}>
                    {a.name} ({a.applicantID})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2">Document Type *</label>
              <select
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                value={kycUploadForm.docType}
                onChange={(e) => setKycUploadForm({ ...kycUploadForm, docType: e.target.value })}
              >
                <option value="">Select Document Type</option>
                <option value="ID">ID</option>
                <option value="ADDRESS">Address</option>
                <option value="INCOME">Income</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-base font-medium text-gray-700 mb-2">Upload Document *</label>
              <input
                required
                type="file"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                onChange={(e) => setKycUploadForm({ ...kycUploadForm, file: e.target.files?.[0] || null })}
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              />
              <p className="text-xs text-gray-500 mt-2">Supported formats: PDF, JPG, PNG, DOC, DOCX</p>
            </div>
            <DialogFooter className="md:col-span-2">
              <button
                type="button"
                onClick={() => {
                  setShowKycUploadModal(false);
                  setKycUploadForm({ applicantID: "", docType: "", file: null });
                }}
                className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg text-base hover:bg-gray-200 font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploadingKyc}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg text-base hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploadingKyc ? "Uploading..." : "Upload"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {showForm && tab === "applications" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Create New Application</h2>
          <form onSubmit={handleSaveApplication} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Applicant</label>
              <select
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={applicationForm.applicantID}
                onChange={(e) => setApplicationForm({ ...applicationForm, applicantID: e.target.value })}
              >
                <option value="">Select...</option>
                {applicants.map((a) => (
                  <option key={a.applicantID} value={a.applicantID}>
                    {a.name} ({a.applicantID})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
              <select
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={applicationForm.productID}
                onChange={(e) => setApplicationForm({ ...applicationForm, productID: e.target.value })}
              >
                <option value="">Select...</option>
                {products.map((p) => (
                  <option key={p.productID} value={p.productID}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Requested Amount</label>
              <input
                type="number"
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={applicationForm.requestedAmount}
                onChange={(e) => setApplicationForm({ ...applicationForm, requestedAmount: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Term (Months)</label>
              <input
                type="number"
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={applicationForm.termMonths}
                onChange={(e) => setApplicationForm({ ...applicationForm, termMonths: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Purpose</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={applicationForm.purpose}
                onChange={(e) => setApplicationForm({ ...applicationForm, purpose: e.target.value })}
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                Submit Application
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
            <div className="px-6 py-3 text-sm font-medium border-b-2 border-blue-500 text-blue-700">
              {tab === "applicants" && `Applicants (${filteredApplicants.length})`}
              {tab === "applications" && `Applications (${filteredApplications.length})`}
              {tab === "kyc" && `KYC Documents (${filteredKyc.length})`}
            </div>
          </nav>
        </div>

        <div className="p-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4">
            <div className="relative w-full lg:w-[32rem] flex-none">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                placeholder={`Search ${tab}...`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-1.5 text-base text-black placeholder:text-gray-500"
              />
            </div>
            <div className="flex items-center gap-2 lg:ml-auto">
              {tab === "applicants" && (
                <select
                  value={kycStatusFilterApplicants}
                  onChange={(e) => setKycStatusFilterApplicants(e.target.value)}
                  className="border border-gray-400 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="all">All KYC Status</option>
                  <option value="verified">Verified</option>
                  <option value="pending">Pending</option>
                </select>
              )}
              {tab === "applications" && (
                <select
                  value={applicationFilter}
                  onChange={(e) => setApplicationFilter(e.target.value)}
                  className="border border-gray-400  rounded-lg px-3 py-2 text-sm"
                >
                  <option value="all">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under review</option>
                  <option value="approved">Approved</option>
                  <option value="declined">Declined</option>
                  <option value="referred">Referred</option>
                  <option value="disbursed">Disbursed</option>
                </select>
              )}
              {tab === "kyc" && (
                <select
                  value={kycFilter}
                  onChange={(e) => setKycFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="all">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="rejected">Rejected</option>
                </select>
              )}
              <button
                onClick={() => {
                  if (tab === "applicants") {
                    exportToCsv("applicants", filteredApplicants.map((a) => ({
                      ApplicantID: a.applicantID,
                      Name: a.name,
                      DOB: a.dob,
                      NationalID: a.nationalID,
                      Address: a.address,
                      ContactInfo: a.contactInfo,
                      KYCStatus: a.kycStatus
                    })));
                  } else if (tab === "applications") {
                    exportToCsv("applications", filteredApplications.map((a) => ({
                      ApplicationID: a.applicationID,
                      ApplicantID: a.applicantID,
                      Product: a.productName,
                      Amount: a.requestedAmount,
                      Term: a.termMonths,
                      Purpose: a.purpose,
                      Status: a.status
                    })));
                  } else {
                    exportToCsv("kyc-documents", filteredKyc.map((d) => ({
                      DocID: d.docID,
                      ApplicantID: d.applicantID,
                      DocType: d.docType,
                      Status: d.status,
                      UploadedAt: d.uploadedAt
                    })));
                  }
                }}
                className="inline-flex items-center justify-center p-2 hover:bg-gray-100 rounded-lg"
              >
                <Download className="w-5 h-5" />
              </button>
            </div>
          </div>

          {tab === "applicants" && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-blue-600 text-white">
                    <tr>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Applicant ID</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Name</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Date of Birth</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">National ID</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">KYC Status</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Contact</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {applicantsPageData.map((a) => (
                      <tr key={a.applicantID} className="hover:bg-blue-50">
                        <td className="px-4 py-3 font-medium text-gray-900">{a.applicantID}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">{a.name}</td>
                        <td className="px-4 py-3 text-gray-700">{a.dob ? new Date(a.dob).toLocaleDateString("en-GB") : ""}</td>
                        <td className="px-4 py-3 text-gray-700">{a.nationalID}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${kycBadge[a.kycStatus?.toLowerCase()] || "bg-gray-100 text-gray-700"}`}>
                            {a.kycStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-700">{a.contactInfo}</td>
                        <td className="px-4 py-3">
                          <div className="relative inline-flex justify-end">
                            <button
                              onClick={() => setOpenApplicantActionId((curr) => curr === a.applicantID ? null : a.applicantID)}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                              title="Actions"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {openApplicantActionId === a.applicantID && (
                              <div className="absolute right-0 z-20 mt-1 w-32 rounded-xl border border-gray-200 bg-white shadow-lg">
                                <button
                                  onClick={() => {
                                    setEditingApplicantId(a.applicantID);
                                    const originalData = {
                                      name: a.name,
                                      dob: a.dob || a.dateOfBirth || "",
                                      nationalID: a.nationalID,
                                      address: a.address,
                                      contactInfo: a.contactInfo || "",
                                      email: a.email || "",
                                      phone: a.phone || ""
                                    };
                                    setOriginalApplicantData(originalData);
                                    setApplicantForm(originalData);
                                    setShowUpdateModal(true);
                                    setOpenApplicantActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  Update
                                </button>
                                <button
                                  onClick={() => {
                                    handleDeleteApplicant(a.applicantID);
                                    setOpenApplicantActionId(null);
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

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Page {pageApplicants} / {totalApplicantsPages}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPageApplicants((p) => Math.max(1, p - 1))}
                    disabled={pageApplicants <= 1}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPageApplicants((p) => Math.min(totalApplicantsPages, p + 1))}
                    disabled={pageApplicants >= totalApplicantsPages}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === "applications" && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-blue-600 text-white">
                    <tr>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Application ID</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Applicant</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Product</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Amount</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Status</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {applicationsPageData.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                          No applications found
                        </td>
                      </tr>
                    ) : (
                      applicationsPageData.map((a) => (
                        <tr key={a.applicationID} className="hover:bg-blue-50">
                          <td className="px-4 py-3 font-medium text-gray-900">{a.applicationID}</td>
                          <td className="px-4 py-3 text-gray-700">
                            {applicants.find((app) => app.applicantID === a.applicantID)?.name || a.applicantID}
                          </td>
                          <td className="px-4 py-3 text-gray-700">{a.productName || "—"}</td>
                          <td className="px-4 py-3 text-gray-700">${a.requestedAmount?.toLocaleString()}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${appBadge[a.status?.toLowerCase()] || "bg-gray-100 text-gray-700"}`}>
                              {a.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="relative inline-flex justify-end">
                              <button
                                onClick={() => setOpenAppActionId((curr) => curr === a.applicationID ? null : a.applicationID)}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                                title="Actions"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>
                              {openAppActionId === a.applicationID && (
                                <div className="absolute right-0 z-20 mt-1 w-32 rounded-xl border border-gray-200 bg-white shadow-lg">
                                  <button
                                    onClick={() => {
                                      handleViewApplication(a);
                                      setOpenAppActionId(null);
                                    }}
                                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                                  >
                                    View
                                  </button>
                                  <button
                                    onClick={() => {
                                      handleEditApplication(a);
                                      setOpenAppActionId(null);
                                    }}
                                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                                  >
                                    Update
                                  </button>
                                  <button
                                    onClick={() => {
                                      handleDeleteApplication(a.applicationID);
                                      setOpenAppActionId(null);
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
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Page {pageApplications} / {totalApplicationsPages}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPageApplications((p) => Math.max(1, p - 1))}
                    disabled={pageApplications <= 1}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPageApplications((p) => Math.min(totalApplicationsPages, p + 1))}
                    disabled={pageApplications >= totalApplicationsPages}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === "kyc" && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-blue-600 text-white">
                    <tr>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Doc ID</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Applicant</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Doc Type</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Status</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Uploaded</th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {kycPageData.map((d) => (
                      <tr key={d.docID} className="hover:bg-blue-50">
                        <td className="px-4 py-3 font-medium text-gray-900">{d.docID}</td>
                        <td className="px-4 py-3 text-gray-700">
                          {applicants.find((a) => a.applicantID === d.applicantID)?.name || d.applicantID}
                        </td>
                        <td className="px-4 py-3 text-gray-700">{d.docType}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${kycBadge[d.status] || "bg-gray-100 text-gray-700"}`}>
                            {d.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          {d.uploadedAt ? new Date(d.uploadedAt).toLocaleDateString() : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="relative inline-flex justify-end">
                            <button
                              onClick={() => setOpenKycActionId((curr) => curr === d.docID ? null : d.docID)}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                              title="Actions"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {openKycActionId === d.docID && (
                              <div className="absolute right-0 z-20 mt-1 w-32 rounded-xl border border-gray-200 bg-white shadow-lg">
                                <button
                                  onClick={() => {
                                    setOpenKycActionId(null);
                                    handleViewKycDocument(d);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  View
                                </button>
                                <button
                                  onClick={() => {
                                    handleVerifyKyc(d.docID, "verified");
                                    setOpenKycActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-green-700 hover:bg-green-50 hover:text-green-900"
                                >
                                  Verify
                                </button>
                                <button
                                  onClick={() => {
                                    handleVerifyKyc(d.docID, "rejected");
                                    setOpenKycActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-100"
                                >
                                  Reject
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
                  Page {pageKyc} / {totalKycPages}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPageKyc((p) => Math.max(1, p - 1))}
                    disabled={pageKyc <= 1}
                    className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPageKyc((p) => Math.min(totalKycPages, p + 1))}
                    disabled={pageKyc >= totalKycPages}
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
export {
  Module42ApplicantV2
};
