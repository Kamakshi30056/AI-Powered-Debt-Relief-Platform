# API Documentation - FinRecovery AI

This document details the REST API endpoints provided by the FastAPI backend for the AI-Powered Debt Relief & Financial Recovery Platform.

---

## 🏗️ API Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as Borrower
    participant Client as React Client
    participant Server as FastAPI Server
    participant DB as SQLite DB
    participant Gemini as Gemini API

    User->>Client: Input Credentials
    Client->>Server: POST /api/auth/login
    Server->>DB: Query User Records
    DB-->>Server: Return User Hash
    Server-->>Client: Return JWT Token
    
    User->>Client: Trigger AI Strategy
    Client->>Server: POST /api/ai/recommend { loan_id }
    Server->>DB: Fetch Loans & Net Income
    DB-->>Server: Return Records
    Server->>Gemini: HTTP POST /v1beta/models/gemini-2.0-flash (Payload)
    Gemini-->>Server: Return Strategic Advice Text
    Server->>DB: Log Transaction in AIHistory
    Server-->>Client: Return Recommendation JSON
    Client->>User: Display Glassmorphic Strategy Dashboard
```

---

## 🔑 Authentication

Most endpoints (except registration and login) are protected. You must attach a valid JWT token to the `Authorization` header of each request.

**Format:**
```http
Authorization: Bearer <your_jwt_token>
```

---

## 📁 Endpoints Summary

### 1. Authentication & Users (`/api/auth`)

#### Register User
- **Method:** `POST`
- **Path:** `/api/auth/register`
- **Description:** Registers a new borrower profile in the platform.
- **Request Body:**
  ```json
  {
    "username": "john_doe",
    "email": "john@example.com",
    "password": "strongpassword123",
    "full_name": "John Doe",
    "phone": "+919876543210",
    "monthly_income": 45000.00
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "access_token": "eyJhbGciOi...",
    "token_type": "bearer",
    "user": {
      "id": 1,
      "username": "john_doe",
      "email": "john@example.com",
      "full_name": "John Doe",
      "phone": "+919876543210",
      "monthly_income": 45000.0,
      "theme_preference": "dark",
      "has_gemini_key": false
    }
  }
  ```

#### User Login
- **Method:** `POST`
- **Path:** `/api/auth/login`
- **Description:** Authenticates credentials and returns a JWT access token.
- **Request Body:**
  ```json
  {
    "email": "john@example.com",
    "password": "strongpassword123"
  }
  ```
- **Success Response (200 OK):**
  *(Same format as Registration)*

#### Get User Profile
- **Method:** `GET`
- **Path:** `/api/auth/profile`
- **Description:** Returns profile details for the authenticated user.
- **Success Response (200 OK):**
  ```json
  {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "full_name": "John Doe",
    "phone": "+919876543210",
    "monthly_income": 45000.0,
    "theme_preference": "dark",
    "has_gemini_key": false
  }
  ```

---

### 2. Loan Management (`/api/loans`)

#### List Loans
- **Method:** `GET`
- **Path:** `/api/loans`
- **Parameters:**
  - `search` (Optional string)
  - `status` (Optional string: active, settled, defaulted, restructured)
  - `type` (Optional string: personal, home, car, credit_card, etc.)
  - `skip` (Optional int, default 0)
  - `limit` (Optional int, default 50)
- **Success Response (200 OK):**
  ```json
  [
    {
      "id": 1,
      "user_id": 1,
      "loan_name": "SBI Personal Loan",
      "lender_name": "State Bank of India",
      "loan_type": "personal",
      "outstanding_amount": 120000.0,
      "original_amount": 150000.0,
      "interest_rate": 11.5,
      "emi_amount": 5200.0,
      "due_date": "2026-07-05",
      "overdue_months": 2,
      "status": "active",
      "priority": "high",
      "notes": "Medical emergency loan"
    }
  ]
  ```

#### Create Loan
- **Method:** `POST`
- **Path:** `/api/loans`
- **Request Body:**
  ```json
  {
    "loan_name": "SBI Personal Loan",
    "lender_name": "State Bank of India",
    "loan_type": "personal",
    "outstanding_amount": 120000.0,
    "original_amount": 150000.0,
    "interest_rate": 11.5,
    "emi_amount": 5200.0,
    "due_date": "2026-07-05",
    "overdue_months": 2,
    "status": "active",
    "priority": "high",
    "notes": "Medical emergency loan"
  }
  ```
- **Success Response (201 Created):**
  *(Returns the created Loan JSON with generated database IDs)*

#### Update Loan
- **Method:** `PUT`
- **Path:** `/api/loans/{loan_id}`
- **Request Body:** Include any fields you want to update (all optional).
- **Success Response (200 OK):**
  *(Returns the updated Loan JSON)*

#### Delete Loan
- **Method:** `DELETE`
- **Path:** `/api/loans/{loan_id}`
- **Success Response (200 OK):**
  ```json
  {
    "message": "Loan deleted successfully"
  }
  ```

#### Get Loan Summary
- **Method:** `GET`
- **Path:** `/api/loans/summary`
- **Description:** Returns aggregated summaries of active, settled, defaulted, and restructured loans.
- **Success Response (200 OK):**
  ```json
  {
    "total_loans": 3,
    "active_loans": 2,
    "settled_loans": 1,
    "defaulted_loans": 0,
    "restructured_loans": 0,
    "total_outstanding": 320000.0,
    "total_emi": 12500.0,
    "average_interest_rate": 12.2,
    "highest_debt": { ... },
    "most_urgent": { ... }
  }
  ```

---

### 3. Financial Analytics (`/api/analytics`)

#### Get Financial Summary
- **Method:** `GET`
- **Path:** `/api/analytics/financial-summary`
- **Description:** Calculates and returns complex financial health ratios.
- **Success Response (200 OK):**
  ```json
  {
    "total_loans": 2,
    "total_outstanding": 320000.0,
    "total_emi": 12500.0,
    "monthly_income": 45000.0,
    "monthly_surplus": 32500.0,
    "debt_to_income_ratio": 27.78,
    "emi_ratio": 27.78,
    "debt_stress_score": 42.5,
    "financial_health_score": 57.5,
    "recommended_settlement_pct": 55.0,
    "settlement_savings": 144000.0
  }
  ```

#### Record Analytics Snapshot
- **Method:** `POST`
- **Path:** `/api/analytics/snapshot`
- **Description:** Captures a historical snapshot of current debt metrics. Used to build timelines.
- **Success Response (200 OK):**
  ```json
  {
    "message": "Snapshot saved successfully"
  }
  ```

---

### 4. AI Operations (`/api/ai`)

#### Get AI Recommendations
- **Method:** `POST`
- **Path:** `/api/ai/recommend`
- **Request Body:**
  ```json
  {
    "loan_id": 1,
    "context": "Suffered salary reduction due to division shutdown."
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "recommendation": "## Executive Summary...\n- Primary Priority: SBI Personal Loan...\n- Recommended settlement: 40% lump sum...",
    "history_id": 14,
    "loan_id": 1
  }
  ```

#### Generate Negotiation Letter
- **Method:** `POST`
- **Path:** `/api/ai/generate-letter`
- **Request Body:**
  ```json
  {
    "loan_id": 1,
    "letter_type": "settlement",
    "additional_context": "Offer one-time payment of ₹50,000 to resolve account."
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "letter": "From:\nJohn Doe...\n\nTo:\nBranch Manager,\nState Bank of India...\n\nSubject: Settlement Offer for Account ID...",
    "history_id": 15,
    "loan_id": 1,
    "letter_type": "settlement"
  }
  ```

#### List AI Generation History
- **Method:** `GET`
- **Path:** `/api/ai/history`
- **Parameters:**
  - `prompt_type` (Optional filter: recommendation, letter)
- **Success Response (200 OK):**
  ```json
  [
    {
      "id": 15,
      "user_id": 1,
      "loan_id": 1,
      "prompt_type": "letter",
      "prompt_text": "Offer one-time payment of ₹50,000 to resolve account.",
      "ai_response": "From:\nJohn Doe...",
      "status": "completed",
      "created_at": "2026-07-14T23:44:00"
    }
  ]
  ```
