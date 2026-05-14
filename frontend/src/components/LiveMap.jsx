import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Circle, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix leafet icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom pulsing marker icon
const pulseIcon = L.divIcon({
  className: 'custom-div-icon',
  html: "<div class='pulse-marker'></div>",
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

// Component to dynamically update map center
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

const LiveMap = ({ homeLocation, currentLocation, safeZoneRadius = 500 }) => {
  return (
    <div className="h-full w-full bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-xl relative z-0">
      <MapContainer
        center={homeLocation}
        zoom={15}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Safe Zone Circle */}
        <Circle 
          center={homeLocation} 
          pathOptions={{ color: '#10b981', fillColor: '#10b981', fillOpacity: 0.2, weight: 2 }} 
          radius={safeZoneRadius} 
        />
        
        {/* Child's Current Location */}
        {currentLocation && (
          <>
            <Marker position={currentLocation} icon={pulseIcon} />
            <MapUpdater center={currentLocation} />
          </>
        )}
      </MapContainer>
    </div>
  );
};

export default LiveMap;
