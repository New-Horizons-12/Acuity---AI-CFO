import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { TrendingUp, Upload, Loader2, Brain, Activity, AlertCircle, Sparkles } from "lucide-react";

function StatCard({ label, value, sub, color }) {
  const colors = {
    cyan:    "text-cyan-500 dark:text-cyan-400",
    violet:  "text-violet-500 dark:text-violet-400",
    emerald: "text-emerald-500 dark:text-emerald-400",
    orange:  "text-orange-500 dark:text-orange-400",
  };
  return (
    <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">{label}</p>
      <p className={"text-2xl font-bold " + (colors[color] || colors.cyan)}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function Forecasting() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [periods, setPeriods] = useState(6);
  const fileRef = useRef(null);

  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const handleAnalyze = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("periods", periods);
    
    try {
      setLoading(true);
      setError(null);
      setResult(null);

      const res = await axios.post("https://acuity-backend-vojw.onrender.com//forecast", formData);
      
      if (res.data && res.data.error) {
        setError(res.data.error);
      } else if (res.data) {
        setResult(res.data);
      } else {
        setError("Received an empty response blueprint matrix from host.");
      }
    } catch (err) {
      setError("Could not match runtime dependencies. Ensure FastAPI backend is active.");
    } finally {
      setLoading(false);
    }
  };

  const renderNativeChart = () => {
    if (!result || !result.chart_data || result.chart_data.length === 0) return null;

    const data = result.chart_data;
    const width = 850;
    const height = 300;
    const paddingLeft = 65;
    const paddingRight = 30;
    const paddingTop = 20;
    const paddingBottom = 40;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    const values = data.map(d => Math.max(d.actual || 0, d.forecast || 0));
    const maxVal = Math.max(...values, 1.1) * 1.1;

    const pointsCount = data.length;
    const stepX = chartWidth / (pointsCount - 1 || 1);

    const getX = (index) => paddingLeft + index * stepX;
    const getY = (val) => paddingTop + chartHeight - (val / maxVal) * chartHeight;

    let linePath = "";
    data.forEach((d, i) => {
      if (d.forecast !== null && d.forecast !== undefined) {
        const x = getX(i);
        const y = getY(d.forecast);
        if (linePath === "") linePath += `M ${x} ${y}`;
        else linePath += ` L ${x} ${y}`;
      }
    });

    return (
      <div className="relative w-full overflow-x-auto pt-2 select-none">
        <svg width={width} height={height} className="overflow-visible">
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
            const currentY = paddingTop + chartHeight * ratio;
            const correspondingVal = Math.round(maxVal * (1 - ratio));
            return (
              <g key={idx}>
                <line x1={paddingLeft} y1={currentY} x2={width - paddingRight} y2={currentY} stroke="#374151" strokeWidth={1} opacity={0.15} strokeDasharray="4 4" />
                <text x={paddingLeft - 10} y={currentY + 4} fill="#6b7280" fontSize={10} textAnchor="end">{correspondingVal.toLocaleString()}</text>
              </g>
            );
          })}

          {data.map((d, i) => {
            if (d.actual === null || d.actual === undefined) return null;
            const barWidth = Math.min(stepX * 0.6, 30);
            const x = getX(i) - barWidth / 2;
            const y = getY(d.actual);
            const barHeight = Math.max(0, (paddingTop + chartHeight) - y);
            return (
              <rect key={`bar-${i}`} x={x} y={y} width={barWidth} height={barHeight} fill="#22d3ee" opacity={hoveredIndex === i ? 0.9 : 0.65} rx={3} />
            );
          })}

          {result.split_index && data[result.split_index - 1] && (
            <g>
              <line x1={getX(result.split_index - 1)} y1={paddingTop} x2={getX(result.split_index - 1)} y2={paddingTop + chartHeight} stroke="#6b7280" strokeWidth={1.5} strokeDasharray="4 4" />
              <text x={getX(result.split_index - 1)} y={paddingTop - 6} fill="#6b7280" fontSize={9} fontWeight="600" textAnchor="middle">PROJECTION INTERCEPT</text>
            </g>
          )}

          {linePath && <path d={linePath} fill="none" stroke="#a855f7" strokeWidth={3} strokeDasharray="6 4" />}

          {data.map((d, i) => {
            if (d.forecast === null || d.forecast === undefined) return null;
            return <circle key={`dot-${i}`} cx={getX(i)} cy={getY(d.forecast)} r={hoveredIndex === i ? 5 : 4} fill="#a855f7" stroke="#0d1424" strokeWidth={hoveredIndex === i ? 2 : 0} />;
          })}

          {data.map((d, i) => {
            const hitWidth = stepX;
            const hitX = getX(i) - hitWidth / 2;
            return (
              <rect
                key={`hit-${i}`} x={hitX} y={paddingTop} width={hitWidth} height={chartHeight} fill="transparent" className="cursor-crosshair"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseMove={(e) => setTooltipPos({ x: getX(i), y: getY(d.actual ?? d.forecast ?? 0) })}
                onMouseLeave={() => setHoveredIndex(null)}
              />
            );
          })}

          {data.map((d, i) => {
            if (data.length > 15 && i % 2 !== 0) return null;
            return <text key={`lbl-${i}`} x={getX(i)} y={paddingTop + chartHeight + 18} fill="#6b7280" fontSize={10} textAnchor="middle">{d.period}</text>;
          })}
        </svg>

        {hoveredIndex !== null && data[hoveredIndex] && (
          <div className="absolute z-30 pointer-events-none bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 shadow-xl text-xs text-gray-900 dark:text-white" style={{ left: `${tooltipPos.x + 15}px`, top: `${Math.min(tooltipPos.y, height - 90)}px`, transform: "translateY(-50%)" }}>
            <p className="font-semibold text-gray-400 mb-1.5">{data[hoveredIndex].period}</p>
            {data[hoveredIndex].actual !== null && <p className="text-[#22d3ee] mb-0.5">Observed Actual: <strong>{Number(data[hoveredIndex].actual).toLocaleString()}</strong></p>}
            {data[hoveredIndex].forecast !== null && <p className="text-[#a855f7]">AI Prediction: <strong>{Number(data[hoveredIndex].forecast).toLocaleString()}</strong></p>}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
          <TrendingUp className="text-violet-500" size={24} /> Predictive Trend Engine
        </h1>
        <p className="text-sm text-gray-400 mt-1">Upload historical financial statements — Acuity processes vector horizons seamlessly.</p>
      </div>

      <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity size={16} className="text-violet-500" />
          <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Target Dataset Workspace</h2>
        </div>

        <div onClick={() => fileRef.current.click()} className={"border-2 border-dashed rounded-xl p-8 text-center cursor-pointer " + (file ? "border-violet-400/40 bg-violet-50/50 dark:bg-violet-900/10" : "border-gray-200 dark:border-gray-700 hover:border-violet-400/40")}>
          {file ? (
            <div className="flex items-center justify-center gap-3">
              <p className="font-semibold text-sm text-gray-900 dark:text-white">{file.name}</p>
              <button onClick={(e) => { e.stopPropagation(); setFile(null); setResult(null); }} className="text-xs text-gray-400 hover:text-red-500">X</button>
            </div>
          ) : (
            <p className="text-sm text-gray-400">Drop your historical ledger CSV or <span className="text-violet-500">browse</span></p>
          )}
        </div>
        <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={(e) => { if (e.target.files[0]) setFile(e.target.files[0]); }} />

        <div className="mt-5 flex items-center gap-4">
          <label className="text-xs font-medium text-gray-400 uppercase">Horizon:</label>
          <div className="flex gap-2">
            {[3, 6, 9, 12].map((p) => (
              <button key={p} onClick={() => setPeriods(p)} className={"text-xs font-semibold px-3 py-1.5 rounded-lg border " + (periods === p ? "bg-violet-500/10 text-violet-500 border-violet-500/30" : "text-gray-400 border-gray-200 dark:border-gray-800")}>{p} M</button>
            ))}
          </div>
        </div>

        {error && <div className="mt-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 text-sm rounded-xl px-4 py-3">{error}</div>}

        <button onClick={handleAnalyze} disabled={!file || loading} className="mt-5 w-full py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-violet-500 to-purple-600 text-white disabled:opacity-40 flex items-center justify-center gap-2">
          {loading ? <><Loader2 size={16} className="animate-spin" /> Compiling models...</> : <><Brain size={16} /> Compute Trend Forecast</>}
        </button>
      </div>

      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Historical Base Nodes" value={result.historical_count} color="cyan" />
            <StatCard label="Target Horizons" value={result.forecast_periods} sub="intervals computed" color="violet" />
            <StatCard label="Imminent Next Output" value={result.next_period_value ? Number(result.next_period_value).toLocaleString() : "0"} color="emerald" />
            <StatCard label="Vector Trend Force" value={result.trend || "Stable"} sub={(result.trend_pct || "0") + "% skew"} color={result.trend === "Upward" ? "emerald" : "cyan"} />
          </div>

          <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-4">Vector Distribution ({result.target_column})</h3>
            <div className="bg-gray-50 dark:bg-[#070b12]/30 rounded-xl border p-4">{renderNativeChart()}</div>
          </div>

          {result.ai_interpretation && (
            <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed bg-gray-50/50 dark:bg-[#070b12]/30 rounded-xl p-4 shadow-inner">{result.ai_interpretation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}