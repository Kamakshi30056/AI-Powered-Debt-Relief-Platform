# 🏦 AI Powered Debt Relief & Financial Recovery Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)
[![Python Version](https://img.shields.io/badge/Python-3.11-blue.svg)](requirements.txt)
[![React Version](https://img.shields.io/badge/React-19-cyan.svg)](package.json)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104.1-emerald.svg)](requirements.txt)

AI-Powered Debt Relief & Financial Recovery Platform is an intelligent web application that simplifies debt management, calculates financial stress metrics, recommends lump-sum settlements, and drafts customized creditor negotiation correspondence using the Google Gemini API.

---

## 🏗️ Architecture Diagram

```mermaid
graph TD
    User([User / Browser]) <-->|React, Axios, Framer Motion| Frontend[Vite React Frontend]
    Frontend <-->|REST API / JWT| Backend[FastAPI Backend]
    Backend <-->|SQLAlchemy ORM| Database[(SQLite Database)]
    Backend <-->|HTTPS Async Request| GeminiAPI[Google Gemini API]
```

## 🗄️ Database ER Diagram

```mermaid
erDiagram
    Users ||--o{ Loans : owns
    Users ||--o{ AIHistory : generates
    Users ||--o{ Analytics : snapshots
    
    Users {
        int id PK
        string username UNIQUE
        string email UNIQUE
        string hashed_password
        string full_name
        string phone
        float monthly_income
        string gemini_api_key
        string theme_preference
        datetime created_at
    }
    
    Loans {
        int id PK
        int user_id FK
        string loan_name
        string lender_name
        string loan_type
        float outstanding_amount
        float original_amount
        float interest_rate
        float emi_amount
        string due_date
        int overdue_months
        string status
        string priority
        string notes
        datetime created_at
    }
    
    AIHistory {
        int id PK
        int user_id FK
        int loan_id FK "Nullable"
        string prompt_type
        string prompt_text
        string ai_response
        string status
        datetime created_at
    }
    
    Analytics {
        int id PK
        int user_id FK
        float total_outstanding
        float total_emi
        float debt_to_income
        float financial_health_score
        float debt_stress_score
        float monthly_surplus
        datetime snapshot_date
    }
```

---

## ✨ Features

1. **Authentication & Profile**: Complete secure JWT-based authentication flow with password hashing (bcrypt) and protected routes.
2. **Dashboard Overview**: Financial KPIs (Total Loans, Total Outstanding, Monthly EMI, Debt Stress Score, Financial Health Score, Monthly Surplus, and Savings Potential) with beautiful dynamic charts.
3. **Loan Management**: Complete CRUD operations for loan tracking (Loan Name, Lender Name, Loan Type, Outstanding Amount, Interest Rate, EMI, Due Date, Overdue Months, and Status) with filter and search functionalities.
4. **Financial Analysis**: Accurate indicators (Debt-to-Income Ratio, Monthly Surplus, Debt Stress Level, EMI Ratio, and recommended Settlement ratios) paired with animated progress bars and risk gauges.
5. **AI Settlement Recommendation**: Gemini-powered lump-sum settlement evaluation, priority ranks, risk mitigation advice, and custom strategies based on financial metrics.
6. **AI Negotiation Letter Generator**: Professional correspondence drafting (Settlement Proposals, Hardship Forbearances, Loan Restructuring, and Dispute Notices) complete with email and print-ready options, clipboard copying, and downloading.
7. **Negotiation History**: Central repository of past generated strategies and creditor drafts.
8. **Advanced Analytics Dashboard**: Responsive charts detailing loan distributions, debt reduction curves, and financial health trends.
9. **Settings Configurations**: Toggle interfaces, update password credentials, configure profiles, or input custom Gemini API keys.
10. **Modern Premium Design**: Fully responsive interface using Glassmorphism, smooth Framer Motion animations, emerald/blue gradients, and seamless Dark/Light toggle.

---

## 🛠️ Tech Stack

| Component | Technology | Description |
|---|---|---|
| **Frontend** | React.js (v19) | Modern component architecture |
| | Vite | Fast dev server and asset bundles |
| | Tailwind CSS (v4) | Fluid styling and utility classes |
| | React Router (v7) | Declared client-side routing |
| | Axios | Request handling with interceptors |
| | Recharts | Interactive financial visualizations |
| | Framer Motion | Smooth interface transitions |
| **Backend** | FastAPI | High-performance Python ASGI framework |
| | SQLAlchemy ORM | SQL abstraction mapping to SQLite |
| | Uvicorn | ASGI web server execution |
| | Pydantic (v2) | Strict request/response schema parsing |
| **AI** | Google Gemini API | Strategic advice & document drafting |

---

## 📁 Project Structure

```
AI-Powered-Debt-Relief-Platform/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # ConfirmModal, RiskMeter, LoadingSpinner, etc.
│   │   │   └── layout/         # Sidebar, Navbar, AppLayout, ProtectedRoute
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── pages/
│   │   │   ├── ai/             # AIRecommendationsPage, LetterGeneratorPage
│   │   │   ├── analytics/      # AnalyticsDashboardPage
│   │   │   ├── analysis/       # FinancialAnalysisPage
│   │   │   ├── auth/           # LoginPage, RegisterPage
│   │   │   ├── dashboard/      # DashboardPage
│   │   │   ├── history/        # NegotiationHistoryPage
│   │   │   ├── loans/          # LoansPage, LoanFormPage
│   │   │   └── settings/       # SettingsPage
│   │   ├── services/           # api.js (Axios instance & endpoint functions)
│   │   ├── App.jsx             # Main router
│   │   ├── index.css           # Tailwind + Custom utilities
│   │   └── main.jsx            # Entry point
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
├── app/
│   ├── routers/
│   │   ├── auth.py
│   │   ├── loans.py
│   │   ├── analytics.py
│   │   ├── ai.py
│   │   └── settings.py
│   ├── auth.py                 # JWT token utils & password hashing
│   ├── database.py             # SQLite / SQLAlchemy connection
│   ├── models.py               # ORM database models
│   ├── schemas.py              # Pydantic schemas
│   ├── main.py                 # FastAPI application root
│   └── requirements.txt
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── DEPLOYMENT.md
│   └── PROJECT_REPORT.md
├── .gitignore
├── .env.example
├── LICENSE
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+)
- **Python** (v3.10+)

### Setup Backend Server
1. Navigate to the root folder:
   ```bash
   cd AI-Powered-Debt-Relief-Platform
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r app/requirements.txt
   ```
4. Copy the environment variables example:
   ```bash
   cp .env.example .env
   ```
   Modify `.env` to include your `GEMINI_API_KEY` and a custom `JWT_SECRET`.
5. Run the server from the root directory:
   ```bash
   uvicorn app.main:app --reload
   ```
   The API will be available at `http://localhost:8000`. Swaggers and interactive docs will load at `http://localhost:8000/docs`.

### Setup React Client
1. Navigate to the client folder:
   ```bash
   cd client
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   The application will load at `http://localhost:5173`.

---

## 🔑 Key Environment Variables

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Frontend client proxy target to backend | `http://localhost:8000` |
| `DATABASE_URL` | Database connection string | `sqlite:///./debtrelief.db` |
| `JWT_SECRET` | Secret key for generating JSON Web Tokens | `finrelief-secret-key-change-in-production` |
| `GEMINI_API_KEY` | Google Gemini API Authorization Key | *Optional (can configure in Settings)* |

---

## 📡 API Documentation
A detailed catalog of all endpoints, request payloads, response templates, and integration hooks is available in [API_DOCUMENTATION.md](file:///c:/Users/HP/OneDrive/Desktop/smartbridge/docs/API_DOCUMENTATION.md).

---

## 🚀 Deployment Guide
A step-by-step tutorial on hosting the FastAPI backend on Render, setting up the SQLite persistent storage, and deploying Vite to Vercel is detailed in [DEPLOYMENT.md](file:///c:/Users/HP/OneDrive/Desktop/smartbridge/docs/DEPLOYMENT.md).

---

## 📸 Screenshots
*(Ensure to update screenshots in production. Placed in `screenshots/`)*
- **Dashboard Overview**: `screenshots/dashboard.png`
- **Debt Calculations**: `screenshots/financial_analysis.png`
- **AI Recommendation Engine**: `screenshots/ai_recovery.png`
- **Creditor Letter Drafting**: `screenshots/negotiation_letter.png`

---

## 🔮 Future Enhancements
- **Automated Expense Tracking**: Integrate SMS parsing or bank statement uploads for automated budgeting.
- **Credit Score Rebuilding Guide**: Interactive tool detailing score progression plans.
- **Lender Settlement Tracking API**: API hooks for communicating directly with participating institutions.
- **Multi-lingual Document Generation**: Support for regional Indian languages for letters.

---

## 👥 Authors
- **Salumuri Hanumath Kamakshi** (https://github.com/Kamakshi30056)
- **Shaik Umera** (https://github.com/Umera23)
- **Shaik Afrina** (afrina169 https://share.google/plwtoLKaM2HvL49t4)
- **Lakshmi Sahithi Gubbala**
- **Abhijit Murari Kandada**

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
