const APPLICATIONS_STORAGE_KEY = "loanassist_applications";
function saveApplication(app) {
  const application = {
    ...app,
    id: window.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2),
    submittedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  const stored = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
  const applications = stored ? JSON.parse(stored) : [];
  applications.push(application);
  localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(applications));
  return application;
}
function getApplications() {
  const stored = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}
function getApplicationById(id) {
  const apps = getApplications();
  return apps.find((app) => app.id === id) || null;
}
function updateApplicationStatus(id, status, notes) {
  const apps = getApplications();
  const app = apps.find((a) => a.id === id);
  if (!app) return null;
  app.status = status;
  if (notes) app.notes = notes;
  localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(apps));
  return app;
}
function getApplicationsByApplicant(applicantId) {
  const apps = getApplications();
  return apps.filter((app) => app.applicantId === applicantId);
}
export {
  getApplicationById,
  getApplications,
  getApplicationsByApplicant,
  saveApplication,
  updateApplicationStatus
};
