# Fix: Start remaining backend services with proper path quoting
$root = "d:\MSM ORganization\CarrierPilot"

$services = @(
    @{Name="study-planner-service"; Port=3002},
    @{Name="papers-service"; Port=3004},
    @{Name="contact-service"; Port=3005},
    @{Name="college-service"; Port=3007},
    @{Name="counselor-service"; Port=3008}
)

foreach ($svc in $services) {
    $fullPath = "`"$root\backend\$($svc.Name)\dist\index.js`""
    Write-Host "Starting $($svc.Name) on port $($svc.Port)..." -ForegroundColor Yellow
    Start-Process -NoNewWindow -FilePath "node" -ArgumentList $fullPath -WorkingDirectory $root
    Start-Sleep -Seconds 1
}

Start-Sleep -Seconds 4
Write-Host "`nChecking all ports..." -ForegroundColor Cyan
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
