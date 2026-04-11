"""
Bridge Needs ML Microservice
Severity scoring for socioeconomic metrics
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Bridge Needs ML Service",
    description="Severity scoring for social impact metrics",
    version="0.1.0"
)

# Request/Response Models
class MetricsInput(BaseModel):
    poverty_index: float  # 0-1
    literacy_rate: float  # 0-100
    health_access: float  # 0-100
    employment_rate: float  # 0-100
    housing_quality: float  # 0-100
    water_sanitation_access: float  # 0-100

class SeverityScoreResponse(BaseModel):
    ml_score: float
    band: str
    reasoning: str

# Severity scoring weights (tunable)
WEIGHTS = {
    "poverty_index": 0.28,
    "literacy_rate": 0.18,
    "health_access": 0.23,
    "employment_rate": 0.14,
    "housing_quality": 0.09,
    "water_sanitation_access": 0.08,
}

def calculate_severity_score(metrics: MetricsInput) -> SeverityScoreResponse:
    """
    Calculate severity score using weighted formula.
    Higher score = higher need.
    """
    # Normalize metrics to 0-1 inverse scale (lower is worse)
    normalized = {
        "poverty_index": metrics.poverty_index,
        "literacy_gap": 1 - (metrics.literacy_rate / 100),
        "health_gap": 1 - (metrics.health_access / 100),
        "employment_gap": 1 - (metrics.employment_rate / 100),
        "housing_deficit": 1 - (metrics.housing_quality / 100),
        "water_sanitation_gap": 1 - (metrics.water_sanitation_access / 100),
    }

    # Weighted sum
    score = (
        normalized["poverty_index"] * WEIGHTS["poverty_index"] +
        normalized["literacy_gap"] * WEIGHTS["literacy_rate"] +
        normalized["health_gap"] * WEIGHTS["health_access"] +
        normalized["employment_gap"] * WEIGHTS["employment_rate"] +
        normalized["housing_deficit"] * WEIGHTS["housing_quality"] +
        normalized["water_sanitation_gap"] * WEIGHTS["water_sanitation_access"]
    )

    # Clamp to 0-1
    score = min(1.0, max(0.0, score))

    # Determine band
    if score >= 0.8:
        band = "CRITICAL"
    elif score >= 0.6:
        band = "HIGH"
    elif score >= 0.4:
        band = "MEDIUM"
    elif score >= 0.2:
        band = "LOW"
    else:
        band = "NO_NEED"

    # Generate reasoning
    factors = [
        ("Poverty", normalized["poverty_index"]),
        ("Literacy Gap", normalized["literacy_gap"]),
        ("Health Access Gap", normalized["health_gap"]),
        ("Employment Gap", normalized["employment_gap"]),
        ("Housing Deficit", normalized["housing_deficit"]),
        ("Water/Sanitation Gap", normalized["water_sanitation_gap"]),
    ]
    factors.sort(key=lambda x: x[1], reverse=True)
    top_factors = factors[:3]

    reasoning = "Severity driven by: " + ", ".join(
        [f"{name} ({pct*100:.1f}%)" for name, pct in top_factors]
    )

    return SeverityScoreResponse(
        ml_score=round(score, 4),
        band=band,
        reasoning=reasoning
    )

@app.post("/score", response_model=SeverityScoreResponse)
async def score_severity(metrics: MetricsInput) -> SeverityScoreResponse:
    """
    Calculate severity score for socioeconomic metrics.
    """
    try:
        # Validate ranges
        if not (0 <= metrics.poverty_index <= 1):
            raise HTTPException(
                status_code=400,
                detail="poverty_index must be between 0 and 1"
            )
        if not (0 <= metrics.literacy_rate <= 100):
            raise HTTPException(
                status_code=400,
                detail="literacy_rate must be between 0 and 100"
            )
        # Similar validation for others...

        result = calculate_severity_score(metrics)
        logger.info(f"Scored metrics: {metrics.dict()} → {result.band}")
        return result

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Scoring error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to calculate severity score"
        )

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "Bridge Needs ML Service",
        "version": "0.1.0"
    }

@app.get("/weights")
async def get_weights():
    """Return current scoring weights."""
    return {"weights": WEIGHTS}

@app.post("/weights")
async def update_weights(new_weights: dict):
    """Update scoring weights (admin only in production)."""
    global WEIGHTS
    WEIGHTS = new_weights
    logger.info(f"Updated weights: {WEIGHTS}")
    return {"message": "Weights updated", "weights": WEIGHTS}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
