# CareerPilot Backend Services Startup Script
# This script starts all backend services for the CareerPilot platform

Write-Host "Starting CareerPilot Backend Services..." -ForegroundColor Cyan
Write-Host ""

$backendPath = $PSScriptRoot

# Function to check if a port is in use
function Test-PortInUse {
    param([int]$Port)
    $result = netstat -ano | findstr ":$Port" | findstr "LISTENING"
    return $null -ne $result
}

# Function to start a backend service
function Start-BackendService {
    param(
        [string]$Name,
        [string]$Path,
        [int]$Port
    )
    
    if (Test-PortInUse -Port $Port) {
        Write-Host "[OK] $Name already running on port $Port" -ForegroundColor Green
        return
    }
    
    Write-Host "[...] Starting $Name on port $Port..." -ForegroundColor Yellow
    
    # Build if dist doesn't exist
    if (-not (Test-Path "$Path\dist\index.js")) {
        Write-Host "  Building $Name..." -ForegroundColor Gray
        Push-Location $Path
        npm run build 2>&1 | Out-Null
        Pop-Location
    }
    
    # Start the service
    Start-Process -NoNewWindow -FilePath "node" -ArgumentList "dist/index.js" -WorkingDirectory $Path
    
    # Wait for service to start
    $attempts = 0
    while ((-not (Test-PortInUse -Port $Port)) -and ($attempts -lt 10)) {
        Start-Sleep -Seconds 1
        $attempts++
    }
    
    if (Test-PortInUse -Port $Port) {
        Write-Host "[OK] $Name started successfully on port $Port" -ForegroundColor Green
    } else {
        Write-Host "[FAILED] Failed to start $Name" -ForegroundColor Red
    }
}

# Check PostgreSQL service
Write-Host "Checking PostgreSQL..." -ForegroundColor Cyan
$pgService = Get-Service -Name "postgresql*" -ErrorAction SilentlyContinue
if ($pgService -and $pgService.Status -eq "Running") {
    Write-Host "[OK] PostgreSQL is running" -ForegroundColor Green
} else {
    Write-Host "[WARNING] PostgreSQL is not running. Please start it manually." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Starting Backend Services..." -ForegroundColor Cyan
Write-Host ""

# Start Auth Service (Port 3001)
Start-BackendService -Name "Auth Service" -Path "$backendPath\backend\auth-service" -Port 3001

# Start Teacher Service (Port 3003)
Start-BackendService -Name "Teacher Service" -Path "$backendPath\backend\teacher-service" -Port 3003

# Start Chatbot Service (Port 3006)
Start-BackendService -Name "Chatbot Service" -Path "$backendPath\backend\chatbot-service" -Port 3006

Write-Host ""
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host "CareerPilot Backend Services Status:" -ForegroundColor Cyan
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host ""

# Final status check
$services = @(
    @{Name="Auth Service"; Port=3001},
    @{Name="Teacher Service"; Port=3003},
    @{Name="Chatbot Service"; Port=3006}
)

foreach ($service in $services) {
    if (Test-PortInUse -Port $service.Port) {
        Write-Host "  [OK] $($service.Name) - http://localhost:$($service.Port)" -ForegroundColor Green
    } else {
        Write-Host "  [X] $($service.Name) - NOT RUNNING" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Frontend should connect to: http://localhost:3001" -ForegroundColor Cyan
Write-Host ""
Write-Host "To stop all services, close this window or run:" -ForegroundColor Gray
Write-Host "  Get-Process node | Stop-Process" -ForegroundColor Gray
Write-Host ""
