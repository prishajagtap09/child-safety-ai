from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from models import TelemetryInput, StatusResponse
from safety_ai import SafetyAI

app = FastAPI(title="Child Safety AI Backend")

# Allow CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For demo purposes
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global SafetyAI instance
safety_ai = SafetyAI()

@app.post("/telemetry", response_model=StatusResponse)
async def receive_telemetry(data: TelemetryInput):
    """
    Receive telemetry data from the device and process it through SafetyAI.
    """
    status = safety_ai.process_telemetry(data)
    return status

@app.get("/status", response_model=StatusResponse)
async def get_status():
    """
    Get the latest device status and active alerts.
    """
    return safety_ai.get_status()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
