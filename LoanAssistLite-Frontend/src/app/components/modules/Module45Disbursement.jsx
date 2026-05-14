import { useState, useEffect } from "react";
import { Plus, Calendar, DollarSign, TrendingUp, MoreVertical } from "lucide-react";
import { getLoans, saveLoan, generateAmortisationSchedule, getScheduleByLoan, getDisbursements, saveDisbursement } from "../../services/module45-disbursement.service";
import { getApplications } from "../../services/module42-applicant.service";
import { getActiveProducts } from "../../services/module43-products.service";
const statusBadge = {
  pending_disbursement: "bg-yellow-100 text-yellow-700",
  active: "bg-green-100 text-green-700",
  closed: "bg-gray-100 text-gray-600",
  defaulted: "bg-red-100 text-red-700",
  written_off: "bg-red-200 text-red-800"
};
const schedBadge = {
  scheduled: "bg-blue-100 text-blue-700",
  paid: "bg-green-100 text-green-700",
  partial: "bg-yellow-100 text-yellow-700",
  overdue: "bg-red-100 text-red-700",
  waived: "bg-gray-100 text-gray-500"
};
function Module45Disbursement() {
  const [tab, setTab] = useState("loans");
  const [loans, setLoans] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [disbursements, setDisbursements] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState("");
  const [openActionLoanId, setOpenActionLoanId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loanForm, setLoanForm] = useState({ applicationID: "", productID: "", principal: "", termMonths: "", interestRateAnnual: "", startDate: "" });
  const [disbForm, setDisbForm] = useState({ loanID: "", amount: "", disbursedBy: "current-user", method: "bank_transfer", reference: "" });
  const applications = getApplications();
  const products = getActiveProducts();
  useEffect(() => {
    refresh();
  }, []);
  function refresh() {
    const ls = getLoans();
    setLoans(ls);
    setDisbursements(getDisbursements());
    if (selectedLoan) setSchedule(getScheduleByLoan(selectedLoan));
  }
  function handleLoanSubmit(e) {
    e.preventDefault();
    const product = products.find((p) => p.productID === loanForm.productID);
    const startDate = loanForm.startDate;
    const termMonths = Number(loanForm.termMonths);
    const maturityDate = new Date(startDate);
    maturityDate.setMonth(maturityDate.getMonth() + termMonths);
    const loan = saveLoan({ applicationID: loanForm.applicationID, productID: loanForm.productID, principal: Number(loanForm.principal), termMonths, interestRateAnnual: Number(loanForm.interestRateAnnual || product?.interestRateAnnual || 12), startDate, maturityDate: maturityDate.toISOString().slice(0, 10), status: "pending_disbursement" });
    generateAmortisationSchedule(loan);
    setShowForm(false);
    setLoanForm({ applicationID: "", productID: "", principal: "", termMonths: "", interestRateAnnual: "", startDate: "" });
    refresh();
  }
  function handleDisbSubmit(e) {
    e.preventDefault();
    saveDisbursement({ ...disbForm, amount: Number(disbForm.amount) });
    setShowForm(false);
    setDisbForm({ loanID: "", amount: "", disbursedBy: "current-user", method: "bank_transfer", reference: "" });
    refresh();
  }
  function viewSchedule(loanID) {
    setOpenActionLoanId(null);
    setSelectedLoan(loanID);
    setSchedule(getScheduleByLoan(loanID));
    setTab("schedule");
  }
  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Disbursement & Schedule Generation</h1>
          <p className="text-gray-500 mt-1">Create loans, auto-generate amortisation schedules and record disbursements</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm">
          <Plus className="w-6 h-6" />
          New
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Loans", value: loans.length },
          { label: "Active Loans", value: loans.filter((l) => l.status === "active").length },
          { label: "Total Principal", value: $ },
          { label: "Disbursements", value: disbursements.length }
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-6">
        {["loans", "schedule", "disbursements"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="px-4 py-2 rounded-lg font-medium capitalize text-sm"
          >
            {t === "loans" && <><TrendingUp className="inline w-4 h-4 mr-1" />Loans</>}
            {t === "schedule" && <><Calendar className="inline w-4 h-4 mr-1" />Schedule</>}
            {t === "disbursements" && <><DollarSign className="inline w-4 h-4 mr-1" />Disbursements</>}
          </button>
        ))}
      </div>

      {showForm && tab === "loans" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Create Loan & Generate Schedule</h2>
          <form onSubmit={handleLoanSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Application</label>
              <select required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={loanForm.applicationID} onChange={(e) => setLoanForm({ ...loanForm, applicationID: e.target.value })}>
                <option value="">Select…</option>
                {applications.filter((a) => a.status === "approved").map((a) => (
                  <option key={a.applicationID} value={a.applicationID}>
                    {a.applicationID} ()
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
              <select required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={loanForm.productID} onChange={(e) => {
                const p = products.find((x) => x.productID === e.target.value);
                setLoanForm({ ...loanForm, productID: e.target.value, interestRateAnnual: String(p?.interestRateAnnual ?? "") });
              }}>
                <option value="">Select…</option>
                {products.map((p) => (
                  <option key={p.productID} value={p.productID}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Principal ($)</label>
              <input required type="number" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={loanForm.principal} onChange={(e) => setLoanForm({ ...loanForm, principal: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Term (months)</label>
              <input required type="number" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={loanForm.termMonths} onChange={(e) => setLoanForm({ ...loanForm, termMonths: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Interest Rate (% p.a.)</label>
              <input required type="number" step="0.01" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={loanForm.interestRateAnnual} onChange={(e) => setLoanForm({ ...loanForm, interestRateAnnual: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input required type="date" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={loanForm.startDate} onChange={(e) => setLoanForm({ ...loanForm, startDate: e.target.value })} />
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">Create & Generate</button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {showForm && tab === "disbursements" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Record Disbursement</h2>
          <form onSubmit={handleDisbSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Loan</label>
              <select required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={disbForm.loanID} onChange={(e) => {
                const l = loans.find((x) => x.loanID === e.target.value);
                setDisbForm({ ...disbForm, loanID: e.target.value, amount: String(l?.principal ?? "") });
              }}>
                <option value="">Select…</option>
                {loans.filter((l) => l.status === "pending_disbursement").map((l) => (
                  <option key={l.loanID} value={l.loanID}>
                    {l.loanID} ()
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
              <input required type="number" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={disbForm.amount} onChange={(e) => setDisbForm({ ...disbForm, amount: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Method</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={disbForm.method} onChange={(e) => setDisbForm({ ...disbForm, method: e.target.value })}>
                {["bank_transfer", "cash", "mobile_money", "cheque"].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reference</label>
              <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={disbForm.reference} onChange={(e) => setDisbForm({ ...disbForm, reference: e.target.value })} />
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700">Disburse</button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {tab === "loans" && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
          <table className="w-full">
            <thead className="bg-blue-600 text-white">
              <tr>
                {["Loan ID", "Principal", "Term", "Rate", "Start", "Maturity"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>
                ))}
                <th className="text-center px-4 py-3 font-medium">Status</th>
                <th className="text-center px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loans.map((l) => (
                <tr key={l.loanID} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{l.loanID}</td>
                  <td className="px-4 py-3 font-semibold text-green-700"></td>
                  <td className="px-4 py-3 text-gray-600">{l.termMonths}m</td>
                  <td className="px-4 py-3 text-blue-700">{l.interestRateAnnual}%</td>
                  <td className="px-4 py-3 text-gray-500">{l.startDate}</td>
                  <td className="px-4 py-3 text-gray-500">{l.maturityDate}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="px-2 py-1 rounded-full text-xs font-medium">{l.status}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="relative inline-block">
                      <button onClick={() => setOpenActionLoanId((curr) => curr === l.loanID ? null : l.loanID)} className="p-2 rounded-md text-blue-600 hover:bg-blue-50" title="Action">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {openActionLoanId === l.loanID && (
                        <div className="absolute right-0 z-20 mt-1 w-28 rounded-md border border-gray-200 bg-white shadow-lg">
                          <button onClick={() => viewSchedule(l.loanID)} className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100">View</button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "schedule" && (
        <>
          <div className="mb-4 flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">Select Loan:</label>
            <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm" value={selectedLoan} onChange={(e) => {
              setSelectedLoan(e.target.value);
              setSchedule(getScheduleByLoan(e.target.value));
            }}>
              <option value="">Select…</option>
              {loans.map((l) => (
                <option key={l.loanID} value={l.loanID}>
                  {l.loanID} ()
                </option>
              ))}
            </select>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
            <table className="w-full">
              <thead className="bg-blue-600 text-white">
                <tr>
                  {["#", "Due Date", "Principal", "Interest", "Fees", "Total Due", "Paid", "Balance", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {schedule.map((s) => (
                  <tr key={s.scheduleID} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{s.installmentNo}</td>
                    <td className="px-4 py-3 text-gray-700">{s.dueDate}</td>
                    <td className="px-4 py-3"></td>
                    <td className="px-4 py-3 text-blue-700"></td>
                    <td className="px-4 py-3"></td>
                    <td className="px-4 py-3 font-semibold"></td>
                    <td className="px-4 py-3 text-green-700"></td>
                    <td className="px-4 py-3 text-red-600"></td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-full text-xs font-medium">{s.status}</span>
                    </td>
                  </tr>
                ))}
                {schedule.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-gray-400">Select a loan to view its schedule</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "disbursements" && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
          <table className="w-full">
            <thead className="bg-blue-600 text-white">
              <tr>
                {["Disbursement ID", "Loan ID", "Amount", "Disbursed By", "Date", "Method", "Reference"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {disbursements.map((d) => (
                <tr key={d.disbursementID} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{d.disbursementID}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{d.loanID}</td>
                  <td className="px-4 py-3 font-semibold text-green-700"></td>
                  <td className="px-4 py-3 text-gray-600">{d.disbursedBy}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(d.disbursedAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-gray-600">{d.method}</td>
                  <td className="px-4 py-3 text-gray-500">{d.reference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export { Module45Disbursement };
