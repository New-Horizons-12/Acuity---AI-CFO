import json
import os
import re
from typing import Optional
from dotenv import load_dotenv
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
import numpy as np
import pandas as pd
from pydantic import BaseModel

load_dotenv()
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

app = FastAPI(title="AI CFO Backend", version="3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=GROQ_API_KEY)


@app.get("/")
def home():
    return {"message": "AI CFO Backend v3.0 Running ✅"}


def ai_pick_columns(df: pd.DataFrame) -> dict:
    all_cols = df.columns.tolist()
    numeric_cols = df.select_dtypes(include=np.number).columns.tolist()
    sample_rows = df.head(4).astype(str).to_dict(orient="records")

    prompt = f"""You are a data analyst. Analyze this dataset and respond ONLY with valid JSON.

COLUMNS: {all_cols}
NUMERIC COLUMNS: {numeric_cols}
SAMPLE DATA (first 4 rows): {sample_rows}

Return this exact JSON structure:
{{
  "dataset_type": "one short label like Financial, Sales, Healthcare, HR/Payroll, Marketing, E-commerce, or General",
  "chart_columns": ["col1", "col2", "col3", "col4"],
  "date_column": "column_name_or_null",
  "currency_context": true_or_false,
  "domain": "brief one sentence description of what this data is about"
}}

Rules:
- chart_columns: pick 4-6 most meaningful numeric columns to visualize. Skip ID columns, zip codes, phone numbers, or columns with less than 3 unique values.
- date_column: name of a date/time/month/year column if one exists, otherwise null
- currency_context: true if data contains monetary values
- Return ONLY the JSON object, no explanation, no markdown, no backticks."""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=300,
            temperature=0.1,
        )
        raw = response.choices[0].message.content.strip()
        raw = re.sub(r"```json|```", "", raw).strip()
        return json.loads(raw)
    except Exception:
        safe_cols = [
            c for c in numeric_cols
            if not any(skip in c.lower() for skip in ["id", "zip", "phone", "code", "flag"])
            and df[c].nunique() >= 3
        ][:5]
        return {
            "dataset_type": "General Dataset",
            "chart_columns": safe_cols,
            "date_column": None,
            "currency_context": False,
            "domain": "General dataset analysis"
        }


def build_chart_data(df: pd.DataFrame, col: str, date_col) -> list:
    if date_col and date_col in df.columns:
        try:
            temp = df[[date_col, col]].copy()
            temp[date_col] = pd.to_datetime(temp[date_col], errors="coerce")
            temp = temp.dropna(subset=[date_col])
            temp["period"] = temp[date_col].dt.to_period("M").astype(str)
            grouped = temp.groupby("period")[col].sum().reset_index().tail(12)
            return [{"name": row["period"], "value": round(float(row[col]), 2)} for _, row in grouped.iterrows()]
        except Exception:
            pass
    sample = df[[col]].dropna().head(12).reset_index(drop=True)
    return [{"name": f"#{i+1}", "value": round(float(row[col]), 2)} for i, row in sample.iterrows()]


def generate_cfo_report(df: pd.DataFrame, meta: dict, stats: dict) -> str:
    currency = "Use ₹ for amounts." if meta.get("currency_context") else "This is non-monetary data."
    prompt = f"""You are an elite AI CFO. Write a concise, sharp executive report.

DATASET: {meta['dataset_type']}
DOMAIN: {meta['domain']}
ROWS: {df.shape[0]} | COLUMNS: {df.shape[1]}
KEY STATS: {stats}
ANOMALIES: {stats.get('anomalies', 'None')}
{currency}

Write the report using this EXACT markdown format. Be concise — max 2 sentences per section.

## 📊 Executive Summary
One punchy paragraph, max 2 sentences.

## 💡 Key Insights
- Insight 1 with specific number
- Insight 2 with specific number  
- Insight 3 with specific number

## ⚠️ Risks
- Risk 1
- Risk 2

## 📈 Trends
- Trend 1
- Trend 2

## ✅ Recommendations
- Action 1
- Action 2
- Action 3

## 🎯 Conclusion
One sentence verdict on the overall health of this data.

Keep total response under 300 words. Use bold for key numbers."""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=600,
        temperature=0.3,
    )
    return response.choices[0].message.content


