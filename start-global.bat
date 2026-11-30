@echo off
chcp 65001 >nul
title Life Building — Local & Global Server Launcher
cd /d "%~dp0"

echo ========================================================
echo   LIFE BUILDING — Starting Server + Global HTTPS URL
echo ========================================================
echo.

:: Start Node.js server in background window if not already running
start "LifeBuildingServer" /min cmd /c "node server.js"
timeout /t 2 /nobreak >nul

echo [1] Local Website : http://127.0.0.1:4173
echo [2] Local Admin   : http://127.0.0.1:4173/admin
echo.

if exist "tools\cloudflared.exe" (
  echo Launching Global HTTPS URL via Cloudflare Tunnel...
  echo Copy the https://....trycloudflare.com link shown below to share globally!
  echo.
  tools\cloudflared.exe tunnel --no-autoupdate --protocol http2 --url http://127.0.0.1:4173
) else (
  echo Downloading official Cloudflare Tunnel tool once...
  mkdir tools 2>nul
  powershell -NoProfile -Command "Invoke-WebRequest -Uri 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile 'tools\cloudflared.exe' -UseBasicParsing"
  tools\cloudflared.exe tunnel --no-autoupdate --protocol http2 --url http://127.0.0.1:4173
)
pause
