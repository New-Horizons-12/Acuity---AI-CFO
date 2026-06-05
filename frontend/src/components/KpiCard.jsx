export default function KpiCard({ label, value, sub, accent }) {
  const colors = {
    cyan: "text-cyan-500 dark:text-cyan-400",
    blue: "text-blue-500 dark:text-blue-400",
    violet: "text-violet-500 dark:text-violet-400",
    emerald: "text-emerald-500 dark:text-emerald-400",
  };

  return (
    <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 hover:border-gray-300 dark:hover:border-gray-700 transition-all duration-200">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-3">{label}</p>
      <p className={`text-3xl font-bold tracking-tight ${colors[accent] || colors.cyan}`}>
        {value}
      </p>
      {sub && <p className="text-xs text-gray-400 mt-2">{sub}</p>}
    </div>
  );
}
