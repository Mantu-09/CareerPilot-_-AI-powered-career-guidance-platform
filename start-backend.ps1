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

# Start Assessment Service (Port 3003)
Start-BackendService -Name "Assessment Service" -Path "$backendPath\backend\assessment-service" -Port 3003

# Start College Service (Port 3004)
Start-BackendService -Name "College Service" -Path "$backendPath\backend\college-service" -Port 3004

# Start Contact Service (Port 3005)
Start-BackendService -Name "Contact Service" -Path "$backendPath\backend\contact-service" -Port 3005

# Start Study Planner Service (Port 3007)
Start-BackendService -Name "Study Planner Service" -Path "$backendPath\backend\study-planner-service" -Port 3007

# Start Counselor Service (Port 3008)
Start-BackendService -Name "Counselor Service" -Path "$backendPath\backend\counselor-service" -Port 3008

# Start Accommodation Service (Port 3009)
Start-BackendService -Name "Accommodation Service" -Path "$backendPath\backend\accommodation-service" -Port 3009

# Start Teacher Service (Port 3010)
Start-BackendService -Name "Teacher Service" -Path "$backendPath\backend\teacher-service" -Port 3010

# Start Chatbot Service (Port 3011)
Start-BackendService -Name "Chatbot Service" -Path "$backendPath\backend\chatbot-service" -Port 3011

# Start Papers Service (Port 3012)
Start-BackendService -Name "Papers Service" -Path "$backendPath\backend\papers-service" -Port 3012

# Start AI Service (Port 3013)
Start-BackendService -Name "AI Service" -Path "$backendPath\backend\ai-service" -Port 3013

Write-Host ""
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host "CareerPilot Backend Services Status:" -ForegroundColor Cyan
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host ""

# Final status check
$services = @(
    @{Name="Auth Service"; Port=3001},
    @{Name="Assessment Service"; Port=3003},
    @{Name="College Service"; Port=3004},
    @{Name="Contact Service"; Port=3005},
    @{Name="Study Planner Service"; Port=3007},
    @{Name="Counselor Service"; Port=3008},
    @{Name="Accommodation Service"; Port=3009},
    @{Name="Teacher Service"; Port=3010},
    @{Name="Chatbot Service"; Port=3011},
    @{Name="Papers Service"; Port=3012},
    @{Name="AI Service"; Port=3013}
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
