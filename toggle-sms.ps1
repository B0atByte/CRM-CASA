<#
  toggle-sms.ps1  —  สลับโหมด OTP ของ member API ระหว่าง stub (ฟรี) กับ real (ThaiBulkSMS)
  วิธีใช้:
    .\toggle-sms.ps1 stub     # ไม่ส่ง SMS จริง รหัสโชว์ในหน้าต่าง MEMBER-API (ค่าเริ่มต้น)
    .\toggle-sms.ps1 real     # ส่ง SMS จริง (เสีย 1 เครดิต/ครั้ง) จำกัดสูงสุด 5 ครั้ง
    .\toggle-sms.ps1 reset    # ล้างตัวนับ ให้ส่งจริงได้อีก 5 ครั้ง
  จะแก้ .env แล้วรีสตาร์ท member API ให้อัตโนมัติ
#>
param([ValidateSet('stub','real','reset')][string]$mode = 'stub')

$ROOT      = $PSScriptRoot
$envFile   = "$ROOT\e-loyalty-api\.env"
$countFile = "$ROOT\e-loyalty-api\.sms-real-count"
$CAP       = 5

# reset: ล้างตัวนับอย่างเดียว ไม่ต้องรีสตาร์ท API
if ($mode -eq 'reset') {
  Set-Content $countFile '0' -Encoding ascii
  Write-Host "รีเซ็ตตัวนับ SMS จริงแล้ว — ส่งได้อีก $CAP ครั้ง" -ForegroundColor Green
  return
}

$provider = if ($mode -eq 'real') { 'thaibulksms' } else { 'stub' }

# 1) แก้ SMS_PROVIDER ใน .env
(Get-Content $envFile) -replace '^SMS_PROVIDER=.*', "SMS_PROVIDER=$provider" | Set-Content $envFile -Encoding utf8
Write-Host "SMS_PROVIDER = $provider" -ForegroundColor Cyan

# 2) ปิด member API เดิม (port 4501)
$pids = (Get-NetTCPConnection -State Listen -LocalPort 4501 -ErrorAction SilentlyContinue).OwningProcess | Select-Object -Unique
foreach ($p in $pids) { try { Stop-Process -Id $p -Force -ErrorAction Stop } catch {} }
Start-Sleep -Milliseconds 800

# 3) เปิด member API ใหม่ (หน้าต่างใหม่ มีชื่อกำกับ — stub จะเห็นรหัส OTP ที่นี่)
$title = "MEMBER-API(OTP=$provider)"
$script = "`$Host.UI.RawUI.WindowTitle='$title'; Set-Location '$ROOT\e-loyalty-api'; node index.js"
Start-Process powershell -ArgumentList '-NoExit','-NoProfile','-Command', $script | Out-Null

if ($mode -eq 'real') {
  $used = 0; if (Test-Path $countFile) { $used = [int]((Get-Content $countFile -Raw).Trim()) }
  $left = [Math]::Max(0, $CAP - $used)
  Write-Host "`n*** โหมดส่งจริง: OTP จะเข้า SMS มือถือ (เสีย 1 เครดิต/ครั้ง) ***" -ForegroundColor Yellow
  Write-Host "    ส่งไปแล้ว $used/$CAP  ->  เหลือส่งจริงได้อีก $left ครั้ง" -ForegroundColor Yellow
  if ($left -eq 0) { Write-Host "    ครบ 5 แล้ว! ถ้าจะส่งต่อให้สั่ง:  .\toggle-sms.ps1 reset" -ForegroundColor Red }
  Write-Host "    เสร็จเดโมแล้วสลับกลับ:  .\toggle-sms.ps1 stub" -ForegroundColor Yellow
} else {
  Write-Host "`nโหมด stub: รหัส OTP โชว์ในหน้าต่าง '$title' (ไม่ส่ง SMS จริง ฟรี)" -ForegroundColor Green
}
Write-Host "รอ ~3 วิให้ member API พร้อม`n" -ForegroundColor DarkGray
