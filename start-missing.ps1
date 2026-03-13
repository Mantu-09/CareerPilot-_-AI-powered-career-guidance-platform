# Start remaining services from the backend directory where .env lives
$backendDir = "d:\MSM ORganization\CarrierPilot\backend"

$services = @(
    @{Name="study-planner-service"; File="study-planner-service\dist\index.js"; Port=3002},
    @{Name="papers-service"; File="papers-service\dist\index.js"; Port=3004},
    @{Name="contact-service"; File="contact-service\dist\index.js"; Port=3005},
    @{Name="college-service"; File="college-service\dist\index.js"; Port=3007},
    @{Name="counselor-service"; File="counselor-service\dist\index.js"; Port=3008},
    @{Name="teacher-service"; File="teacher-service\dist\index.js"; Port=3010}
)

foreach ($svc in $services) {
    $fullPath = Join-Path $backendDir $svc.File
    Write-Host "Starting $($svc.Name) on port $($svc.Port)..." -ForegroundColor Yellow
    Start-Process -NoNewWindow -FilePath "node" -ArgumentList "`"$fullPath`"" -WorkingDirectory $backendDir
    Start-Sleep -Seconds 1
}

Start-Sleep -Seconds 5
Write-Host "`nChecking all ports..." -ForegroundColor Cyan
3001..3010 | ForEach-Object {
    $port = $_
    $listening = netstat -ano | findstr ":$port " | findstr "LISTENING"
    if ($listening) {
        Write-Host "  Port $port - RUNNING" -ForegroundColor Green
    } else {
        Write-Host "  Port $port - NOT RUNNING" -ForegroundColor Red
    }
}
Write-Host "`nDone!" -ForegroundColor Green
