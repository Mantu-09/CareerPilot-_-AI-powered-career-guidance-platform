param(
  [Parameter(Mandatory = $false)]
  [string]$BaseUrl = "https://careerpilot-apii.onrender.com"
)

$ErrorActionPreference = "Stop"

$checks = @(
  @{ Name = "health"; Method = "GET"; Path = "/health"; Body = $null; Expected = @(200) },
  @{ Name = "profile"; Method = "GET"; Path = "/api/v1/auth/profile"; Body = $null; Expected = @(200, 401) },
  @{ Name = "session-status"; Method = "GET"; Path = "/api/v1/auth/session-status"; Body = $null; Expected = @(200, 401) },
  @{ Name = "forgot-password"; Method = "POST"; Path = "/api/v1/auth/forgot-password"; Body = '{"email":"load-evidence@carrierpilot.ai"}'; Expected = @(200) }
)

$failed = $false

Write-Output "Verifying auth routes against $BaseUrl"

foreach ($check in $checks) {
  $url = "$BaseUrl$($check.Path)"
  try {
    if ($check.Method -eq "POST") {
      $response = Invoke-WebRequest -Uri $url -Method POST -ContentType "application/json" -Body $check.Body -UseBasicParsing -TimeoutSec 25
    } else {
      $response = Invoke-WebRequest -Uri $url -Method GET -UseBasicParsing -TimeoutSec 25
    }

    $statusCode = [int]$response.StatusCode
    $ok = $check.Expected -contains $statusCode
    if ($ok) {
      Write-Output "PASS $($check.Name): $statusCode"
    } else {
      Write-Output "FAIL $($check.Name): got $statusCode expected $($check.Expected -join ',')"
      $failed = $true
    }
  }
  catch {
    $statusCode = if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { -1 }
    $ok = $check.Expected -contains $statusCode
    if ($ok) {
      Write-Output "PASS $($check.Name): $statusCode"
    } else {
      Write-Output "FAIL $($check.Name): got $statusCode expected $($check.Expected -join ',')"
      $failed = $true
    }
  }
}

if ($failed) {
  Write-Output "Route verification failed. Deploy latest auth-service before running production evidence."
  exit 1
}

Write-Output "All required auth routes are available."
exit 0
