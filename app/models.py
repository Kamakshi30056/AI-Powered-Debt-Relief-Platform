"""
SQLAlchemy ORM models for the Debt Relief & Financial Recovery Platform.
Defines Users, Loans, AIHistory, and Analytics tables.
"""

from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, Float, Text, DateTime, ForeignKey
)
from sqlalchemy.orm import relationship
from app.database import Base


def _utcnow():
    """Return current UTC time."""
    return datetime.now(timezone.utc)


class User(Base):
    """User account model."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(120), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(100), nullable=True)
    phone = Column(String(20), nullable=True)
    monthly_income = Column(Float, default=0.0)
    gemini_api_key = Column(String(255), nullable=True)
    theme_preference = Column(String(20), default="dark")
    created_at = Column(DateTime, default=_utcnow)
    updated_at = Column(DateTime, default=_utcnow, onupdate=_utcnow)

    # Relationships
    loans = relationship("Loan", back_populates="owner", cascade="all, delete-orphan")
    ai_history = relationship("AIHistory", back_populates="user", cascade="all, delete-orphan")
    analytics = relationship("Analytics", back_populates="user", cascade="all, delete-orphan")


class Loan(Base):
    """Loan / debt record model."""
    __tablename__ = "loans"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    loan_name = Column(String(100), nullable=False)
    lender_name = Column(String(100), nullable=False)
    loan_type = Column(String(30), nullable=False)  # personal, home, car, education, credit_card, business, other
    outstanding_amount = Column(Float, nullable=False)
    original_amount = Column(Float, nullable=True)
    interest_rate = Column(Float, nullable=False)
    emi_amount = Column(Float, nullable=False)
    due_date = Column(String(30), nullable=True)
    overdue_months = Column(Integer, default=0)
    status = Column(String(20), default="active")  # active, settled, defaulted, restructured
    priority = Column(String(20), default="medium")  # low, medium, high, critical
    notes = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=_utcnow)
    updated_at = Column(DateTime, default=_utcnow, onupdate=_utcnow)

    # Relationships
    owner = relationship("User", back_populates="loans")
    ai_history = relationship("AIHistory", back_populates="loan", cascade="all, delete-orphan")


class AIHistory(Base):
    """Record of AI-generated advice and letters."""
    __tablename__ = "ai_history"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    loan_id = Column(Integer, ForeignKey("loans.id"), nullable=True, index=True)
    prompt_type = Column(String(30), nullable=False)  # settlement, letter, recommendation, analysis
    prompt_text = Column(String(2000), nullable=False)
    ai_response = Column(Text, nullable=False)
    status = Column(String(20), default="completed")
    created_at = Column(DateTime, default=_utcnow)

    # Relationships
    user = relationship("User", back_populates="ai_history")
    loan = relationship("Loan", back_populates="ai_history")


class Analytics(Base):
    """Periodic financial health snapshots."""
    __tablename__ = "analytics"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    total_outstanding = Column(Float, default=0.0)
    total_emi = Column(Float, default=0.0)
    debt_to_income = Column(Float, default=0.0)
    financial_health_score = Column(Float, default=0.0)
    debt_stress_score = Column(Float, default=0.0)
    monthly_surplus = Column(Float, default=0.0)
    snapshot_date = Column(DateTime, default=_utcnow)

    # Relationships
    user = relationship("User", back_populates="analytics")
