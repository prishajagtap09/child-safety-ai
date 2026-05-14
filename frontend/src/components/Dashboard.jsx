import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Play, Square, Activity, Gauge, MapPin, AlertTriangle, ShieldCheck } from 'lucide-react';
import LiveMap from './LiveMap';
import { startSimulation, stopSimulation } from '../utils/simulation';

const HOME_LAT = 18.5204;
const HOME_LON = 73.8567;
const BACKEND_URL = 'http://localhost:8000';

const TelemetryCard = ({ title, value, unit, icon: Icon, alert }) => (
  <div className={`p-4 rounded-xl border flex items-center justify-between transition-colors duration-300 ${alert ? 'bg-red-500/20 border-red-500 text-red-50' : 'bg-slate-800/50 border-slate-700 text-slate-200'}`}>
    <div>
      <p className="text-sm font-medium opacity-70 mb-1">{title}</p>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold">{value}</span>
        <span className="text-sm font-medium opacity-70">{unit}</span>
      </div>
    </div>
    <div className={`p-3 rounded-full ${alert ? 'bg-red-500/30' : 'bg-slate-700/50'}`}>
      <Icon size={24} className={alert ? 'text-red-400' : 'text-blue-400'} />
    </div>
  </div>
);

const Dashboard = () => {
  const [deviceStatus, setDeviceStatus] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const fetchStatus = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/status`);
      setDeviceStatus(response.data);
    } catch (error) {
      console.error("Failed to fetch status", error);
    }
  };

  useEffect(() => {
    // Poll for status every 2 seconds
    const interval = setInterval(fetchStatus, 2000);
    fetchStatus(); // Initial fetch
    return () => clearInterval(interval);
  }, []);

  const handleStartSimulation = () => {
    setIsSimulating(true);
    startSimulation(async (point) => {
      try {
        await axios.post(`${BACKEND_URL}/telemetry`, {
          device_id: "demo-watch-01",
          lat: point.lat,
          lon: point.lon,
          heart_rate: point.hr,
          timestamp: new Date().toISOString()
        });
        fetchStatus(); // Force fetch immediately after update
      } catch (error) {
        console.error("Failed to post telemetry", error);
      }
    });
  };

  const handleStopSimulation = () => {
    setIsSimulating(false);
    stopSimulation();
  };

  const hasAlerts = deviceStatus && deviceStatus.alerts && deviceStatus.alerts.length > 0;
  
  // Check specific alerts for UI highlighting
  const hasHrAlert = deviceStatus?.alerts?.some(a => a.type === 'PANIC_HR');
  const hasSpeedAlert = deviceStatus?.alerts?.some(a => a.type === 'HIGH_SPEED');
  const hasGeofenceAlert = deviceStatus?.alerts?.some(a => a.type === 'GEOFENCE_BREACH');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 flex flex-col font-sans">
      
      {/* Header */}
      <header className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="bg-blue-500/20 p-2 rounded-lg border border-blue-500/50">
            <ShieldCheck className="text-blue-400" size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">SafetyAI Command Center</h1>
            <p className="text-sm text-slate-400">Monitoring Device: demo-watch-01</p>
          </div>
        </div>
        
        <div className="flex gap-3">
          {!isSimulating ? (
            <button 
              onClick={handleStartSimulation}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors shadow-lg shadow-blue-500/20"
            >
              <Play size={18} /> Simulate Movement
            </button>
          ) : (
            <button 
              onClick={handleStopSimulation}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
            >
              <Square size={18} /> Stop
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Panel: Telemetry & Alerts */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          
          {/* Telemetry Grid */}
          <div className="grid grid-cols-1 gap-4">
            <TelemetryCard 
              title="Heart Rate" 
              value={deviceStatus?.heart_rate || 0} 
              unit="BPM" 
              icon={Activity} 
              alert={hasHrAlert}
            />
            <TelemetryCard 
              title="Speed" 
              value={deviceStatus?.speed_kmh?.toFixed(1) || "0.0"} 
              unit="km/h" 
              icon={Gauge} 
              alert={hasSpeedAlert}
            />
            <TelemetryCard 
              title="Distance from Home" 
              value={deviceStatus?.distance_from_home?.toFixed(0) || 0} 
              unit="m" 
              icon={MapPin} 
              alert={hasGeofenceAlert}
            />
          </div>

          {/* Alert Panel */}
          <div className={`flex-1 rounded-xl border transition-all duration-500 overflow-hidden ${hasAlerts ? 'bg-red-950/40 border-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.2)]' : 'bg-slate-900 border-slate-800'}`}>
            <div className={`p-4 border-b flex items-center gap-2 font-semibold ${hasAlerts ? 'bg-red-500/20 text-red-400 border-red-500/20' : 'bg-slate-800/50 text-slate-400 border-slate-800'}`}>
              <AlertTriangle size={20} className={hasAlerts ? 'animate-pulse' : ''} />
              Active Alerts {hasAlerts && <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{deviceStatus.alerts.length}</span>}
            </div>
            <div className="p-4 flex flex-col gap-3">
              {!hasAlerts ? (
                <div className="text-center text-slate-500 py-8 text-sm">
                  System Normal.<br/>No active anomalies.
                </div>
              ) : (
                deviceStatus.alerts.map((alert, idx) => (
                  <div key={idx} className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-sm text-red-200 animate-in slide-in-from-right duration-300">
                    <div className="font-bold text-red-400 mb-1">{alert.type}</div>
                    <div>{alert.message}</div>
                    <div className="text-xs opacity-50 mt-2">{new Date(alert.timestamp).toLocaleTimeString()}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Panel: Map */}
        <div className="lg:col-span-3 rounded-xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-900 relative">
          {/* Overlay to show when map is loading or waiting for data */}
          {!deviceStatus && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm">
              <div className="animate-pulse flex flex-col items-center">
                <MapPin size={32} className="text-blue-500 mb-3" />
                <p className="text-slate-400 font-medium">Connecting to telemetry...</p>
              </div>
            </div>
          )}
          
          <LiveMap 
            homeLocation={[HOME_LAT, HOME_LON]} 
            currentLocation={deviceStatus && deviceStatus.lat ? [deviceStatus.lat, deviceStatus.lon] : null}
            safeZoneRadius={500}
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
