import { useState } from "react";
import axios from "axios";
import { Loader2, BarChart2 } from "lucide-react";
import UploadZone from "../components/UploadZone";
import KpiCard from "../components/KpiCard";
import ChartCard from "../components/ChartCard";
import AiInsights from "../components/AiInsights";
import DataPreview from "../components/DataPreview";

export default function Dashboard() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      setLoading(true);
      setError(null);
      setResult(null);
      const response = await axios.post("https://acuity-backend-vojw.onrender.com//upload", formData);
      const data = response.data;
      if (data.error) setError(data.error);
      else setResult(data);
    } catch {
      setError("Could not connect to backend. Make sure FastAPI is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
          Financial Dashboard
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Upload any CSV — Acuity analyzes it and delivers CFO-grade insights instantly
        </p>
      </div>

      {/* Upload Card */}
      <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <BarChart2 size={16} className="text-cyan-500" />
          <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Upload Dataset</h2>
        </div>

        <UploadZone
          file={file}
          onFileSelect={setFile}
          onClear={() => { setFile(null); setResult(null); setError(null); }}
        />

        {error && (
          <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={!file || loading}
          className="mt-4 w-full py-3 rounded-xl font-semibold text-sm transition-all duration-300
            bg-gradient-to-r from-cyan-500 to-blue-600 text-white
            hover:from-cyan-400 hover:to-blue-500 hover:shadow-lg hover:shadow-cyan-500/20
            disabled:opacity-40 disabled:cursor-not-allowed
            flex items-center justify-center gap-2"
        >
          {loading
            ? <><Loader2 size={16} className="animate-spin" />Acuity is analyzing...</>
            : "Analyze with Acuity"
          }
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-6 animate-fade-in">

          {result.domain && (
            <div className="inline-flex items-center gap-2 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-xs font-medium px-3 py-1.5 rounded-full border border-cyan-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
              {result.domain}
            </div>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Total Rows" value={result.rows.toLocaleString()} accent="cyan" />
            <KpiCard label="Columns" value={result.columns} accent="blue" />
            <KpiCard label="Features Analyzed" value={result.numeric_columns} accent="violet" />
            <KpiCard label="Dataset Type" value={result.dataset_type} sub="AI detected" accent="emerald" />
          </div>

          {result.charts?.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
                Data Visualization
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {result.charts.map((chart, i) => (
                  <ChartCard key={i} chart={chart} index={i} />
                ))}
              </div>
            </div>
          )}

          <DataPreview columnNames={result.column_names} preview={result.preview} />

          {result.ai_insights && <AiInsights insights={result.ai_insights} />}

        </div>
      )}
    </div>
  );
}