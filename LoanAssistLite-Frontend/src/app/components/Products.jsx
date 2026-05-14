import { useEffect, useState } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import {
  fetchAllProductsFromApi,
  createProductInApi,
  updateProductInApi,
  deleteProductInApi
} from "../services/module43-products-api.service";
function Products() {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    maxAmount: "",
    minAmount: "",
    maxTermMonths: "",
    interestRateAnnual: "",
    feeStructure: "",
    status: "Active"
  });
  const refreshProducts = async () => {
    setError("");
    try {
      const rows = await fetchAllProductsFromApi();
      setProducts(rows.map((p) => ({
        id: String(p.productId ?? p.productID),
        name: p.name,
        maxAmount: Number(p.maxAmount ?? 0),
        minAmount: Number(p.minAmount ?? 0),
        maxTermMonths: Number(p.maxTermMonths ?? 0),
        interestRateAnnual: Number(p.interestRateAnnual ?? 0),
        feeStructure: p.feeStructureJSON ?? "{}",
        status: String(p.status ?? "INACTIVE").toLowerCase() === "active" ? "Active" : "Inactive"
      })));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load products from backend.");
    }
  };
  useEffect(() => {
    refreshProducts().catch(() => {
    });
  }, []);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const payload = {
      name: formData.name,
      minAmount: Number(formData.minAmount),
      maxAmount: Number(formData.maxAmount),
      maxTermMonths: Number(formData.maxTermMonths),
      interestRateAnnual: Number(formData.interestRateAnnual),
      feeStructureJSON: formData.feeStructure,
      eligibilityNotes: "",
      status: formData.status
    };
    try {
      if (editingProduct) {
        await updateProductInApi(Number(editingProduct.id), payload);
      } else {
        await createProductInApi(payload);
      }
      await refreshProducts();
      setShowForm(false);
      setEditingProduct(null);
      setFormData({
        name: "",
        maxAmount: "",
        minAmount: "",
        maxTermMonths: "",
        interestRateAnnual: "",
        feeStructure: "",
        status: "Active"
      });
    } catch (e2) {
      setError(e2 instanceof Error ? e2.message : "Unable to save product.");
    }
  };
  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData(product);
    setShowForm(true);
  };
  const handleDelete = async (id) => {
    setError("");
    try {
      await deleteProductInApi(Number(id));
      await refreshProducts();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to delete product.");
    }
  };
  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Loan Products</h1>
          <p className="text-gray-600 mt-1">Manage loan product catalog and pricing</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Product
        </button>
      </div>
      {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
          <h2 className="text-xl font-bold mb-4">{editingProduct ? "Edit Product" : "Add New Product"}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Amount</label>
              <input
                type="number"
                value={formData.minAmount}
                onChange={(e) => setFormData({ ...formData, minAmount: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Amount</label>
              <input
                type="number"
                value={formData.maxAmount}
                onChange={(e) => setFormData({ ...formData, maxAmount: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Term (Months)</label>
              <input
                type="number"
                value={formData.maxTermMonths}
                onChange={(e) => setFormData({ ...formData, maxTermMonths: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Annual Interest Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={formData.interestRateAnnual}
                onChange={(e) => setFormData({ ...formData, interestRateAnnual: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Fee Structure</label>
              <input
                type="text"
                value={formData.feeStructure}
                onChange={(e) => setFormData({ ...formData, feeStructure: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 2% origination fee"
                required
              />
            </div>
            <div className="md:col-span-2 flex gap-4">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                {editingProduct ? "Update Product" : "Add Product"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingProduct(null);
                  setFormData({
                    name: "",
                    maxAmount: "",
                    minAmount: "",
                    maxTermMonths: "",
                    interestRateAnnual: "",
                    feeStructure: "",
                    status: "Active"
                  });
                }}
                className="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Product Catalog</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product Name</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount Range</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Max Term</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Interest Rate</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fee Structure</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.minAmount} - ${product.maxAmount}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.maxTermMonths} months</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.interestRateAnnual}%</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.feeStructure}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${product.status === "Active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export {
  Products
};
