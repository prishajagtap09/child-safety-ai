from pydantic import BaseModel
from typing import List, Optional

class TelemetryInput(BaseModel):
    device_id: str
    lat: float
    lon: float
    heart_rate: int
    timestamp: str

class Alert(BaseModel):
    type: str # GEOFENCE_BREACH, HIGH_SPEED, PANIC_HR
    message: str
    timestamp: str

class StatusResponse(BaseModel):
    device_id: str
    lat: float
    lon: float
    heart_rate: int
    distance_from_home: float
    speed_kmh: float
    alerts: List[Alert]
    timestamp: str
