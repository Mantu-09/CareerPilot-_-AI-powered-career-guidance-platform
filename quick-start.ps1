# Quick start script for all backend services
$root = "d:\MSM ORganization\CarrierPilot"

$services = @(
    "backend\auth-service\dist\index.js",
    "backend\study-planner-service\dist\index.js",
    "backend\assessment-service\dist\index.js",
    "backend\papers-service\dist\index.js",
    "backend\contact-service\dist\index.js",
    "backend\chatbot-service\dist\index.js",
    "backend\college-service\dist\index.js",
    "backend\counselor-service\dist\index.js",
    "backend\accommodation-service\dist\index.js",
    "backend\teacher-service\dist\index.js"
)

foreach ($svc in $services) {
    $fullPath = Join-Path $root $svc
    $svcName = ($svc -split "\\")[1]
    Write-Host "Starting $svcName..." -ForegroundColor Yellow
    Start-Process -NoNewWindow -FilePath "node" -ArgumentList $fullPath -WorkingDirectory $root
}

Start-Sleep -Seconds 5
Write-Host "`nChecking ports..." -ForegroundColor Cyan
$ports = 3001..3010
foreach ($port in $ports) {
    $result = netstat -ano | Select-String ":$port" | Select-String "LISTENING"
    if ($result) {
        Write-Host "  Port $port - RUNNING" -ForegroundColor Green
    } else {
        Write-Host "  Port $port - NOT RUNNING" -ForegroundColor Red
    }
}
Write-Host "`nDone!" -ForegroundColor Green
