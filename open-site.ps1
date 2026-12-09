$ErrorActionPreference = 'Stop'
$siteRoot = $PSScriptRoot
$url = 'http://localhost:4173/ja/'
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
    Write-Host 'Node.js was not found. Install Node.js, then double-click this launcher again.' -ForegroundColor Red
    Read-Host 'Press Enter to close'
    exit 1
}

$ready = $false
try {
    $response = Invoke-WebRequest -Uri $url -TimeoutSec 2 -UseBasicParsing
    $ready = $response.StatusCode -eq 200
} catch { }

if (-not $ready) {
    Start-Process -FilePath $node.Source -ArgumentList 'server/server.mjs' -WorkingDirectory $siteRoot -WindowStyle Hidden | Out-Null
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        Start-Sleep -Milliseconds 500
        try {
            $response = Invoke-WebRequest -Uri $url -TimeoutSec 2 -UseBasicParsing
            if ($response.StatusCode -eq 200) { $ready = $true; break }
        } catch { }
    }
}

if (-not $ready) {
    Write-Host 'The local site did not start. Check whether port 4173 is already in use.' -ForegroundColor Red
    Read-Host 'Press Enter to close'
    exit 1
}

Start-Process $url
Write-Host 'TOPINDIATOURS is open at http://localhost:4173/ja/' -ForegroundColor Green
