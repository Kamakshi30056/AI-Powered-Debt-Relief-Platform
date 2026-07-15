"""
Pydantic schemas for request/response validation across all endpoints.
"""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field, field_validator


# ──────────────────────────── Auth / User ────────────────────────────

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50, description="Unique username")
    email: str = Field(..., description="Valid email address")
    password: str = Field(..., min_length=6, max_length=128, description="Account password")
    full_name: Optional[str] = Field(None, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    monthly_income: Optional[float] = Field(0.0, ge=0)

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        if "@" not in v or "." not in v.split("@")[-1]:
            raise ValueError("Invalid email address")
        return v.lower().strip()

    @field_validator("username")
    @classmethod
    def validate_username(cls, v: str) -> str:
        if not v.isalnum() and "_" not in v:
            raise ValueError("Username must contain only letters, numbers, and underscores")
        return v.lower().strip()


class UserLogin(BaseModel):
    email: str = Field(..., description="Email address")
    password: str = Field(..., description="Account password")


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    full_name: Optional[str] = None
    phone: Optional[str] = None
    monthly_income: float = 0.0
    theme_preference: str = "dark"
    has_gemini_key: bool = False
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(None, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    monthly_income: Optional[float] = Field(None, ge=0)
    username: Optional[str] = Field(None, min_length=3, max_length=50)


class ChangePassword(BaseModel):
    current_password: str = Field(..., min_length=6)
    new_password: str = Field(..., min_length=6, max_length=128)


# ──────────────────────────── Token / Auth ────────────────────────────

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class TokenData(BaseModel):
    user_id: Optional[int] = None
    email: Optional[str] = None


# ──────────────────────────── Loans ────────────────────────────

LOAN_TYPES = {"personal", "home", "car", "education", "credit_card", "business", "other"}
LOAN_STATUSES = {"active", "settled", "defaulted", "restructured"}
LOAN_PRIORITIES = {"low", "medium", "high", "critical"}


class LoanCreate(BaseModel):
    loan_name: str = Field(..., min_length=1, max_length=100)
    lender_name: str = Field(..., min_length=1, max_length=100)
    loan_type: str = Field(..., description="Loan category")
    outstanding_amount: float = Field(..., gt=0)
    original_amount: Optional[float] = Field(None, ge=0)
    interest_rate: float = Field(..., ge=0, le=100)
    emi_amount: float = Field(..., ge=0)
    due_date: Optional[str] = None
    overdue_months: int = Field(0, ge=0)
    status: str = Field("active")
    priority: str = Field("medium")
    notes: Optional[str] = Field(None, max_length=500)

    @field_validator("loan_type")
    @classmethod
    def validate_loan_type(cls, v: str) -> str:
        v = v.lower().strip()
        if v not in LOAN_TYPES:
            raise ValueError(f"loan_type must be one of: {', '.join(sorted(LOAN_TYPES))}")
        return v

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        v = v.lower().strip()
        if v not in LOAN_STATUSES:
            raise ValueError(f"status must be one of: {', '.join(sorted(LOAN_STATUSES))}")
        return v

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v: str) -> str:
        v = v.lower().strip()
        if v not in LOAN_PRIORITIES:
            raise ValueError(f"priority must be one of: {', '.join(sorted(LOAN_PRIORITIES))}")
        return v


class LoanUpdate(BaseModel):
    loan_name: Optional[str] = Field(None, max_length=100)
    lender_name: Optional[str] = Field(None, max_length=100)
    loan_type: Optional[str] = None
    outstanding_amount: Optional[float] = Field(None, gt=0)
    original_amount: Optional[float] = Field(None, ge=0)
    interest_rate: Optional[float] = Field(None, ge=0, le=100)
    emi_amount: Optional[float] = Field(None, ge=0)
    due_date: Optional[str] = None
    overdue_months: Optional[int] = Field(None, ge=0)
    status: Optional[str] = None
    priority: Optional[str] = None
    notes: Optional[str] = Field(None, max_length=500)

    @field_validator("loan_type")
    @classmethod
    def validate_loan_type(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        v = v.lower().strip()
        if v not in LOAN_TYPES:
            raise ValueError(f"loan_type must be one of: {', '.join(sorted(LOAN_TYPES))}")
        return v

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        v = v.lower().strip()
        if v not in LOAN_STATUSES:
            raise ValueError(f"status must be one of: {', '.join(sorted(LOAN_STATUSES))}")
        return v

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        v = v.lower().strip()
        if v not in LOAN_PRIORITIES:
            raise ValueError(f"priority must be one of: {', '.join(sorted(LOAN_PRIORITIES))}")
        return v


class LoanResponse(BaseModel):
    id: int
    user_id: int
    loan_name: str
    lender_name: str
    loan_type: str
    outstanding_amount: float
    original_amount: Optional[float] = None
    interest_rate: float
    emi_amount: float
    due_date: Optional[str] = None
    overdue_months: int = 0
    status: str = "active"
    priority: str = "medium"
    notes: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class LoanSummary(BaseModel):
    total_loans: int = 0
    active_loans: int = 0
    settled_loans: int = 0
    defaulted_loans: int = 0
    restructured_loans: int = 0
    total_outstanding: float = 0.0
    total_emi: float = 0.0
    average_interest_rate: float = 0.0
    highest_debt: Optional[LoanResponse] = None
    most_urgent: Optional[LoanResponse] = None


# ──────────────────────────── AI ────────────────────────────

class AIRecommendationRequest(BaseModel):
    loan_id: Optional[int] = Field(None, description="Specific loan ID for targeted advice")
    context: Optional[str] = Field(None, max_length=1000, description="Additional context")


class AIRecommendationResponse(BaseModel):
    recommendation: str
    history_id: int
    loan_id: Optional[int] = None


class LetterGenerationRequest(BaseModel):
    loan_id: int = Field(..., description="Loan to generate letter for")
    letter_type: str = Field("settlement", description="Type of letter: settlement, hardship, restructure, dispute")
    additional_context: Optional[str] = Field(None, max_length=1000)

    @field_validator("letter_type")
    @classmethod
    def validate_letter_type(cls, v: str) -> str:
        allowed = {"settlement", "hardship", "restructure", "dispute"}
        v = v.lower().strip()
        if v not in allowed:
            raise ValueError(f"letter_type must be one of: {', '.join(sorted(allowed))}")
        return v


class LetterGenerationResponse(BaseModel):
    letter: str
    history_id: int
    loan_id: int
    letter_type: str


class AIHistoryResponse(BaseModel):
    id: int
    user_id: int
    loan_id: Optional[int] = None
    prompt_type: str
    prompt_text: str
    ai_response: str
    status: str = "completed"
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ──────────────────────────── Analytics ────────────────────────────

class FinancialSummary(BaseModel):
    total_outstanding: float = 0.0
    total_emi: float = 0.0
    monthly_income: float = 0.0
    monthly_surplus: float = 0.0
    debt_to_income_ratio: float = 0.0
    debt_stress_score: float = 0.0
    financial_health_score: float = 0.0
    total_loans: int = 0
    active_loans: int = 0
    overdue_loans: int = 0
    average_interest_rate: float = 0.0
    recommended_settlement_pct: float = 0.0
    settlement_savings: float = 0.0
    risk_level: str = "low"


class AnalyticsResponse(BaseModel):
    id: int
    user_id: int
    total_outstanding: float = 0.0
    total_emi: float = 0.0
    debt_to_income: float = 0.0
    financial_health_score: float = 0.0
    debt_stress_score: float = 0.0
    monthly_surplus: float = 0.0
    snapshot_date: Optional[datetime] = None

    class Config:
        from_attributes = True


class DashboardResponse(BaseModel):
    financial_summary: FinancialSummary
    recent_loans: List[LoanResponse] = []
    loan_summary: LoanSummary
    recent_ai_history: List[AIHistoryResponse] = []


# ──────────────────────────── Settings ────────────────────────────

class SettingsUpdate(BaseModel):
    theme_preference: Optional[str] = None
    gemini_api_key: Optional[str] = None
    monthly_income: Optional[float] = Field(None, ge=0)

    @field_validator("theme_preference")
    @classmethod
    def validate_theme(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        allowed = {"dark", "light", "system"}
        v = v.lower().strip()
        if v not in allowed:
            raise ValueError(f"theme must be one of: {', '.join(sorted(allowed))}")
        return v


class ThemeUpdate(BaseModel):
    theme: str = Field(..., description="Theme preference: dark, light, system")

    @field_validator("theme")
    @classmethod
    def validate_theme(cls, v: str) -> str:
        allowed = {"dark", "light", "system"}
        v = v.lower().strip()
        if v not in allowed:
            raise ValueError(f"theme must be one of: {', '.join(sorted(allowed))}")
        return v


class APIKeyUpdate(BaseModel):
    api_key: str = Field(..., min_length=1, description="Gemini API key")


class SettingsResponse(BaseModel):
    theme_preference: str = "dark"
    has_gemini_key: bool = False
    monthly_income: float = 0.0
    email: str
    username: str
