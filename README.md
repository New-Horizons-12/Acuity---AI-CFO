# Acuity — AI CFO & Financial Intelligence Suite

Acuity is an advanced, comprehensive AI-powered CFO and financial intelligence platform designed specifically for Indian businesses. It provides powerful automated tools for data analysis, invoice summaries, fraud & anomaly detection, forecasting, payroll analytics, and GST / tax compliance.

By leveraging state-of-the-art Large Language Models (LLMs) alongside robust Machine Learning (ML) techniques, Acuity acts as a warm, knowledgeable, and proactive financial advisor, translating complex spreadsheets and financial regulations into clear, actionable, and conversational business insights.

---

## 🚀 Key Features

### 1. 📊 Executive Dashboard
- **Instant Data Analysis:** Upload any financial or business CSV to automatically parse its structure, select key numeric and temporal metrics, and construct clean, dynamic visualization charts.
- **AI Executive Summary:** Automatically generates a concise and sharp executive report featuring key insights, trends, risks, and recommendations tailored to the uploaded dataset.

### 2. 💬 Acuity Assistant
- **Context-Aware Financial Expert:** A friendly, approachable chatbot ("Acuity") that acts like a knowledgeable friend.
- **Deep CSV Context:** When you upload a CSV, the Assistant gains full context of your rows, columns, and key stats to answer highly specific questions about your business data.

### 3. 🛡️ Fraud & Anomaly Detection
- **Hybrid ML/LLM Detection Engine:** Implements a Z-score and Interquartile Range (IQR) algorithm to flag statistical anomalies in numeric financial data.
- **Smart Explanations:** Employs an LLM to explain each flagged anomaly in warm, friendly, plain English (e.g., indicating why a specific value is suspicious relative to the average).
- **Interactive Risk Map:** Visualizes data points on a scatter chart, highlighting outliers for quick investigation.

### 4. 📈 Forecasting
- **Linear Regression & Moving Average:** Employs classical machine learning to construct a trend forecast for key financial target columns (like revenue, profit, or sales) over a customizable number of periods.
- **Interactive Graphs:** Plots actual historical values alongside the predicted trend.
- **AI Interpretation:** Provides a warm, 2-to-3 sentence CFO interpretation of the forecast with actionable business recommendations.

### 5. 📜 GST & Tax Compliance Assistant
- **Expert Query Engine:** Handles complex queries regarding GST, TDS, ITR, and corporate compliance in India.
- **Tax Calculation Support:** Integrates with user-provided calculation contexts to offer instant and accurate tax answers.

### 6. 👥 Payroll Analytics
- **Summary Reports:** Analyzes key payroll inputs—including employee counts, gross/net pay, TDS burdens, and department distributions—to output a clear breakdown and actionable compensation tips.

### 7. 🧾 Invoices
- **Invoice Overview & Summary:** Processes structured invoice items, tax rates (GST), and status parameters to generate warm, professional, client-ready business summaries.

---

## 🛠️ Tech Stack

### Backend
- **Framework:** FastAPI (Python 3.10+)
- **Analysis & ML:** Pandas, NumPy, Scikit-learn
- **AI & LLM Integration:** Groq SDK (running `llama-3.3-70b-versatile` models)
- **Configuration & Utilities:** Python-Dotenv, Pydantic, Python-Multipart

### Frontend
- **Framework:** React 19 (via Vite)
- **Styling:** Tailwind CSS (including `@tailwindcss/typography`), Lucide React icons, Framer Motion animations
- **Data Visualization:** Recharts
- **Content Rendering:** React Markdown

---

## ⚙️ Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Python](https://www.python.org/) (v3.10 or higher recommended)
- A [Groq API Key](https://console.groq.com/) for accessing LLM services.

---

### 📂 Repository Structure

```text
├── backend/
│   ├── main.py              # FastAPI main router, routes, ML logic, and LLM prompts
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── src/                 # React application source code
│   │   ├── components/      # Reusable UI components (Sidebar, etc.)
│   │   ├── pages/           # Application views (Dashboard, GST, Invoices, etc.)
│   │   ├── App.jsx          # App router and main shell
│   │   └── main.jsx         # App entry point
│   ├── package.json         # Frontend dependencies and run scripts
│   └── index.html           # HTML template
└── README.md                # This comprehensive documentation
```

---

### 🔧 Setup & Installation

#### 1. Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment and activate it:**
   ```bash
   # On macOS/Linux:
   python3 -m venv venv
   source venv/bin/activate

   # On Windows (Command Prompt):
   python -m venv venv
   venv\Scripts\activate
   ```

3. **Install the required Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure your environment variables:**
   Create a `.env` file in the `backend/` directory and add your Groq API Key:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   ```

5. **Start the FastAPI server:**
   ```bash
   uvicorn main:app --host 127.0.0.1 --port 8000 --reload
   ```
   The backend API will be available at `http://127.0.0.1:8000` (Swagger docs are accessible at `http://127.0.0.1:8000/docs`).

---

#### 2. Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install the Node.js packages:**
   ```bash
   npm install
   ```

3. **Start the Vite development server:**
   ```bash
   npm run dev
   ```
   The frontend application will be served locally, typically at `http://localhost:5173`. Open this URL in your web browser to interact with Acuity!

---

## 🔒 Environment Variables

| Variable | Description | Required | Default |
|---|---|---|---|
| `GROQ_API_KEY` | Your api key for Groq Cloud API platform (to access llama-3.3-70b). | Yes | None |

---

## 🎨 Design Philosophy & Customization
- **Theme Support:** Fully supports dark/light modes out of the box using Tailwind CSS classes.
- **Approachable CFO Tone:** System prompts are tailored to match the tone of "Acuity" — a warm, professional, Indian tax/CFO companion who celebrates milestones, uses ₹ context appropriately, and keeps instructions concise and easy to understand.
