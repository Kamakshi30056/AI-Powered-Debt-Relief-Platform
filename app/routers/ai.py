"""
AI router: Gemini-powered settlement recommendations, letter generation, and history.
"""

import os
import logging
from typing import List, Optional

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Loan, AIHistory
from app.schemas import (
    AIRecommendationRequest, AIRecommendationResponse,
    LetterGenerationRequest, LetterGenerationResponse,
    AIHistoryResponse,
)
from app.auth import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/ai", tags=["AI"])

GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"


def _get_api_key(user: User) -> str:
    """
    Resolve the Gemini API key.
    Priority: 1) user's saved key, 2) GEMINI_API_KEY env var.
    Raises HTTP 400 if no key is available.
    """
    key = user.gemini_api_key or os.getenv("GEMINI_API_KEY")
    if not key:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "No Gemini API key configured. Please add your API key in Settings "
                "or set the GEMINI_API_KEY environment variable. "
                "You can get a free key at https://aistudio.google.com/apikey"
            ),
        )
    return key


async def _call_gemini(api_key: str, prompt: str) -> str:
    """
    Send a prompt to the Gemini API and return the text response.
    Handles errors gracefully and returns meaningful error messages.
    """
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt}
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.7,
            "topP": 0.9,
            "topK": 40,
            "maxOutputTokens": 4096,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                f"{GEMINI_API_URL}?key={api_key}",
                json=payload,
                headers={"Content-Type": "application/json"},
            )

            if response.status_code == 400:
                error_detail = response.json().get("error", {}).get("message", "Bad request")
                logger.error("Gemini API 400 error: %s", error_detail)
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Gemini API error: {error_detail}",
                )
            elif response.status_code == 403:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Invalid or expired Gemini API key. Please update your key in Settings.",
                )
            elif response.status_code == 429:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Gemini API rate limit exceeded. Please try again in a few moments.",
                )
            elif response.status_code != 200:
                logger.error("Gemini API error %d: %s", response.status_code, response.text)
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"Gemini API returned status {response.status_code}. Please try again.",
                )

            result = response.json()
            candidates = result.get("candidates", [])
            if not candidates:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail="Gemini API returned no response. Please try again.",
                )

            text = candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "")
            if not text:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail="Gemini API returned empty content. Please try again.",
                )
            return text

    except httpx.TimeoutException:
        logger.error("Gemini API request timed out")
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail="The AI request timed out. Please try again.",
        )
    except httpx.RequestError as e:
        logger.error("Gemini API connection error: %s", e)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Could not connect to AI service. Please check your internet connection.",
        )


