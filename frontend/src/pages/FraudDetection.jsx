import { useState, useRef } from "react";
import axios from "axios";
import { AlertTriangle, ShieldCheck, Upload, Loader2, Info } from "lucide-react";
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from "recharts";

const SEVERITY_COLOR = {
  High:   { bg: "bg-red-50 dark:bg-red-900/20",    badge: "bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400",       dot: "bg-red-500" },
  Medium: { bg: "bg-orange-50 dark:bg-orange-900/20", badge: "bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400", dot: "bg-orange-400" },
  Low:    { bg: "bg-yellow-50 dark:bg-yellow-900/20", badge: "bg-yellow-100 dark:bg-yellow-900/40 text-yellow-600 dark:text-yellow-400", dot: "bg-yellow-400" },
};

function StatCard({ label, value, sub, color }) {
  const colors = {
    red:    "text-red-500 dark:text-red-400",
    green:  "text-emerald-500 dark:text-emerald-400",
    cyan:   "text-cyan-500 dark:text-cyan-400",
    orange: "text-orange-500 dark:text-orange-400",
  };
  return (
    <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">{label}</p>
      <p className={"text-3xl font-bold " + (colors[color] || colors.cyan)}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

function AnomalyRow({ item, index }) {
  const [expanded, setExpanded] = useState(false);
  const s = SEVERITY_COLOR[item.severity] || SEVERITY_COLOR.Low;

  return (
    <div className={"rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden transition-all duration-200 " + s.bg}>
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-gray-400 w-5">{"#" + (index + 1)}</span>
          <span className={"w-2 h-2 rounded-full flex-shrink-0 " + s.dot} />
          <span className="text-sm font-medium text-gray-900 dark:text-white">{item.column}</span>
          <span className="text-sm text-gray-500 dark:text-gray-400">= <strong>{item.value}</strong></span>
        </div>
        <div className="flex items-center gap-3">
          <span className={"text-xs font-semibold px-2.5 py-1 rounded-lg " + s.badge}>
            {item.severity}
          </span>
          <span className="text-xs text-gray-400">Z: {item.z_score}</span>
          <Info size={14} className="text-gray-400" />
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 pt-1 border-t border-gray-100 dark:border-gray-800/60">
          <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300 bg-white/60 dark:bg-gray-900/40 rounded-xl p-3">
            <span className="text-base mt-0.5">🤖</span>
            <p className="leading-relaxed">{item.explanation}</p>
          </div>
          <div className="flex gap-4 mt-3 text-xs text-gray-400">
            <span>Row: <strong className="text-gray-600 dark:text-gray-300">{"#" + item.row_index}</strong></span>
            <span>Col avg: <strong className="text-gray-600 dark:text-gray-300">{item.col_avg}</strong></span>
            <span>Deviation: <strong className="text-gray-600 dark:text-gray-300">{item.deviation}x</strong></span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FraudDetection() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  const handleAnalyze = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      setLoading(true);
      setError(null);
      setResult(null);
      const res = await axios.post("https://acuity-backend-vojw.onrender.com//fraud/detect", formData);
      if (res.data.error) setError(res.data.error);
      else setResult(res.data);
    } catch {
      setError("Could not connect to backend. Make sure FastAPI is running.");
    } finally {
      setLoading(false);
    }
  };

  const scatterData = result ? result.scatter_data : [];

  return (
    <div className="max-w-5xl mx-auto">

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
          Fraud Detection
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Upload any CSV — Acuity uses ML to flag anomalies and AI to explain them
        </p>
      </div>

      <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle size={16} className="text-red-500" />
          <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Upload Transaction Data</h2>
        </div>

        <div
          onClick={() => fileRef.current.click()}
          className={
            "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 " +
            (file
              ? "border-red-400/40 bg-red-50/50 dark:bg-red-900/10"
              : "border-gray-200 dark:border-gray-700 hover:border-red-400/40 hover:bg-red-50/30 dark:hover:bg-red-900/10")
          }
        >
          {file ? (
            <div className="flex items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                <AlertTriangle size={18} className="text-red-500" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{file.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{(file.size / 1024).toFixed(1)} KB · Ready to scan</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setFile(null); setResult(null); }}
                className="ml-4 text-xs text-gray-400 hover:text-red-500 transition-colors"
              >
                X
              </button>
            </div>
          ) : (
            <div>
              <Upload size={22} className="text-gray-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Drop your CSV or <span className="text-red-500">browse</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">Works with any financial transaction dataset</p>
            </div>
          )}
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => { if (e.target.files[0]) setFile(e.target.files[0]); }}
        />

        {error && (
          <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={!file || loading}
          className="mt-4 w-full py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-400 hover:to-orange-400 hover:shadow-lg hover:shadow-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all duration-300"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Scanning for anomalies...
            </>
          ) : (
            <>
              <ShieldCheck size={16} />
              Run Fraud Detection
            </>
          )}
        </button>
      </div>

      {result && (
        <div className="space-y-6 animate-fade-in">

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Records" value={result.total_records.toLocaleString()} color="cyan" />
            <StatCard label="Anomalies Found" value={result.total_anomalies} sub="flagged transactions" color="red" />
            <StatCard label="Clean Records" value={(result.total_records - result.total_anomalies).toLocaleString()} sub="appear normal" color="green" />
            <StatCard label="Risk Score" value={result.risk_score + "%"} sub={result.risk_level} color={result.risk_score > 15 ? "red" : result.risk_score > 5 ? "orange" : "green"} />
          </div>

          {scatterData.length > 0 && (
            <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">Anomaly Distribution</h3>
              <p className="text-xs text-gray-400 mb-5">
                <span className="inline-flex items-center gap-1 mr-4">
                  <span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> Anomalous
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" /> Normal
                </span>
              </p>
              <ResponsiveContainer width="100%" height={220}>
                <ScatterChart margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis dataKey="x" name="Index" stroke="#6b7280" tick={{ fontSize: 10 }} tickLine={false} />
                  <YAxis dataKey="y" name="Value" stroke="#6b7280" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-xs shadow-xl">
                            <p className="font-semibold text-gray-900 dark:text-white">Record #{d.x}</p>
                            <p className="text-gray-400">Value: {d.y}</p>
                            <p className={d.anomaly ? "text-red-500 font-medium" : "text-cyan-400"}>
                              {d.anomaly ? "Anomalous" : "Normal"}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Scatter data={scatterData}>
                    {scatterData.map((entry, i) => (
                      <Cell key={i} fill={entry.anomaly ? "#ef4444" : "#22d3ee"} opacity={entry.anomaly ? 0.9 : 0.4} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          )}

          {result.anomalies && result.anomalies.length > 0 && (
            <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Flagged Transactions</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Click any row to see AI explanation</p>
                </div>
                <span className="text-xs font-semibold bg-red-50 dark:bg-red-900/20 text-red-500 px-3 py-1.5 rounded-lg border border-red-100 dark:border-red-900/40">
                  {result.anomalies.length} flagged
                </span>
              </div>
              <div className="space-y-2">
                {result.anomalies.map((item, i) => (
                  <AnomalyRow key={i} item={item} index={i} />
                ))}
              </div>
            </div>
          )}

          {result.anomalies && result.anomalies.length === 0 && (
            <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-8 text-center">
              <ShieldCheck size={32} className="text-emerald-500 mx-auto mb-3" />
              <h3 className="font-bold text-emerald-700 dark:text-emerald-400 text-lg">All Clear!</h3>
              <p className="text-sm text-emerald-600 dark:text-emerald-500 mt-1">
                No anomalies detected. Everything looks clean.
              </p>
            </div>
          )}

        </div>
      )}
    </div>
  );
}