# Build on Windows, then upload dist/ to eventhubfrontend.ayelectronicss.com
$env:VITE_API_BASE_URL = "https://eventhubbackend.ayelectronicss.com/api"
Set-Location $PSScriptRoot\..
npm ci
npm run build
Write-Host "Upload all files inside dist/ to your frontend subdomain public_html folder."