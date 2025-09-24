from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timedelta, timezone
from passlib.context import CryptContext
from jose import JWTError, jwt
import httpx
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.environ.get("SECRET_KEY", "your-secret-key-change-this")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    password_hash: str
    full_name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    created_at: datetime
    is_active: bool

class TravelPreferences(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    budget: str  # budget range
    trip_length: int  # days
    interests: List[str]  # adventure, culture, relaxation, etc.
    destinations_visited: List[str] = []
    travel_style: str  # luxury, mid-range, budget
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TravelPreferencesCreate(BaseModel):
    budget: str
    trip_length: int
    interests: List[str]
    travel_style: str

class Destination(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    country: str
    latitude: float
    longitude: float
    description: str
    image_url: str
    weather_info: Optional[Dict[str, Any]] = None
    wiki_summary: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Trip(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    destination_ids: List[str]
    title: str
    description: str
    start_date: datetime
    end_date: datetime
    itinerary: List[Dict[str, Any]] = []
    budget_estimate: Optional[float] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TripCreate(BaseModel):
    destination_ids: List[str]
    title: str
    description: str
    start_date: datetime
    end_date: datetime

class Token(BaseModel):
    access_token: str
    token_type: str

# Auth functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"id": user_id})
    if user is None:
        raise credentials_exception
    return UserResponse(**user)

# Helper functions for external APIs
async def get_weather_data(lat: float, lon: float):
    """Mock weather data - replace with OpenWeatherMap API"""
    return {
        "temperature": 22,
        "description": "Sunny",
        "humidity": 65,
        "wind_speed": 5.2
    }

async def get_wikipedia_summary(location: str):
    """Mock Wikipedia data - replace with Wikipedia API"""
    return f"A beautiful destination known for its rich culture and stunning landscapes. {location} offers visitors a unique blend of history, adventure, and natural beauty."

# Initialize some default destinations
async def init_destinations():
    existing_count = await db.destinations.count_documents({})
    if existing_count == 0:
        default_destinations = [
            {
                "id": str(uuid.uuid4()),
                "name": "Paris",
                "country": "France",
                "latitude": 48.8566,
                "longitude": 2.3522,
                "description": "The City of Light",
                "image_url": "https://images.unsplash.com/photo-1502602898536-47ad22581b52",
                "created_at": datetime.now(timezone.utc)
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Tokyo",
                "country": "Japan", 
                "latitude": 35.6762,
                "longitude": 139.6503,
                "description": "Modern metropolis meets ancient tradition",
                "image_url": "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf",
                "created_at": datetime.now(timezone.utc)
            },
            {
                "id": str(uuid.uuid4()),
                "name": "New York",
                "country": "USA",
                "latitude": 40.7128,
                "longitude": -74.0060,
                "description": "The Big Apple",
                "image_url": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9",
                "created_at": datetime.now(timezone.utc)
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Bali",
                "country": "Indonesia",
                "latitude": -8.3405,
                "longitude": 115.0920,
                "description": "Tropical paradise",
                "image_url": "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2",
                "created_at": datetime.now(timezone.utc)
            }
        ]
        await db.destinations.insert_many(default_destinations)

# Routes
@api_router.post("/auth/register", response_model=UserResponse)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    hashed_password = get_password_hash(user_data.password)
    user = User(
        email=user_data.email,
        password_hash=hashed_password,
        full_name=user_data.full_name
    )
    
    await db.users.insert_one(user.dict())
    return UserResponse(**user.dict())

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    # Find user
    user = await db.users.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user["password_hash"]):
        raise HTTPException(status_code=400, detail="Invalid credentials")
    
    # Create token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["id"]}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.get("/auth/me", response_model=UserResponse)
async def get_current_user_info(current_user: UserResponse = Depends(get_current_user)):
    return current_user

@api_router.post("/preferences", response_model=TravelPreferences)
async def save_preferences(
    prefs: TravelPreferencesCreate,
    current_user: UserResponse = Depends(get_current_user)
):
    travel_prefs = TravelPreferences(
        user_id=current_user.id,
        **prefs.dict()
    )
    await db.preferences.insert_one(travel_prefs.dict())
    return travel_prefs

@api_router.get("/preferences", response_model=Optional[TravelPreferences])
async def get_preferences(current_user: UserResponse = Depends(get_current_user)):
    prefs = await db.preferences.find_one({"user_id": current_user.id})
    return TravelPreferences(**prefs) if prefs else None

@api_router.get("/destinations", response_model=List[Destination])
async def get_destinations():
    destinations = await db.destinations.find().to_list(1000)
    return [Destination(**dest) for dest in destinations]

@api_router.get("/destinations/{destination_id}/weather")
async def get_destination_weather(destination_id: str):
    dest = await db.destinations.find_one({"id": destination_id})
    if not dest:
        raise HTTPException(status_code=404, detail="Destination not found")
    
    weather_data = await get_weather_data(dest["latitude"], dest["longitude"])
    return weather_data

@api_router.get("/destinations/{destination_id}/wiki")
async def get_destination_wiki(destination_id: str):
    dest = await db.destinations.find_one({"id": destination_id})
    if not dest:
        raise HTTPException(status_code=404, detail="Destination not found")
    
    wiki_summary = await get_wikipedia_summary(dest["name"])
    return {"summary": wiki_summary}

@api_router.post("/trips", response_model=Trip)
async def create_trip(
    trip_data: TripCreate,
    current_user: UserResponse = Depends(get_current_user)
):
    # Generate basic itinerary (rule-based)
    days = (trip_data.end_date - trip_data.start_date).days
    itinerary = []
    
    for day in range(days):
        day_date = trip_data.start_date + timedelta(days=day)
        day_plan = {
            "day": day + 1,
            "date": day_date.isoformat(),
            "activities": [
                "Morning: Explore local attractions",
                "Afternoon: Visit cultural sites",
                "Evening: Local cuisine experience"
            ]
        }
        itinerary.append(day_plan)
    
    trip = Trip(
        user_id=current_user.id,
        itinerary=itinerary,
        **trip_data.dict()
    )
    
    await db.trips.insert_one(trip.dict())
    return trip

@api_router.get("/trips", response_model=List[Trip])
async def get_user_trips(current_user: UserResponse = Depends(get_current_user)):
    trips = await db.trips.find({"user_id": current_user.id}).to_list(1000)
    return [Trip(**trip) for trip in trips]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    await init_destinations()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()