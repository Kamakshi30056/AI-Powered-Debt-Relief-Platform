# Project Report: AI-Powered Debt Relief & Financial Recovery Platform

---

## 📝 Abstract

Modern retail banking has led to a major increase in consumer loan access. However, this has resulted in rise of personal debt issues. Borrowers with multiple lines of credit often struggle to track outstanding loans, manage EMIs, and negotiate settlement terms when facing financial distress. 

This project presents the **AI-Powered Debt Relief & Financial Recovery Platform**, a production-ready Web application built to assist distressed debtors. By utilizing a **FastAPI** backend with **SQLite/SQLAlchemy** and a **Vite React** frontend styled with **Tailwind CSS**, the platform calculates debt indicators (Debt-to-Income, Stress Score, Health Indices) and connects with the **Google Gemini API** to output custom lump-sum settlement targets, creditor communication strategies, and draft legal letters (OTS proposals, hardship requests, and restructuring filings). 

The platform offers a responsive, glassmorphic layout, enabling borrowers to organize, analyze, and negotiate their debt portfolios.

---

## 1. Introduction

### 1.1 Context & Background
In retail lending, high-interest consumer debt (credit cards, personal loans) often leads borrowers to a debt trap. Lenders operate collections departments, but borrowers lack simple, expert representation tools to calculate how much they can settle for and write legal hardship requests.

### 1.2 Problem Statement
Distressed borrowers face the following challenges:
- Lack of centralized visibility over multiple, fragmented loans.
- Difficulty calculating indicators like Debt-to-Income (DTI) and Debt Stress Level.
- High fees for professional credit counselors.
- Inability to draft legally compliant negotiation letters to submit to banks.

### 1.3 Objectives
- Build a secure user dashboard showing overall debt statistics, outstanding amounts, and EMI outflows.
- Formulate automated financial analysis engines calculating health indexes.
- Integrate large language models (Google Gemini) to generate personalized recovery strategies.
- Automate printing and downloading of formal creditor letters.
- Ensure complete visual responsiveness and modern, premium fintech design.

---

## 2. System Design

### 2.1 System Architecture
The application uses a decoupled client-server architecture:
- **Client (Frontend)**: Single Page Application (SPA) built using React.js, React Router, Recharts, and Framer Motion. Communications to backend endpoints are mediated via Axios with request/response interceptors to attach/validate JWT auth.
- **Server (Backend)**: FastAPI application providing REST API endpoints, security modules, data validation (Pydantic), and database operations.
- **Database**: SQLite (SQLAlchemy ORM) storing records for Users, Loans, AIHistory, and Analytics.
- **AI Engine**: Google Gemini API integration (HTTP call) generating strategy text and drafts.

```mermaid
graph LR
    User([Borrower]) <--> Client[React SPA]
    Client <-->|REST API + JWT| Server[FastAPI Server]
    Server <--> Database[(SQLite)]
    Server <-->|HTTPS REST| Gemini[Gemini API]
```

### 2.2 Database Schema Design
The database structure is normalized into four primary entities:
1. **Users**: Stores profile credentials, hashed passwords, monthly income, preference variables, and encrypted Gemini keys.
2. **Loans**: Tracks individual debt records. Linked to `Users` via a foreign key constraint.
3. **AIHistory**: Audits AI transactions including inputs, responses, types, and timestamps.
4. **Analytics**: Retains periodic financial snapshots to display timelines in charts.

---

## 3. Implementation Details

### 3.1 Financial Calculation Engine
 Ratios are computed dynamically on the server:
- **Debt-to-Income (DTI) / EMI Ratio**:
  $$\text{DTI} = \left(\frac{\text{Total Active EMIs}}{\text{Monthly Net Income}}\right) \times 100$$
- **Monthly Surplus**:
  $$\text{Surplus} = \text{Monthly Income} - \text{Total Active EMIs}$$
- **Debt Stress Score**: A weighted calculation assessing overall risk:
  - **DTI Weight**: 35%
  - **Overdue Months Weight**: 30% (capped at 6 months)
  - **Loan Count Weight**: 15%
  - **Outstanding Balance Weight**: 20%
- **Financial Health Score**:
  $$\text{Health} = 100 - \text{Debt Stress Score}$$

### 3.2 AI Prompt Engineering
To generate high-quality recommendations, the server builds a detailed system prompt:
1. It translates database entities into an anonymized financial balance sheet.
2. It outlines borrower specifics, income details, interest rates, and overdue metrics.
3. It instructs Gemini to prioritize high-interest debts (Avalanche method) or overdue debts, calculate lump-sum settlement thresholds (40-60% of outstanding), and write actionable immediate action items.

---

## 4. Verification & Testing

### 4.1 Unit & End-to-End Integration
- **API Integrity**: Swagger UI (`/docs`) tests verified that all router routes return proper status codes (200, 201, 400, 401, 404).
- **Compilation Verification**: Vite compiler bundle builds verify that all dynamic imports, CSS variable mappings, and chart elements function without console exceptions.
- **Gemini Key Isolation**: Mock checks verify that the platform fails gracefully if the Gemini API key is missing (returning 400 with a descriptive setup text) instead of throwing 500 exceptions.

---

## 5. Results & Conclusion
The platform solves consumer debt management by combining financial tracking with generative AI. Distressed borrowers can easily assess their debt stress, plan budgets, and generate letters to negotiate settlements. 
Future expansions will look into automated bank statement parsing (via open banking APIs) and multi-lingual voice negotiation assistants.
