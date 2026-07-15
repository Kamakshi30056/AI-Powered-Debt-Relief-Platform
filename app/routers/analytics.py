"""
Analytics router: financial metrics, dashboard data, and snapshot history.
"""

import logging
from typing import List
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Loan, Analytics, AIHistory
from app.schemas import (
    FinancialSummary, AnalyticsResponse, DashboardResponse,
    LoanResponse, LoanSummary, AIHistoryResponse,
)
from app.auth import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


def _calculate_financial_summary(user: User, loans: list[Loan]) -> FinancialSummary:
    """
    Compute all financial metrics from the user profile and active loans.
    Returns a fully populated FinancialSummary.
    """
    active_loans = [l for l in loans if l.status == "active"]
    monthly_income = user.monthly_income or 0.0

    total_outstanding = sum(l.outstanding_amount for l in active_loans)
    total_emi = sum(l.emi_amount for l in active_loans)
    overdue_loans = [l for l in active_loans if l.overdue_months and l.overdue_months > 0]

    # Debt-to-income ratio (percentage)
    debt_to_income_ratio = (total_emi / monthly_income * 100) if monthly_income > 0 else 100.0

    # Monthly surplus / deficit
    monthly_surplus = monthly_income - total_emi

    # Average interest rate
    rates = [l.interest_rate for l in active_loans if l.interest_rate > 0]
    average_interest_rate = sum(rates) / len(rates) if rates else 0.0

    # ──── Debt Stress Score (0-100) ────
    # Factors: DTI ratio, overdue severity, loan count, outstanding vs income ratio
    dti_component = min(debt_to_income_ratio, 100)  # cap at 100

    # Overdue severity: average overdue months weighted
    if active_loans:
        avg_overdue = sum(l.overdue_months or 0 for l in active_loans) / len(active_loans)
        max_overdue = max((l.overdue_months or 0) for l in active_loans)
    else:
        avg_overdue = 0
        max_overdue = 0
    overdue_component = min(avg_overdue * 8 + max_overdue * 4, 40)  # max 40 points

    # Loan count stress: more loans = higher stress
    loan_count_component = min(len(active_loans) * 3, 15)  # max 15 points

    # Outstanding-to-income ratio stress
    if monthly_income > 0:
        oti_ratio = total_outstanding / (monthly_income * 12)  # years of income to repay
        oti_component = min(oti_ratio * 10, 20)  # max 20 points
    else:
        oti_component = 20.0

    # Weighted combination
    debt_stress_score = min(100, max(0, (
        dti_component * 0.35 +
        overdue_component * 0.30 +
        loan_count_component * 0.15 +
        oti_component * 0.20
    )))
    debt_stress_score = round(debt_stress_score, 1)

    # Financial health (inverse of stress)
    financial_health_score = round(max(0, 100 - debt_stress_score), 1)

    # Risk level
    if debt_stress_score >= 75:
        risk_level = "critical"
    elif debt_stress_score >= 50:
        risk_level = "high"
    elif debt_stress_score >= 25:
        risk_level = "medium"
    else:
        risk_level = "low"

    # Recommended settlement percentage (based on health score)
    if financial_health_score >= 80:
        recommended_settlement_pct = 85.0  # Strong position, negotiate less
    elif financial_health_score >= 60:
        recommended_settlement_pct = 70.0
    elif financial_health_score >= 40:
        recommended_settlement_pct = 55.0
    elif financial_health_score >= 20:
        recommended_settlement_pct = 40.0
    else:
        recommended_settlement_pct = 30.0  # Dire situation, push for maximum discount

    # Estimated settlement savings
    settlement_savings = round(
        total_outstanding * (1 - recommended_settlement_pct / 100), 2
    )

    return FinancialSummary(
        total_outstanding=round(total_outstanding, 2),
        total_emi=round(total_emi, 2),
        monthly_income=round(monthly_income, 2),
        monthly_surplus=round(monthly_surplus, 2),
        debt_to_income_ratio=round(debt_to_income_ratio, 2),
        debt_stress_score=debt_stress_score,
        financial_health_score=financial_health_score,
        total_loans=len(loans),
        active_loans=len(active_loans),
        overdue_loans=len(overdue_loans),
        average_interest_rate=round(average_interest_rate, 2),
        recommended_settlement_pct=recommended_settlement_pct,
        settlement_savings=settlement_savings,
        risk_level=risk_level,
    )


