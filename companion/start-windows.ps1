param(
  [string]$AllowedOrigin
)

$ErrorActionPreference = 'Stop'

if ([string]::IsNullOrWhiteSpace($AllowedOrigin)) {
  $AllowedOrigin = Read-Host 'Masukkan origin LYCEUM persis seperti di address bar (contoh: http://localhost:5173)'
}

$AllowedOrigin = $AllowedOrigin.Trim()
try {
  $originUri = [System.Uri]::new($AllowedOrigin)
} catch {
  Write-Error 'Origin tidak valid. Gunakan http:// atau https:// beserta host dan port.'
  exit 1
}

$canonicalOrigin = $originUri.GetLeftPart([System.UriPartial]::Authority)
if (
  $originUri.Scheme -notin @('http', 'https') -or
  $originUri.AbsolutePath -ne '/' -or
  -not [string]::IsNullOrEmpty($originUri.Query) -or
  -not [string]::IsNullOrEmpty($originUri.Fragment) -or
  -not [string]::IsNullOrEmpty($originUri.UserInfo) -or
  $AllowedOrigin -cne $canonicalOrigin
) {
  Write-Error 'Masukkan origin saja, tanpa path, query, fragment, username, atau garis miring di akhir.'
  exit 1
}

$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCommand) {
  Write-Error 'Node.js tidak ditemukan. Pasang Node.js 20 atau lebih baru, lalu buka PowerShell baru.'
  exit 1
}

$nodeVersionText = (& node --version).Trim()
if ($nodeVersionText -notmatch '^v(?<major>\d+)\.') {
  Write-Error "Versi Node.js tidak dapat dikenali: $nodeVersionText"
  exit 1
}
if ([int]$Matches.major -lt 20) {
  Write-Error "Diperlukan Node.js 20+. Versi terdeteksi: $nodeVersionText"
  exit 1
}

$env:AINUN_ALLOWED_ORIGIN = $AllowedOrigin
Write-Host ''
Write-Host 'AINUN Local Companion — pairing-only MVP' -ForegroundColor Cyan
Write-Host "LYCEUM origin: $AllowedOrigin"
Write-Host 'Layanan hanya akan listen pada 127.0.0.1:43179.'
Write-Host 'Kode pairing tampil di terminal ini; jangan bagikan kepada siapa pun.'
Write-Host 'Tekan Ctrl+C untuk menghentikan companion dan menghapus token sesi.'
Write-Host ''

Push-Location $PSScriptRoot
try {
  & node (Join-Path $PSScriptRoot 'server.mjs')
  exit $LASTEXITCODE
} finally {
  Pop-Location
}
