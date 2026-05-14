import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Building2, Lock, User, ArrowRight, Shield, Zap, Users, FileText, CheckCircle, Settings } from "lucide-react";
import { loginUser, registerUser, validateLogin } from "../auth";
function Login() {
  const navigate = useNavigate();
  const [authMode, setAuthMode] = useState("signin");
  const [errorMessage, setErrorMessage] = useState(null);
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
    role: "applicant"
  });
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);
  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!credentials.email.trim()) {
      setErrorMessage("Email is required");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(credentials.email.trim())) {
      setErrorMessage("Please enter a valid email address");
      return;
    }
    if (!credentials.password.trim()) {
      setErrorMessage("Password is required");
      return;
    }
    if (authMode === "signup") {
      if (!credentials.role) {
        setErrorMessage("Please select a role");
        return;
      }
      const result = registerUser(
        credentials.email.trim(),
        credentials.password,
        credentials.email.trim().split("@")[0],
        credentials.role
      );
      if (!result.success) {
        setErrorMessage(result.error ?? "Registration failed. Please try again.");
        return;
      }
      const session = loginUser(credentials.email.trim(), credentials.role);
      if (!session) {
        setErrorMessage("Unable to create session. Please try again.");
        return;
      }
      if (session.role === "applicant") {
        navigate("/applicant");
      } else {
        navigate("/");
      }
    } else {
      const user = validateLogin(credentials.email.trim(), credentials.password);
      if (!user) {
        setErrorMessage("Invalid email or password.");
        return;
      }
      const session = loginUser(user.name, user.role, user.email);
      if (!session) {
        setErrorMessage("Unable to create session. Please try again.");
        return;
      }
      if (session.role === "applicant") {
        navigate("/applicant");
      } else {
        navigate("/");
      }
    }
  };
  const roles = [
    { value: "applicant", label: "Applicant", icon: User },
    { value: "loan_officer", label: "Loan Officer", icon: User },
    { value: "underwriter", label: "Underwriter", icon: Shield },
    { value: "collections", label: "Collections Officer", icon: Zap },
    { value: "branch_manager", label: "Branch Manager", icon: Users },
    { value: "admin", label: "Administrator", icon: Settings },
    { value: "auditor", label: "Auditor", icon: FileText }
  ];
  const requiredDocuments = [
    {
      type: "Identity Document",
      description: "Government-issued photo ID",
      examples: ["National ID Card", "Passport", "Driver's License"]
    },
    {
      type: "Address Proof",
      description: "Proof of residential address",
      examples: ["Utility Bill", "Bank Statement", "Rental Agreement"]
    },
    {
      type: "Income Proof",
      description: "Documentation of income source",
      examples: ["Pay Slips", "Bank Statements", "Tax Returns", "Business Registration"]
    }
  ];
  return <div className="h-[100dvh] overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-3 relative">
      {
    /* Animated Background Elements */
  }
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000" />
        <div className="absolute top-40 left-40 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000" />
      </div>
 
        <div className="relative z-10 h-full w-full max-w-6xl overflow-hidden grid grid-cols-1 xl:grid-cols-2 gap-6 items-center">
        {
    /* Left Side - Branding & Required Documents */
  }
        <div className="hidden xl:block text-white space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20">
                <Building2 className="w-12 h-12" />
              </div>
              <div>
                <h1 className="text-5xl font-bold">LoanAssist</h1>
                <p className="text-xl text-blue-200">Lite</p>
              </div>
            </div>
            <p className="text-2xl text-blue-100 font-bold">Microloan Origination & Servicing Portal</p>
          </div>
 
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-3 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Secure & Compliant</h3>
                <p className="text-blue-200 text-sm">Bank-grade security with end-to-end encryption</p>
              </div>
            </div>
 
            <div className="flex items-start gap-4 p-3 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Fast Processing</h3>
                <p className="text-blue-200 text-sm">Streamlined loan approval in under 48 hours</p>
              </div>
            </div>
 
            <div className="flex items-start gap-4 p-3 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Complete Management</h3>
                <p className="text-blue-200 text-sm">End-to-end loan lifecycle management</p>
              </div>
            </div>
          </div>
 
          {
    /* Required Documents Section */
  }
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-5">
            <div className="flex items-center gap-3 mb-4">
              <FileText className="w-6 h-6 text-blue-300" />
              <h3 className="font-bold text-lg">Required Documents for KYC</h3>
            </div>
            <div className="space-y-4">
              {requiredDocuments.map((doc, index) => <div key={index} className="border-l-4 border-blue-400 pl-4">
                  <div className="flex items-start gap-2 mb-1">
                    <CheckCircle className="w-4 h-4 text-blue-300 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-blue-100">{doc.type}</p>
                      <p className="text-sm text-blue-200 mb-2">{doc.description}</p>
                      <p className="text-xs text-blue-300">
                        Examples: {doc.examples.join(", ")}
                      </p>
                    </div>
                  </div>
                </div>)}
            </div>
            <div className="mt-4 pt-4 border-t border-white/20">
              <p className="text-xs text-blue-300">
                <span className="font-semibold">Note:</span> All documents must be valid and clearly legible. Scanned copies or clear photographs are accepted.
              </p>
            </div>
          </div>
 
          <div className="pt-8 border-t border-white/10">
            <p className="text-sm text-blue-300">Trusted by financial institutions worldwide</p>
          </div>
        </div>
 
        {
    /* Right Side - Login Form */
  }
        <div className="w-full">
          <div className="max-h-[92dvh] overflow-hidden bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-6 lg:p-8 border border-white/20">
            {
    /* Mobile Logo */
  }
            <div className="lg:hidden flex items-center gap-3 mb-6">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">LoanAssist</h2>
                <p className="text-sm text-gray-600">Lite</p>
              </div>
            </div>
 
            <div className="mb-6">
              <div className="rounded-xl bg-gray-100 p-1 inline-flex gap-1 mb-4">
                <button
    type="button"
    onClick={() => setAuthMode("signin")}
    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${authMode === "signin" ? "bg-white text-blue-700 shadow-sm" : "text-gray-600 hover:text-gray-800"}`}
  >
                  Sign In
                </button>
                <button
    type="button"
    onClick={() => {
      setAuthMode("signup");
      setCredentials({ ...credentials, role: credentials.role || "applicant" });
    }}
    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors self-center ${authMode === "signup" ? "bg-white text-blue-700 shadow-sm" : "text-gray-600 hover:text-gray-800"}`}
  >
                  Sign Up
                </button>
              </div>
 
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                {authMode === "signin" ? "Welcome Back" : "Create New Account"}
              </h2>
              <p className="text-gray-600">
                {authMode === "signin" ? "Sign in to access your dashboard" : "Sign up to create your account and continue"}
              </p>
            </div>
 
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage ? <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
                  {errorMessage}
                </div> : null}
              {
    /* Email */
  }
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
    type="email"
    value={credentials.email}
    onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
    className="block w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-400"
    placeholder="Enter your email address"
    required
  />
                </div>
              </div>
 
              {
    /* Password */
  }
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
    type="password"
    value={credentials.password}
    onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
    className="block w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-400"
    placeholder="Enter your password"
    required
  />
                </div>
              </div>
 
              <div className="min-h-[96px]">
                <div className={`${authMode === "signup" ? "opacity-100" : "opacity-0 pointer-events-none"} transition-opacity`}>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Role
                  </label>
                  <select
    value={credentials.role}
    onChange={(e) => setCredentials({ ...credentials, role: e.target.value })}
    className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 bg-white"
  >
                    {roles.map((role) => <option key={role.value} value={role.value}>
                        {role.label}
                      </option>)}
                  </select>
                </div>
              </div>
 
              {
    /* Remember Me & Forgot Password */
  }
              <div className={`min-h-[24px] ${authMode === "signin" ? "opacity-100" : "opacity-0 pointer-events-none"} transition-opacity`}>
                <div className="flex items-center justify-between">
                  <label className="flex items-center">
                    <input
    type="checkbox"
    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
  />
                    <span className="ml-2 text-sm text-gray-700">Remember me</span>
                  </label>
 
                  <button type="button" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                    Forgot password?
                  </button>
                </div>
              </div>
 
              {
    /* Sign In Button */
  }
              <button
    type="submit"
    className="w-1/2 mx-auto bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 group"
  >
                {authMode === "signin" ? "Sign In" : "Sign Up"}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
 
              <div className="text-center text-sm text-gray-500">
                {authMode === "signin" ? "New user? Use Sign Up above." : "Already registered? Use Sign In above."}
              </div>
            </form>
 
            {
    /* Mobile Required Documents */
  }
            <div className="lg:hidden mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold text-blue-900">Required KYC Documents</h4>
              </div>
              <ul className="space-y-2 text-sm text-blue-800">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span><strong>ID:</strong> Government-issued photo ID</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span><strong>Address:</strong> Proof of residence</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span><strong>Income:</strong> Pay slips or bank statements</span>
                </li>
              </ul>
            </div>
 
            {
    /* Footer */
  }
            <div className="mt-6 text-center text-sm text-gray-500">
              <p>© 2026 LoanAssist Lite. All rights reserved.</p>
            </div>
          </div>
        </div>
      </div>
    </div>;
}
export {
  Login
};
 
 