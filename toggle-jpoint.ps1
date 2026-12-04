<#
  toggle-jpoint.ps1 - switch the member API's J Point target between stub / uat / prod.
  Usage:
    .\toggle-jpoint.ps1 show        # show where it currently points (secrets masked) - default
    .\toggle-jpoint.ps1 stub        # local stub 127.0.0.1:4598 (FAKE points, safe)
    .\toggle-jpoint.ps1 uat         # J Point UAT  (fill .jpoint-targets.json first)
    .\toggle-jpoint.ps1 prod -yes   # J Point production (REAL data! requires -yes)
  uat/prod values are read from e-loyalty-api\.jpoint-targets.json (SECRET - never commit).
  Rewrites the 4 JPOINT_* lines in .env, then restarts the member API (except 'show').
#>
param(
  [ValidateSet('show','stub','uat','prod')][string]$mode = 'show',
  [switch]$yes
)

$ROOT        = $PSScriptRoot
$envFile     = "$ROOT\e-loyalty-api\.env"
$targetsFile = "$ROOT\e-loyalty-api\.jpoint-targets.json"

function Get-EnvVal($name) {
  $line = (Get-Content $envFile) | Where-Object { $_ -match "^$name=" } | Select-Object -First 1
  if ($line) { return ($line -replace "^$name=", '') }
  return ''
}
function Hide-Secret($s) {
  if (-not $s) { return '(empty)' }
  if ($s.Length -le 4) { return '****' }
  return $s.Substring(0,2) + ('*' * [Math]::Max(0,$s.Length-4)) + $s.Substring($s.Length-2)
}

# show: report current target only, touch nothing
if ($mode -eq 'show') {
  $url = Get-EnvVal 'JPOINT_URL'
  Write-Host "JPOINT_URL           = $url"
  Write-Host "JPOINT_PARTNER_CODE  = $(Get-EnvVal 'JPOINT_PARTNER_CODE')"
  Write-Host "JPOINT_CLIENT_ID     = $(Hide-Secret (Get-EnvVal 'JPOINT_CLIENT_ID'))"
  Write-Host "JPOINT_CLIENT_SECRET = $(Hide-Secret (Get-EnvVal 'JPOINT_CLIENT_SECRET'))"
  if ($url -match '127\.0\.0\.1:4598') {
    Write-Host "-> mode: STUB (fake local points - safe)" -ForegroundColor Green
  } else {
    Write-Host "-> mode: NOT stub (UAT/PROD) - real data, be careful" -ForegroundColor Yellow
  }
  return
}

# resolve target values
if ($mode -eq 'stub') {
  $t = @{ url='http://127.0.0.1:4598'; partnerCode='CASA_TEST'; clientId='test-client'; clientSecret='test-secret' }
} else {
  if (-not (Test-Path $targetsFile)) {
    Write-Host "Not found: $targetsFile - create it and fill in the '$mode' values first." -ForegroundColor Red
    return
  }
  try { $j = Get-Content $targetsFile -Raw | ConvertFrom-Json } catch {
    Write-Host "Cannot read $targetsFile (invalid JSON)." -ForegroundColor Red; return
  }
  $node = $j.$mode
  if (-not $node -or -not $node.url -or $node.url -match '^(<|REPLACE|TODO|\s*$)') {
    Write-Host "'$mode' is not filled in .jpoint-targets.json yet (url/creds still placeholder)." -ForegroundColor Red
    Write-Host "Put the real J Point values in first, then run again." -ForegroundColor Red
    return
  }
  $t = @{ url=$node.url; partnerCode=$node.partnerCode; clientId=$node.clientId; clientSecret=$node.clientSecret }
}

# guard prod behind -yes
if ($mode -eq 'prod' -and -not $yes) {
  Write-Host "*** '$mode' = J Point PRODUCTION (real customers / real points) ***" -ForegroundColor Red
  Write-Host "If you really mean it, run:  .\toggle-jpoint.ps1 prod -yes" -ForegroundColor Red
  return
}

# rewrite the 4 JPOINT_* lines in .env (literal substitution - safe for $ in secrets)
$map = [ordered]@{
  'JPOINT_URL'           = $t.url
  'JPOINT_PARTNER_CODE'  = $t.partnerCode
  'JPOINT_CLIENT_ID'     = $t.clientId
  'JPOINT_CLIENT_SECRET' = $t.clientSecret
}
$out = foreach ($line in Get-Content $envFile) {
  $new = $line
  foreach ($k in $map.Keys) { if ($line -match "^$k=") { $new = "$k=$($map[$k])"; break } }
  $new
}
$out | Set-Content $envFile -Encoding utf8
Write-Host "set JPOINT_URL = $($t.url)   (mode $mode)" -ForegroundColor Cyan

# restart member API (port 4501) so it reloads .env
$pids = (Get-NetTCPConnection -State Listen -LocalPort 4501 -ErrorAction SilentlyContinue).OwningProcess | Select-Object -Unique
foreach ($p in $pids) { try { Stop-Process -Id $p -Force -ErrorAction Stop } catch {} }
Start-Sleep -Milliseconds 800
$title  = "MEMBER-API(JPOINT=$mode)"
$script = "`$Host.UI.RawUI.WindowTitle='$title'; Set-Location '$ROOT\e-loyalty-api'; node index.js"
Start-Process powershell -ArgumentList '-NoExit','-NoProfile','-Command', $script | Out-Null

if ($mode -ne 'stub') {
  Write-Host "`n*** mode '$mode': talking to the REAL J Point - use only J-Point-approved test data ***" -ForegroundColor Yellow
  Write-Host "    switch back to stub when done:  .\toggle-jpoint.ps1 stub" -ForegroundColor Yellow
} else {
  Write-Host "`nstub mode: fake local points (free, safe)" -ForegroundColor Green
}
Write-Host "member API restarted - wait ~3s`n" -ForegroundColor DarkGray
