"""
Settings router: theme, API key, and user preferences management.
"""

import logging
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import SettingsResponse, ThemeUpdate, APIKeyUpdate
from app.auth import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/settings", tags=["Settings"])


@router.get("", response_model=SettingsResponse)
def get_settings(current_user: User = Depends(get_current_user)):
    """Get the current user's settings."""
    return SettingsResponse(
        theme_preference=current_user.theme_preference or "dark",
        has_gemini_key=bool(current_user.gemini_api_key),
        monthly_income=current_user.monthly_income or 0.0,
        email=current_user.email,
        username=current_user.username,
    )


@router.put("/theme", response_model=SettingsResponse)
def update_theme(
    payload: ThemeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update the user's theme preference."""
    current_user.theme_preference = payload.theme
    db.commit()
    db.refresh(current_user)
    logger.info("Theme updated to '%s' for user id=%d", payload.theme, current_user.id)

    return SettingsResponse(
        theme_preference=current_user.theme_preference,
        has_gemini_key=bool(current_user.gemini_api_key),
        monthly_income=current_user.monthly_income or 0.0,
        email=current_user.email,
        username=current_user.username,
    )


@router.put("/api-key", response_model=SettingsResponse)
def update_api_key(
    payload: APIKeyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Save or update the user's Gemini API key."""
    current_user.gemini_api_key = payload.api_key.strip()
    db.commit()
    db.refresh(current_user)
    logger.info("Gemini API key updated for user id=%d", current_user.id)

    return SettingsResponse(
        theme_preference=current_user.theme_preference or "dark",
        has_gemini_key=True,
        monthly_income=current_user.monthly_income or 0.0,
        email=current_user.email,
        username=current_user.username,
    )