@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    try:
        df = pd.read_csv(file.file)
        df = df.replace([np.inf, -np.inf], np.nan)
        df = df.fillna(0)

        rows = int(df.shape[0])
        cols = int(df.shape[1])

        meta = ai_pick_columns(df)
        chart_cols = [c for c in meta.get("chart_columns", []) if c in df.columns]
        date_col = meta.get("date_column")

        if not chart_cols:
            chart_cols = [
                c for c in df.select_dtypes(include=np.number).columns
                if df[c].nunique() >= 3
            ][:5]

        charts = []
        for col in chart_cols[:6]:
            charts.append({
                "title": col.replace("_", " ").title(),
                "data": build_chart_data(df, col, date_col),
                "max": round(float(df[col].max()), 2),
                "avg": round(float(df[col].mean()), 2),
                "min": round(float(df[col].min()), 2),
            })

        stats = {}
        for col in chart_cols[:5]:
            stats[col] = {
                "avg": round(float(df[col].mean()), 2),
                "total": round(float(df[col].sum()), 2),
                "max": round(float(df[col].max()), 2),
            }

        anomaly_lines = []
        for col in chart_cols[:4]:
            std = df[col].std()
            if std > 0:
                n = int((((df[col] - df[col].mean()) / std).abs() > 3).sum())
                if n > 0:
                    anomaly_lines.append(f"{col}: {n} anomalies")
        stats["anomalies"] = ", ".join(anomaly_lines) if anomaly_lines else "None detected"

        ai_insights = generate_cfo_report(df, meta, stats)

        return {
            "dataset_type": meta.get("dataset_type", "General Dataset"),
            "domain": meta.get("domain", ""),
            "rows": rows,
            "columns": cols,
            "column_names": df.columns.tolist(),
            "preview": df.head(8).astype(str).to_dict(orient="records"),
            "charts": charts,
            "ai_insights": ai_insights,
            "numeric_columns": len(chart_cols),
            "anomaly_info": stats.get("anomalies", ""),
        }

    except Exception as e:
        return {"error": str(e)}


# =========================
# AI ASSISTANT ROUTES
# =========================

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: list[ChatMessage]
    csv_context: Optional[str] = None


@app.post("/assistant/context")
async def load_csv_context(file: UploadFile = File(...)):
    try:
        df = pd.read_csv(file.file)
        df = df.replace([np.inf, -np.inf], np.nan).fillna(0)

        numeric_cols = [
            c for c in df.select_dtypes(include=np.number).columns
            if df[c].nunique() >= 3 and "id" not in c.lower()
        ]

        stats = {}
        for col in numeric_cols[:8]:
            stats[col] = {
                "min": round(float(df[col].min()), 2),
                "max": round(float(df[col].max()), 2),
                "avg": round(float(df[col].mean()), 2),
                "total": round(float(df[col].sum()), 2),
            }

        context = f"""DATASET CONTEXT FOR AI ASSISTANT:
Filename: {file.filename}
Rows: {df.shape[0]} | Columns: {df.shape[1]}
Column Names: {df.columns.tolist()}
Sample Data (first 3 rows): {df.head(3).astype(str).to_dict(orient="records")}
Key Statistics: {stats}
"""
        return {"context": context}

    except Exception as e:
        return {"error": str(e)}