@router.get("/financial-summary", response_model=FinancialSummary)
def financial_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Calculate and return current financial metrics."""
    loans = db.query(Loan).filter(Loan.user_id == current_user.id).all()
    summary = _calculate_financial_summary(current_user, loans)
    return summary


@router.get("/dashboard", response_model=DashboardResponse)
def dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return comprehensive dashboard data in a single response."""
    loans = db.query(Loan).filter(Loan.user_id == current_user.id).all()
    financial = _calculate_financial_summary(current_user, loans)

    # Recent loans (top 5 by creation date)
    recent_loans = (
        db.query(Loan)
        .filter(Loan.user_id == current_user.id)
        .order_by(Loan.created_at.desc())
        .limit(5)
        .all()
    )

    # Loan summary
    active = [l for l in loans if l.status == "active"]
    settled = [l for l in loans if l.status == "settled"]
    defaulted = [l for l in loans if l.status == "defaulted"]
    restructured = [l for l in loans if l.status == "restructured"]

    rates = [l.interest_rate for l in active if l.interest_rate > 0]
    avg_rate = sum(rates) / len(rates) if rates else 0.0

    highest = max(loans, key=lambda l: l.outstanding_amount) if loans else None
    most_urgent = max(active, key=lambda l: l.overdue_months or 0) if active else None

    loan_summary = LoanSummary(
        total_loans=len(loans),
        active_loans=len(active),
        settled_loans=len(settled),
        defaulted_loans=len(defaulted),
        restructured_loans=len(restructured),
        total_outstanding=round(financial.total_outstanding, 2),
        total_emi=round(financial.total_emi, 2),
        average_interest_rate=round(avg_rate, 2),
        highest_debt=highest,
        most_urgent=most_urgent,
    )

    # Recent AI history (top 5)
    recent_ai = (
        db.query(AIHistory)
        .filter(AIHistory.user_id == current_user.id)
        .order_by(AIHistory.created_at.desc())
        .limit(5)
        .all()
    )

    return DashboardResponse(
        financial_summary=financial,
        recent_loans=recent_loans,
        loan_summary=loan_summary,
        recent_ai_history=recent_ai,
    )


@router.post("/snapshot", response_model=AnalyticsResponse, status_code=status.HTTP_201_CREATED)
def save_snapshot(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Take a snapshot of the user's current financial metrics and persist it."""
    loans = db.query(Loan).filter(Loan.user_id == current_user.id).all()
    summary = _calculate_financial_summary(current_user, loans)

    snapshot = Analytics(
        user_id=current_user.id,
        total_outstanding=summary.total_outstanding,
        total_emi=summary.total_emi,
        debt_to_income=summary.debt_to_income_ratio,
        financial_health_score=summary.financial_health_score,
        debt_stress_score=summary.debt_stress_score,
        monthly_surplus=summary.monthly_surplus,
    )
    db.add(snapshot)
    db.commit()
    db.refresh(snapshot)
    logger.info("Analytics snapshot saved: id=%d user_id=%d", snapshot.id, current_user.id)
    return snapshot


@router.get("/history", response_model=List[AnalyticsResponse])
def analytics_history(
    skip: int = Query(0, ge=0),
    limit: int = Query(30, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve historical analytics snapshots ordered by date descending."""
    snapshots = (
        db.query(Analytics)
        .filter(Analytics.user_id == current_user.id)
        .order_by(Analytics.snapshot_date.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return snapshots
