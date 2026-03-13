$backendDir = "d:\MSM ORganization\CarrierPilot\backend"
$fullPath = Join-Path $backendDir "auth-service\dist\index.js"

Write-Host "Starting auth-service on port 3001..." -ForegroundColor Yellow
Start-Process -NoNewWindow -FilePath "node" -ArgumentList "`"$fullPath`"" -WorkingDirectory $backendDir
