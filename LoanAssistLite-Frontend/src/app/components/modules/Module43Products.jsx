import { useState, useEffect } from "react";
import { useLocation } from "react-router";
import { Plus, Edit, Trash2, Search, ChevronLeft, ChevronRight, MoreVertical, ArrowLeft } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../ui/dialog";
import {
  fetchAllProductsFromApi,
  createProductInApi,
  updateProductInApi,
  updateProductStatusInApi,
  deleteProductInApi,
  fetchAllPricingVersionsFromApi,
  createPricingVersionInApi,
  updatePricingVersionInApi,
  deletePricingVersionInApi
} from "../../services/module43-products-api.service";
function Field({ label, value }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-base font-bold text-gray-700">{label}</span>
      <span className="text-lg font-normal text-gray-900 break-all">{value ?? "N/A"}</span>
    </div>
  );
} // Reusable component for displaying a label and value pair in a consistent style.

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="bg-blue-600 px-6 py-4"> 
        <h2 className="text-lg font-bold text-white">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

const PAGE_SIZE = 10;

const statusBadge = {
  ACTIVE: "bg-green-100 text-green-700 border border-green-200",
  INACTIVE: "bg-gray-100 text-gray-700 border border-gray-200",
  ARCHIVED: "bg-red-100 text-red-700 border border-red-200"
};

const blankProduct = { name: "", minAmount: "", maxAmount: "", maxTermMonths: "", interestRateAnnual: "", interestMethod: "reducing_balance", feeStructureJSON: '{"originationFee":2}', eligibilityNotes: "", gracePeriodDays: "7", status: "ACTIVE" };

const NAME_PATTERN = /^[A-Za-z ]+$/;
const INTEREST_METHOD_OPTIONS = ["flat", "reducing_balance", "simple"];
const STATUS_OPTIONS = ["active", "inactive", "archived"];

function validateProductForm(values) {
  const errors = {};
  const trimmedName = String(values.name ?? "").trim();
  if (!trimmedName) {
    errors.name = "Product name is required.";
  } else if (!NAME_PATTERN.test(trimmedName)) {
    errors.name = "Product name must contain only letters and spaces.";
  }

  const minAmount = Number(values.minAmount);
  if (String(values.minAmount).trim() === "") {
    errors.minAmount = "Min Amount is required.";
  } else if (Number.isNaN(minAmount) || minAmount <= 0) {
    errors.minAmount = "Min Amount must be a positive number.";
  }

  const maxAmount = Number(values.maxAmount);
  if (String(values.maxAmount).trim() === "") {
    errors.maxAmount = "Max Amount is required.";
  } else if (Number.isNaN(maxAmount) || maxAmount <= 0) {
    errors.maxAmount = "Max Amount must be a positive number.";
  } else if (!errors.minAmount && maxAmount < minAmount) {
    errors.maxAmount = "Max Amount must be greater than or equal to Min Amount.";
  }

  const maxTerm = Number(values.maxTermMonths);
  if (String(values.maxTermMonths).trim() === "") {
    errors.maxTermMonths = "Max Term is required.";
  } else if (Number.isNaN(maxTerm) || !Number.isInteger(maxTerm) || maxTerm <= 0) {
    errors.maxTermMonths = "Max Term must be a positive whole number.";
  }

  const interestRate = Number(values.interestRateAnnual);
  if (String(values.interestRateAnnual).trim() === "") {
    errors.interestRateAnnual = "Annual Rate is required.";
  } else if (Number.isNaN(interestRate) || interestRate <= 0 || interestRate > 100) {
    errors.interestRateAnnual = "Annual Rate must be a number between 0 and 100.";
  }

  if (!INTEREST_METHOD_OPTIONS.includes(values.interestMethod)) {
    errors.interestMethod = "Interest Method is required.";
  }

  const graceValue = String(values.gracePeriodDays).trim();
  if (graceValue !== "") {
    const gracePeriodDays = Number(graceValue);
    if (Number.isNaN(gracePeriodDays) || !Number.isInteger(gracePeriodDays) || gracePeriodDays < 0) {
      errors.gracePeriodDays = "Grace Period must be a non-negative whole number.";
    }
  }

  if (!STATUS_OPTIONS.includes(values.status)) {
    errors.status = "Product status is required.";
  }

  const notesValue = String(values.eligibilityNotes ?? "").trim();
  if (notesValue.length > 250) {
    errors.eligibilityNotes = "Eligibility Notes cannot exceed 250 characters.";
  } else if (/[<>]/.test(notesValue)) {
    errors.eligibilityNotes = "Eligibility Notes contain invalid characters.";
  }

  return errors;
}

