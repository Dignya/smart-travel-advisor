import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useAuth } from '../App';
import axios from 'axios';
import { MapPin, Thermometer, Info, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Earth component
function Earth() {
  const meshRef = useRef();
  
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005; // Slow rotation
    }
  });

  return (
    <Sphere ref={meshRef} args={[2, 64, 64]}>
      <meshStandardMaterial
        map={new THREE.TextureLoader().load('https://unpkg.com/three-globe/example/img/earth-day.jpg')}
        bumpMap={new THREE.TextureLoader().load('https://unpkg.com/three-globe/example/img/earth-topology.png')}
        bumpScale={0.05}
      />
    </Sphere>
  );
}

// Destination marker component
function DestinationMarker({ destination, onClick }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.scale.setScalar(hovered ? 1.2 : 1);
    }
  });

  // Convert lat/lon to 3D coordinates
  const lat = destination.latitude * Math.PI / 180;
  const lon = destination.longitude * Math.PI / 180;
  const radius = 2.1;

  const x = radius * Math.cos(lat) * Math.cos(lon);
  const y = radius * Math.sin(lat);
  const z = radius * Math.cos(lat) * Math.sin(lon);

  return (
    <group position={[x, y, z]}>
      <mesh
        ref={meshRef}
        onClick={() => onClick(destination)}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshBasicMaterial color={hovered ? "#ff6b6b" : "#ff4757"} />
      </mesh>
      {hovered && (
        <Html>
          <div className="bg-white px-3 py-2 rounded-lg shadow-lg border pointer-events-none">
            <div className="font-semibold text-gray-900">{destination.name}</div>
            <div className="text-sm text-gray-600">{destination.country}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

const Globe = () => {
  const { destinations } = useAuth();
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [wikiData, setWikiData] = useState(null);
  const [loadingInfo, setLoadingInfo] = useState(false);

  const handleDestinationClick = async (destination) => {
    setSelectedDestination(destination);
    setLoadingInfo(true);
    setWeatherData(null);
    setWikiData(null);

    try {
      const [weatherRes, wikiRes] = await Promise.all([
        axios.get(`${API}/destinations/${destination.id}/weather`),
        axios.get(`${API}/destinations/${destination.id}/wiki`)
      ]);
      
      setWeatherData(weatherRes.data);
      setWikiData(wikiRes.data);
    } catch (error) {
      console.error('Error fetching destination info:', error);
    } finally {
      setLoadingInfo(false);
    }
  };

  const closeModal = () => {
    setSelectedDestination(null);
    setWeatherData(null);
    setWikiData(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Stars background */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1000 1000\"%3E%3Cg fill=\"%23ffffff\" fill-opacity=\"0.1\"%3E%3Ccircle cx=\"100\" cy=\"100\" r=\"1\"/%3E%3Ccircle cx=\"300\" cy=\"200\" r=\"1\"/%3E%3Ccircle cx=\"500\" cy=\"150\" r=\"1\"/%3E%3Ccircle cx=\"700\" cy=\"300\" r=\"1\"/%3E%3Ccircle cx=\"900\" cy=\"250\" r=\"1\"/%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>
      
      {/* Header */}
      <div className="relative z-10 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-4" data-testid="globe-title">
              Explore the World
            </h1>
            <p className="text-blue-200 text-lg">
              Click on any destination to learn more about it
            </p>
          </div>
          
          <div className="flex justify-center mb-4">
            <div className="bg-white/10 backdrop-blur-md rounded-lg p-4">
              <div className="flex items-center space-x-4 text-white text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span>Destinations ({destinations.length})</span>
                </div>
                <div className="text-blue-200">
                  Drag to rotate • Scroll to zoom
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Globe */}
      <div className="relative z-0 h-[600px]" data-testid="globe-container">
        <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 5, 5]} intensity={1} />
          
          <Earth />
          
          {destinations.map((destination) => (
            <DestinationMarker
              key={destination.id}
              destination={destination}
              onClick={handleDestinationClick}
            />
          ))}
          
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            enableRotate={true}
            minDistance={3}
            maxDistance={8}
            autoRotate={true}
            autoRotateSpeed={0.5}
          />
        </Canvas>
      </div>

      {/* Destination Info Modal */}
      {selectedDestination && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="relative">
              <img 
                src={selectedDestination.image_url} 
                alt={selectedDestination.name}
                className="w-full h-48 object-cover"
              />
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white p-2 rounded-full hover:bg-white/30 transition-colors"
                data-testid="close-modal-button"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-4 left-4">
                <h2 className="text-2xl font-bold text-white" data-testid="modal-destination-name">
                  {selectedDestination.name}
                </h2>
                <p className="text-white/80">{selectedDestination.country}</p>
              </div>
            </div>

            <div className="p-6">
              <p className="text-gray-600 mb-6" data-testid="destination-description">
                {selectedDestination.description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Weather Info */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
                    <Thermometer className="h-5 w-5 text-blue-600" />
                    <span>Current Weather</span>
                  </h3>
                  {loadingInfo ? (
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                    </div>
                  ) : weatherData ? (
                    <div className="bg-blue-50 rounded-lg p-4" data-testid="weather-info">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl font-bold text-gray-900">
                          {weatherData.temperature}°C
                        </span>
                        <span className="text-blue-600 font-medium">
                          {weatherData.description}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div>Humidity: {weatherData.humidity}%</div>
                        <div>Wind: {weatherData.wind_speed} km/h</div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-gray-500">Weather data unavailable</div>
                  )}
                </div>

                {/* Wikipedia Info */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
                    <Info className="h-5 w-5 text-green-600" />
                    <span>About</span>
                  </h3>
                  {loadingInfo ? (
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                      <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3"></div>
                    </div>
                  ) : wikiData ? (
                    <div className="bg-green-50 rounded-lg p-4">
                      <p className="text-gray-700 text-sm leading-relaxed" data-testid="wiki-summary">
                        {wikiData.summary}
                      </p>
                    </div>
                  ) : (
                    <div className="text-gray-500">Information unavailable</div>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-600">
                    <MapPin className="h-4 w-4" />
                    <span className="text-sm">
                      {selectedDestination.latitude.toFixed(4)}, {selectedDestination.longitude.toFixed(4)}
                    </span>
                  </div>
                  <button 
                    onClick={closeModal}
                    className="btn-primary"
                    data-testid="plan-visit-button"
                  >
                    Plan a Visit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Globe;