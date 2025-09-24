import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import axios from 'axios';
import { 
  DollarSign, 
  Calendar, 
  Heart, 
  Palette, 
  Save,
  Mountain,
  Camera,
  Utensils,
  Music,
  Book,
  Waves,
  Building
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TravelPreferences = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [preferences, setPreferences] = useState({
    budget: '',
    trip_length: 7,
    interests: [],
    travel_style: ''
  });

  const budgetOptions = [
    { value: 'budget', label: 'Budget ($500 - $1,500)', icon: '💰' },
    { value: 'mid-range', label: 'Mid-Range ($1,500 - $3,500)', icon: '💳' },
    { value: 'luxury', label: 'Luxury ($3,500+)', icon: '💎' }
  ];

  const travelStyles = [
    { value: 'adventurous', label: 'Adventurous', icon: '🏔️' },
    { value: 'relaxed', label: 'Relaxed', icon: '🏖️' },
    { value: 'cultural', label: 'Cultural', icon: '🏛️' },
    { value: 'urban', label: 'Urban Explorer', icon: '🏙️' }
  ];

  const interestOptions = [
    { value: 'adventure', label: 'Adventure Sports', icon: Mountain },
    { value: 'culture', label: 'Culture & History', icon: Book },
    { value: 'food', label: 'Food & Cuisine', icon: Utensils },
    { value: 'photography', label: 'Photography', icon: Camera },
    { value: 'nightlife', label: 'Nightlife & Music', icon: Music },
    { value: 'nature', label: 'Nature & Wildlife', icon: Waves },
    { value: 'architecture', label: 'Architecture', icon: Building }
  ];

  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    try {
      const response = await axios.get(`${API}/preferences`);
      if (response.data) {
        setPreferences(response.data);
      }
    } catch (error) {
      console.error('Error fetching preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setPreferences(prev => ({
      ...prev,
      [field]: value
    }));
    setMessage(''); // Clear any messages
  };

  const handleInterestToggle = (interest) => {
    setPreferences(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!preferences.budget || !preferences.travel_style) {
      setMessage('Please fill in all required fields');
      return;
    }

    if (preferences.interests.length === 0) {
      setMessage('Please select at least one interest');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      await axios.post(`${API}/preferences`, preferences);
      setMessage('Preferences saved successfully! 🎉');
    } catch (error) {
      console.error('Error saving preferences:', error);
      setMessage('Failed to save preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4" data-testid="preferences-title">
            Travel Preferences
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Help us understand your travel style to provide personalized recommendations
            and create amazing itineraries just for you.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Budget Section */}
          <div className="card">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-green-100 p-2 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Budget Range</h2>
                <p className="text-gray-600">What's your typical budget per trip?</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {budgetOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleInputChange('budget', option.value)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    preferences.budget === option.value
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                  data-testid={`budget-${option.value}`}
                >
                  <div className="text-2xl mb-2">{option.icon}</div>
                  <div className="font-semibold text-gray-900">{option.label.split(' (')[0]}</div>
                  <div className="text-sm text-gray-600">{option.label.match(/\(([^)]+)\)/)?.[1]}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Trip Length Section */}
          <div className="card">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Trip Duration</h2>
                <p className="text-gray-600">How many days do you usually travel?</p>
              </div>
            </div>

            <div className="max-w-md">
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={preferences.trip_length}
                  onChange={(e) => handleInputChange('trip_length', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  data-testid="trip-length-slider"
                />
                <div className="bg-blue-50 px-3 py-2 rounded-lg min-w-[80px] text-center">
                  <span className="font-semibold text-blue-600" data-testid="trip-length-value">
                    {preferences.trip_length} days
                  </span>
                </div>
              </div>
              <div className="flex justify-between text-sm text-gray-500 mt-2">
                <span>1 day</span>
                <span>30 days</span>
              </div>
            </div>
          </div>

          {/* Interests Section */}
          <div className="card">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-purple-100 p-2 rounded-lg">
                <Heart className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Interests</h2>
                <p className="text-gray-600">What activities do you enjoy while traveling?</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {interestOptions.map((interest) => {
                const IconComponent = interest.icon;
                const isSelected = preferences.interests.includes(interest.value);
                
                return (
                  <button
                    key={interest.value}
                    type="button"
                    onClick={() => handleInterestToggle(interest.value)}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      isSelected
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 hover:border-purple-300'
                    }`}
                    data-testid={`interest-${interest.value}`}
                  >
                    <IconComponent className={`h-6 w-6 mx-auto mb-2 ${
                      isSelected ? 'text-purple-600' : 'text-gray-400'
                    }`} />
                    <div className={`text-sm font-medium ${
                      isSelected ? 'text-purple-900' : 'text-gray-700'
                    }`}>
                      {interest.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Travel Style Section */}
          <div className="card">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-orange-100 p-2 rounded-lg">
                <Palette className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Travel Style</h2>
                <p className="text-gray-600">What's your preferred travel approach?</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {travelStyles.map((style) => (
                <button
                  key={style.value}
                  type="button"
                  onClick={() => handleInputChange('travel_style', style.value)}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${
                    preferences.travel_style === style.value
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                  data-testid={`style-${style.value}`}
                >
                  <div className="text-2xl mb-2">{style.icon}</div>
                  <div className={`font-semibold ${
                    preferences.travel_style === style.value 
                      ? 'text-orange-900' 
                      : 'text-gray-700'
                  }`}>
                    {style.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Message */}
          {message && (
            <div className={`p-4 rounded-lg ${
              message.includes('successfully') 
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`} data-testid="preferences-message">
              {message}
            </div>
          )}

          {/* Submit Button */}
          <div className="text-center">
            <button
              type="submit"
              disabled={saving}
              className={`btn-primary flex items-center space-x-2 mx-auto ${
                saving ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              data-testid="save-preferences-button"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  <span>Save Preferences</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TravelPreferences;