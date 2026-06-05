import { Table } from "lucide-react";

export default function DataPreview({ columnNames, preview }) {
  return (
    <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">

      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 dark:border-gray-800">
        <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
          <Table size={16} className="text-violet-500" />
        </div>
        <div>
          <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Dataset Preview</h2>
          <p className="text-xs text-gray-400">First 8 rows</p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-900/60">
              {columnNames.map((col, i) => (
                <th
                  key={i}
                  className="px-4 py-3 text-left font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap border-b border-gray-100 dark:border-gray-800"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {preview.map((row, i) => (
              <tr
                key={i}
                className="border-b border-gray-50 dark:border-gray-800/60 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
              >
                {columnNames.map((col, j) => (
                  <td
                    key={j}
                    className="px-4 py-3 text-gray-600 dark:text-gray-300 whitespace-nowrap"
                  >
                    {row[col]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
