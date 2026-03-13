param(
  [string]$RenderFile = "render.yaml",
  [string]$EnvFile = "",
  [switch]$ShowAllKeys
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $RenderFile)) {
  Write-Error "Render file not found: $RenderFile"
}

$lines = Get-Content -Path $RenderFile

$services = @()
$currentService = $null
$pendingKey = $null

function Ensure-Service([string]$name) {
  if (-not $name) { return $null }
  $existing = $services | Where-Object { $_.Name -eq $name } | Select-Object -First 1
  if ($existing) { return $existing }

  $obj = [PSCustomObject]@{
    Name = $name
    RequiredKeys = New-Object System.Collections.Generic.List[string]
    OptionalOrDefaultKeys = New-Object System.Collections.Generic.List[string]
  }
  $script:services += $obj
  return $obj
}

for ($i = 0; $i -lt $lines.Count; $i++) {
  $line = $lines[$i]

  if ($line -match '^\s*name:\s*([^\s]+)\s*$') {
    $currentService = Ensure-Service $matches[1]
    continue
  }

  if (-not $currentService) { continue }

  if ($line -match '^\s*-\s*key:\s*([A-Z0-9_]+)\s*$') {
    $pendingKey = $matches[1]

    $classificationDone = $false
    for ($j = $i + 1; $j -lt [Math]::Min($i + 5, $lines.Count); $j++) {
      $next = $lines[$j]

      if ($next -match '^\s*-\s*key:\s*([A-Z0-9_]+)\s*$') { break }
      if ($next -match '^\s*name:\s*([^\s]+)\s*$') { break }

      if ($next -match '^\s*sync:\s*false\s*$') {
        $currentService.RequiredKeys.Add($pendingKey)
        $classificationDone = $true
        break
      }

      if ($next -match '^\s*value:\s*.+$' -or $next -match '^\s*sync:\s*true\s*$') {
        $currentService.OptionalOrDefaultKeys.Add($pendingKey)
        $classificationDone = $true
        break
      }
    }

    if (-not $classificationDone) {
      $currentService.OptionalOrDefaultKeys.Add($pendingKey)
    }

    $pendingKey = $null
  }
}

$envKeys = @{}
if ($EnvFile) {
  if (-not (Test-Path $EnvFile)) {
    Write-Error "Env file not found: $EnvFile"
  }

  foreach ($line in Get-Content -Path $EnvFile) {
    if ($line -match '^\s*([A-Z0-9_]+)\s*=') {
      $envKeys[$matches[1]] = $true
    }
  }
}

Write-Output "Render env verification summary"
Write-Output "Render file: $RenderFile"
if ($EnvFile) { Write-Output "Compared against env file: $EnvFile" }
Write-Output ""

$overallMissing = New-Object System.Collections.Generic.List[string]

foreach ($svc in $services) {
  Write-Output "Service: $($svc.Name)"
  Write-Output "Required (sync:false) key count: $($svc.RequiredKeys.Count)"

  if ($EnvFile) {
    $missing = @($svc.RequiredKeys | Where-Object { -not $envKeys.ContainsKey($_) })
    if ($missing.Count -eq 0) {
      Write-Output "Missing in env file: none"
    } else {
      Write-Output "Missing in env file: $($missing -join ', ')"
      foreach ($m in $missing) {
        if (-not $overallMissing.Contains($m)) { $overallMissing.Add($m) }
      }
    }
  }

  if ($ShowAllKeys) {
    Write-Output "Required keys: $($svc.RequiredKeys -join ', ')"
    Write-Output "Optional/default keys: $($svc.OptionalOrDefaultKeys -join ', ')"
  }

  Write-Output ""
}

if ($EnvFile) {
  if ($overallMissing.Count -eq 0) {
    Write-Output "PASS: Env file contains all required keys from render.yaml"
    exit 0
  }

  Write-Output "FAIL: Env file is missing required keys from render.yaml"
  Write-Output "Missing keys (combined): $($overallMissing -join ', ')"
  exit 1
}

exit 0
