<#
  start-casa.ps1  —  Casa Lapin CRM / e-Loyalty : เปิดระบบทั้งหมดด้วยคำสั่งเดียว (สำหรับเดโม)
  วิธีใช้:  คลิกขวา > Run with PowerShell   หรือ   pwsh ./start-casa.ps1
  - ข้ามบริการที่รันอยู่แล้ว (รันซ้ำได้ปลอดภัย)
  - เปิด tunnel + ดึง URL ใหม่ (กัน URL เก่าค้างด้วย --since)
  - ท้ายสุดสรุป URL ทั้งหมด + เตือนตั้ง LINE endpoint
  หมายเหตุ: ไม่เปิด e-loyalty-schedule (ต่อ SFTP/อีเมลจริง) โดยตั้งใจ
#>

$ErrorActionPreference = 'Stop'
$ROOT       = $PSScriptRoot
$DB         = 'casa-eloyalty-db'
$API_TUN    = 'casa-tunnel-api'
$WEB_TUN    = 'casa-tunnel-web'
$LIFF_ID    = '2010301476-UwkrSHNg'       # LINE LIFF (channel casaTest, test)
$OPENSSL    = '--openssl-legacy-provider'  # Nuxt 2 บน Node ใหม่
# --- stable tunnel (frp) : โดเมนคงที่ แทน cloudflared ที่ URL เปลี่ยนทุกครั้ง ---
# ต้องเปิด frp\start-frpc.ps1 ค้างไว้ (ใส่ FRP_AUTH_TOKEN เอง) ให้ 2 โดเมนนี้ทำงาน
$API_PUBLIC = 'https://casa-api.b-happiness.co.th'   # -> frpc -> :4501
$WEB_PUBLIC = 'https://casa-web.b-happiness.co.th'   # -> frpc -> :4502  (LIFF Endpoint ตั้งครั้งเดียวถาวร)

function Test-Port([int]$port) {
  # ใช้ Get-NetTCPConnection เห็น listener ทุก IPv4/IPv6 (TcpClient 127.0.0.1 พลาดตัวที่ bind ::1)
  [bool](Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue)
}

function Start-Svc([string]$title, [string]$dir, [string]$inner) {
  # เปิดบริการในหน้าต่างใหม่ มีชื่อกำกับ (เห็น log ได้ เช่น OTP ของ member api)
  $script = "`$Host.UI.RawUI.WindowTitle='$title'; Set-Location '$dir'; $inner"
  Start-Process powershell -ArgumentList '-NoExit','-NoProfile','-Command', $script | Out-Null
}

function Ensure-Node([string]$name, [int]$port, [string]$dir, [string]$inner) {
  if (Test-Port $port) { Write-Host ("  [skip] {0,-16} :{1} รันอยู่แล้ว" -f $name,$port) -ForegroundColor DarkGray; return }
  Start-Svc $name $dir $inner
  Write-Host ("  [up]   {0,-16} :{1} กำลังเปิด..." -f $name,$port) -ForegroundColor Green
}

function Get-TunnelUrl([string]$container) {
  $running = docker ps --filter "name=$container" --format "{{.Names}}"
  $since = $null
  if (-not $running) {
    $since = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
    docker start $container | Out-Null
  }
  for ($i = 0; $i -lt 40; $i++) {
    if ($since) { $logs = cmd /c "docker logs --since $since $container 2>&1" }
    else        { $logs = cmd /c "docker logs $container 2>&1" }
    $m = [regex]::Matches(($logs -join "`n"), 'https://[a-z0-9-]+\.trycloudflare\.com')
    if ($m.Count -gt 0) { return $m[$m.Count - 1].Value }   # ล่าสุดเสมอ
    Start-Sleep -Seconds 1
  }
  return $null
}

Write-Host "`n=== Casa Lapin CRM / e-Loyalty : เปิดระบบ ===`n" -ForegroundColor Cyan

# 1) Database
Write-Host "[1] Database" -ForegroundColor Yellow
docker start $DB | Out-Null
for ($i=0; $i -lt 30; $i++) { docker exec $DB pg_isready -U postgres *> $null; if ($LASTEXITCODE -eq 0) { break }; Start-Sleep 1 }
Write-Host "  [ok]   postgres :5440 พร้อม" -ForegroundColor Green

# 2) Stubs (ของปลอม เทสเท่านั้น)
Write-Host "[2] Stubs (J Point / consent / employee-check)" -ForegroundColor Yellow
Ensure-Node 'JPOINT-STUB' 4598 "$ROOT\e-loyalty-api" 'node local-jpoint-stub.js'
Ensure-Node 'CONSENT-STUB' 4599 "$ROOT\e-loyalty-api" 'node local-consent-stub.js'

# 3) APIs
Write-Host "[3] APIs" -ForegroundColor Yellow
Ensure-Node 'MEMBER-API(OTP)' 4501 "$ROOT\e-loyalty-api" 'node index.js'
Ensure-Node 'BACKOFFICE-API' 4503 "$ROOT\e-loyalty-backoffice-api" 'node index.js'
Ensure-Node 'SERVICE-API' 4504 "$ROOT\e-loyalty-service" 'node index.js'

