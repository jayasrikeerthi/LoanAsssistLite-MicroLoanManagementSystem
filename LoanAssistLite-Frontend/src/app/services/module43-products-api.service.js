// Product & Pricing API Service - Backend Integration
const PRODUCTS_API_BASE = "/products-api/loanAssistLite/products";
const PRICING_API_BASE = "/products-api/loanAssistLite/pricing-Versions";

// ==================== PRODUCTS ====================

async function apiGet(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }
    return response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}

async function apiSend(url, method, body) {
  try {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
    if (!response.ok) {
      let details = "";
      try {
        details = await response.text();
      } catch (e) {
        // ignore
      }
      throw new Error(`Request failed (${response.status})${details ? `: ${details}` : ""}`);
    }
    return response.json().catch(() => ({}));
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}

// Fetch all products from backend
async function fetchAllProductsFromApi() {
  try {
    const result = await apiGet(`${PRODUCTS_API_BASE}/fetchAllProducts`);
    return Array.isArray(result?.data) ? result.data : [];
  } catch (error) {
    console.error("Failed to fetch products:", error);
    return [];
  }
}

// Fetch product by ID
async function fetchProductByIdFromApi(productId) {
  try {
    const result = await apiGet(`${PRODUCTS_API_BASE}/fetchProductsById/${productId}`);
    return result?.data || null;
  } catch (error) {
    console.error("Failed to fetch product:", error);
    return null;
  }
}

// Fetch products by status
async function fetchProductsByStatusFromApi(status) {
  try {
    const result = await apiGet(`${PRODUCTS_API_BASE}/status/${status}`);
    return Array.isArray(result?.data) ? result.data : [];
  } catch (error) {
    console.error("Failed to fetch products by status:", error);
    return [];
  }
}

// Create product
async function createProductInApi(data) {
  try {
    return await apiSend(`${PRODUCTS_API_BASE}/createProducts`, "POST", {
      name: data.name,
      minAmount: Number(data.minAmount),
      maxAmount: Number(data.maxAmount),
      maxTermMonths: Number(data.maxTermMonths),
      interestRateAnnual: Number(data.interestRateAnnual),
      interestMethod: data.interestMethod || "reducing_balance",
      feeStructureJSON: data.feeStructureJSON || '{"originationFee":2}',
      eligibilityNotes: data.eligibilityNotes || "",
      gracePeriodDays: Number(data.gracePeriodDays) || 7,
      status: (data.status || "ACTIVE").toUpperCase()
    });
  } catch (error) {
    console.error("Failed to create product:", error);
    throw error;
  }
}

// Update product
async function updateProductInApi(productId, data) {
  try {
    return await apiSend(`${PRODUCTS_API_BASE}/update/${productId}`, "PUT", {
      name: data.name,
      minAmount: Number(data.minAmount),
      maxAmount: Number(data.maxAmount),
      maxTermMonths: Number(data.maxTermMonths),
      interestRateAnnual: Number(data.interestRateAnnual),
      interestMethod: data.interestMethod || "reducing_balance",
      feeStructureJSON: data.feeStructureJSON || '{"originationFee":2}',
      eligibilityNotes: data.eligibilityNotes || "",
      gracePeriodDays: Number(data.gracePeriodDays) || 7,
      status: (data.status || "ACTIVE").toUpperCase()
    });
  } catch (error) {
    console.error("Failed to update product:", error);
    throw error;
  }
}

// Update product status
async function updateProductStatusInApi(productId, status) {
  try {
    return await apiSend(`${PRODUCTS_API_BASE}/${productId}/status/${status.toUpperCase()}`, "PUT", {});
  } catch (error) {
    console.error("Failed to update product status:", error);
    throw error;
  }
}

// Delete product
async function deleteProductInApi(productId) {
  try {
    return await apiSend(`${PRODUCTS_API_BASE}/delete/${productId}`, "DELETE", {});
  } catch (error) {
    console.error("Failed to delete product:", error);
    throw error;
  }
}

// ==================== PRICING VERSIONS ====================

// Fetch all pricing versions
async function fetchAllPricingVersionsFromApi() {
  try {
    const result = await apiGet(`${PRICING_API_BASE}/fetchAllPricing-Versions`);
    return Array.isArray(result?.data) ? result.data : [];
  } catch (error) {
    console.error("Failed to fetch pricing versions:", error);
    return [];
  }
}

// Fetch pricing by ID
async function fetchPricingByIdFromApi(pricingId) {
  try {
    const result = await apiGet(`${PRICING_API_BASE}/fetchPricing-VersionById/${pricingId}`);
    return result?.data || null;
  } catch (error) {
    console.error("Failed to fetch pricing:", error);
    return null;
  }
}

// Fetch pricing by product
async function fetchPricingByProductFromApi(productId) {
  try {
    const result = await apiGet(`${PRICING_API_BASE}/by-product/${productId}`);
    return Array.isArray(result?.data) ? result.data : [];
  } catch (error) {
    console.error("Failed to fetch pricing by product:", error);
    return [];
  }
}

// Create pricing version
async function createPricingVersionInApi(data) {
  try {
    return await apiSend(`${PRICING_API_BASE}/createPricing-Versions`, "POST", {
      productId: Number(data.productID),
      effectiveFrom: data.effectiveFrom,
      effectiveTo: data.effectiveTo || null,
      interestRateAnnual: Number(data.interestRateAnnual),
      feesJSON: data.feesJSON || "{}"
    });
  } catch (error) {
    console.error("Failed to create pricing version:", error);
    throw error;
  }
}

// Update pricing version
async function updatePricingVersionInApi(pricingId, data) {
  try {
    return await apiSend(`${PRICING_API_BASE}/update/${pricingId}`, "PUT", {
      productId: Number(data.productID),
      effectiveFrom: data.effectiveFrom,
      effectiveTo: data.effectiveTo || null,
      interestRateAnnual: Number(data.interestRateAnnual),
      feesJSON: data.feesJSON || "{}"
    });
  } catch (error) {
    console.error("Failed to update pricing version:", error);
    throw error;
  }
}

// Delete pricing version
async function deletePricingVersionInApi(pricingId) {
  try {
    return await apiSend(`${PRICING_API_BASE}/delete/${pricingId}`, "DELETE", {});
  } catch (error) {
    console.error("Failed to delete pricing version:", error);
    throw error;
  }
}

export {
  // Products
  fetchAllProductsFromApi,
  fetchProductByIdFromApi,
  fetchProductsByStatusFromApi,
  createProductInApi,
  updateProductInApi,
  updateProductStatusInApi,
  deleteProductInApi,
  // Pricing Versions
  fetchAllPricingVersionsFromApi,
  fetchPricingByIdFromApi,
  fetchPricingByProductFromApi,
  createPricingVersionInApi,
  updatePricingVersionInApi,
  deletePricingVersionInApi
};
