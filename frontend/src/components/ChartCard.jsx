import { useEffect, useRef, useState } from "react";
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 shadow-xl text-sm">
        <p className="text-gray-400 text-xs mb-1">{label}</p>
        <p className="font-bold text-gray-900 dark:text-white">
          {Number(payload[0].value).toLocaleString()}
        </p>
      </div>
    );
  }
  return null;
};

export default function ChartCard({ chart, index }) {
  const isLine = index % 3 === 2;
  const containerRef = useRef(null);
  const [ready, setReady] = useState(false);

  // Wait for container to mount before rendering Recharts
  // This fixes the blank chart bug caused by zero-width containers
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      ref={containerRef}
      className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 hover:border-gray-300 dark:hover:border-gray-700 transition-all duration-200"
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{chart.title}</h3>
          <p className="text-xs text-gray-400 mt-1">Avg: {Number(chart.avg).toLocaleString()}</p>
        </div>
        <div className="text-right text-xs text-gray-400 space-y-0.5">
          <p>↑ Max: {Number(chart.max).toLocaleString()}</p>
          <p>↓ Min: {Number(chart.min).toLocaleString()}</p>
        </div>
      </div>

      {/* Chart — only render after container is sized */}
      <div style={{ width: "100%", height: 220 }}>
        {ready && (
          <ResponsiveContainer width="100%" height="100%">
            {isLine ? (
              <LineChart data={chart.data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.4} />
                <XAxis
                  dataKey="name"
                  stroke="#6b7280"
                  tick={{ fontSize: 10, fill: "#6b7280" }}
                  tickLine={false}
                />
                <YAxis
                  stroke="#6b7280"
                  tick={{ fontSize: 10, fill: "#6b7280" }}
                  tickLine={false}
                  axisLine={false}
                  width={60}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#22d3ee"
                  strokeWidth={2.5}
                  dot={{ fill: "#22d3ee", r: 3, strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#22d3ee" }}
                />
              </LineChart>
            ) : (
              <BarChart data={chart.data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.4} />
                <XAxis
                  dataKey="name"
                  stroke="#6b7280"
                  tick={{ fontSize: 10, fill: "#6b7280" }}
                  tickLine={false}
                />
                <YAxis
                  stroke="#6b7280"
                  tick={{ fontSize: 10, fill: "#6b7280" }}
                  tickLine={false}
                  axisLine={false}
                  width={60}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="value"
                  fill="#22d3ee"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
