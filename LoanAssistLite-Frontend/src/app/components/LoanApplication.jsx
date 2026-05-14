import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  FileText,
  Upload,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  LogOut
} from "lucide-react";
import { getSession, logout } from "../auth";
import { 
  createApplicantViaAPI,
  createApplicationViaAPI,
  uploadKYCDocumentViaAPI,
  fetchAllApplicantsFromAPI,
  deleteApplicantViaAPI,
  deleteApplicationViaAPI
} from "../services/module42-applicant-api.service";
import { fetchAllProductsFromApi } from "../services/module43-products-api.service";

const PURPOSE_OPTIONS = [
  "Business Expansion",
  "Home Improvement",
  "Medical Expenses",
  "Education",
  "Debt Consolidation",
  "Agriculture",
  "Vehicle Purchase",
  "Other"
];

const EMAIL_REGEX = /\S+@\S+\.\S+/;
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

const isValidEmail = (email) => EMAIL_REGEX.test(String(email || "").trim());
const isValidPhone = (phone) => PHONE_REGEX.test(String(phone || "").trim());

function LoanApplication() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [formData, setFormData] = useState({
    // Applicant Information (user input)
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    ssn: "",
    address: "",
    // Product Information (user input)
    productId: "",
    productName: "",
    productType: "",
    interestRateAnnual: "",
    minAmount: "",
    maxAmount: "",
    allowedTermMonths: "",
    description: "",
    // Loan Information
    loanAmount: "",
    loanPurpose: "",
    repaymentTerm: "12",
    collateral: "",
    // Documents
    documents: {
      idProof: null,
      addressProof: null,
      incomeProof: null
    }
  });
  const [createdApplicantId, setCreatedApplicantId] = useState(null);
  const [createdApplicationId, setCreatedApplicationId] = useState(null);
  const [kycFile, setKycFile] = useState(null);
  const [kycDocType, setKycDocType] = useState("id");

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    async function loadProducts() {
      setProductsLoading(true);
      try {
        const productList = await fetchAllProductsFromApi();
        setProducts(productList);
      } catch (err) {
        console.error("Unable to load products:", err);
        setProducts([]);
      } finally {
        setProductsLoading(false);
      }
    }

    loadProducts();
  }, []);

  const handleProductSelect = (product) => {
    const allowedTermMonths = product.allowedTermMonths ?? product.maxTermMonths ?? "";
    const productId = product.productId ?? product.productID ?? product.id ?? "";
    setSelectedProduct({ ...product, productId });
    setFormData((prev) => ({
      ...prev,
      productId,
      productName: product.productName ?? product.name ?? "",
      productType: product.productType ?? "",
      interestRateAnnual: product.interestRate ?? product.interestRateAnnual ?? "",
      minAmount: product.minAmount ?? "",
      maxAmount: product.maxAmount ?? "",
      allowedTermMonths,
      description: product.description ?? "",
      repaymentTerm: String(
        prev.repaymentTerm && Number(prev.repaymentTerm) <= Number(allowedTermMonths || 0)
          ? prev.repaymentTerm
          : Math.min(12, Number(allowedTermMonths) || 12)
      )
    }));
  };

  const handleDocumentChange = (docKey) => (e) => {
    const file = e.target.files?.[0] ?? null;
    setFormData({
      ...formData,
      documents: {
        ...formData.documents,
        [docKey]: file
      }
    });
  };

  const handleKycFileChange = (e) => {
    const file = e.target.files?.[0] ?? null;
    setKycFile(file);
  };

  const handleApplicationCreate = async () => {
    setLoading(true);
    setError(null);

    const session = getSession();
    if (!session || session.role !== "applicant") {
      alert("Only applicants can submit applications");
      setLoading(false);
      return;
    }

    let newApplicantId = null;
    let newApplicationId = null;

    try {
      if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.dateOfBirth || !formData.ssn.trim() || !formData.address.trim()) {
        throw new Error("All applicant fields are required.");
      }

      if (!isValidEmail(formData.email)) {
        throw new Error("Email address is invalid.");
      }

      if (!isValidPhone(formData.phone)) {
        throw new Error("Phone number is invalid.");
      }

      if (!selectedProduct || !selectedProduct.productId) {
        throw new Error("Please select a product before submitting the application.");
      }

      const requestedAmount = Number(formData.loanAmount);
      const termMonths = Number(formData.repaymentTerm);
      const minimum = Number(selectedProduct.minAmount ?? 0);
      const maximum = Number(selectedProduct.maxAmount ?? 0);
      const allowedTermMonths = Number(selectedProduct.allowedTermMonths ?? selectedProduct.maxTermMonths ?? 0);

      if (Number.isNaN(requestedAmount) || requestedAmount < minimum || requestedAmount > maximum) {
        throw new Error(`Requested amount must be between ${minimum} and ${maximum}.`);
      }

      if (Number.isNaN(termMonths) || termMonths < 1 || (allowedTermMonths > 0 && termMonths > allowedTermMonths)) {
        throw new Error(`Term must be between 1 and ${allowedTermMonths} months for the selected product.`);
      }

      if (!formData.loanPurpose) {
        throw new Error("Please select a valid loan purpose.");
      }

      const existingApplicants = await fetchAllApplicantsFromAPI();
      const duplicateNationalId = existingApplicants.some((applicant) => String(applicant.nationalId ?? applicant.nationalID ?? "").trim() === String(formData.ssn).trim());
      if (duplicateNationalId) {
        throw new Error("An applicant with this national ID already exists.");
      }

      const applicantPayload = {
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        dob: formData.dateOfBirth,
        nationalId: formData.ssn,
        address: formData.address,
        contactInfo: {
          email: formData.email,
          phone: formData.phone
        },
        kycStatus: "PENDING"
      };

      const createdApplicant = await createApplicantViaAPI(applicantPayload);
      newApplicantId = createdApplicant?.applicantId ?? createdApplicant?.id ?? null;
      if (!newApplicantId) {
        throw new Error("Failed to create applicant record.");
      }

      const applicationPayload = {
        applicantId: newApplicantId,
        productId: Number(selectedProduct.productId),
        requestedAmount,
        termMonths,
        purpose: formData.loanPurpose,
        status: "pending"
      };

      const createdApp = await createApplicationViaAPI(applicationPayload);
      newApplicationId = createdApp?.applicationId ?? createdApp?.id ?? null;
      if (!newApplicationId) {
        throw new Error("Failed to create application record.");
      }

      setCreatedApplicantId(newApplicantId);
      setCreatedApplicationId(newApplicationId);
      setStep(5);
      setError(null);
      alert(`Application submitted successfully. Please upload one KYC document to complete verification.`);
    } catch (err) {
      console.error("Error submitting application:", err);
      setError(`Failed to submit application: ${err.message}`);

      if (newApplicationId) {
        try {
          await deleteApplicationViaAPI(newApplicationId);
        } catch (cleanupError) {
          console.warn("Cleanup failed for application:", cleanupError);
        }
      }

      if (newApplicantId) {
        try {
          await deleteApplicantViaAPI(newApplicantId);
        } catch (cleanupError) {
          console.warn("Cleanup failed for applicant:", cleanupError);
        }
      }

      alert("Application submission failed. Please review the errors and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const session = getSession();
    if (!session || session.role !== "applicant") {
      alert("Only applicants can submit applications");
      setLoading(false);
      return;
    }

    if (!createdApplicantId || !createdApplicationId) {
      setError("Application creation must be completed before uploading KYC document.");
      setLoading(false);
      return;
    }

    if (!kycFile) {
      setError("Please select one KYC document to upload.");
      setLoading(false);
      return;
    }

    try {
      const docPayload = {
        applicantId: createdApplicantId,
        applicationId: createdApplicationId,
        docType: kycDocType,
        fileURI: kycFile.name,
        status: "uploaded"
      };

      await uploadKYCDocumentViaAPI(docPayload);
      alert("KYC document uploaded successfully. Your application is now pending verification.");
      navigate("/applicant");
    } catch (err) {
      console.error("Error uploading KYC document:", err);
      setError(`Unable to upload KYC document: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (step === 2 && !selectedProduct) {
      setError("Please select a product before continuing.");
      return;
    }
    if (step === 3 && !formData.loanPurpose) {
      setError("Please select a loan purpose before continuing.");
      return;
    }
    setError(null);
    setStep(step + 1);
  };

  const prevStep = () => {
    setError(null);
    setStep(step - 1);
  };
  const handleSignOut = () => {
    logout();
    navigate("/login");
  };
  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="mb-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <button
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">New Loan Application</h1>
        <p className="text-gray-600 mt-1">Complete all steps to submit your loan application</p>
      </div>
      <div className="bg-blue-50 rounded-xl shadow-sm border border-blue-100">
      <div className="p-6 mb-4">
        <div className="flex items-center justify-between">
          {["Applicant Details", "Product Selection", "Application Details", "Review & Submit", "KYC Document"].map((label, index) => {
            const stepNumber = index + 1;
            const isActive = step === stepNumber;
            const isCompleted = step > stepNumber;
            return (
              <div key={stepNumber} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                      isCompleted
                        ? "bg-green-500 text-white"
                        : isActive
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {isCompleted ? <CheckCircle className="w-5 h-5" /> : stepNumber}
                  </div>
                  <span
                    className={`text-xs mt-2 ${
                      isActive
                        ? "text-blue-600 font-medium"
                        : "text-gray-600"
                    }`}
                  >
                    {label}
                  </span>
                </div>
                {stepNumber < 4 && (
                  <div
                    className={`flex-1 h-1 mx-2 ${
                      isCompleted ? "bg-green-500" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg shadow-sm p-6 border border-gray-100 overflow-y-auto max-h-[60vh] show-scrollbar"
      >
        {error && (
          <div className="mb-4 text-sm text-red-600">{error}</div>
        )}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Applicant Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <User className="w-4 h-4 inline mr-2" />
                  First Name *
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Mail className="w-4 h-4 inline mr-2" />
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4 inline mr-2" />
                  Phone *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  Date of Birth *
                </label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">SSN *</label>
                <input
                  type="text"
                  name="ssn"
                  value={formData.ssn}
                  onChange={handleInputChange}
                  placeholder="XXX-XX-XXXX"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-2" />
                  Address *
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Product Selection</h2>
            {productsLoading ? (
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 text-gray-600">
                Loading available products...
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-xl border border-yellow-300 bg-yellow-50 p-6 text-yellow-800">
                No products are available right now. Please check back later.
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {products.map((product) => {
                    const productId = product.productId ?? product.id;
                    const isSelected = selectedProduct?.productId === productId;
                    return (
                      <button
                        key={productId}
                        type="button"
                        onClick={() => handleProductSelect(product)}
                        className={`w-full text-left rounded-xl border p-4 transition ${
                          isSelected
                            ? "border-blue-600 bg-blue-50 shadow-sm"
                            : "border-gray-200 bg-white hover:border-blue-300"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              {product.productName ?? product.name}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {product.productType || "Product"}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-500">Rate</p>
                            <p className="text-lg font-semibold text-blue-700">
                              {(product.interestRate ?? product.interestRateAnnual) ?? "n/a"}%
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 text-sm text-gray-600 space-y-1">
                          <p>
                            <span className="font-medium">Amount:</span> {product.minAmount} - {product.maxAmount}
                          </p>
                          <p>
                            <span className="font-medium">Term:</span> up to {product.allowedTermMonths ?? product.maxTermMonths ?? "n/a"} months
                          </p>
                          {product.description && (
                            <p className="pt-2 text-xs text-gray-500">{product.description}</p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedProduct && (
                  <div className="border border-blue-200 bg-blue-50 rounded-xl p-5">
                    <h3 className="text-lg font-semibold text-blue-900 mb-3">Selected Product</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                      <div>
                        <p className="font-medium text-gray-900">Name</p>
                        <p>{selectedProduct.productName ?? selectedProduct.name}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Type</p>
                        <p>{selectedProduct.productType || "N/A"}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Interest Rate</p>
                        <p>{(selectedProduct.interestRate ?? selectedProduct.interestRateAnnual) ?? "N/A"}%</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Amount Range</p>
                        <p>{selectedProduct.minAmount} - {selectedProduct.maxAmount}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Allowed Term</p>
                        <p>{selectedProduct.allowedTermMonths ?? selectedProduct.maxTermMonths ?? "N/A"} months</p>
                      </div>
                      <div className="md:col-span-2">
                        <p className="font-medium text-gray-900">Description</p>
                        <p>{selectedProduct.description || "No description available."}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Loan Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <DollarSign className="w-4 h-4 inline mr-2" />
                  Loan Amount Requested *
                </label>
                <input
                  type="number"
                  name="loanAmount"
                  value={formData.loanAmount}
                  onChange={handleInputChange}
                  placeholder="0.00"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Repayment Term (Months) *
                </label>
                <select
                  name="repaymentTerm"
                  value={formData.repaymentTerm}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  {( [6, 12, 18, 24, 36].filter((month) => month <= Number(selectedProduct?.allowedTermMonths ?? selectedProduct?.maxTermMonths ?? 36)) ).map((month) => (
                    <option key={month} value={String(month)}>{month} Months</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="w-4 h-4 inline mr-2" />
                Loan Purpose *
              </label>
              <select
                name="loanPurpose"
                value={formData.loanPurpose}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select a purpose</option>
                {PURPOSE_OPTIONS.map((purpose) => (
                  <option key={purpose} value={purpose}>{purpose}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Collateral (if any)
              </label>
              <textarea
                name="collateral"
                value={formData.collateral}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe any assets you're offering as collateral..."
              />
            </div>
          </div>
        )}
        {step === 4 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Review & Submit</h2>
            <div className="grid grid-cols-1 gap-6">
              <div className="rounded-xl border border-gray-200 p-6 bg-gray-50">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Application Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                  <div>
                    <p className="font-medium text-gray-900">Applicant Name</p>
                    <p>{`${formData.firstName} ${formData.lastName}`.trim()}</p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Email</p>
                    <p>{formData.email}</p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Phone</p>
                    <p>{formData.phone}</p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Loan Amount</p>
                    <p>${Number(formData.loanAmount).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Repayment Term</p>
                    <p>{formData.repaymentTerm} months</p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Purpose</p>
                    <p>{formData.loanPurpose}</p>
                  </div>
                </div>
              </div>
              {selectedProduct && (
                <div className="rounded-xl border border-gray-200 p-6 bg-white">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Selected Product</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                    <div>
                      <p className="font-medium text-gray-900">Name</p>
                      <p>{selectedProduct.productName ?? selectedProduct.name}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Type</p>
                      <p>{selectedProduct.productType || "N/A"}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Interest Rate</p>
                      <p>{(selectedProduct.interestRate ?? selectedProduct.interestRateAnnual) ?? "N/A"}%</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Amount Range</p>
                      <p>{selectedProduct.minAmount} - {selectedProduct.maxAmount}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Allowed Term</p>
                      <p>{selectedProduct.allowedTermMonths ?? selectedProduct.maxTermMonths ?? "N/A"} months</p>
                    </div>
                  </div>
                </div>
              )}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  After you submit the application, you will be prompted to upload one KYC document. The application can be created now and the KYC document can be submitted immediately afterward.
                </p>
              </div>
            </div>
          </div>
        )}
        {step === 5 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">KYC Document Submission</h2>
            <div className="grid grid-cols-1 gap-6">
              <div className="rounded-xl border border-gray-200 p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Document Type *
                </label>
                <select
                  value={kycDocType}
                  onChange={(e) => setKycDocType(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="id">ID Proof</option>
                  <option value="address">Address Proof</option>
                  <option value="income">Income Proof</option>
                </select>
              </div>
              <div className="rounded-xl border border-gray-200 p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Choose one document *
                </label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleKycFileChange}
                  className="w-full"
                />
                {kycFile && (
                  <p className="mt-3 text-sm text-gray-600">Selected: {kycFile.name}</p>
                )}
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  Only one KYC document is required at this stage. After uploading, your application will move to verification.
                </p>
              </div>
            </div>
          </div>
        )}
        <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={prevStep}
            disabled={step === 1}
            className="flex items-center gap-2 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-5 h-5" />
            Previous
          </button>
          {step < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Next
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : step === 4 ? (
            <button
              type="button"
              onClick={handleApplicationCreate}
              className="flex items-center gap-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
            >
              <CheckCircle className="w-5 h-5" />
              Submit Application
            </button>
          ) : (
            <button
              type="submit"
              className="flex items-center gap-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
            >
              <CheckCircle className="w-5 h-5" />
              Upload KYC Document
            </button>
          )}
        </div>
      </form>
      </div>
    </div>
  );
}

export { LoanApplication };


