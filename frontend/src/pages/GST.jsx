import { useState } from "react";
import axios from "axios";
import { ShieldCheck, Loader2, AlertCircle, CheckCircle2, Calculator } from "lucide-react";

const GST_RATES = [0, 5, 12, 18, 28];

const DEADLINES = [
  { form: "GSTR-1",     desc: "Outward supplies",        due: "11th of next month",  status: "upcoming" },
  { form: "GSTR-3B",    desc: "Monthly summary return",   due: "20th of next month",  status: "upcoming" },
  { form: "GSTR-9",     desc: "Annual return",            due: "31st December",       status: "pending"  },
  { form: "TDS Return", desc: "Tax deducted at source",   due: "31st of next month",  status: "upcoming" },
  { form: "Advance Tax",desc: "Q3 advance tax payment",   due: "15th December",       status: "done"     },
];

function fmt(num) {
  return "Rs. " + Number(num).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function Row({ label, value, bold }) {
  return (
    <div className={"flex justify-between items-center py-2.5 border-b border-gray-100 dark:border-gray-800 last:border-0"}>
      <span className={"text-sm " + (bold ? "font-bold text-gray-900 dark:text-white" : "text-gray-500 dark:text-gray-400")}>
        {label}
      </span>
      <span className={"text-sm " + (bold ? "font-bold text-cyan-500 dark:text-cyan-400" : "text-gray-900 dark:text-white")}>
        {value}
      </span>
    </div>
  );
}

export default function GST() {
  const [amount, setAmount]         = useState("");
  const [gstRate, setGstRate]       = useState(18);
  const [supplyType, setSupplyType] = useState("intra");
  const [bizType, setBizType]       = useState("B2B");
  const [result, setResult]         = useState(null);
  const [query, setQuery]           = useState("");
  const [answer, setAnswer]         = useState("");
  const [aiLoading, setAiLoading]   = useState(false);

  function calculate() {
    const base = parseFloat(amount);
    if (!base || base <= 0) return;
    const gst   = (base * gstRate) / 100;
    const cgst  = supplyType === "intra" ? gst / 2 : 0;
    const sgst  = supplyType === "intra" ? gst / 2 : 0;
    const igst  = supplyType === "inter" ? gst : 0;
    const tds   = bizType === "B2B" ? base * 0.01 : 0;
    const tcs   = base * 0.001;
    const total = base + gst + tds;
    setResult({ base, gstRate, gst, cgst, sgst, igst, tds, tcs, total, supplyType, bizType });
  }

  async function askAI() {
    if (!query.trim()) return;
    setAiLoading(true);
    setAnswer("");
    try {
      const ctx = result ? JSON.stringify(result) : null;
      const res = await axios.post("https://acuity-backend-vojw.onrender.com//gst/query", { query, context: ctx });
      setAnswer(res.data.answer || "No answer received.");
    } catch {
      setAnswer("Could not connect to backend. Make sure FastAPI is running.");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">GST and Compliance</h1>
        <p className="text-sm text-gray-400 mt-1">Calculate GST, track deadlines, and ask Acuity any tax question</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ── Calculator ── */}
        <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Calculator size={16} className="text-cyan-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">GST Calculator</h2>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">Base Amount (Rs.)</p>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              className="w-full bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">GST Rate</p>
            <div className="flex gap-2 flex-wrap">
              {GST_RATES.map((r) => (
                <button
                  key={r}
                  onClick={() => setGstRate(r)}
                  className={"px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-150 " + (gstRate === r ? "bg-cyan-500/10 text-cyan-500 border-cyan-500/30" : "text-gray-400 border-gray-200 dark:border-gray-700 hover:border-cyan-400/30 hover:text-cyan-400")}
                >
                  {r}%
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">Supply Type</p>
            <div className="flex gap-2">
              {[["intra", "Intra-State (CGST+SGST)"], ["inter", "Inter-State (IGST)"]].map(([v, l]) => (
                <button
                  key={v}
                  onClick={() => setSupplyType(v)}
                  className={"flex-1 py-2 rounded-xl text-xs font-semibold border transition-all duration-150 " + (supplyType === v ? "bg-cyan-500/10 text-cyan-500 border-cyan-500/30" : "text-gray-400 border-gray-200 dark:border-gray-700 hover:border-cyan-400/30")}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">Business Type</p>
            <div className="flex gap-2">
              {["B2B", "B2C"].map((t) => (
                <button
                  key={t}
                  onClick={() => setBizType(t)}
                  className={"flex-1 py-2 rounded-xl text-xs font-semibold border transition-all duration-150 " + (bizType === t ? "bg-cyan-500/10 text-cyan-500 border-cyan-500/30" : "text-gray-400 border-gray-200 dark:border-gray-700 hover:border-cyan-400/30")}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={calculate}
            disabled={!amount}
            className="w-full py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 hover:shadow-lg hover:shadow-cyan-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
          >
            <Calculator size={15} />
            Calculate GST
          </button>
        </div>

        {/* ── Result ── */}
        <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white text-sm mb-5">Calculation Result</h2>
          {result ? (
            <div>
              <Row label="Base Amount"                value={fmt(result.base)} />
              <Row label={"GST @ " + result.gstRate + "%"} value={fmt(result.gst)} />
              {result.supplyType === "intra" ? (
                <>
                  <Row label="CGST (50%)" value={fmt(result.cgst)} />
                  <Row label="SGST (50%)" value={fmt(result.sgst)} />
                </>
              ) : (
                <Row label="IGST (100%)" value={fmt(result.igst)} />
              )}
              {result.bizType === "B2B" && <Row label="TDS @ 1%" value={fmt(result.tds)} />}
              <Row label="TCS @ 0.1%" value={fmt(result.tcs)} />
              <Row label="Total Payable" value={fmt(result.total)} bold={true} />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-52 text-center">
              <ShieldCheck size={32} className="text-gray-300 dark:text-gray-700 mb-3" />
              <p className="text-sm text-gray-400">Enter an amount and click Calculate</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Compliance Calendar ── */}
      <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <AlertCircle size={16} className="text-orange-500" />
          <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Compliance Calendar</h2>
        </div>
        <div className="space-y-2">
          {DEADLINES.map((item, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-3">
                {item.status === "done"
                  ? <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0" />
                  : <AlertCircle size={16} className={"flex-shrink-0 " + (item.status === "pending" ? "text-red-500" : "text-orange-400")} />
                }
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.form}</p>
                  <p className="text-xs text-gray-400">{item.desc}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-300">{item.due}</p>
                <span className={"text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md " + (item.status === "done" ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" : item.status === "upcoming" ? "bg-orange-100 dark:bg-orange-900/30 text-orange-500" : "bg-red-100 dark:bg-red-900/30 text-red-500")}>
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── AI Tax Assistant ── */}
      <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <ShieldCheck size={16} className="text-cyan-500" />
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Ask Acuity a Tax Question</h2>
            <p className="text-xs text-gray-400">GST, TDS, compliance, ITR — ask anything</p>
          </div>
        </div>

        <div className="flex gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && askAI()}
            placeholder="e.g. What is the GST rate for software services?"
            className="flex-1 bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-cyan-500 transition-colors"
          />
          <button
            onClick={askAI}
            disabled={!query.trim() || aiLoading}
            className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 flex items-center gap-2 flex-shrink-0"
          >
            {aiLoading ? <Loader2 size={15} className="animate-spin" /> : "Ask"}
          </button>
        </div>

        {answer && (
          <div className="mt-4 bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-4">
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{answer}</p>
          </div>
        )}
      </div>

    </div>
  );
}