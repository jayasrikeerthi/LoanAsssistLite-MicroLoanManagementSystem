import { useNavigate } from "react-router";
import { Building2, User, Shield, Zap, Users, FileText, CheckCircle, ArrowRight } from "lucide-react";

function Home() {
  const navigate = useNavigate();
  const roles = [
    {
      value: "applicant",
      label: "Applicant",
      description: "Apply for a new loan",
      icon: User,
      color: "from-blue-500 to-blue-600"
    },
    {
      value: "loan_officer",
      label: "Loan Officer",
      description: "Manage and review applications",
      icon: Users,
      color: "from-purple-500 to-purple-600"
    },
    {
      value: "underwriter",
      label: "Underwriter",
      description: "Review risk assessments",
      icon: Shield,
      color: "from-red-500 to-red-600"
    },
    {
      value: "collections",
      label: "Collections Officer",
      description: "Track repayments",
      icon: Zap,
      color: "from-yellow-500 to-yellow-600"
    },
    {
      value: "branch_manager",
      label: "Branch Manager",
      description: "Oversee portfolio",
      icon: Building2,
      color: "from-green-500 to-green-600"
    },
    {
      value: "admin",
      label: "Administrator",
      description: "Configure system",
      icon: FileText,
      color: "from-indigo-500 to-indigo-600"
    },
    {
      value: "auditor",
      label: "Auditor",
      description: "Review audit trails",
      icon: CheckCircle,
      color: "from-cyan-500 to-cyan-600"
    }
  ];

  const handleRoleSelect = (roleValue) => {
    if (roleValue === "applicant") {
      navigate("/applicant");
    } else {
      navigate("/staff-login", { state: { role: roleValue } });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000" />
        <div className="absolute top-40 left-40 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000" />
      </div>

      <div className="relative z-10 w-full max-w-7xl">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="p-4 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20">
              <Building2 className="w-12 h-12 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-5xl font-bold text-white">LoanAssist</h1>
              <p className="text-xl text-blue-200">Lite</p>
            </div>
          </div>
          <p className="text-2xl text-blue-100 mb-4">Microloan Origination & Servicing Portal</p>
          <p className="text-blue-200 max-w-2xl mx-auto">
            Select your role to access the appropriate dashboard and manage your loan portfolio
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6 mb-12">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <button
                key={role.value}
                onClick={() => handleRoleSelect(role.value)}
                className="group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-2xl"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${role.color} opacity-90`} />
                <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity" />
                <div className="relative z-10 text-white h-full flex flex-col">
                  <div className="mb-4 p-3 bg-white/20 rounded-lg w-fit">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-2">{role.label}</h3>
                    <p className="text-sm text-white/80 mb-4">{role.description}</p>
                  </div>
                  <div className="flex items-center gap-2 text-white/90 group-hover:text-white transition-colors">
                    <span className="text-sm font-medium">Login</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="text-center text-blue-300">
          <p className="text-sm">Trusted by financial institutions worldwide</p>
        </div>
      </div>
    </div>
  );
}

export { Home };