def _build_recommendation_prompt(user: User, loans: list[Loan], specific_loan: Optional[Loan], context: Optional[str]) -> str:
    """Build a detailed prompt for AI settlement recommendations."""
    monthly_income = user.monthly_income or 0
    active_loans = [l for l in loans if l.status == "active"]
    total_outstanding = sum(l.outstanding_amount for l in active_loans)
    total_emi = sum(l.emi_amount for l in active_loans)
    monthly_surplus = monthly_income - total_emi

    # Build loan details table
    loan_details = ""
    for i, loan in enumerate(active_loans, 1):
        loan_details += (
            f"\n  {i}. {loan.loan_name} ({loan.loan_type})"
            f"\n     - Lender: {loan.lender_name}"
            f"\n     - Outstanding: ₹{loan.outstanding_amount:,.2f}"
            f"\n     - Original Amount: ₹{loan.original_amount:,.2f}" if loan.original_amount else ""
        )
        loan_details += (
            f"\n     - Interest Rate: {loan.interest_rate}%"
            f"\n     - Monthly EMI: ₹{loan.emi_amount:,.2f}"
            f"\n     - Overdue Months: {loan.overdue_months}"
            f"\n     - Priority: {loan.priority}"
            f"\n     - Due Date: {loan.due_date or 'N/A'}"
        )

    specific_section = ""
    if specific_loan:
        specific_section = f"""
FOCUS LOAN (user wants specific advice on this loan):
  - Name: {specific_loan.loan_name}
  - Lender: {specific_loan.lender_name}
  - Type: {specific_loan.loan_type}
  - Outstanding: ₹{specific_loan.outstanding_amount:,.2f}
  - Interest Rate: {specific_loan.interest_rate}%
  - EMI: ₹{specific_loan.emi_amount:,.2f}
  - Overdue: {specific_loan.overdue_months} months
  - Notes: {specific_loan.notes or 'None'}
"""

    context_section = f"\nADDITIONAL CONTEXT FROM USER: {context}" if context else ""

    prompt = f"""You are an expert Indian financial advisor specializing in debt relief, loan settlements, and financial recovery strategies. Analyze the following financial profile and provide comprehensive, actionable recommendations.

FINANCIAL PROFILE:
  - Monthly Income: ₹{monthly_income:,.2f}
  - Total Outstanding Debt: ₹{total_outstanding:,.2f}
  - Total Monthly EMIs: ₹{total_emi:,.2f}
  - Monthly Surplus/Deficit: ₹{monthly_surplus:,.2f}
  - Number of Active Loans: {len(active_loans)}

ACTIVE LOANS:{loan_details}
{specific_section}{context_section}

Please provide a DETAILED analysis covering:

1. **Overall Financial Health Assessment**
   - Debt-to-income analysis
   - Risk categorization (Low/Medium/High/Critical)
   - Key concerns and red flags

2. **Debt Repayment Strategy**
   - Recommend either Avalanche (highest interest first) or Snowball (smallest debt first) method
   - Prioritized repayment order with reasoning
   - Monthly allocation recommendation

3. **Settlement Recommendations** (for each eligible loan)
   - Recommended settlement percentage
   - Estimated settlement amount
   - Best time to approach each lender
   - Negotiation tips specific to each lender type

4. **Immediate Action Items** (next 30 days)
   - Specific steps to take right now
   - Documents to prepare
   - Calls/visits to make

5. **Long-term Recovery Plan** (3-12 months)
   - Milestones and targets
   - Income improvement suggestions
   - Credit score rebuilding steps

6. **Risk Mitigation**
   - Legal protections available
   - What to do if lenders escalate
   - Emergency fund recommendations

Format the response in clear markdown with headers, bullet points, and bold text for key figures. Use Indian Rupee (₹) for all amounts."""

    return prompt


def _build_letter_prompt(user: User, loan: Loan, letter_type: str, additional_context: Optional[str]) -> str:
    """Build a detailed prompt for generating negotiation letters."""
    letter_descriptions = {
        "settlement": "a one-time settlement (OTS) proposal letter offering to pay a lump sum less than the full outstanding amount",
        "hardship": "a financial hardship letter explaining inability to pay current EMIs and requesting modified terms",
        "restructure": "a loan restructuring request letter asking for modified repayment terms (lower EMI, extended tenure, or reduced interest)",
        "dispute": "a formal dispute letter challenging incorrect charges, unfair practices, or errors in the loan account",
    }

    letter_desc = letter_descriptions.get(letter_type, "a formal letter regarding the loan")
    context_line = f"\nAdditional context: {additional_context}" if additional_context else ""

    prompt = f"""You are an expert financial letter writer specializing in Indian banking correspondence. Write {letter_desc}.

BORROWER DETAILS:
  - Name: {user.full_name or user.username}
  - Monthly Income: ₹{(user.monthly_income or 0):,.2f}

LOAN DETAILS:
  - Loan Name: {loan.loan_name}
  - Lender: {loan.lender_name}
  - Loan Type: {loan.loan_type}
  - Outstanding Amount: ₹{loan.outstanding_amount:,.2f}
  - Original Amount: ₹{(loan.original_amount or loan.outstanding_amount):,.2f}
  - Interest Rate: {loan.interest_rate}%
  - Monthly EMI: ₹{loan.emi_amount:,.2f}
  - Overdue Months: {loan.overdue_months}
  - Account Notes: {loan.notes or 'None'}
{context_line}

LETTER REQUIREMENTS:
1. Use formal Indian business letter format
2. Include placeholder for date, reference/account number, and branch address
3. Be respectful but firm in tone
4. Reference relevant RBI guidelines where applicable
5. {"Include a specific settlement amount offer (suggest 40-70% of outstanding based on overdue severity)" if letter_type == "settlement" else ""}
6. {"Clearly describe the hardship situation and its impact on repayment ability" if letter_type == "hardship" else ""}
7. {"Propose specific restructured terms (lower EMI or extended tenure)" if letter_type == "restructure" else ""}
8. {"Cite specific discrepancies and request formal resolution within 30 days" if letter_type == "dispute" else ""}
9. Include a professional closing with contact details placeholder
10. The letter should be ready to print and send

Write the complete letter in proper format. Use Indian Rupee (₹) for all amounts."""

    return prompt


