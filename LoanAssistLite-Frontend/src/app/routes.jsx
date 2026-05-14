import { createBrowserRouter, redirect } from "react-router";
import { Layout } from "./components/Layout";
import { Dashboard } from "./components/Dashboard";
import { LoanApplication } from "./components/LoanApplication";
import { LoanList } from "./components/LoanList";
import { LoanDetails } from "./components/LoanDetails";
import { Underwriting } from "./components/Underwriting";
import { Collections } from "./components/Collections";
import { Reports } from "./components/Reports";
import { Settings } from "./components/Settings";
import { Products } from "./components/Products";
import { Login } from "./components/Login";
import { ApplicantPortal } from "./components/ApplicantPortal";
import { createAuthLoader, redirectIfAuthenticated } from "./auth";
import { Module41Identity } from "./components/modules/Module41Identity";
import { Module42ApplicantV2 } from "./components/modules/Module42ApplicantV2";
import { Module43Products } from "./components/modules/Module43Products";
import { Module44Underwriting } from "./components/modules/Module44Underwriting";
import { Module45DisbursementV2 } from "./components/modules/Module45DisbursementV2";
import { Module46Collections } from "./components/modules/Module46Collections";
import { Module47Documents } from "./components/modules/Module47Documents";
import { Module48Reporting } from "./components/modules/Module48Reporting";
import { Module49Notifications } from "./components/modules/Module49Notifications";
import { BackendServiceExplorer } from "./components/BackendServiceExplorer";
import { ScheduleDetails } from "./components/ScheduleDetails";
import { DisbursementDetails } from "./components/DisbursementDetails";
import { ReportPage } from "./components/ReportPage";
import { KPIPage } from "./components/KPIPage";
import { ReportingProvider } from "./context/ReportingContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
 
const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
    loader: redirectIfAuthenticated
  },
  {
    path: "/applicant",
    Component: ApplicantPortal,
    loader: createAuthLoader(["applicant"])
  },
  {
    path: "/applicant/new",
    Component: LoanApplication,
    loader: createAuthLoader(["applicant"])
  },
  {
    path: "/",
    Component: Layout,
    loader: createAuthLoader([
      "loan_officer",
      "underwriter",
      "collections",
      "branch_manager",
      "admin",
      "auditor"
    ]),
    children: [
      { index: true, Component: Dashboard },
      { path: "loans/new", Component: LoanApplication },
      { path: "loans", Component: LoanList },
      { path: "loans/:id", Component: LoanDetails },
      { path: "schedules/:id", Component: ScheduleDetails },
      { path: "disbursements/:id", Component: DisbursementDetails },
      { path: "underwriting", Component: Underwriting },
      { path: "collections", Component: Collections },
      { path: "reports", Component: Reports },
      { path: "settings", Component: Settings },
      { path: "products", Component: Products },
      { path: "identity-access", Component: Module41Identity },
      { path: "applicants-kyc", Component: Module42ApplicantV2 },
      { path: "product-catalog", Component: Module43Products },
      { path: "credit-underwriting", Component: Module44Underwriting },
      { path: "disbursement-center", Component: Module45DisbursementV2 },
      { path: "collections-workbench", Component: Module46Collections },
      { path: "document-center", Component: Module47Documents },
      { path: "reporting-dashboard", Component: Module48Reporting },
      { path: "report-page", Component: ReportingProviderWrapper },
      { path: "kpi-page", Component: ReportingProviderWrapper },
      { path: "notifications-tasks", Component: Module49Notifications },
      { path: "service-explorer", Component: BackendServiceExplorer }
    ]
  },
  {
    path: "*",
    loader: () => redirect("/login")
  }
]);
// Wrapper component to provide ReportingContext to reporting pages
function ReportingProviderWrapper() {
  const location = new URL(window.location).pathname;
 
  return (
    <ErrorBoundary>
      <ReportingProvider>
        {location.includes('report-page') ? (
          <ReportPage />
        ) : (
          <KPIPage />
        )}
      </ReportingProvider>
    </ErrorBoundary>
  );
}
 
export {
  router
};
