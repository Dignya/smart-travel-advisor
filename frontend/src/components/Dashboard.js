import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  MapPin, 
  Calendar, 
  Clock, 
  Plus, 
  Compass, 
  Settings,
  Globe,
  Plane,
  Sun,
  Cloud
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const { user, destinations } = useAuth();
  const [trips, setTrips] = useState([]);
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [weatherData, setWeatherData] = useState({});

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const [tripsRes, prefsRes] = await Promise.all([
        axios.get(`${API}/trips`),
        axios.get(`${API}/preferences`)
      ]);
      
      setTrips(tripsRes.data);
      setPreferences(prefsRes.data);

      // Fetch weather for recent destinations
      if (destinations.length > 0) {
        const weatherPromises = destinations.slice(0, 4).map(async (dest) => {
          try {
            const weatherRes = await axios.get(`${API}/destinations/${dest.id}/weather`);
            return { [dest.id]: weatherRes.data };
          } catch (error) {
            return { [dest.id]: null };
          }
        });
        
        const weatherResults = await Promise.all(weatherPromises);
        const weatherMap = weatherResults.reduce((acc, curr) => ({ ...acc, ...curr }), {});
        setWeatherData(weatherMap);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900" data-testid="dashboard-title">
            Welcome back, {user.full_name.split(' ')[0]}!
          </h1>
          <p className="text-gray-600 mt-2">
            Ready to plan your next adventure?
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Link
            to="/globe"
            className="card card-hover text-center group"
            data-testid="explore-destinations-card"
          >
            <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-200 transition-colors">
              <Globe className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Explore Globe</h3>
            <p className="text-sm text-gray-600 mt-1">Discover destinations</p>
          </Link>

          <Link
            to="/plan-trip"
            className="card card-hover text-center group"
            data-testid="plan-trip-card"
          >
            <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:bg-green-200 transition-colors">
              <Plane className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Plan Trip</h3>
            <p className="text-sm text-gray-600 mt-1">Create new itinerary</p>
          </Link>

          <Link
            to="/preferences"
            className="card card-hover text-center group"
            data-testid="preferences-card"
          >
            <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:bg-purple-200 transition-colors">
              <Settings className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Preferences</h3>
            <p className="text-sm text-gray-600 mt-1">Update travel style</p>
          </Link>

          <div className="card text-center">
            <div className="bg-orange-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Compass className="h-6 w-6 text-orange-600" />
            </div>
            <h3 className="font-semibold text-gray-900" data-testid="total-trips">
              {trips.length} Trips
            </h3>
            <p className="text-sm text-gray-600 mt-1">Total planned</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Trips */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Recent Trips</h2>
                <Link
                  to="/plan-trip"
                  className="btn-primary flex items-center space-x-2"
                  data-testid="create-new-trip-button"
                >
                  <Plus className="h-4 w-4" />
                  <span>New Trip</span>
                </Link>
              </div>

              {trips.length === 0 ? (
                <div className="text-center py-8" data-testid="no-trips-message">
                  <Plane className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No trips yet</h3>
                  <p className="text-gray-600 mb-4">Start planning your first adventure!</p>
                  <Link to="/plan-trip" className="btn-primary">
                    Plan Your First Trip
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {trips.slice(0, 5).map((trip) => (
                    <div 
                      key={trip.id} 
                      className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                      data-testid={`trip-${trip.id}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900" data-testid="trip-title">
                            {trip.title}
                          </h3>
                          <p className="text-gray-600 text-sm mt-1">{trip.description}</p>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>{formatDate(trip.start_date)} - {formatDate(trip.end_date)}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <MapPin className="h-4 w-4" />
                              <span>{trip.destination_ids.length} destinations</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500">
                            {trip.itinerary.length} days
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Weather Widget */}
            <div className="card">
              <h3 className="font-bold text-gray-900 mb-4">Popular Destinations</h3>
              <div className="space-y-3">
                {destinations.slice(0, 4).map((dest) => {
                  const weather = weatherData[dest.id];
                  return (
                    <div 
                      key={dest.id} 
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      data-testid={`destination-${dest.id}`}
                    >
                      <div className="flex items-center space-x-3">
                        <img 
                          src={dest.image_url} 
                          alt={dest.name}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <div>
                          <h4 className="font-medium text-gray-900">{dest.name}</h4>
                          <p className="text-xs text-gray-600">{dest.country}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        {weather ? (
                          <div className="flex items-center space-x-1">
                            {weather.description === 'Sunny' ? (
                              <Sun className="h-4 w-4 text-yellow-500" />
                            ) : (
                              <Cloud className="h-4 w-4 text-gray-500" />
                            )}
                            <span className="text-sm font-medium">{weather.temperature}°C</span>
                          </div>
                        ) : (
                          <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Travel Preferences Status */}
            <div className="card">
              <h3 className="font-bold text-gray-900 mb-4">Travel Profile</h3>
              {preferences ? (
                <div className="space-y-3" data-testid="preferences-summary">
                  <div>
                    <span className="text-sm text-gray-600">Budget Range:</span>
                    <div className="font-medium text-gray-900">{preferences.budget}</div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Trip Length:</span>
                    <div className="font-medium text-gray-900">{preferences.trip_length} days</div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Interests:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {preferences.interests.map((interest, index) => (
                        <span 
                          key={index}
                          className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                  <Link 
                    to="/preferences" 
                    className="inline-block text-sm text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Update Preferences →
                  </Link>
                </div>
              ) : (
                <div className="text-center" data-testid="setup-preferences-prompt">
                  <Settings className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-600 text-sm mb-3">
                    Set up your travel preferences to get personalized recommendations
                  </p>
                  <Link to="/preferences" className="btn-primary w-full">
                    Setup Preferences
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;