@router.post("/recommend", response_model=AIRecommendationResponse)
async def get_recommendations(
    payload: AIRecommendationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get AI-powered settlement and financial recovery recommendations."""
    api_key = _get_api_key(current_user)

    loans = db.query(Loan).filter(Loan.user_id == current_user.id).all()
    if not loans:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No loans found. Please add your loans first to get AI recommendations.",
        )

    specific_loan = None
    if payload.loan_id:
        specific_loan = db.query(Loan).filter(
            Loan.id == payload.loan_id, Loan.user_id == current_user.id
        ).first()
        if not specific_loan:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Specified loan not found",
            )

    prompt = _build_recommendation_prompt(current_user, loans, specific_loan, payload.context)
    ai_response = await _call_gemini(api_key, prompt)

    # Save to history
    history = AIHistory(
        user_id=current_user.id,
        loan_id=payload.loan_id,
        prompt_type="recommendation",
        prompt_text=payload.context or "General settlement recommendations",
        ai_response=ai_response,
        status="completed",
    )
    db.add(history)
    db.commit()
    db.refresh(history)

    logger.info("AI recommendation generated: history_id=%d user_id=%d", history.id, current_user.id)

    return AIRecommendationResponse(
        recommendation=ai_response,
        history_id=history.id,
        loan_id=payload.loan_id,
    )


@router.post("/generate-letter", response_model=LetterGenerationResponse)
async def generate_letter(
    payload: LetterGenerationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Generate a professional negotiation letter using AI."""
    api_key = _get_api_key(current_user)

    loan = db.query(Loan).filter(
        Loan.id == payload.loan_id, Loan.user_id == current_user.id
    ).first()
    if not loan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Loan not found",
        )

    prompt = _build_letter_prompt(current_user, loan, payload.letter_type, payload.additional_context)
    ai_response = await _call_gemini(api_key, prompt)

    # Save to history
    history = AIHistory(
        user_id=current_user.id,
        loan_id=payload.loan_id,
        prompt_type="letter",
        prompt_text=f"{payload.letter_type} letter for {loan.loan_name}",
        ai_response=ai_response,
        status="completed",
    )
    db.add(history)
    db.commit()
    db.refresh(history)

    logger.info(
        "AI letter generated: type=%s history_id=%d loan_id=%d user_id=%d",
        payload.letter_type, history.id, loan.id, current_user.id,
    )

    return LetterGenerationResponse(
        letter=ai_response,
        history_id=history.id,
        loan_id=loan.id,
        letter_type=payload.letter_type,
    )


@router.get("/history", response_model=List[AIHistoryResponse])
def list_ai_history(
    prompt_type: Optional[str] = Query(None, description="Filter by type: settlement, letter, recommendation, analysis"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List AI interaction history with optional filtering and pagination."""
    query = db.query(AIHistory).filter(AIHistory.user_id == current_user.id)

    if prompt_type:
        query = query.filter(AIHistory.prompt_type == prompt_type.lower().strip())

    history = (
        query
        .order_by(AIHistory.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return history


@router.get("/history/{history_id}", response_model=AIHistoryResponse)
def get_ai_history_entry(
    history_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific AI history entry."""
    entry = db.query(AIHistory).filter(
        AIHistory.id == history_id, AIHistory.user_id == current_user.id
    ).first()
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="AI history entry not found",
        )
    return entry


@router.delete("/history/{history_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ai_history_entry(
    history_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a specific AI history entry."""
    entry = db.query(AIHistory).filter(
        AIHistory.id == history_id, AIHistory.user_id == current_user.id
    ).first()
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="AI history entry not found",
        )

    db.delete(entry)
    db.commit()
    logger.info("AI history deleted: id=%d user_id=%d", history_id, current_user.id)
    return None
