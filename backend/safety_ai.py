from geopy.distance import geodesic
from datetime import datetime
from models import TelemetryInput, Alert, StatusResponse

class SafetyAI:
    def __init__(self):
        # Pune, India coordinate
        self.HOME_LAT = 18.5204
        self.HOME_LON = 73.8567
        
        # State
        self.last_telemetry = None
        self.active_alerts = []
        
        # Current calculated values
        self.current_distance = 0.0
        self.current_speed = 0.0

    def process_telemetry(self, data: TelemetryInput) -> StatusResponse:
        self.active_alerts = []
        current_time = datetime.fromisoformat(data.timestamp.replace('Z', '+00:00'))
        
        # 1. Calculate Distance from Home
        home_coord = (self.HOME_LAT, self.HOME_LON)
        current_coord = (data.lat, data.lon)
        self.current_distance = geodesic(home_coord, current_coord).meters
        
        # 2. Calculate Speed
        if self.last_telemetry:
            last_time = datetime.fromisoformat(self.last_telemetry.timestamp.replace('Z', '+00:00'))
            time_diff_hours = (current_time - last_time).total_seconds() / 3600.0
            
            if time_diff_hours > 0:
                last_coord = (self.last_telemetry.lat, self.last_telemetry.lon)
                distance_moved_km = geodesic(last_coord, current_coord).kilometers
                self.current_speed = distance_moved_km / time_diff_hours
            else:
                self.current_speed = 0.0
        else:
            self.current_speed = 0.0

        # 3. Anomaly Detection
        if self.current_distance > 500:
            self.active_alerts.append(Alert(
                type="GEOFENCE_BREACH",
                message=f"Device left safe zone! Distance: {self.current_distance:.0f}m",
                timestamp=data.timestamp
            ))
            
        if self.current_speed > 25:
            self.active_alerts.append(Alert(
                type="HIGH_SPEED",
                message=f"High speed detected: {self.current_speed:.1f} km/h",
                timestamp=data.timestamp
            ))
            
        if data.heart_rate > 120:
            self.active_alerts.append(Alert(
                type="PANIC_HR",
                message=f"Abnormal heart rate: {data.heart_rate} BPM",
                timestamp=data.timestamp
            ))
            
        self.last_telemetry = data
        
        return self.get_status()

    def get_status(self) -> StatusResponse:
        if not self.last_telemetry:
            # Return empty/default status if no data yet
            return StatusResponse(
                device_id="unknown",
                lat=self.HOME_LAT,
                lon=self.HOME_LON,
                heart_rate=0,
                distance_from_home=0.0,
                speed_kmh=0.0,
                alerts=[],
                timestamp=datetime.utcnow().isoformat() + "Z"
            )
            
        return StatusResponse(
            device_id=self.last_telemetry.device_id,
            lat=self.last_telemetry.lat,
            lon=self.last_telemetry.lon,
            heart_rate=self.last_telemetry.heart_rate,
            distance_from_home=self.current_distance,
            speed_kmh=self.current_speed,
            alerts=self.active_alerts,
            timestamp=self.last_telemetry.timestamp
        )
