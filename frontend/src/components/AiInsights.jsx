import { Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function AiInsights({ insights }) {
  return (
    <div className="bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">

      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-cyan-500/5 to-blue-500/5">
        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
          <Sparkles size={16} className="text-cyan-500" />
        </div>
        <div>
          <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Executive AI CFO Report</h2>
          <p className="text-xs text-gray-400">AI-generated · Concise · Actionable</p>
        </div>
      </div>

      {/* Markdown Content */}
      <div className="px-6 py-6 space-y-1">
        <ReactMarkdown
          components={{
            h2: ({ children }) => (
              <h2 className="text-sm font-bold text-gray-900 dark:text-white mt-6 mb-2 first:mt-0 flex items-center gap-2">
                {children}
              </h2>
            ),
            p: ({ children }) => (
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-2">
                {children}
              </p>
            ),
            ul: ({ children }) => (
              <ul className="space-y-1.5 mb-3 ml-1">
                {children}
              </ul>
            ),
            li: ({ children }) => (
              <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-500 flex-shrink-0" />
                <span>{children}</span>
              </li>
            ),
            strong: ({ children }) => (
              <strong className="font-semibold text-gray-900 dark:text-white">
                {children}
              </strong>
            ),
          }}
        >
          {insights}
        </ReactMarkdown>
      </div>

    </div>
  );
}