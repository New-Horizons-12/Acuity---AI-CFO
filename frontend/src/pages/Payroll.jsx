import { useState } from "react";
import axios from "axios";
import { Users, Plus, Trash2, Loader2 } from "lucide-react";

const DEPARTMENTS = ["Engineering", "Sales", "Marketing", "HR", "Finance", "Operations"];

function fmt(num) {
  return "Rs. " + Number(num).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function calcTDS(gross) {
  const annual = gross * 12;
  if (annual <= 250000) return 0;
  if (annual <= 500000) return ((annual - 250000) * 0.05) / 12;
  if (annual <= 1000000) return ((250000 * 0.05 + (annual - 500000) * 0.2)) / 12;
  return ((250000 * 0.05 + 500000 * 0.2 + (annual - 1000000) * 0.3)) / 12;
}

function calcPF(basic) {
  return Math.min(basic * 0.12, 1800);
}

function emptyEmployee(id) {
  return { id, name: "", department: "Engineering", basic: "", hra: "", allowances: "" };
}

function FieldLabel({ text }) {
  return (
    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">{text}</p>
  );
}

export default function Payroll() {
  const [employees, setEmployees] = useState([emptyEmployee(1)]);
  const [nextId, setNextId]       = useState(2);
  const [result, setResult]       = useState(null);
  const [loading, setLoading]     = useState(false);
  const [aiInsight, setAiInsight] = useState("");

  function addEmployee() {
    setEmployees([...employees, emptyEmployee(nextId)]);
    setNextId(nextId + 1);
  }

  function removeEmployee(id) {
    if (employees.length === 1) return;
    setEmployees(employees.filter((e) => e.id !== id));
  }

  function update(id, field, value) {
    setEmployees(employees.map((e) => e.id === id ? Object.assign({}, e, { [field]: value }) : e));
  }

  function processPayroll() {
    const processed = employees.map((emp) => {
      const basic      = parseFloat(emp.basic)      || 0;
      const hra        = parseFloat(emp.hra)         || 0;
      const allowances = parseFloat(emp.allowances)  || 0;
      const gross      = basic + hra + allowances;
      const tds        = Math.round(calcTDS(gross));
      const pf         = Math.round(calcPF(basic));
      const netPay     = gross - tds - pf;
      return {
        id: emp.id,
        name: emp.name || "Employee " + emp.id,
        department: emp.department,
        basic, hra, allowances, gross, tds, pf, netPay,
      };
    });

    const totalGross = processed.reduce((s, e) => s + e.gross, 0);
    const totalTDS   = processed.reduce((s, e) => s + e.tds,   0);
    const totalPF    = processed.reduce((s, e) => s + e.pf,    0);
    const totalNet   = processed.reduce((s, e) => s + e.netPay, 0);

    // Department breakdown
    const deptMap = {};
    processed.forEach((e) => {
      if (!deptMap[e.department]) deptMap[e.department] = { count: 0, total: 0 };
      deptMap[e.department].count += 1;
      deptMap[e.department].total += e.gross;
    });

    setResult({ employees: processed, totalGross, totalTDS, totalPF, totalNet, deptMap });
    fetchAiInsight(processed, totalGross, totalTDS, totalNet, deptMap);
  }

  async function fetchAiInsight(emps, totalGross, totalTDS, totalNet, deptMap) {
    setLoading(true);
    setAiInsight("");
    try {
      const deptSummary = Object.entries(deptMap)
        .map(([dept, d]) => dept + ": " + d.count + " employee(s), total Rs." + Math.round(d.total).toLocaleString())
        .join("; ");

      const res = await axios.post("https://acuity-backend-vojw.onrender.com//payroll/insight", {
        employee_count: emps.length,
        total_gross:    totalGross,
        total_tds:      totalTDS,
        total_net:      totalNet,
        departments:    emps.map((e) => e.department),
        avg_salary:     Math.round(totalGross / emps.length),
        dept_summary:   deptSummary,
        highest_paid:   emps.reduce((a, b) => a.gross > b.gross ? a : b).name,
        highest_salary: emps.reduce((a, b) => a.gross > b.gross ? a : b).gross,
      });
      setAiInsight(res.data.insight || "");
    } catch {
      setAiInsight("Could not connect to backend. Make sure FastAPI is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Payroll</h1>
        <p className="text-sm text-gray-400 mt-1">Add employees, auto-calculate TDS and PF, generate payroll summary</p>
      </div>

      {/* Employee Input */}
      <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-cyan-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Employee Details</h2>
          </div>
          <button
            onClick={addEmployee}
            className="flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl bg-cyan-500/10 text-cyan-500 hover:bg-cyan-500/20 border border-cyan-500/20 transition-all duration-150"
          >
            <Plus size={13} />
            Add Employee
          </button>
        </div>

        <div className="space-y-6">
          {employees.map((emp, idx) => (
            <div key={emp.id} className="bg-gray-50 dark:bg-gray-900/40 rounded-2xl p-4 border border-gray-100 dark:border-gray-800">

              {/* Row header */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Employee {idx + 1}
                </span>
                <button
                  onClick={() => removeEmployee(emp.id)}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={13} />
                  Remove
                </button>
              </div>

              {/* Row 1: Name + Department */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <FieldLabel text="Full Name" />
                  <input
                    type="text"
                    value={emp.name}
                    onChange={(e) => update(emp.id, "name", e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
                <div>
                  <FieldLabel text="Department" />
                  <select
                    value={emp.department}
                    onChange={(e) => update(emp.id, "department", e.target.value)}
                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white outline-none focus:border-cyan-500 transition-colors"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Basic + HRA + Allowances */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <FieldLabel text="Basic Salary (Rs.)" />
                  <input
                    type="number"
                    value={emp.basic}
                    onChange={(e) => update(emp.id, "basic", e.target.value)}
                    placeholder="e.g. 50000"
                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
                <div>
                  <FieldLabel text="HRA (Rs.)" />
                  <input
                    type="number"
                    value={emp.hra}
                    onChange={(e) => update(emp.id, "hra", e.target.value)}
                    placeholder="e.g. 20000"
                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
                <div>
                  <FieldLabel text="Other Allowances (Rs.)" />
                  <input
                    type="number"
                    value={emp.allowances}
                    onChange={(e) => update(emp.id, "allowances", e.target.value)}
                    placeholder="e.g. 10000"
                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
              </div>

            </div>
          ))}
        </div>

        <button
          onClick={processPayroll}
          disabled={employees.every((e) => !e.basic)}
          className="mt-5 w-full py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 hover:shadow-lg hover:shadow-cyan-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
        >
          <Users size={15} />
          Process Payroll
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-6 animate-fade-in">

          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Gross",   value: fmt(result.totalGross), color: "text-cyan-500 dark:text-cyan-400"       },
              { label: "Total TDS",     value: fmt(result.totalTDS),   color: "text-red-500 dark:text-red-400"         },
              { label: "Total PF",      value: fmt(result.totalPF),    color: "text-orange-500 dark:text-orange-400"   },
              { label: "Total Net Pay", value: fmt(result.totalNet),   color: "text-emerald-500 dark:text-emerald-400" },
            ].map((card, i) => (
              <div key={i} className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">{card.label}</p>
                <p className={"text-xl font-bold " + card.color}>{card.value}</p>
              </div>
            ))}
          </div>

          {/* Department Breakdown */}
          <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-4">Department Breakdown</h3>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(result.deptMap).map(([dept, d], i) => (
                <div key={i} className="bg-gray-50 dark:bg-gray-900/40 rounded-xl px-4 py-3 border border-gray-100 dark:border-gray-800">
                  <p className="text-xs text-gray-400 mb-1">{dept}</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{d.count} employee{d.count > 1 ? "s" : ""}</p>
                  <p className="text-xs text-cyan-500 mt-0.5">{fmt(d.total)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Payroll Table */}
          <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Payslip Summary</h3>
              <span className="text-xs text-gray-400">{result.employees.length} employees</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900/60">
                    {["Employee", "Department", "Gross", "TDS", "PF", "Net Pay"].map((h, i) => (
                      <th key={i} className="px-4 py-3 text-left font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap border-b border-gray-100 dark:border-gray-800">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.employees.map((emp, i) => (
                    <tr key={i} className="border-b border-gray-50 dark:border-gray-800/60 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-white whitespace-nowrap">{emp.name}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{emp.department}</td>
                      <td className="px-4 py-3 text-gray-900 dark:text-white">{fmt(emp.gross)}</td>
                      <td className="px-4 py-3 text-red-500 dark:text-red-400">{fmt(emp.tds)}</td>
                      <td className="px-4 py-3 text-orange-500 dark:text-orange-400">{fmt(emp.pf)}</td>
                      <td className="px-4 py-3 font-bold text-emerald-500 dark:text-emerald-400">{fmt(emp.netPay)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Insight */}
          <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                <Users size={14} className="text-cyan-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Acuity Payroll Insight</h3>
                <p className="text-xs text-gray-400">AI analysis of your entire payroll</p>
              </div>
            </div>
            {loading ? (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Loader2 size={14} className="animate-spin text-cyan-500" />
                Acuity is analyzing your payroll...
              </div>
            ) : (
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{aiInsight}</p>
            )}
          </div>

        </div>
      )}
    </div>
  );
}