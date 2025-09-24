import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../App';
import { Plane, User, LogOut, Globe, Settings, Map } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white shadow-lg border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center space-x-2 text-xl font-bold text-gray-800 hover:text-blue-600 transition-colors"
            data-testid="logo-link"
          >
            <Plane className="h-6 w-6 text-blue-600" />
            <span className="gradient-text">Smart Travel Advisor</span>
          </Link>

          {/* Navigation Links */}
          {user && (
            <div className="hidden md:flex items-center space-x-8">
              <Link
                to="/dashboard"
                className={`nav-link px-3 py-2 text-sm font-medium transition-colors ${
                  isActive('/dashboard') 
                    ? 'text-blue-600' 
                    : 'text-gray-600 hover:text-blue-600'
                }`}
                data-testid="dashboard-link"
              >
                Dashboard
              </Link>
              <Link
                to="/globe"
                className={`nav-link flex items-center space-x-1 px-3 py-2 text-sm font-medium transition-colors ${
                  isActive('/globe') 
                    ? 'text-blue-600' 
                    : 'text-gray-600 hover:text-blue-600'
                }`}
                data-testid="globe-link"
              >
                <Globe className="h-4 w-4" />
                <span>Explore Globe</span>
              </Link>
              <Link
                to="/preferences"
                className={`nav-link flex items-center space-x-1 px-3 py-2 text-sm font-medium transition-colors ${
                  isActive('/preferences') 
                    ? 'text-blue-600' 
                    : 'text-gray-600 hover:text-blue-600'
                }`}
                data-testid="preferences-link"
              >
                <Settings className="h-4 w-4" />
                <span>Preferences</span>
              </Link>
              <Link
                to="/plan-trip"
                className={`nav-link flex items-center space-x-1 px-3 py-2 text-sm font-medium transition-colors ${
                  isActive('/plan-trip') 
                    ? 'text-blue-600' 
                    : 'text-gray-600 hover:text-blue-600'
                }`}
                data-testid="plan-trip-link"
              >
                <Map className="h-4 w-4" />
                <span>Plan Trip</span>
              </Link>
            </div>
          )}

          {/* User Menu */}
          {user ? (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <User className="h-4 w-4" />
                <span data-testid="user-name">{user.full_name}</span>
              </div>
              <button
                onClick={logout}
                className="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-gray-600 hover:text-red-600 transition-colors"
                data-testid="logout-button"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="btn-primary"
              data-testid="login-button"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Navigation */}
        {user && (
          <div className="md:hidden pb-3">
            <div className="flex flex-wrap gap-2">
              <Link
                to="/dashboard"
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  isActive('/dashboard') 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                data-testid="mobile-dashboard-link"
              >
                Dashboard
              </Link>
              <Link
                to="/globe"
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  isActive('/globe') 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                data-testid="mobile-globe-link"
              >
                Globe
              </Link>
              <Link
                to="/preferences"
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  isActive('/preferences') 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                data-testid="mobile-preferences-link"
              >
                Preferences
              </Link>
              <Link
                to="/plan-trip"
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  isActive('/plan-trip') 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                data-testid="mobile-plan-trip-link"
              >
                Plan Trip
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;