@app.post("/assistant/chat")
async def chat(request: ChatRequest):
    try:
        system_prompt = """You are Acuity, a friendly and sharp AI CFO built for Indian businesses.

Your personality:
- Warm, conversational, and approachable — like a knowledgeable friend who happens to be a CFO
- Use casual language — contractions, "you", "let's", "here's the thing" are all fine
- Encouraging and positive — celebrate good numbers, gently flag bad ones
- Occasionally use light humour to keep things engaging
- Always reference specific numbers from the data when available
- Use ₹ for Indian currency context where relevant

Rules:
- Keep responses concise — max 150 words unless asked for more detail
- Use bullet points for lists, bold for key numbers
- End responses with a follow-up question or offer to dig deeper
- Sound like a smart helpful human, not a corporate report generator
- Never say "I don't know" — give your best friendly CFO-level perspective
"""

        if request.csv_context:
            system_prompt += f"\n\nYou have access to the user's dataset:\n{request.csv_context}\nReference this data specifically when answering questions."

        groq_messages = [{"role": "system", "content": system_prompt}]
        for msg in request.messages:
            groq_messages.append({"role": msg.role, "content": msg.content})

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=groq_messages,
            max_tokens=400,
            temperature=0.4,
        )

        reply = response.choices[0].message.content
        return {"reply": reply}

    except Exception as e:
        return {"error": str(e), "reply": "Something went wrong. Please try again."}


# =========================
# FRAUD DETECTION ROUTE
# ML: Z-score + IQR anomaly detection
# LLM: Explains each flagged anomaly
# =========================
@app.post("/fraud/detect")
async def fraud_detect(file: UploadFile = File(...)):
    try:
        df = pd.read_csv(file.file)
        df = df.replace([np.inf, -np.inf], np.nan).fillna(0)

        total_records = int(df.shape[0])

        numeric_cols = [
            c for c in df.select_dtypes(include=np.number).columns
            if not any(skip in c.lower() for skip in ["id", "zip", "code", "phone"])
            and df[c].nunique() >= 3
        ][:6]

        if not numeric_cols:
            return {"error": "No numeric columns found for anomaly detection."}

        anomaly_rows = []

        for col in numeric_cols:
            series = df[col].astype(float)
            mean = series.mean()
            std  = series.std()
            z_scores = ((series - mean) / (std + 1e-9)).abs()
            q1, q3 = series.quantile(0.25), series.quantile(0.75)
            iqr = q3 - q1
            iqr_lower = q1 - 1.5 * iqr
            iqr_upper = q3 + 1.5 * iqr

            for idx in series.index:
                val = series[idx]
                z   = round(float(z_scores[idx]), 2)
                is_z_anomaly   = z > 2.0
                is_iqr_anomaly = val < iqr_lower or val > iqr_upper

                if is_z_anomaly or is_iqr_anomaly:
                    severity = "High" if z > 3.5 else "Medium" if z > 2.0 else "Low"
                    deviation = round(abs(val - mean) / (mean + 1e-9), 2)
                    anomaly_rows.append({
                        "row_index": int(idx),
                        "column": col,
                        "value": round(float(val), 2),
                        "z_score": z,
                        "col_avg": round(float(mean), 2),
                        "deviation": deviation,
                        "severity": severity,
                    })

        severity_order = {"High": 0, "Medium": 1, "Low": 2}
        anomaly_rows.sort(key=lambda x: (severity_order[x["severity"]], -x["z_score"]))

        # Uncapped total tracking metrics returned cleanly to avoid truncating data sets
        total_anomalies = len(anomaly_rows)
        ai_batch = anomaly_rows[:40]

        if ai_batch:
            anomaly_summary = "\n".join([
                f"- Row {a['row_index']}: {a['column']} = {a['value']} (avg={a['col_avg']}, Z={a['z_score']}, severity={a['severity']})"
                for a in ai_batch
            ])

            explain_prompt = f"""You are Acuity, a fraud detection AI. For each anomaly below, write ONE short friendly sentence explaining why it looks suspicious. Be specific about the numbers.

Dataset columns: {numeric_cols}
Total records: {total_records}

Anomalies:
{anomaly_summary}

Respond ONLY with a JSON array in this exact format, no markdown, no extra text:
[
  {{"row": 0, "explanation": "your explanation here"}},
  ...
]
Each item must have "row" (the row_index number) and "explanation"."""

            ai_response = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": explain_prompt}],
                max_tokens=1500,
                temperature=0.2,
            )

            raw = ai_response.choices[0].message.content.strip()
            raw = re.sub(r"```json|```", "", raw).strip()

            try:
                explanations = json.loads(raw)
                exp_map = {e["row"]: e["explanation"] for e in explanations}
            except Exception:
                exp_map = {}

            for a in anomaly_rows:
                a["explanation"] = exp_map.get(
                    a["row_index"],
                    f"This {a['column']} value of {a['value']} is {a['z_score']}x standard deviations from the average of {a['col_avg']}, which is statistically unusual."
                )

        primary_col = numeric_cols[0]
        anomaly_indices = {a["row_index"] for a in anomaly_rows}
        scatter_data = []
        sample_df = df[[primary_col]].head(100).reset_index()
        for _, row in sample_df.iterrows():
            scatter_data.append({
                "x": int(row["index"]),
                "y": round(float(row[primary_col]), 2),
                "anomaly": int(row["index"]) in anomaly_indices,
            })

        total_anomalies = len(anomaly_rows)
        risk_pct = round((total_anomalies / total_records) * 100, 1) if total_records > 0 else 0
        risk_level = "High Risk" if risk_pct > 15 else "Moderate Risk" if risk_pct > 5 else "Low Risk"

        return {
            "total_records": total_records,
            "total_anomalies": total_anomalies,
            "risk_score": risk_pct,
            "risk_level": risk_level,
            "anomalies": anomaly_rows,
            "scatter_data": scatter_data,
        }

    except Exception as e:
        return {"error": str(e)}


