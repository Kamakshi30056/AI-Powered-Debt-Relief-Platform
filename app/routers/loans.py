"""
Loans router: CRUD operations for user debt records.
"""

import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models import User, Loan
from app.schemas import LoanCreate, LoanUpdate, LoanResponse, LoanSummary
from app.auth import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/loans", tags=["Loans"])


@router.get("", response_model=list[LoanResponse])
def list_loans(
    search: Optional[str] = Query(None, description="Search by loan or lender name"),
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by status"),
    type_filter: Optional[str] = Query(None, alias="type", description="Filter by loan type"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all loans for the authenticated user with optional filters."""
    query = db.query(Loan).filter(Loan.user_id == current_user.id)

    if search:
        pattern = f"%{search}%"
        query = query.filter(
            (Loan.loan_name.ilike(pattern)) | (Loan.lender_name.ilike(pattern))
        )
    if status_filter:
        query = query.filter(Loan.status == status_filter.lower().strip())
    if type_filter:
        query = query.filter(Loan.loan_type == type_filter.lower().strip())

    loans = query.order_by(Loan.created_at.desc()).offset(skip).limit(limit).all()
    return loans


@router.get("/summary", response_model=LoanSummary)
def loan_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get aggregated loan summary statistics."""
    loans = db.query(Loan).filter(Loan.user_id == current_user.id).all()

    if not loans:
        return LoanSummary()

    active = [l for l in loans if l.status == "active"]
    settled = [l for l in loans if l.status == "settled"]
    defaulted = [l for l in loans if l.status == "defaulted"]
    restructured = [l for l in loans if l.status == "restructured"]

    total_outstanding = sum(l.outstanding_amount for l in loans if l.status == "active")
    total_emi = sum(l.emi_amount for l in loans if l.status == "active")

    rates = [l.interest_rate for l in loans if l.status == "active" and l.interest_rate > 0]
    avg_rate = sum(rates) / len(rates) if rates else 0.0

    # Find highest outstanding debt
    highest = max(loans, key=lambda l: l.outstanding_amount) if loans else None
    # Find most urgent (highest overdue months among active)
    active_loans = [l for l in loans if l.status == "active"]
    most_urgent = max(active_loans, key=lambda l: l.overdue_months) if active_loans else None

    return LoanSummary(
        total_loans=len(loans),
        active_loans=len(active),
        settled_loans=len(settled),
        defaulted_loans=len(defaulted),
        restructured_loans=len(restructured),
        total_outstanding=round(total_outstanding, 2),
        total_emi=round(total_emi, 2),
        average_interest_rate=round(avg_rate, 2),
        highest_debt=highest,
        most_urgent=most_urgent,
    )


@router.get("/{loan_id}", response_model=LoanResponse)
def get_loan(
    loan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single loan by ID."""
    loan = db.query(Loan).filter(
        Loan.id == loan_id, Loan.user_id == current_user.id
    ).first()
    if not loan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Loan not found",
        )
    return loan


@router.post("", response_model=LoanResponse, status_code=status.HTTP_201_CREATED)
def create_loan(
    payload: LoanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new loan record."""
    loan = Loan(
        user_id=current_user.id,
        loan_name=payload.loan_name,
        lender_name=payload.lender_name,
        loan_type=payload.loan_type,
        outstanding_amount=payload.outstanding_amount,
        original_amount=payload.original_amount,
        interest_rate=payload.interest_rate,
        emi_amount=payload.emi_amount,
        due_date=payload.due_date,
        overdue_months=payload.overdue_months,
        status=payload.status,
        priority=payload.priority,
        notes=payload.notes,
    )
    db.add(loan)
    db.commit()
    db.refresh(loan)
    logger.info("Loan created: id=%d user_id=%d name=%s", loan.id, current_user.id, loan.loan_name)
    return loan


@router.put("/{loan_id}", response_model=LoanResponse)
def update_loan(
    loan_id: int,
    payload: LoanUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update an existing loan."""
    loan = db.query(Loan).filter(
        Loan.id == loan_id, Loan.user_id == current_user.id
    ).first()
    if not loan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Loan not found",
        )

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(loan, field, value)

    db.commit()
    db.refresh(loan)
    logger.info("Loan updated: id=%d user_id=%d", loan.id, current_user.id)
    return loan


@router.delete("/{loan_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_loan(
    loan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a loan record."""
    loan = db.query(Loan).filter(
        Loan.id == loan_id, Loan.user_id == current_user.id
    ).first()
    if not loan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Loan not found",
        )

    db.delete(loan)
    db.commit()
    logger.info("Loan deleted: id=%d user_id=%d", loan_id, current_user.id)
    return None
