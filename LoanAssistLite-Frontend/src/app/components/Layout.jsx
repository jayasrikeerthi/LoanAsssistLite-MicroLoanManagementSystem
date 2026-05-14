import { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard,
  FileText,
  Users,
  DollarSign,
  TrendingUp,
  Calendar,
  Download,
  Settings,
  LogOut,
  Menu,
  X,
  Building2,
  ChevronDown
} from "lucide-react";
import {
  ShieldCheck,
  UserSquare2,
  PackageSearch,
  ClipboardCheck,
  Landmark,
  PhoneCall,
  FolderOpen,
  BarChart3,
  Bell,
  Server
} from "lucide-react";
import { getSession, logout } from "../auth";
 
function getInitials(name) {
  const value = String(name ?? "").trim();
  if (!value) return "U";
  const parts = value.split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "U";
}
 
function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [expandedModules, setExpandedModules] = useState({});
  const notificationCount = 3;
  const canAccessSettings = user ? ["admin", "branch_manager"].includes(user.role) : false;
  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session);
    } else {
      navigate("/login");
    }
  }, [navigate]);
  useEffect(() => {
    const checkSession = () => {
      const session = getSession();
      if (!session) {
        logout();
        navigate("/login");
      }
    };
    const interval = window.setInterval(checkSession, 6e4);
    return () => window.clearInterval(interval);
  }, [navigate]);
  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  const navItems = [
    {
      path: "/",
      icon: LayoutDashboard,
      label: "Dashboard",
      roles: ["loan_officer", "underwriter", "collections", "branch_manager", "admin", "auditor"]
    },
  ];
  const moduleItems = [
    { path: "/identity-access", icon: ShieldCheck, label: "Identity & Users", roles: ["admin"] },
    { path: "/applicants-kyc", icon: UserSquare2, label: "Applicants & KYC", roles: ["loan_officer", "admin", "branch_manager"] },
    { path: "/product-catalog", icon: PackageSearch, label: "Products", roles: ["admin", "branch_manager"] },
    { path: "/credit-underwriting", icon: ClipboardCheck, label: "Underwriting", roles: ["underwriter", "admin", "branch_manager"] },
    { path: "/disbursement-center", icon: Landmark, label: "Disbursement", roles: ["loan_officer", "admin", "branch_manager"] },
    { path: "/collections-workbench", icon: PhoneCall, label: "Collections", roles: ["collections", "admin", "branch_manager"] },
    { path: "/document-center", icon: FolderOpen, label: "Documents", roles: ["loan_officer", "underwriter", "admin", "branch_manager", "auditor"] },
    { path: "/reporting-dashboard", icon: BarChart3, label: "Reporting", roles: ["admin", "branch_manager", "auditor"] },
    { path: "/notifications-tasks", icon: Bell, label: "Notifications", roles: ["loan_officer", "underwriter", "collections", "branch_manager", "admin", "auditor"] },
    { path: "/service-explorer", icon: Server, label: "Service Explorer", roles: ["admin", "branch_manager", "auditor", "loan_officer", "underwriter", "collections"] }
  ];

  // Module categories with sub-items (for tabbed organization)
  const moduleCategories = [
    {
      id: "identity",
      label: "Identity & Access",
      icon: ShieldCheck,
      roles: ["admin"],
      items: [
        { path: "/identity-access", label: "Users", tab: "users" },
        { path: "/identity-access", label: "Audit Logs", tab: "audit" }
      ]
    },
    {
      id: "applicants",
      label: "Applicants",
      icon: UserSquare2,
      roles: ["loan_officer", "admin", "branch_manager"],
      items: [
        { path: "/applicants-kyc", label: "Applicants", tab: "applicants" },
        { path: "/applicants-kyc", label: "Applications", tab: "applications" },
        { path: "/applicants-kyc", label: "KYC Documents", tab: "kyc" }
      ]
    },
    {
      id: "products",
      label: "Products",
      icon: PackageSearch,
      roles: ["admin", "branch_manager"],
      items: [
        { path: "/product-catalog", label: "Catalog", tab: "products" },
        { path: "/product-catalog", label: "Pricing", tab: "pricing" }
      ]
    },
    {
      id: "underwriting",
      label: "Underwriting",
      icon: ClipboardCheck,
      roles: ["underwriter", "admin", "branch_manager"],
      items: [
        { path: "/credit-underwriting", label: "Checklist", tab: "checklist" },
        { path: "/credit-underwriting", label: "Decisions", tab: "decisions" },
        { path: "/credit-underwriting", label: "Exceptions", tab: "exceptions" }
      ]
    },
    {
      id: "disbursement",
      label: "Disbursement",
      icon: Landmark,
      roles: ["loan_officer", "admin", "branch_manager"],
      items: [
        { path: "/disbursement-center", label: "Loans", tab: "loans" },
        { path: "/disbursement-center", label: "Schedule", tab: "schedule" },
        { path: "/disbursement-center", label: "Disbursements", tab: "disbursements" }
      ]
    },
    {
      id: "collections",
      label: "Collections",
      icon: PhoneCall,
      roles: ["collections", "admin", "branch_manager"],
      items: [
        { path: "/collections-workbench", label: "Payments", tab: "payments" },
        { path: "/collections-workbench", label: "Delinquency", tab: "delinquency" },
        { path: "/collections-workbench", label: "Actions", tab: "actions" }
      ]
    },
    {
      id: "documents",
      label: "Documents",
      icon: FolderOpen,
      roles: ["loan_officer", "underwriter", "admin", "branch_manager", "auditor"],
      items: [
        { path: "/document-center", label: "All Documents", tab: "all" },
        { path: "/document-center", label: "By Applicant", tab: "applicants" },
        { path: "/document-center", label: "By Loan", tab: "loans" },
        { path: "/document-center", label: "Pending", tab: "pending" }
      ]
    },
    {
      id: "reporting",
      label: "Reporting",
      icon: BarChart3,
      roles: ["admin", "branch_manager", "auditor"],
      items: [
        { path: "/reporting-dashboard", label: "Reports", tab: "reports" },
        { path: "/reporting-dashboard", label: "KPIs", tab: "kpis" }
      ]
    },
    {
      id: "notifications",
      label: "Notifications",
      icon: Bell,
      roles: ["loan_officer", "underwriter", "collections", "branch_manager", "admin", "auditor"],
      items: [
        { path: "/notifications-tasks", label: "Tasks", tab: "tasks" },
        { path: "/notifications-tasks", label: "Notifications", tab: "notifications" }
      ]
    }
  ];
  if (!user) return null;
  return <div className="h-screen overflow-hidden bg-gray-50 flex">
      {
    /* Sidebar */
  }
      <aside
    className={`${sidebarOpen ? "w-64" : "w-20"} h-screen overflow-hidden bg-gradient-to-b from-blue-900 to-indigo-900 text-white transition-all duration-300 flex flex-col`}
  >
        {
    /* Logo */
  }
        <div className="p-4 flex items-center justify-between border-b border-blue-800">
          <div className="flex items-center gap-3">
            <Building2 className="w-8 h-8" />
            {sidebarOpen && <div>
                <h2 className="font-bold">LoanAssist</h2>
                <p className="text-xs text-blue-300">Lite</p>
              </div>}
          </div>
          <button
    onClick={() => setSidebarOpen(!sidebarOpen)}
    className="p-1 hover:bg-blue-800 rounded"
  >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
 
        {
    /* Navigation */
  }
        <nav className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-hide [&::-webkit-scrollbar]:hidden">
          <ul className="space-y-1">
            {navItems.filter((item) => user && item.roles.includes(user.role)).map((item) => {
    const Icon = item.icon;
    const isActive = location.pathname === item.path;
    return <li key={item.path}>
                    <Link
      to={item.path}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${isActive ? "bg-blue-700 text-white" : "text-white hover:bg-blue-800"}`}
    >
                      <Icon className="w-5 h-5" />
                      {sidebarOpen && <span className="font-bold text-base text-white">{item.label}</span>}
                    </Link>
                  </li>;
  })}
          </ul>
          
          {/* Module Categories */}
          <div className="pt-2 border-t border-blue-700">
            <p className={`text-xs font-bold text-white px-3 py-2 uppercase tracking-wider ${!sidebarOpen && "hidden"}`}>Modules</p>
            {moduleCategories.filter((cat) => user && cat.roles.includes(user.role)).map((category) => {
              const isExpanded = expandedModules[category.id];
              const Icon = category.icon;
              const anyItemActive = category.items.some(item => location.pathname === item.path);
              
              return <div key={category.id}>
                <button
                  onClick={() => setExpandedModules(prev => ({ ...prev, [category.id]: !prev[category.id] }))}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-white hover:bg-blue-800 ${anyItemActive ? "bg-blue-700 text-white" : ""}`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && (
                    <>
                      <span className="font-bold text-base text-white flex-1 text-left">{category.label}</span>
                      <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                    </>
                  )}
                </button>
                
                {isExpanded && sidebarOpen && (
                  <ul className="ml-6 space-y-1 mt-1 border-l border-blue-700 pl-3">
                    {category.items.map((item) => (
                      <li key={`${item.path}-${item.tab}`}>
                        <Link
                          to={`${item.path}?tab=${item.tab}`}
                          className={`block text-sm px-3 py-1.5 rounded transition-all font-bold ${
                            location.pathname === item.path && new URLSearchParams(location.search).get("tab") === item.tab
                              ? "bg-blue-600 text-white"
                              : "text-white hover:bg-blue-800"
                          }`}
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>;
            })}
          </div>

          {/* Remaining standalone modules */}
          <ul className="space-y-1 pt-2 border-t border-blue-700">
            {moduleItems
              .filter((item) => user && item.roles.includes(user.role))
              .filter((item) => !moduleCategories.some(cat => cat.items.some(catItem => catItem.path === item.path)))
              .map((item) => {
    const Icon = item.icon;
    const isActive = location.pathname === item.path;
    return <li key={item.path}>
                    <Link
      to={item.path}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${isActive ? "bg-blue-700 text-white" : "text-blue-100 hover:bg-blue-800"}`}
    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      {sidebarOpen && <span className="font-bold text-base text-white">{item.label}</span>}
                    </Link>
                  </li>;
  })}
          </ul>
        </nav>
 
      </aside>
 
      {
    /* Main Content */
  }
      <main className="flex-1 overflow-auto scrollbar-hide">
        <header className="sticky top-0 z-20 border-b border-gray-200 bg-white px-4 py-3 md:px-6">
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate("/notifications-tasks?tab=notifications")}
              className="relative rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50"
              aria-label="Notifications"
            >
              <Bell className="h-6 w-6" />
              {notificationCount > 0 ? <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                  {notificationCount}
                </span> : null}
            </button>
            {canAccessSettings ? <Link
                to="/settings"
                className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50"
                aria-label="Open settings"
              >
                <Settings className="h-6 w-6" />
              </Link> : null}
            <div className="relative">
              <button
                type="button"
                className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2"
                onClick={() => setProfileOpen((v) => !v)}
                aria-label="Open profile menu"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-base font-semibold text-blue-700">
                  {getInitials(user.name)}
                </div>
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user.role.replaceAll("_", " ")}</p>
                </div>
              </button>
              {profileOpen ? <div className="absolute right-0 z-30 mt-2 w-52 rounded-lg border border-gray-200 bg-white p-2 shadow-lg">
                  <div className="border-b border-gray-100 px-2 pb-2">
                    <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{user.role.replaceAll("_", " ")}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-2 flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div> : null}
              </div>
          </div>
        </header>
        <Outlet />
      </main>
    </div>;
}
export {
  Layout
};
 
 