# Child Safety Demo Application

A full-stack demonstration of a real-time tracking and safety application for children.

## Tech Stack
- **Backend**: Python, FastAPI, Pydantic
- **Frontend**: React (Vite), Tailwind CSS v4, Lucide-React, React-Leaflet

## Features
- **Live Location Tracking**: A map showing the simulated device's location.
- **Geofencing**: An alert triggers if the device moves more than 500 meters away from "Home".
- **Speed Detection**: Calculates speed dynamically. Flags if speed exceeds 25 km/h.
- **Heart Rate Monitoring**: Alerts if the heart rate spikes above 120 BPM.
- **Simulation Mode**: A single click sends simulated telemetry data to test the system in real-time.

## Setup Instructions

### 1. Backend Setup
Ensure you have Python 3.11+ installed.
```bash
# Navigate to project root
cd "path/to/child safety demo AG"

# Create a virtual environment
python -m venv .venv

# Activate the virtual environment
# On Windows:
.\.venv\Scripts\activate
# On Mac/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r backend/requirements.txt

# Run the backend server
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend Setup
Ensure you have Node.js and npm installed.
```bash
# Open a new terminal
cd "path/to/child safety demo AG/frontend"

# Install dependencies
npm install

# Start the Vite development server
npm run dev
```

## How to Test
1. Open the frontend in your browser (usually `http://localhost:5173`).
2. You will see the Command Center with "System Normal" indicating no anomalies yet.
3. Click on the **Simulate Movement** button.
4. Watch as the map marker moves and the telemetry updates. Alerts will begin flashing as the simulated path breaks the geofence, goes above the speed limit, and spikes the simulated heart rate.
