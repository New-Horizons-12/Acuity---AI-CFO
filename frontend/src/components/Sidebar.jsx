import {
  LayoutDashboard, TrendingUp, ShieldCheck,
  AlertTriangle, MessageSquareText, Receipt,
  Users, Sun, Moon, Zap,
} from "lucide-react";

var navItems = [
  { id: "dashboard",  label: "Dashboard",       icon: LayoutDashboard },
  { id: "assistant",  label: "AI Assistant",     icon: MessageSquareText },
  { id: "fraud",      label: "Fraud Detection",  icon: AlertTriangle },
  { id: "forecasting",label: "Forecasting",      icon: TrendingUp },
  { id: "compliance", label: "GST and Compliance", icon: ShieldCheck },
  { id: "payroll",    label: "Payroll",           icon: Users },
  { id: "invoices",   label: "Invoices",          icon: Receipt },
];

export default function Sidebar({ activePage, setActivePage, darkMode, setDarkMode }) {
  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white dark:bg-[#0d1424] border-r border-gray-200 dark:border-gray-800 flex flex-col z-50">

      <div className="p-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Zap size={18} className="text-white fill-white" />
          </div>
          <div>
            <p className="font-black text-sm text-gray-900 dark:text-white tracking-tight leading-none">Acuity</p>
            <p className="text-[9px] text-gray-400 uppercase tracking-[0.12em] mt-0.5">AI CFO</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(function(item) {
          var Icon = item.icon;
          var isActive = activePage === item.id;
          var baseCls = "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer ";
          var activeCls = "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400";
          var inactiveCls = "text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white";
          return (
            <button
              key={item.id}
              onClick={function() { setActivePage(item.id); }}
              className={baseCls + (isActive ? activeCls : inactiveCls)}
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-gray-800 space-y-1">
        <button
          onClick={function() { setDarkMode(!darkMode); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-all duration-150"
        >
          {darkMode ? <Sun size={17} /> : <Moon size={17} />}
          <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>
        </button>
        <p className="text-[10px] text-gray-300 dark:text-gray-700 text-center pt-1">Acuity v1.0 - Powered by AI</p>
      </div>

    </aside>
  );
}