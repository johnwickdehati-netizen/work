# Argus Project

A full-stack application for incident reporting and tracking with geospatial capabilities.

## Project Structure

The project consists of two main components:

- **Backend**: A FastAPI application with PostgreSQL/PostGIS for spatial data storage
- **Frontend**: A React application with mapping capabilities

## Prerequisites

- [Docker](https://www.docker.com/products/docker-desktop/) and Docker Compose

## Quick Start

1. Clone the repository
2. Navigate to the project root directory
3. Run the application using Docker Compose:


docker-compose up


This will start:
- PostgreSQL database with PostGIS extension on port 5432
- Backend API on port 8000
- Frontend application on port 3000

## Accessing the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## API Endpoints

### User Management

- `POST /register`: Register a new user
- `POST /verify`: Verify user with OTP

### Reports

- `POST /reports`: Create a new incident report with image upload
- `GET /reports`: Get all reports
- `GET /reports/search`: Search reports within a specified radius

## Development

### Backend

The backend is built with:
- FastAPI
- SQLModel
- GeoAlchemy2 for spatial data
- PostgreSQL with PostGIS extension

### Frontend

The frontend is built with:
- React
- Tailwind CSS
- Leaflet for maps

## Running Without Docker

If you prefer to run the application without Docker:

### Backend

1. Install Python 3.9+
2. Install PostgreSQL with PostGIS extension
3. Navigate to the backend directory
4. Install dependencies: `pip install -r requirements.txt`
5. Set environment variables:
   - `POSTGRES_DB_URL=postgresql://postgres:password@localhost:5432/argus_db`
   - `ENVIRONMENT=development`
6. Run the application: `uvicorn main:app --reload`

### Frontend

1. Install Node.js 16+
2. Navigate to the frontend directory
3. Install dependencies: `npm install`
4. Set environment variables:
   - `REACT_APP_API_URL=http://localhost:8000`
5. Run the application: `npm start`