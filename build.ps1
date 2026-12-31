$ErrorActionPreference = 'Stop'

$dist = Join-Path $PSScriptRoot 'dist'
if (Test-Path -LiteralPath $dist) {
    Remove-Item -LiteralPath $dist -Recurse -Force
}
New-Item -ItemType Directory -Path $dist | Out-Null

Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'public\index.html') -Destination $dist
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'public\repository-catalog.mjs') -Destination $dist
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'og\og.jpg') -Destination $dist
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'og\og.png') -Destination $dist

$headers = "/*`n  X-Content-Type-Options: nosniff`n  Referrer-Policy: no-referrer`n"
[System.IO.File]::WriteAllText(
    (Join-Path $dist '_headers'),
    $headers,
    [System.Text.Encoding]::ASCII
)
