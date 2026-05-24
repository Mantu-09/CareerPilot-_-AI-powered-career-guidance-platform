#!/usr/bin/env pwsh
# =====================================================
# CareerPilot — Start All Services (Backend + Frontend)
# =====================================================
# Usage: .\start-all-services.ps1          (start everything)
#        .\start-all-services.ps1 -Backend (backend only)
#        .\start-all-services.ps1 -Stop    (stop all node processes)

param(
    [switch]$Backend,
    [switch]$Stop
)

$ErrorActionPreference = "Continue"
$projectDir = $PSScriptRoot
$backendDir = Join-Path $projectDir "backend"
$frontendDir = Join-Path $projectDir "frontend"
$envFile = Join-Path $backendDir ".env"

# ── Stop mode ──
if ($Stop) {
    Write-Host "Stopping all node processes..." -ForegroundColor Yellow
    Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
    Start-Sleep -Seconds 2
    Write-Host "All services stopped." -ForegroundColor Green
    exit 0
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host " CareerPilot — Starting All Services" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# ── Load backend/.env into process environment ──
if (Test-Path $envFile) {
    Get-Content $envFile | Where-Object { $_ -match '^\s*[^#\s].*=' } | ForEach-Object {
        $parts = $_ -split '=', 2
        $key = $parts[0].Trim()
        $val = $parts[1].Trim()
        [Environment]::SetEnvironmentVariable($key, $val, "Process")
    }
    Write-Host "[OK] Loaded .env from backend/.env" -ForegroundColor Green
} else {
    Write-Host "[ERROR] .env not found at $envFile" -ForegroundColor Red
    exit 1
}

# ── Service definitions ──
$services = @(
    @{ Name = "Auth Service";          Dir = "auth-service";           Port = 3001 },
    @{ Name = "Assessment Service";    Dir = "assessment-service";     Port = 3003 },
    @{ Name = "College Service";       Dir = "college-service";        Port = 3004 },
    @{ Name = "Contact Service";       Dir = "contact-service";        Port = 3005 },
    @{ Name = "Study Planner Service"; Dir = "study-planner-service";  Port = 3007 },
    @{ Name = "Counselor Service";     Dir = "counselor-service";      Port = 3008 },
    @{ Name = "Accommodation Service"; Dir = "accommodation-service";  Port = 3009 },
    @{ Name = "Teacher Service";       Dir = "teacher-service";        Port = 3010 },
    @{ Name = "Chatbot Service";       Dir = "chatbot-service";        Port = 3011 },
    @{ Name = "Papers Service";        Dir = "papers-service";         Port = 3012 },
    @{ Name = "AI Service";            Dir = "ai-service";             Port = 3013 },
    @{ Name = "Study Groups Service";   Dir = "study-groups-service";   Port = 3014 }
)

function Test-PortInUse {
    param([int]$Port)
    $result = netstat -ano 2>$null | Select-String ":$Port\s" | Select-String "LISTENING"
    return ($null -ne $result)
}

# ── Start backend services ──
Write-Host ""
Write-Host "Starting 12 backend services..." -ForegroundColor Cyan
Write-Host ""

foreach ($svc in $services) {
    $svcDir = Join-Path $backendDir $svc.Dir
    $port = $svc.Port
    $name = $svc.Name
    $logFile = Join-Path $backendDir "$($svc.Dir).log"

    if (Test-PortInUse -Port $port) {
        Write-Host "  [SKIP] $name already running on port $port" -ForegroundColor Yellow
        continue
    }

    # Use cmd.exe to run npx (npx is a batch script, not a Win32 EXE)
    Start-Process cmd.exe -ArgumentList "/c cd /d `"$svcDir`" && npx ts-node src/index.ts > `"$logFile`" 2>&1" -WindowStyle Hidden
    Write-Host "  [....] $name starting on port $port" -ForegroundColor Gray
    Start-Sleep -Milliseconds 500
}

# Wait for services to boot
Write-Host ""
Write-Host "Waiting for services to start (up to 30s)..." -ForegroundColor Gray
$timeout = 30
$elapsed = 0
while ($elapsed -lt $timeout) {
    $running = 0
    foreach ($svc in $services) {
        if (Test-PortInUse -Port $svc.Port) { $running++ }
    }
    if ($running -ge $services.Count) { break }
    Start-Sleep -Seconds 2
    $elapsed += 2
}

# ── Start frontend (unless -Backend flag) ──
if (-not $Backend) {
    Write-Host ""
    if (-not (Test-PortInUse -Port 3000)) {
        $frontendLog = Join-Path $frontendDir "frontend.log"
        Start-Process cmd.exe -ArgumentList "/c cd /d `"$frontendDir`" && set BROWSER=none && npm start > `"$frontendLog`" 2>&1" -WindowStyle Hidden
        Write-Host "[....] Frontend starting on port 3000" -ForegroundColor Gray

        # Wait up to 90s for webpack compilation
        $attempts = 0
        while ((-not (Test-PortInUse -Port 3000)) -and ($attempts -lt 45)) {
            Start-Sleep -Seconds 2
            $attempts++
        }
    } else {
        Write-Host "[SKIP] Frontend already running on port 3000" -ForegroundColor Yellow
    }
}

# ── Status Summary ──
Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host " Service Status Summary" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

foreach ($svc in $services) {
    if (Test-PortInUse -Port $svc.Port) {
        Write-Host "  [OK] $($svc.Name) — http://localhost:$($svc.Port)" -ForegroundColor Green
    } else {
        Write-Host "  [X]  $($svc.Name) — FAILED (check backend/$($svc.Dir).log)" -ForegroundColor Red
    }
}

if (-not $Backend) {
    if (Test-PortInUse -Port 3000) {
        Write-Host "  [OK] Frontend — http://localhost:3000" -ForegroundColor Green
    } else {
        Write-Host "  [X]  Frontend — FAILED (check frontend/frontend.log)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Stop all:  .\start-all-services.ps1 -Stop" -ForegroundColor Gray
Write-Host "Logs:      backend/<service-name>.log" -ForegroundColor Gray
Write-Host ""
