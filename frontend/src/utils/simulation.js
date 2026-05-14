// Coordinates starting near Pune home (18.5204, 73.8567) and moving away, increasing speed, and varying HR
export const SIMULATION_PATH = [
  { lat: 18.52040, lon: 73.85670, hr: 85 }, // Home
  { lat: 18.52100, lon: 73.85700, hr: 88 }, // Moving slightly
  { lat: 18.52250, lon: 73.85800, hr: 92 }, // Moving further (walking speed)
  { lat: 18.52400, lon: 73.85950, hr: 95 }, // Still inside geofence
  { lat: 18.52550, lon: 73.86100, hr: 105 }, // Boundary of geofence
  { lat: 18.52800, lon: 73.86400, hr: 110 }, // OUTSIDE geofence (Breach!)
  { lat: 18.53500, lon: 73.87000, hr: 115 }, // Moving much faster (High Speed!)
  { lat: 18.54500, lon: 73.88000, hr: 125 }, // Fast & High HR (Panic HR!)
  { lat: 18.55500, lon: 73.89000, hr: 130 }, // Very fast
  { lat: 18.55500, lon: 73.89000, hr: 85 }, // Stopped, HR back to normal
];

let currentIndex = 0;
let simulationInterval = null;

export const startSimulation = (onTick) => {
  if (simulationInterval) clearInterval(simulationInterval);
  currentIndex = 0;
  
  // Send first tick immediately
  onTick(SIMULATION_PATH[currentIndex]);
  currentIndex++;

  simulationInterval = setInterval(() => {
    if (currentIndex >= SIMULATION_PATH.length) {
      clearInterval(simulationInterval);
      simulationInterval = null;
      return;
    }
    
    onTick(SIMULATION_PATH[currentIndex]);
    currentIndex++;
  }, 2000); // Send an update every 2 seconds for demo purposes
};

export const stopSimulation = () => {
  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
  }
};