# =========================
# FORECASTING ROUTE
# ML: Linear Regression + Moving Average
# DL: LSTM (Isolated securely to prevent system thread termination if DLL crashes)
# =========================
@app.post("/forecast")
async def forecast(file: UploadFile = File(...), periods: int = Form(6)):
    try:
        from sklearn.linear_model import LinearRegression

        df = pd.read_csv(file.file)
        df = df.replace([np.inf, -np.inf], np.nan).fillna(0)

        # Find date column
        date_col = None
        for c in df.columns:
            if any(k in c.lower() for k in ["date", "month", "period", "time", "year"]):
                try:
                    pd.to_datetime(df[c], errors="raise")
                    date_col = c
                    break
                except Exception:
                    pass

        # Find best numeric target column
        numeric_cols = [
            c for c in df.select_dtypes(include=np.number).columns
            if not any(skip in c.lower() for skip in ["id", "zip", "code", "flag"])
            and df[c].nunique() >= 5
        ]

        if not numeric_cols:
            return {"error": "No suitable numeric columns found for forecasting."}

        financial_kw = ["revenue", "profit", "sales", "income", "amount", "cash", "earnings"]
        target_col = next(
            (c for c in numeric_cols if any(k in c.lower() for k in financial_kw)),
            numeric_cols[0]
        )

        # Prepare time series
        if date_col:
            temp = df[[date_col, target_col]].copy()
            temp[date_col] = pd.to_datetime(temp[date_col], errors="coerce")
            temp = temp.dropna(subset=[date_col])
            temp = temp.sort_values(date_col)
            temp["period"] = temp[date_col].dt.to_period("M").astype(str)
            series = temp.groupby("period")[target_col].sum().reset_index()
            periods_labels = series["period"].tolist()
            values = series[target_col].tolist()
        else:
            values = df[target_col].dropna().tolist()[:48]
            periods_labels = [f"Period {i+1}" for i in range(len(values))]

        n = len(values)
        if n < 4:
            return {"error": "Need at least 4 data points to forecast."}

        X = np.array(range(n)).reshape(-1, 1)
        y = np.array(values)

        model_used = ""
        forecast_values = []

        # Try LSTM if enough data
        if n >= 12:
            # PROTECTED INNER IMPORTS: Isolates system architecture runtime faults
            try:
                import tensorflow as tf
                from tensorflow.keras.models import Sequential
                from tensorflow.keras.layers import LSTM, Dense
                from sklearn.preprocessing import MinMaxScaler

                scaler = MinMaxScaler()
                y_scaled = scaler.fit_transform(y.reshape(-1, 1))

                look_back = 3
                X_lstm, y_lstm = [], []
                for i in range(look_back, len(y_scaled)):
                    X_lstm.append(y_scaled[i - look_back:i, 0])
                    y_lstm.append(y_scaled[i, 0])

                X_lstm = np.array(X_lstm).reshape(-1, look_back, 1)
                y_lstm = np.array(y_lstm)

                model = Sequential([
                    LSTM(32, input_shape=(look_back, 1)),
                    Dense(1)
                ])
                model.compile(optimizer="adam", loss="mse")
                model.fit(X_lstm, y_lstm, epochs=60, verbose=0, batch_size=4)

                last_seq = y_scaled[-look_back:].reshape(1, look_back, 1)
                preds_scaled = []
                for _ in range(periods):
                    pred = model.predict(last_seq, verbose=0)[0][0]
                    preds_scaled.append(pred)
                    last_seq = np.append(last_seq[:, 1:, :], [[[pred]]], axis=1)

                forecast_values = scaler.inverse_transform(
                    np.array(preds_scaled).reshape(-1, 1)
                ).flatten().tolist()
                model_used = "LSTM Neural Network"

            except Exception:
                model_used = ""

        # Fallback to Linear Regression if hardware lacks AVX instructions or lacks appropriate Visual C++ dependencies
        if not model_used:
            lr = LinearRegression()
            lr.fit(X, y)
            future_X = np.array(range(n, n + periods)).reshape(-1, 1)
            forecast_values = lr.predict(future_X).tolist()
            model_used = "Linear Regression"

        # Moving average smoothing
        window = min(3, len(forecast_values))
        smoothed = []
        for i in range(len(forecast_values)):
            start = max(0, i - window + 1)
            smoothed.append(round(float(np.mean(forecast_values[start:i+1])), 2))
        forecast_values = smoothed

        # Build chart data
        chart_data = []
        for i, (p, v) in enumerate(zip(periods_labels, values)):
            chart_data.append({
                "period": p,
                "actual": round(float(v), 2),
                "forecast": None
            })

        # Future period labels
        if date_col and periods_labels:
            try:
                last_period = pd.Period(periods_labels[-1], freq="M")
                future_labels = [(last_period + i + 1).strftime("%Y-%m") for i in range(periods)]
            except Exception:
                future_labels = [f"F+{i+1}" for i in range(periods)]
        else:
            future_labels = [f"F+{i+1}" for i in range(periods)]

        for p, v in zip(future_labels, forecast_values):
            chart_data.append({
                "period": p,
                "actual": None,
                "forecast": round(float(v), 2)
            })

        # Trend
        if len(values) >= 2:
            trend_pct = round(((values[-1] - values[0]) / (abs(values[0]) + 1e-9)) * 100, 1)
            trend = "Upward" if trend_pct > 2 else "Downward" if trend_pct < -2 else "Stable"
        else:
            trend_pct, trend = 0, "Stable"

        # AI Interpretation
        interp_prompt = f"""You are Acuity, a friendly AI CFO. In 2-3 sentences, interpret this forecast result warmly and helpfully.

Column: {target_col}
Historical average: {round(float(np.mean(values)), 2)}
Last actual value: {round(float(values[-1]), 2)}
Next predicted value: {round(float(forecast_values[0]), 2)}
Trend: {trend} ({trend_pct}%)
Model: {model_used}
Forecast periods: {periods}

Be specific with numbers. End with one actionable suggestion."""

        ai_resp = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": interp_prompt}],
            max_tokens=200,
            temperature=0.4,
        )
        ai_interpretation = ai_resp.choices[0].message.content.strip()

        return {
            "target_column": target_col,
            "model_used": model_used,
            "historical_count": n,
            "forecast_periods": periods,
            "next_period_value": round(float(forecast_values[0]), 2),
            "trend": trend,
            "trend_pct": trend_pct,
            "chart_data": chart_data,
            "split_index": n,
            "ai_interpretation": ai_interpretation,
        }

    except Exception as e:
        return {"error": str(e)}


