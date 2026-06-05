import { useState } from "react";
import axios from "axios";
import { 
  FileText, ArrowUpRight, Clock, CheckCircle2, AlertCircle, 
  BarChart3, PieChart, Brain, Loader2, Sparkles, Receipt 
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Cell, PieChart as RePieChart, Pie
} from "recharts";

const AGING_COLORS = ["#22d3ee", "#fb923c", "#f87171"];

export default function Invoices() {
  const [totalBilled, setTotalBilled] = useState(1850000);
  const [totalCollected, setTotalCollected] = useState(1320000);
  const [overdueAmount, setOverdueAmount] = useState(240000);
  const [invoiceCount, setInvoiceCount] = useState(28);

  const totalOutstanding = Math.max(0, totalBilled - totalCollected);
  const collectionRate = totalBilled > 0 ? ((totalCollected / totalBilled) * 100).toFixed(1) : "0.0";

  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const agingBuckets = [
    { name: "Current (0-30 Days)", Amount: Math.max(0, totalOutstanding - overdueAmount) },
    { name: "Overdue (31-60 Days)", Amount: overdueAmount * 0.65 },
    { name: "Delinquent (61+ Days)", Amount: overdueAmount * 0.35 },
  ];

  const summaryPieData = [
    { name: "Settled / Collected", value: totalCollected, color: "#34d399" },
    { name: "Outstanding Capital", value: totalOutstanding, color: "#a855f7" },
  ];

  const handleFetchInsights = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const contextSummary = `INVOICE CONTEXT: Total: ${invoiceCount}. Billed: Rs. ${totalBilled}. Collected: Rs. ${totalCollected}. Outstanding: Rs. ${totalOutstanding}. Rate: ${collectionRate}%. Overdue: Rs. ${overdueAmount}.`;

      const payload = {
        messages: [
          {
            role: "user",
            content: `Analyze this invoice and accounts receivable summary as an expert CFO. Evaluate our liquidity risk, collection rate health, and recommend 2 clear actions to accelerate outstanding collections: \n\n${contextSummary}`
          }
        ],
        csv_context: null
      };

      const response = await axios.post("https://acuity-backend-vojw.onrender.com//assistant/chat", payload);
      
      if (response.data.error) {
        setError(response.data.error);
      } else {
        setInsight(response.data.reply || response.data.answer);
      }
    } catch (err) {
      setError("Could not gather analytics streams. Verify that your FastAPI server is online.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
          <FileText className="text-cyan-500" size={24} /> Receivables & Invoice Hub
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Track outstanding customer balances, optimize working capital cycles, and audit aging revenue recovery performance.
        </p>
      </div>

      <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Receipt size={16} className="text-purple-400" /> Active Receivables Ledger Parameters
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Invoice Count</label>
            <input 
              type="number" 
              className="w-full bg-gray-50 dark:bg-[#060a13] border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 dark:text-white"
              value={invoiceCount} 
              onChange={(e) => setInvoiceCount(Math.max(1, parseInt(e.target.value) || 0))}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Total Billed (₹)</label>
            <input 
              type="number" 
              className="w-full bg-gray-50 dark:bg-[#060a13] border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 dark:text-white"
              value={totalBilled} 
              onChange={(e) => setTotalBilled(Math.max(0, parseFloat(e.target.value) || 0))}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Collected (₹)</label>
            <input 
              type="number" 
              className="w-full bg-gray-50 dark:bg-[#060a13] border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 dark:text-white"
              value={totalCollected} 
              onChange={(e) => setTotalCollected(Math.max(0, parseFloat(e.target.value) || 0))}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Overdue (₹)</label>
            <input 
              type="number" 
              className="w-full bg-gray-50 dark:bg-[#060a13] border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 dark:text-white"
              value={overdueAmount} 
              onChange={(e) => setOverdueAmount(Math.max(0, parseFloat(e.target.value) || 0))}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><ArrowUpRight size={12} /> Aggregate Sales Billing</p>
          <p className="text-2xl font-bold text-cyan-400">₹{totalBilled.toLocaleString()}</p>
        </div>
        <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><CheckCircle2 size={12} /> Capital Recovered</p>
          <p className="text-2xl font-bold text-emerald-400">₹{totalCollected.toLocaleString()}</p>
        </div>
        <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><Clock size={12} /> Accounts Receivable</p>
          <p className="text-2xl font-bold text-purple-400">₹{totalOutstanding.toLocaleString()}</p>
        </div>
        <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><AlertCircle size={12} /> Critical Overdue</p>
          <p className="text-2xl font-bold text-red-400">₹{overdueAmount.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 lg:col-span-2">
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-5 flex items-center gap-2">
            <BarChart3 size={16} className="text-cyan-400" /> Outstanding Receivables Aging Distribution
          </h3>
          <div className="w-full h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agingBuckets} margin={{ top: 10, right: 10, left: -5, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 11 }} tickLine={false} />
                <YAxis stroke="#6b7280" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    return (
                      <div className="bg-white dark:bg-[#070b12] border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 text-xs shadow-xl text-gray-900 dark:text-white">
                        <p className="font-bold mb-1">{payload[0].payload.name}</p>
                        <p className="text-cyan-400 font-semibold">Exposure: ₹{Number(payload[0].value).toLocaleString()}</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="Amount" fill="#22d3ee" radius={[6, 6, 0, 0]} maxBarSize={45}>
                  {agingBuckets.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={AGING_COLORS[index % AGING_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-5 flex items-center gap-2">
            <PieChart size={16} className="text-purple-400" /> Revenue Inflow Realization Index
          </h3>
          <div className="w-full h-[200px] flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={summaryPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {summaryPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </RePieChart>
            </ResponsiveContainer>
            <div className="absolute text-center">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">Liquid Factor</p>
              <p className="text-xl font-bold text-cyan-400">{collectionRate}%</p>
            </div>
          </div>
          <div className="mt-4 space-y-2 text-xs font-medium">
            {summaryPieData.map((item, i) => (
              <div key={i} className="flex items-center justify-between px-3 py-2 bg-gray-50 dark:bg-[#060a13] rounded-xl border border-gray-100 dark:border-gray-800/60">
                <div className="flex items-center gap-2 text-gray-400">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </div>
                <span className="text-gray-900 dark:text-white">₹{item.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-cyan-900/10 via-purple-900/5 to-transparent border border-cyan-500/10 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
              <Brain size={16} className="text-cyan-400" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white text-sm flex items-center gap-1">
                Acuity AI CFO Smart Collection Audit <Sparkles size={12} className="text-cyan-400 animate-pulse" />
              </h3>
              <p className="text-xs text-gray-400">Evaluate liquidity runrates, monitor outstanding balance velocity, and identify aging customer exposure dynamics.</p>
            </div>
          </div>
          <button
            onClick={handleFetchInsights}
            disabled={loading}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-purple-500 text-white disabled:opacity-40 flex items-center gap-2 shadow-lg transition-all duration-200"
          >
            {loading ? (
              <><Loader2 size={13} className="animate-spin" />Auditing Receivables...</>
            ) : (
              <><Sparkles size={13} />Run AI Portfolio Analysis</>
            )}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 text-xs rounded-xl px-4 py-3 font-medium">
            {error}
          </div>
        )}

        {insight ? (
          <div className="bg-white/40 dark:bg-[#070b12]/40 border border-gray-200 dark:border-gray-800/80 rounded-xl p-4 text-sm text-gray-600 dark:text-gray-300 leading-relaxed shadow-inner whitespace-pre-line">
            {insight}
          </div>
        ) : (
          !loading && (
            <div className="text-center py-6 border border-dashed border-gray-200 dark:border-gray-800 rounded-xl bg-white/20 dark:bg-[#070b12]/10">
              <p className="text-xs text-gray-400 font-medium">No ledger portfolio audit executed yet. Initialize analysis above to compile actionable working capital strategies.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
}