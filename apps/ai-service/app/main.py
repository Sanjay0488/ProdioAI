from datetime import datetime, timezone
from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="Prodio AI Service", version="0.1.0")


class DefectInspectionRequest(BaseModel):
    factory_id: str
    machine_id: str
    image_url: str
    expected_label: str | None = None


class DefectInspectionResponse(BaseModel):
    result: Literal["pass", "reject"]
    confidence: float = Field(ge=0, le=1)
    detected_defects: list[str]
    inspected_at: datetime


class MaintenancePredictionRequest(BaseModel):
    machine_id: str
    temperature_celsius: float
    vibration_mm_sec: float
    current_amp: float


class MaintenancePredictionResponse(BaseModel):
    risk: Literal["low", "medium", "high"]
    score: float = Field(ge=0, le=1)
    recommendation: str


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "prodio-ai-service"}


@app.post("/quality/inspect", response_model=DefectInspectionResponse)
def inspect_quality(request: DefectInspectionRequest) -> DefectInspectionResponse:
    has_label_risk = request.expected_label is not None and "demo" in request.image_url.lower()
    return DefectInspectionResponse(
        result="reject" if has_label_risk else "pass",
        confidence=0.92,
        detected_defects=["label_mismatch"] if has_label_risk else [],
        inspected_at=datetime.now(timezone.utc),
    )


@app.post("/maintenance/predict", response_model=MaintenancePredictionResponse)
def predict_maintenance(request: MaintenancePredictionRequest) -> MaintenancePredictionResponse:
    score = min(
        1.0,
        (request.temperature_celsius / 100 * 0.35)
        + (request.vibration_mm_sec / 10 * 0.45)
        + (request.current_amp / 50 * 0.20),
    )
    risk: Literal["low", "medium", "high"] = "high" if score >= 0.75 else "medium" if score >= 0.5 else "low"
    return MaintenancePredictionResponse(
        risk=risk,
        score=round(score, 3),
        recommendation="Schedule maintenance within 24 hours" if risk == "high" else "Continue monitoring",
    )
