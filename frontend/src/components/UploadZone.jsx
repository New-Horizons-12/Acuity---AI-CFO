import { useState, useRef } from "react";
import { UploadCloud, FileText, X } from "lucide-react";

export default function UploadZone({ onFileSelect, file, onClear }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped?.name.endsWith(".csv")) onFileSelect(dropped);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => !file && inputRef.current.click()}
      className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 cursor-pointer
        ${dragging
          ? "border-cyan-400 bg-cyan-50 dark:bg-cyan-500/10"
          : "border-gray-200 dark:border-gray-700 hover:border-cyan-400 dark:hover:border-cyan-500 bg-gray-50 dark:bg-gray-900/40"
        }
        ${file ? "cursor-default" : ""}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => onFileSelect(e.target.files[0])}
      />

      {file ? (
        <div className="flex items-center justify-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center">
            <FileText size={22} className="text-cyan-500" />
          </div>
          <div className="text-left">
            <p className="font-semibold text-gray-900 dark:text-white text-sm">{file.name}</p>
            <p className="text-xs text-gray-400 mt-0.5">{(file.size / 1024).toFixed(1)} KB · Ready to analyze</p>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onClear(); }}
            className="ml-4 p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400 hover:text-red-500 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div>
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 flex items-center justify-center mx-auto mb-4">
            <UploadCloud size={26} className="text-cyan-500" />
          </div>
          <p className="font-semibold text-gray-700 dark:text-gray-200 text-base">
            Drop your CSV here, or <span className="text-cyan-500">browse</span>
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Revenue, expenses, transactions, payroll — any financial CSV
          </p>
        </div>
      )}
    </div>
  );
}