function normalizeProduct(p) {
  return {
    productID: p.productID ?? p.productId,
    name: p.name,
    minAmount: Number(p.minAmount ?? 0),
    maxAmount: Number(p.maxAmount ?? 0),
    maxTermMonths: Number(p.maxTermMonths ?? 0),
    interestRateAnnual: Number(p.interestRateAnnual ?? 0),
    interestMethod: p.interestMethod ?? "reducing_balance",
    feeStructureJSON: p.feeStructureJSON ?? "{}",
    eligibilityNotes: p.eligibilityNotes ?? "",
    gracePeriodDays: Number(p.gracePeriodDays ?? 0),
    status: String(p.status ?? "inactive").toLowerCase()
  };
}
function normalizePricing(pv) {
  // Handle nested PricingResponseDTO structure from backend
  const pricing = pv.pricing || pv;
  return {
    pricingID: pricing.pricingID ?? pricing.pricingId,
    productID: pricing.productID ?? pricing.productId,
    effectiveFrom: pricing.effectiveFrom,
    effectiveTo: pricing.effectiveTo,
    interestRateAnnual: Number(pricing.interestRateAnnual ?? 0),
    feesJSON: pricing.feesJSON ?? "{}"
  };
}
function Module43Products() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const tabParam = params.get("tab") || "products";
  const [tab, setTab] = useState(tabParam);
  const [products, setProducts] = useState([]);
  const [pricing, setPricing] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [form, setForm] = useState(blankProduct);
  const [pvForm, setPvForm] = useState({ productID: "", effectiveFrom: "", effectiveTo: "", interestRateAnnual: "", feesJSON: "{}" });
  const [pricingEditForm, setPricingEditForm] = useState({ pricingID: "", productID: "", effectiveFrom: "", effectiveTo: "", interestRateAnnual: "", feesJSON: "{}" });
  const [editingPricing, setEditingPricing] = useState(null);
  const [showPricingEditModal, setShowPricingEditModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [pagePricing, setPagePricing] = useState(1);
  const [viewingPricing, setViewingPricing] = useState(null);
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [openPricingActionId, setOpenPricingActionId] = useState(null);
  const formErrors = validateProductForm(form);
  const isFormValid = Object.keys(formErrors).length === 0;
  const normalizedSearch = searchTerm.trim().toLowerCase();
  
  const filteredProducts = products.filter((p) => {
    const matchesSearch = !normalizedSearch || [p.name, p.productID].some((v) => 
    String(v ?? "").toLowerCase().includes(normalizedSearch));
    const matchesStatus = statusFilter === "all" || p.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  const numericSearch = normalizedSearch && !Number.isNaN(Number(normalizedSearch)) ? Number(normalizedSearch) : null;
  const filteredPricing = normalizedSearch ? pricing.filter((pv) => {
    const prod = products.find((p) => p.productID === pv.productID);
    const matchesText = [String(pv.pricingID), String(pv.productID), pv.effectiveFrom, pv.effectiveTo, String(pv.interestRateAnnual), prod?.name].some((v) => String(v ?? "").toLowerCase().includes(normalizedSearch));
    const matchesNumeric = numericSearch !== null && (pv.pricingID === numericSearch || pv.productID === numericSearch);
    return matchesText || matchesNumeric;
  }) : pricing;
  
  const pricingPageData = filteredPricing.slice((pagePricing - 1) * PAGE_SIZE, pagePricing * PAGE_SIZE);
  
  const totalPricingPages = Math.max(1, Math.ceil(filteredPricing.length / PAGE_SIZE));
  
  useEffect(() => { // Sync tab state with URL query parameter for better navigation and bookmarking.
    const allowedTabs = ["products", "pricing"];
    setTab(allowedTabs.includes(tabParam) ? tabParam : "products");
  }, [tabParam]);
  
  useEffect(() => { // Initial data load on component mount, with error handling to catch and display any issues during fetch.
      refresh().catch((e) => {
        console.error("Failed to load data on mount:", e);
      });
  }, []);
  
  // Reset to first page of pricing when search term or status filter changes, to ensure users see relevant results immediately.
  useEffect(() => { 
    setPagePricing(1);
  }, [searchTerm, tab]);
    async function refresh() { // REFRESH function to reload products and pricing data from the API, 
      setLoading(true); 
      setError("");
      try {
        const [productList, pricingList] = await Promise.all([
          fetchAllProductsFromApi(),
          fetchAllPricingVersionsFromApi()
        ]);
        setProducts(productList.map(normalizeProduct));
        setPricing(pricingList.map(normalizePricing));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unable to load product data.");
      } finally {
        setLoading(false);
      }
  }
  // Handler functions for saving products and pricing versions, which call the respective API functions and handle success/error states accordingly.
    async function handleSaveProduct(e) {
    e.preventDefault();
    const errors = validateProductForm(form);
    if (Object.keys(errors).length > 0) {
      setError("Please fix the validation errors before saving.");
      return;
    }
    const data = {
      name: form.name,
      minAmount: Number(form.minAmount),
      maxAmount: Number(form.maxAmount),
      maxTermMonths: Number(form.maxTermMonths),
      interestRateAnnual: Number(form.interestRateAnnual),
      interestMethod: form.interestMethod,
      feeStructureJSON: form.feeStructureJSON,
      eligibilityNotes: form.eligibilityNotes,
      gracePeriodDays: Number(form.gracePeriodDays),
      status: form.status
    };
    try {
      setError("");
      if (editing) {
        await updateProductInApi(editing.productID, data);
      } else {
        await createProductInApi(data);
      }
      setShowForm(false);
      setEditing(null);
      setForm(blankProduct);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save product.");
    }
  }
  // Handler for saving a new pricing version, which validates the input and calls the API to create the pricing version, then refreshes the data to show the new version in the list.
  async function handleSavePricing(e) {
    e.preventDefault(); // 
    try {
      setError(""); 
      await createPricingVersionInApi({ productID: pvForm.productID, effectiveFrom: pvForm.effectiveFrom, effectiveTo: pvForm.effectiveTo || null, interestRateAnnual: Number(pvForm.interestRateAnnual), feesJSON: pvForm.feesJSON });
      setPvForm({ productID: "", effectiveFrom: "", effectiveTo: "", interestRateAnnual: "", feesJSON: "{}" });
      setShowForm(false);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save pricing version.");
    }
  }
  function openEdit(p) {
    setEditing(p);
    setForm({ name: p.name, minAmount: String(p.minAmount), maxAmount: String(p.maxAmount), maxTermMonths: String(p.maxTermMonths), interestRateAnnual: String(p.interestRateAnnual), interestMethod: p.interestMethod ?? "reducing_balance", feeStructureJSON: p.feeStructureJSON, eligibilityNotes: p.eligibilityNotes, gracePeriodDays: String(p.gracePeriodDays ?? 0), status: p.status });
    setShowForm(true);
  }
  function openViewPricing(pv) {
    setViewingPricing(pv);
    setShowPricingModal(true);
  }
  function openEditPricing(pv) {
    setEditingPricing(pv);
    setPricingEditForm({
      pricingID: pv.pricingID,
      productID: pv.productID,
      effectiveFrom: pv.effectiveFrom,
      effectiveTo: pv.effectiveTo ?? "",
      interestRateAnnual: String(pv.interestRateAnnual),
      feesJSON: pv.feesJSON ?? "{}"
    });
    setShowPricingEditModal(true);
  }
  async function handleUpdatePricing(e) {
    e.preventDefault();
    if (!editingPricing) return;
    try {
      setError("");
      await updatePricingVersionInApi(editingPricing.pricingID, {
        productID: pricingEditForm.productID,
        effectiveFrom: pricingEditForm.effectiveFrom,
        effectiveTo: pricingEditForm.effectiveTo || null,
        interestRateAnnual: Number(pricingEditForm.interestRateAnnual),
        feesJSON: pricingEditForm.feesJSON
      });
      setShowPricingEditModal(false);
      setEditingPricing(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update pricing version.");
    }
  }
  async function handleDeletePricing(pricingID) {
    try {
      setError("");
      await deletePricingVersionInApi(pricingID);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to delete pricing version.");
    }
  }

  if (showPricingModal && viewingPricing) {
    const prod = products.find((p) => p.productID === viewingPricing.productID);
    const fmtAmount = (v) => v != null ? `$${Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "N/A";
    return (
      <div className="p-4 md:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowPricingModal(false)}
            className="text-blue-600 hover:underline text-base font-semibold flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" /> Pricing Versions
          </button>
          <span className="text-gray-400">/</span>
          <span className="text-xl font-bold text-gray-800">Pricing #{viewingPricing.pricingID}</span>
        </div>

        <Section title="💰 Pricing Version Details">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Field label="Pricing ID" value={viewingPricing.pricingID} />
            <Field label="Product ID" value={viewingPricing.productID} />
            <Field label="Interest Rate" value={viewingPricing.interestRateAnnual != null ? `${viewingPricing.interestRateAnnual}%` : "N/A"} />
            <Field label="Effective From" value={viewingPricing.effectiveFrom} />
            <Field label="Effective To" value={viewingPricing.effectiveTo ?? "Current"} />
            <Field label="Fees (JSON)" value={viewingPricing.feesJSON} />
          </div>
        </Section>

        <Section title="📦 Product Details">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Field label="Product ID" value={prod?.productID} />
            <Field label="Product Name" value={prod?.name} />
            <Field label="Min Amount" value={fmtAmount(prod?.minAmount)} />
            <Field label="Max Amount" value={fmtAmount(prod?.maxAmount)} />
            <Field label="Max Term" value={prod?.maxTermMonths ? `${prod.maxTermMonths} months` : "N/A"} />
            <Field label="Interest Rate" value={prod?.interestRateAnnual != null ? `${prod.interestRateAnnual}%` : "N/A"} />
            <Field label="Interest Method" value={prod?.interestMethod?.replace("_", " ")} />
            <Field label="Grace Period" value={prod?.gracePeriodDays != null ? `${prod.gracePeriodDays} days` : "N/A"} />
            <Field label="Status" value={prod?.status?.toUpperCase()} />
            {prod?.eligibilityNotes ? <Field label="Eligibility Notes" value={prod.eligibilityNotes} /> : null}
          </div>
        </Section>
      </div>
    );
  }

  return <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-blue-700">Loan Product Catalog</h1>
          <p className="text-gray-500 mt-1">Define products, interest methods, fees and pricing versions</p>
        </div>
        <button onClick={() => {
    setEditing(null);
    setForm(blankProduct);
    setShowForm(true);
  }} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm">
          <Plus className="w-6 h-6" />
        </button>
      </div>
 
      <div className="mb-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative w-full lg:w-[32rem] flex-none">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-1.5 text-base text-black placeholder:text-gray-500"
          />
        </div>
      </div>
      
      {
    /* Stats */
  }
      <div className="mb-6 flex flex-wrap gap-2">
        {[{ label: "Total Products :", value: products.length }, { label: "Active :", value: products.filter((p) => p.status === "active").length }, { label: "Pricing Versions :", value: pricing.length }].map((s) => <div key={s.label} className="inline-flex w-fit bg-white rounded-lg border border-gray-200 px-3 py-2 shadow-sm">
            <div className="flex items-center justify-start gap-2">
              <p className="text-sm md:text-base font-semibold text-gray-700">{s.label}</p>
              <p className="text-xl font-normal leading-none text-gray-900">{s.value}</p>
            </div>
          </div>)}
      </div>
 
      {loading ? <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
          Loading product and pricing data...
        </div> : null}
      {error ? <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div> : null}
 
      {
    /* Product Form */
  }
      <Dialog open={showForm && tab === "products"} onOpenChange={(open) => {
    if (!open) {
      setShowForm(false);
      setEditing(null);
      setForm(blankProduct);
    }
  }}>
        <DialogContent className="w-full max-w-[700px] max-h-[92vh] rounded-[12px] border border-slate-200 bg-white p-8 shadow-[0_30px_80px_rgba(15,23,42,0.12)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-3xl font-semibold text-slate-900">{editing ? "Update Product" : "Add Product"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Name</label>
              <input required className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              {formErrors.name ? <p className="mt-2 text-xs text-red-600">{formErrors.name}</p> : null}
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Min Amount ($)</label>
              <input required type="number" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={form.minAmount} onChange={(e) => setForm({ ...form, minAmount: e.target.value })} />
              {formErrors.minAmount ? <p className="mt-2 text-xs text-red-600">{formErrors.minAmount}</p> : null}
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Max Amount ($)</label>
              <input required type="number" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={form.maxAmount} onChange={(e) => setForm({ ...form, maxAmount: e.target.value })} />
              {formErrors.maxAmount ? <p className="mt-2 text-xs text-red-600">{formErrors.maxAmount}</p> : null}
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Max Term (months)</label>
              <input required type="number" step="1" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={form.maxTermMonths} onChange={(e) => setForm({ ...form, maxTermMonths: e.target.value })} />
              {formErrors.maxTermMonths ? <p className="mt-2 text-xs text-red-600">{formErrors.maxTermMonths}</p> : null}
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Annual Rate (%)</label>
              <input required type="number" step="0.01" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={form.interestRateAnnual} onChange={(e) => setForm({ ...form, interestRateAnnual: e.target.value })} />
              {formErrors.interestRateAnnual ? <p className="mt-2 text-xs text-red-600">{formErrors.interestRateAnnual}</p> : null}
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Interest Method</label>
              <select className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={form.interestMethod} onChange={(e) => setForm({ ...form, interestMethod: e.target.value })}>
                {["flat", "reducing_balance", "simple"].map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
              {formErrors.interestMethod ? <p className="mt-2 text-xs text-red-600">{formErrors.interestMethod}</p> : null}
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Grace Period (days)</label>
              <input type="number" step="1" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={form.gracePeriodDays} onChange={(e) => setForm({ ...form, gracePeriodDays: e.target.value })} />
              {formErrors.gracePeriodDays ? <p className="mt-2 text-xs text-red-600">{formErrors.gracePeriodDays}</p> : null}
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Status</label>
              <select className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {["active", "inactive", "archived"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {formErrors.status ? <p className="mt-2 text-xs text-red-600">{formErrors.status}</p> : null}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Eligibility Notes</label>
              <textarea rows="3" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={form.eligibilityNotes} onChange={(e) => setForm({ ...form, eligibilityNotes: e.target.value })} />
              {formErrors.eligibilityNotes ? <p className="mt-2 text-xs text-red-600">{formErrors.eligibilityNotes}</p> : null}
            </div>
            <DialogFooter className="sm:col-span-2 flex justify-end gap-3 pt-2">
              {editing ? (
                <button type="button" onClick={() => {
                  setForm({
                    name: editing.name,
                    minAmount: String(editing.minAmount),
                    maxAmount: String(editing.maxAmount),
                    maxTermMonths: String(editing.maxTermMonths),
                    interestRateAnnual: String(editing.interestRateAnnual),
                    interestMethod: editing.interestMethod ?? "reducing_balance",
                    feeStructureJSON: editing.feeStructureJSON,
                    eligibilityNotes: editing.eligibilityNotes,
                    gracePeriodDays: String(editing.gracePeriodDays ?? 0),
                    status: editing.status
                  });
                }} className="rounded-xl bg-slate-100 px-5 py-3 text-base font-medium text-slate-700 transition hover:bg-slate-200">Reset</button>
              ) : null}
              <button type="submit" disabled={!isFormValid} className={`rounded-xl px-5 py-3 text-base font-semibold text-white transition ${isFormValid ? "bg-blue-600 hover:bg-blue-700" : "bg-slate-300 cursor-not-allowed"}`}>Save</button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
 
      {
    /* Pricing Form */
  }
      <Dialog open={showForm && tab === "pricing"} onOpenChange={(open) => {
    if (!open) {
      setShowForm(false);
      setPvForm({ productID: "", effectiveFrom: "", effectiveTo: "", interestRateAnnual: "", feesJSON: "{}" });
    }
  }}>
        <DialogContent className="w-full max-w-[700px] max-h-[92vh] rounded-[12px] border border-slate-200 bg-white p-8 shadow-[0_30px_80px_rgba(15,23,42,0.12)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-3xl font-semibold text-slate-900">Add Pricing</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSavePricing} className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Product</label>
              <select required className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={pvForm.productID} onChange={(e) => setPvForm({ ...pvForm, productID: e.target.value })}>
                <option value="">Select…</option>{products.map((p) => <option key={p.productID} value={p.productID}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Effective From</label>
              <input required type="date" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={pvForm.effectiveFrom} onChange={(e) => setPvForm({ ...pvForm, effectiveFrom: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Effective To (optional)</label>
              <input type="date" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={pvForm.effectiveTo} onChange={(e) => setPvForm({ ...pvForm, effectiveTo: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Interest Rate (%)</label>
              <input required type="number" step="0.01" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" value={pvForm.interestRateAnnual} onChange={(e) => setPvForm({ ...pvForm, interestRateAnnual: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Fees (JSON)</label>
              <textarea rows="3" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-mono" value={pvForm.feesJSON} onChange={(e) => setPvForm({ ...pvForm, feesJSON: e.target.value })} />
            </div>
            <DialogFooter className="sm:col-span-2 flex justify-end gap-3 pt-2">
              <button type="submit" className="rounded-xl bg-blue-600 px-5 py-3 text-base font-semibold text-white transition hover:bg-blue-700">Save</button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
 
      {
    /* Products Grid */
  }
      {tab === "products" && <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredProducts.map((p) => <div key={p.productID} className="bg-white rounded-3xl border border-gray-200 shadow-lg p-8">
              <div className="flex items-start justify-between mb-4 gap-4">
                <h3 className="font-bold text-2xl text-gray-900">{p.name}</h3>
                <span className={`px-3 py-1 rounded-full text-sm font-bold uppercase ${statusBadge[p.status]}`}>{p.status}
                </span>
              </div>
              <div className="space-y-3 text-base text-gray-700">
                <div className="flex justify-between"><span className="font-medium">Amount Range</span><span className="font-semibold">${p.minAmount.toLocaleString()} – ${p.maxAmount.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="font-medium">Max Term</span><span className="font-semibold">{p.maxTermMonths} months</span></div>
                <div className="flex justify-between"><span className="font-medium">Interest Rate</span><span className="font-semibold text-blue-700">{p.interestRateAnnual}% p.a.</span></div>
                <div className="flex justify-between"><span className="font-medium">Method</span><span className="font-semibold">{p.interestMethod.replace("_", " ")}</span></div>
                <div className="flex justify-between"><span className="font-medium">Grace Period</span><span className="font-semibold">{p.gracePeriodDays} days</span></div>
              </div>
              {p.eligibilityNotes && <p className="mt-4 text-sm text-gray-500 italic">{p.eligibilityNotes}</p>}
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button onClick={async () => {
    try {
      setError("");
      await deleteProductInApi(p.productID);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to delete product.");
    }
  }} className="flex-1 inline-flex items-center justify-center gap-2 text-red-600 border border-red-200 rounded-2xl py-3 text-base hover:bg-red-50"><Trash2 className="w-4 h-4" />Delete</button>
                <button onClick={() => openEdit(p)} className="flex-1 inline-flex items-center justify-center gap-2 text-blue-600 border border-blue-200 rounded-2xl py-3 text-base hover:bg-blue-50"><Edit className="w-4 h-4" />Edit</button>
              </div>
            </div>)}
        </div>}
 
      {
    /* Pricing Table */
  }
      {tab === "pricing" && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Pricing ID</th>
                  <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Product</th>
                  <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Effective From</th>
                  <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Effective To</th>
                  <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Rate (%)</th>
                  <th className="px-4 py-3 text-sm font-semibold uppercase tracking-[0.02em]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pricingPageData.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                      No pricing records found
                    </td>
                  </tr>
                ) : (
                  pricingPageData.map((pv) => {
                    const prod = products.find((p) => p.productID === pv.productID);
                    return (
                      <tr key={pv.pricingID} className="hover:bg-blue-50">
                        <td className="px-4 py-3 font-medium text-gray-900">{String(pv.pricingID)}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">{prod?.name ?? "—"}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">{pv.effectiveFrom}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">{pv.effectiveTo ?? <span className="text-green-600 font-medium">Current</span>}</td>
                        <td className="px-4 py-3 font-semibold text-gray-900">{pv.interestRateAnnual}%</td>
                        <td className="px-4 py-3">
                          <div className="relative inline-flex justify-end">
                            <button
                              onClick={() => setOpenPricingActionId((curr) => curr === pv.pricingID ? null : pv.pricingID)}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-gray-600 hover:bg-gray-100"
                              title="Actions"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {openPricingActionId === pv.pricingID && (
                              <div className="absolute right-0 z-20 mt-1 w-32 rounded-xl border border-gray-200 bg-white shadow-lg">
                                <button
                                  onClick={() => {
                                    openEditPricing(pv);
                                    setOpenPricingActionId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  Update
                                </button>
                                <button
                                  onClick={() => {
                                    handleDeletePricing(pv.pricingID);
                                    setOpenPricingActionId(null);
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
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              Page {pagePricing} / {totalPricingPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPagePricing((p) => Math.max(1, p - 1))}
                disabled={pagePricing <= 1}
                className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPagePricing((p) => Math.min(totalPricingPages, p + 1))}
                disabled={pagePricing >= totalPricingPages}
                className="p-1.5 rounded border border-gray-300 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
      {showPricingEditModal && (
        <Dialog open={showPricingEditModal} onOpenChange={setShowPricingEditModal}>
          <DialogContent className="w-full max-w-6xl min-h-[600px]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-semibold">Update Pricing Version</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdatePricing} className="grid grid-cols-1 md:grid-cols-2 gap-5 text-base">
              <div>
                <label className="block text-base font-medium text-gray-700 mb-2">Product</label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base"
                  value={pricingEditForm.productID}
                  onChange={(e) => setPricingEditForm({ ...pricingEditForm, productID: e.target.value })}
                >
                  <option value="">Select Product</option>
                  {products.map((p) => (
                    <option key={p.productID} value={p.productID}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Effective From</label>
                <input
                  required
                  type="date"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  value={pricingEditForm.effectiveFrom}
                  onChange={(e) => setPricingEditForm({ ...pricingEditForm, effectiveFrom: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Effective To</label>
                <input
                  type="date"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  value={pricingEditForm.effectiveTo}
                  onChange={(e) => setPricingEditForm({ ...pricingEditForm, effectiveTo: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Interest Rate (%)</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  value={pricingEditForm.interestRateAnnual}
                  onChange={(e) => setPricingEditForm({ ...pricingEditForm, interestRateAnnual: e.target.value })}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-base font-medium text-gray-700 mb-1">Fees (JSON)</label>
                <textarea
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base font-mono"
                  rows="4"
                  value={pricingEditForm.feesJSON}
                  onChange={(e) => setPricingEditForm({ ...pricingEditForm, feesJSON: e.target.value })}
                />
              </div>
              <DialogFooter className="md:col-span-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (editingPricing) {
                      setPricingEditForm({
                        pricingID: editingPricing.pricingID,
                        productID: editingPricing.productID,
                        effectiveFrom: editingPricing.effectiveFrom,
                        effectiveTo: editingPricing.effectiveTo ?? "",
                        interestRateAnnual: String(editingPricing.interestRateAnnual),
                        feesJSON: editingPricing.feesJSON ?? "{}"
                      });
                    }
                  }}
                  className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-base hover:bg-gray-200"
                >
                  Reset
                </button>
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-base hover:bg-blue-700">
                  Update
                </button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
      {tab === "products" && filteredProducts.length === 0 ? <div className="mt-4 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500">
          No products matched your search.
        </div> : null}
      {tab === "pricing" && filteredPricing.length === 0 ? <div className="mt-4 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500">
          No pricing records matched your search.
        </div> : null}
    </div>;
}
export {
  Module43Products
};