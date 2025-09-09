# Create necessary directories
if (-not (Test-Path -Path "backend\uploads")) {
    New-Item -ItemType Directory -Path "backend\uploads" -Force
}

# Check if Docker is installed
$dockerInstalled = $null -ne (Get-Command "docker" -ErrorAction SilentlyContinue)

if ($dockerInstalled) {
    Write-Host "Docker is installed. You can run the application using:"
    Write-Host "docker-compose up"
    
    # Ask if user wants to start the application
    $choice = Read-Host "Do you want to start the application now? (y/n)"
    if ($choice -eq "y" -or $choice -eq "Y") {
        docker-compose up
    }
} else {
    Write-Host "Docker is not installed."
    Write-Host "Please install Docker Desktop to run the application easily."
    Write-Host "Alternatively, you can run the application without Docker by following the instructions in the README.md file."
    Read-Host "Press Enter to continue"
}