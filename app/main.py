import os
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load env variables before other imports
load_dotenv()

from app.database import init_db
from app.routers import auth, loans, analytics, ai, settings

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AI Powered Debt Relief & Financial Recovery Platform API",
    description="Backend service providing loan tracking, financial metrics, and Gemini AI-driven debt settlement solutions.",
    version="1.0.0"
)

# Set up CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    logger.info("Starting up application...")
    try:
        init_db()
    except Exception as e:
        logger.error(f"Error initializing database: {e}", exc_info=True)

@app.get("/")
def read_root():
    return {
        "message": "Welcome to the AI Powered Debt Relief & Financial Recovery API",
        "status": "healthy",
        "docs_url": "/docs"
    }

@app.get("/api/health")
def health_check():
    return {"status": "ok"}

# Include routers
app.include_router(auth.router)
app.include_router(loans.router)
app.include_router(analytics.router)
app.include_router(ai.router)
app.include_router(settings.router)
