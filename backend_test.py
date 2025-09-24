#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime, timedelta
import uuid

class SmartTravelAdvisorTester:
    def __init__(self, base_url="https://smart-travel-advisor.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json()
                except:
                    return True, response.text
            else:
                self.log_test(name, False, f"Expected {expected_status}, got {response.status_code}. Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        test_email = f"test_user_{datetime.now().strftime('%Y%m%d_%H%M%S')}@example.com"
        user_data = {
            "email": test_email,
            "password": "TestPass123!",
            "full_name": "Test User"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if success and 'id' in response:
            self.user_id = response['id']
            # Auto-login after registration
            return self.test_user_login(test_email, "TestPass123!")
        
        return success

    def test_user_login(self, email=None, password=None):
        """Test user login"""
        if not email:
            email = f"test_user_{datetime.now().strftime('%Y%m%d_%H%M%S')}@example.com"
            password = "TestPass123!"
        
        login_data = {
            "email": email,
            "password": password
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            return True
        
        return success

    def test_get_current_user(self):
        """Test getting current user info"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        
        if success and 'id' in response:
            self.user_id = response['id']
        
        return success

    def test_destinations_list(self):
        """Test getting destinations list"""
        success, response = self.run_test(
            "Get Destinations List",
            "GET",
            "destinations",
            200
        )
        
        if success and isinstance(response, list) and len(response) > 0:
            self.destinations = response
            self.log_test("Destinations Data Validation", True, f"Found {len(response)} destinations")
            return True
        else:
            self.log_test("Destinations Data Validation", False, "No destinations found or invalid format")
            return False

    def test_destination_weather(self):
        """Test getting weather for a destination"""
        if not hasattr(self, 'destinations') or not self.destinations:
            self.log_test("Destination Weather", False, "No destinations available for testing")
            return False
        
        dest_id = self.destinations[0]['id']
        success, response = self.run_test(
            "Get Destination Weather",
            "GET",
            f"destinations/{dest_id}/weather",
            200
        )
        
        if success and 'temperature' in response:
            self.log_test("Weather Data Validation", True, f"Temperature: {response['temperature']}°C")
            return True
        else:
            self.log_test("Weather Data Validation", False, "Invalid weather data format")
            return False

    def test_destination_wiki(self):
        """Test getting Wikipedia info for a destination"""
        if not hasattr(self, 'destinations') or not self.destinations:
            self.log_test("Destination Wikipedia", False, "No destinations available for testing")
            return False
        
        dest_id = self.destinations[0]['id']
        success, response = self.run_test(
            "Get Destination Wikipedia",
            "GET",
            f"destinations/{dest_id}/wiki",
            200
        )
        
        if success and 'summary' in response:
            self.log_test("Wikipedia Data Validation", True, f"Summary length: {len(response['summary'])} chars")
            return True
        else:
            self.log_test("Wikipedia Data Validation", False, "Invalid Wikipedia data format")
            return False

    def test_save_preferences(self):
        """Test saving travel preferences"""
        preferences_data = {
            "budget": "mid-range",
            "trip_length": 10,
            "interests": ["adventure", "culture", "food"],
            "travel_style": "adventurous"
        }
        
        success, response = self.run_test(
            "Save Travel Preferences",
            "POST",
            "preferences",
            200,
            data=preferences_data
        )
        
        if success and 'id' in response:
            self.preferences_id = response['id']
            return True
        
        return success

    def test_get_preferences(self):
        """Test getting travel preferences"""
        success, response = self.run_test(
            "Get Travel Preferences",
            "GET",
            "preferences",
            200
        )
        
        if success and response and 'budget' in response:
            self.log_test("Preferences Data Validation", True, f"Budget: {response['budget']}")
            return True
        elif success and not response:
            self.log_test("Get Travel Preferences (No Data)", True, "No preferences set yet")
            return True
        else:
            self.log_test("Preferences Data Validation", False, "Invalid preferences data format")
            return False

    def test_create_trip(self):
        """Test creating a trip"""
        if not hasattr(self, 'destinations') or not self.destinations:
            self.log_test("Create Trip", False, "No destinations available for testing")
            return False
        
        # Use first two destinations
        destination_ids = [dest['id'] for dest in self.destinations[:2]]
        
        start_date = datetime.now() + timedelta(days=30)
        end_date = start_date + timedelta(days=7)
        
        trip_data = {
            "title": "Test Adventure Trip",
            "description": "A test trip to verify the API functionality",
            "destination_ids": destination_ids,
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat()
        }
        
        success, response = self.run_test(
            "Create Trip",
            "POST",
            "trips",
            200,
            data=trip_data
        )
        
        if success and 'id' in response:
            self.trip_id = response['id']
            if 'itinerary' in response and len(response['itinerary']) > 0:
                self.log_test("Trip Itinerary Generation", True, f"Generated {len(response['itinerary'])} day(s) itinerary")
            else:
                self.log_test("Trip Itinerary Generation", False, "No itinerary generated")
            return True
        
        return success

    def test_get_trips(self):
        """Test getting user trips"""
        success, response = self.run_test(
            "Get User Trips",
            "GET",
            "trips",
            200
        )
        
        if success and isinstance(response, list):
            self.log_test("Trips Data Validation", True, f"Found {len(response)} trip(s)")
            return True
        else:
            self.log_test("Trips Data Validation", False, "Invalid trips data format")
            return False

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Smart Travel Advisor API Tests...")
        print("=" * 60)
        
        # Test authentication flow
        if not self.test_user_registration():
            print("❌ Registration failed, stopping tests")
            return False
        
        if not self.test_get_current_user():
            print("❌ Get current user failed")
        
        # Test destinations
        if not self.test_destinations_list():
            print("❌ Destinations test failed, stopping tests")
            return False
        
        self.test_destination_weather()
        self.test_destination_wiki()
        
        # Test preferences
        self.test_save_preferences()
        self.test_get_preferences()
        
        # Test trips
        self.test_create_trip()
        self.test_get_trips()
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} test(s) failed")
            return False

def main():
    tester = SmartTravelAdvisorTester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            'timestamp': datetime.now().isoformat(),
            'total_tests': tester.tests_run,
            'passed_tests': tester.tests_passed,
            'success_rate': tester.tests_passed / tester.tests_run if tester.tests_run > 0 else 0,
            'results': tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())