# 4) API ผ่าน stable tunnel (frp) — โดเมนคงที่ ต้องเปิด frp\start-frpc.ps1 ไว้ (ใส่ token เอง)
Write-Host "[4] Tunnel (API) — frp stable" -ForegroundColor Yellow
$apiUrl = $API_PUBLIC
try { $null = Invoke-WebRequest "$apiUrl/health" -UseBasicParsing -TimeoutSec 8 -ErrorAction Stop
      Write-Host "  [ok]   API tunnel = $apiUrl (frpc ขึ้น)" -ForegroundColor Green }
catch { Write-Host "  [!] $apiUrl ยังไม่ตอบ — เปิด frp\start-frpc.ps1 (ตั้ง FRP_AUTH_TOKEN) ก่อน" -ForegroundColor Yellow }

# 5) Member web (ผูกกับ API tunnel + bind 0.0.0.0 ให้ tunnel เข้าถึง)
Write-Host "[5] Member web" -ForegroundColor Yellow
if (Test-Port 4502) {
  Write-Host "  [skip] MEMBER-WEB      :4502 รันอยู่แล้ว (API_URL ไม่เปลี่ยนจนกว่าจะปิดเปิดใหม่)" -ForegroundColor DarkGray
} elseif ($apiUrl) {
  $inner = "`$env:NODE_OPTIONS='$OPENSSL'; `$env:HOST='0.0.0.0'; `$env:API_URL='$apiUrl/api/v1'; `$env:LINE_LIFF_ID='$LIFF_ID'; `$env:API_URL_POOL='$apiUrl'; npm run dev"
  Start-Svc 'MEMBER-WEB' "$ROOT\e-loyalty-web" $inner
  Write-Host "  [up]   MEMBER-WEB      :4502 กำลังเปิด (API_URL=$apiUrl/api/v1)" -ForegroundColor Green
}

# 6) Backoffice web (local อย่างเดียว เปิดบนเครื่อง)
Write-Host "[6] Backoffice web" -ForegroundColor Yellow
if (Test-Port 4505) { Write-Host "  [skip] BACKOFFICE-WEB  :4505 รันอยู่แล้ว" -ForegroundColor DarkGray }
else {
  $inner = "`$env:NODE_OPTIONS='$OPENSSL'; `$env:PORT='4505'; `$env:API_URL='http://localhost:4503/api/v1'; `$env:apiUrl='http://localhost:4503/api/v1'; `$env:API_URL_POOL='http://localhost:4503'; npm run dev"
  Start-Svc 'BACKOFFICE-WEB' "$ROOT\e-loyalty-backoffice-web" $inner
  Write-Host "  [up]   BACKOFFICE-WEB  :4505 กำลังเปิด" -ForegroundColor Green
}

# 7) Web ผ่าน stable tunnel (frp) — โดเมนคงที่
Write-Host "[7] Tunnel (Web) — frp stable" -ForegroundColor Yellow
$webUrl = $WEB_PUBLIC
Write-Host "  [ok]   Web tunnel = $webUrl" -ForegroundColor Green

# สรุป
Write-Host "`n======================= พร้อมเดโม =======================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  หลังบ้าน (Backoffice) เปิดบนเครื่องนี้:" -ForegroundColor White
Write-Host "    http://localhost:4505   (admin / 55667788)" -ForegroundColor Green
Write-Host ""
Write-Host "  แอปสมาชิก (เปิดบนมือถือ ผ่านเน็ตมือถือ):" -ForegroundColor White
Write-Host "    LIFF:  https://liff.line.me/$LIFF_ID" -ForegroundColor Green
Write-Host ""
Write-Host "  *** ต้องทำก่อนเดโม ***" -ForegroundColor Yellow
Write-Host "  1) LINE Developers > channel casaTest > LIFF $LIFF_ID > Endpoint URL =" -ForegroundColor White
Write-Host "       $webUrl   (ตั้งครั้งเดียว ถาวร — โดเมนคงที่ ไม่ต้องแก้ทุกครั้งอีกแล้ว)" -ForegroundColor Green
Write-Host "  2) ต้องเปิด frp\start-frpc.ps1 ค้างไว้ (ตั้ง FRP_AUTH_TOKEN) ให้ tunnel ทำงาน" -ForegroundColor White
Write-Host "  3) OTP: ค่าเริ่มต้น = stub (รหัสโชว์ในหน้าต่าง MEMBER-API)" -ForegroundColor White
Write-Host "       อยากส่ง SMS จริง: .\toggle-sms.ps1 real   แล้ว .\toggle-sms.ps1 stub เมื่อเสร็จ" -ForegroundColor White
Write-Host ""
Write-Host "  รอ ~30 วิให้เว็บ compile เสร็จก่อนเปิดใช้งาน" -ForegroundColor DarkGray
Write-Host "=========================================================`n" -ForegroundColor Cyan
