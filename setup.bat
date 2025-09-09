@echo off

:: Create necessary directories
if not exist backend\uploads mkdir backend\uploads

:: Check if Docker is installed
docker --version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Docker is installed. You can run the application using:
    echo docker-compose up
    
    :: Ask if user wants to start the application
    set /p choice=Do you want to start the application now? (y/n): 
    if /i "%choice%"=="y" (
        docker-compose up
    )
) else (
    echo Docker is not installed.
    echo Please install Docker Desktop to run the application easily.
    echo Alternatively, you can run the application without Docker by following the instructions in the README.md file.
    pause
)