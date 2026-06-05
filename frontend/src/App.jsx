import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Assistant from "./pages/Assistant";
import FraudDetection from "./pages/FraudDetection";
import GST from "./pages/GST";
import Payroll from "./pages/Payroll";
import Invoices from "./pages/Invoices";      
import Forecasting from "./pages/Forecasting";  
import "./index.css";

function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [activePage, setActivePage] = useState("dashboard");

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-[#0a0f1e] text-gray-900 dark:text-white transition-colors duration-300">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />
      
      <main className="flex-1 ml-64 p-8 overflow-auto min-h-screen bg-gray-50 dark:bg-[#0a0f1e] transition-colors duration-300">
        {/* Core Direct Page Router Switches — Zero Auth Intercepts */}
        {activePage === "dashboard"   && <Dashboard />}
        {activePage === "assistant"   && <Assistant />}
        {activePage === "fraud"       && <FraudDetection />}
        {activePage === "compliance"  && <GST />}
        {activePage === "payroll"     && <Payroll />}
        {activePage === "invoices"    && <Invoices />}
        {activePage === "forecasting" && <Forecasting />}
      </main>
    </div>
  );
}

export default App;