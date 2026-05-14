const PRODUCTS_KEY = "la_products";
const PRICING_KEY = "la_pricing_versions";
function uid() {
  return window.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}
function getProducts() {
  const raw = localStorage.getItem(PRODUCTS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getProductById(productID) {
  return getProducts().find((p) => p.productID === productID) ?? null;
}
function getActiveProducts() {
  return getProducts().filter((p) => p.status === "active");
}
function saveProduct(data) {
  const product = { ...data, productID: uid(), createdAt: (/* @__PURE__ */ new Date()).toISOString() };
  const list = getProducts();
  list.push(product);
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(list));
  return product;
}
function updateProduct(productID, patch) {
  const list = getProducts();
  const idx = list.findIndex((p) => p.productID === productID);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(list));
  return list[idx];
}
function setProductStatus(productID, status) {
  return updateProduct(productID, { status });
}
function getPricingVersions() {
  const raw = localStorage.getItem(PRICING_KEY);
  return raw ? JSON.parse(raw) : [];
}
function getPricingByProduct(productID) {
  return getPricingVersions().filter((p) => p.productID === productID);
}
function getCurrentPricing(productID) {
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  return getPricingByProduct(productID).find(
    (p) => p.effectiveFrom <= today && (p.effectiveTo === null || p.effectiveTo >= today)
  ) ?? null;
}
function savePricingVersion(data) {
  const version = { ...data, pricingID: uid() };
  const list = getPricingVersions();
  list.push(version);
  localStorage.setItem(PRICING_KEY, JSON.stringify(list));
  return version;
}
export {
  getActiveProducts,
  getCurrentPricing,
  getPricingByProduct,
  getPricingVersions,
  getProductById,
  getProducts,
  savePricingVersion,
  saveProduct,
  setProductStatus,
  updateProduct
};
