const API_BASE_URL = "/loanAssistLite/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  const text = await response.text();
  const parsed = text ? JSON.parse(text) : {};

  if (!response.ok) {
    throw new Error(parsed?.message || `Request failed (${response.status})`);
  }

  return parsed;
}

async function requestWithFallback(paths, options = {}) {
  let lastError;

  for (const path of paths) {
    try {
      return await request(path, options);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("Request failed");
}

function unwrapData(res) {
  return res && typeof res === "object" && "data" in res ? res.data : res;
}

export async function fetchAllPayments() {
  const res = await requestWithFallback([
    "/payments/fetchAllPayments",
    "/payments"
  ]);
  const data = unwrapData(res);
  return Array.isArray(data) ? data : [];
}

export async function createPayment(payload) {
  const res = await requestWithFallback([
    "/payments/createPayment",
    "/payments"
  ], {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return unwrapData(res);
}

export async function updatePayment(paymentId, payload) {
  const res = await requestWithFallback([
    `/payments/updatePayment/${paymentId}`,
    `/payments/${paymentId}`
  ], {
    method: "PUT",
    body: JSON.stringify(payload)
  });
  return unwrapData(res);
}

export async function deletePayment(paymentId) {
  const res = await requestWithFallback([
    `/payments/deletePayment/${paymentId}`,
    `/payments/${paymentId}`
  ], {
    method: "DELETE"
  });
  return unwrapData(res);
}

export async function fetchAllDelinquencyRecords() {
  const res = await requestWithFallback([
    "/delinquency-records/fetchAllDelinquencyRecords",
    "/delinquency-records"
  ]);
  const data = unwrapData(res);
  return Array.isArray(data) ? data : [];
}

export async function fetchDelinquencyRecordById(delinquencyId) {
  const res = await requestWithFallback([
    `/delinquency-records/fetchDelinquencyRecordById/${delinquencyId}`,
    `/delinquency-records/${delinquencyId}`
  ]);
  return unwrapData(res);
}

export async function createDelinquencyRecord(payload) {
  const res = await requestWithFallback([
    "/delinquency-records/createDelinquencyRecord",
    "/delinquency-records"
  ], {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return unwrapData(res);
}

export async function updateDelinquencyRecord(delinquencyId, payload) {
  const res = await requestWithFallback([
    `/delinquency-records/updateDelinquencyRecord/${delinquencyId}`,
    `/delinquency-records/${delinquencyId}`
  ], {
    method: "PUT",
    body: JSON.stringify(payload)
  });
  return unwrapData(res);
}

export async function updateDelinquencyStatus(delinquencyId, status) {
  const current = await fetchDelinquencyRecordById(delinquencyId);
  if (!current) throw new Error("Delinquency record not found");

  return updateDelinquencyRecord(delinquencyId, {
    ...current,
    status
  });
}

export async function fetchAllCollectionActions() {
  const res = await requestWithFallback([
    "/collection-actions/fetchAllCollectionActions",
    "/collection-actions"
  ]);
  const data = unwrapData(res);
  return Array.isArray(data) ? data : [];
}

export async function createCollectionAction(payload) {
  const res = await requestWithFallback([
    "/collection-actions/createCollectionAction",
    "/collection-actions"
  ], {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return unwrapData(res);
}