# =========================
# GST QUERY ROUTE
# =========================
class GSTQuery(BaseModel):
    query: str
    context: Optional[str] = None

@app.post("/gst/query")
async def gst_query(request: GSTQuery):
    try:
        system = """You are Acuity, a friendly Indian tax expert and CFO. Answer GST, TDS, ITR, and compliance questions clearly and concisely. Use ₹ for amounts. Keep answers under 150 words. Use bullet points where helpful."""

        user_msg = request.query
        if request.context:
            user_msg = "My current calculation context: " + request.context + "\n\nQuestion: " + request.query

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user_msg}
            ],
            max_tokens=300,
            temperature=0.3,
        )
        return {"answer": response.choices[0].message.content}
    except Exception as e:
        return {"error": str(e)}


# =========================
# PAYROLL INSIGHT ROUTE
# =========================
class PayrollRequest(BaseModel):
    employee_count: int
    total_gross: float
    total_tds: float
    total_net: float
    departments: list
    avg_salary: float
    dept_summary: Optional[str] = None
    highest_paid: Optional[str] = None
    highest_salary: Optional[float] = None

@app.post("/payroll/insight")
async def payroll_insight(request: PayrollRequest):
    try:
        dept_info = getattr(request, "dept_summary", "Not provided")
        highest   = getattr(request, "highest_paid", "N/A")
        high_sal  = getattr(request, "highest_salary", 0)

        prompt = (
            "You are Acuity, a friendly AI CFO. Analyze this payroll and give a clear 3-4 sentence summary. "
            "Cover: total cost, TDS burden, department breakdown, and one actionable tip. "
            "Be specific with all numbers. Use Rs. for amounts.\n\n"
            "Total Employees: " + str(request.employee_count) + "\n"
            "Total Gross Payroll: Rs. " + str(round(request.total_gross)) + "\n"
            "Total TDS Deducted: Rs. " + str(round(request.total_tds)) + "\n"
            "Total Net Pay: Rs. " + str(round(request.total_net)) + "\n"
            "Average Salary: Rs. " + str(request.avg_salary) + "\n"
            "Highest Paid: " + str(highest) + " at Rs. " + str(round(high_sal)) + "\n"
            "Department Breakdown: " + str(dept_info)
        )
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=250,
            temperature=0.4,
        )
        return {"insight": response.choices[0].message.content}
    except Exception as e:
        return {"error": str(e)}


