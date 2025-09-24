import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import axios from 'axios';
import { 
  MapPin, 
  Calendar, 
  Plus, 
  Trash2, 
  Save, 
  Clock,
  Plane,
  CheckCircle
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TripPlanner = () => {
  const { destinations } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [tripData, setTripData] = useState({
    title: '',
    description: '',
    destination_ids: [],
    start_date: '',
    end_date: ''
  });
  const [selectedDestinations, setSelectedDestinations] = useState([]);
  const [showDestinationSelector, setShowDestinationSelector] = useState(false);

  useEffect(() => {
    // Update selected destinations when destination_ids change
    const selected = destinations.filter(dest => 
      tripData.destination_ids.includes(dest.id)
    );
    setSelectedDestinations(selected);
  }, [tripData.destination_ids, destinations]);

  const handleInputChange = (field, value) => {
    setTripData(prev => ({
      ...prev,
      [field]: value
    }));
    setMessage('');
  };

  const addDestination = (destination) => {
    if (!tripData.destination_ids.includes(destination.id)) {
      setTripData(prev => ({
        ...prev,
        destination_ids: [...prev.destination_ids, destination.id]
      }));
    }
  };

  const removeDestination = (destinationId) => {
    setTripData(prev => ({
      ...prev,
      destination_ids: prev.destination_ids.filter(id => id !== destinationId)
    }));
  };

  const validateForm = () => {
    if (!tripData.title.trim()) {
      setMessage('Trip title is required');
      return false;
    }

    if (!tripData.start_date || !tripData.end_date) {
      setMessage('Start and end dates are required');
      return false;
    }

    if (new Date(tripData.start_date) >= new Date(tripData.end_date)) {
      setMessage('End date must be after start date');
      return false;
    }

    if (tripData.destination_ids.length === 0) {
      setMessage('Please select at least one destination');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setMessage('');

    try {
      const response = await axios.post(`${API}/trips`, {
        ...tripData,
        start_date: new Date(tripData.start_date).toISOString(),
        end_date: new Date(tripData.end_date).toISOString()
      });

      setMessage('Trip created successfully! 🎉');
      
      // Reset form after successful creation
      setTimeout(() => {
        setTripData({
          title: '',
          description: '',
          destination_ids: [],
          start_date: '',
          end_date: ''
        });
        setMessage('');
      }, 2000);

    } catch (error) {
      console.error('Error creating trip:', error);
      setMessage('Failed to create trip. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getTripDuration = () => {
    if (!tripData.start_date || !tripData.end_date) return 0;
    const start = new Date(tripData.start_date);
    const end = new Date(tripData.end_date);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4" data-testid="trip-planner-title">
            Plan Your Perfect Trip
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Create a personalized itinerary with our intelligent trip planner. 
            Select your destinations and dates to generate a detailed plan.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Plane className="h-5 w-5 text-blue-600" />
              </div>
              <span>Trip Details</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="form-group">
                <label htmlFor="title" className="form-label">Trip Title *</label>
                <input
                  id="title"
                  type="text"
                  value={tripData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className="form-input"
                  placeholder="e.g., European Adventure 2024"
                  data-testid="trip-title-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Duration</label>
                <div className="flex items-center space-x-2 bg-gray-50 p-3 rounded-lg">
                  <Clock className="h-5 w-5 text-gray-500" />
                  <span className="text-gray-700" data-testid="trip-duration">
                    {getTripDuration() > 0 ? `${getTripDuration()} days` : 'Select dates'}
                  </span>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description" className="form-label">Description</label>
              <textarea
                id="description"
                value={tripData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="form-input"
                rows={3}
                placeholder="Describe your dream trip..."
                data-testid="trip-description-input"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="form-group">
                <label htmlFor="start_date" className="form-label">Start Date *</label>
                <input
                  id="start_date"
                  type="date"
                  value={tripData.start_date}
                  onChange={(e) => handleInputChange('start_date', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="form-input"
                  data-testid="start-date-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="end_date" className="form-label">End Date *</label>
                <input
                  id="end_date"
                  type="date"
                  value={tripData.end_date}
                  onChange={(e) => handleInputChange('end_date', e.target.value)}
                  min={tripData.start_date || new Date().toISOString().split('T')[0]}
                  className="form-input"
                  data-testid="end-date-input"
                />
              </div>
            </div>
          </div>

          {/* Destinations */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <MapPin className="h-5 w-5 text-green-600" />
                </div>
                <span>Destinations ({selectedDestinations.length})</span>
              </h2>
              
              <button
                type="button"
                onClick={() => setShowDestinationSelector(!showDestinationSelector)}
                className="btn-secondary flex items-center space-x-2"
                data-testid="toggle-destination-selector"
              >
                <Plus className="h-4 w-4" />
                <span>Add Destination</span>
              </button>
            </div>

            {/* Selected Destinations */}
            {selectedDestinations.length > 0 ? (
              <div className="space-y-3 mb-6">
                {selectedDestinations.map((dest, index) => (
                  <div 
                    key={dest.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    data-testid={`selected-destination-${dest.id}`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="bg-green-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold">
                        {index + 1}
                      </div>
                      <img 
                        src={dest.image_url} 
                        alt={dest.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div>
                        <h3 className="font-semibold text-gray-900">{dest.name}</h3>
                        <p className="text-sm text-gray-600">{dest.country}</p>
                      </div>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => removeDestination(dest.id)}
                      className="text-red-600 hover:text-red-800 p-2"
                      data-testid={`remove-destination-${dest.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg mb-6" data-testid="no-destinations-message">
                <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No destinations selected</h3>
                <p className="text-gray-600">Add destinations to start planning your trip</p>
              </div>
            )}

            {/* Destination Selector */}
            {showDestinationSelector && (
              <div className="border-t border-gray-200 pt-6">
                <h3 className="font-semibold text-gray-900 mb-4">Available Destinations</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-64 overflow-y-auto">
                  {destinations.map((dest) => {
                    const isSelected = tripData.destination_ids.includes(dest.id);
                    
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => addDestination(dest)}
                        disabled={isSelected}
                        className={`p-3 rounded-lg border-2 text-left transition-all ${
                          isSelected
                            ? 'border-green-500 bg-green-50 cursor-not-allowed'
                            : 'border-gray-200 hover:border-green-300'
                        }`}
                        data-testid={`destination-option-${dest.id}`}
                      >
                        <div className="flex items-center space-x-3">
                          <img 
                            src={dest.image_url} 
                            alt={dest.name}
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">{dest.name}</h4>
                            <p className="text-xs text-gray-600">{dest.country}</p>
                          </div>
                          {isSelected && (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Message */}
          {message && (
            <div className={`p-4 rounded-lg ${
              message.includes('successfully') 
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`} data-testid="trip-message">
              {message}
            </div>
          )}

          {/* Submit Button */}
          <div className="text-center">
            <button
              type="submit"
              disabled={loading}
              className={`btn-primary flex items-center space-x-2 mx-auto ${
                loading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              data-testid="create-trip-button"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Creating Trip...</span>
                </>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  <span>Create Trip</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TripPlanner;