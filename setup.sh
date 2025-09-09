#!/bin/bash

# Create necessary directories
mkdir -p backend/uploads

# Check if Docker is installed
if command -v docker &> /dev/null && command -v docker-compose &> /dev/null; then
    echo "Docker and Docker Compose are installed. You can run the application using:"
    echo "docker-compose up"
    
    # Ask if user wants to start the application
    read -p "Do you want to start the application now? (y/n): " choice
    if [[ "$choice" =~ ^[Yy]$ ]]; then
        docker-compose up
    fi
else
    echo "Docker and/or Docker Compose are not installed."
    echo "Please install Docker and Docker Compose to run the application easily."
    echo "Alternatively, you can run the application without Docker by following the instructions in the README.md file."
fi