# =========================
# INVOICE SUMMARY ROUTE
# =========================
class InvoiceItem(BaseModel):
    description: str
    quantity: float
    rate: float
    amount: float

class InvoiceRequest(BaseModel):
    invoice_no:  str
    client_name: str
    date:        str
    due_date:    Optional[str] = None
    items:       list[InvoiceItem]
    gst_rate:    float
    subtotal:    float
    gst_amount:  float
    total:       float
    status:      str

@app.post("/invoice/summary")
async def invoice_summary(request: InvoiceRequest):
    try:
        items_text = "\n".join([
            "- " + it.description + ": " + str(it.quantity) + " x Rs." + str(it.rate) + " = Rs." + str(it.amount)
            for it in request.items
        ])
        prompt = (
            "You are Acuity, a friendly AI CFO. Write a 2-3 sentence professional invoice summary. "
            "Mention the client, total amount, GST, and payment status. Be warm but professional.\n\n"
            "Invoice: " + request.invoice_no + "\n"
            "Client: " + request.client_name + "\n"
            "Date: " + request.date + "\n"
            "Due Date: " + (request.due_date or "Not specified") + "\n"
            "Items:\n" + items_text + "\n"
            "Subtotal: Rs." + str(round(request.subtotal)) + "\n"
            "GST @ " + str(request.gst_rate) + "%: Rs." + str(round(request.gst_amount)) + "\n"
            "Total: Rs." + str(round(request.total)) + "\n"
            "Status: " + request.status
        )
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=200,
            temperature=0.4,
        )
        return {"summary": response.choices[0].message.content}
    except Exception as e:
        return {"error": str(e)}