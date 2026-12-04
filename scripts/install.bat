@echo off
setlocal
for %%I in ("%~dp0..") do set "ROOT=%%~fI"

if "%~1"=="" (
  echo Usage: scripts\install.bat ^<profile^>
  echo   DSH Desktop: desktop
  echo   dsh web:     web
  echo Or use DeepSeek Harness -^> Plugins -^> Install third-party plugin.
  pause
  exit /b 2
)

where dsh >nul 2>nul
if errorlevel 1 (
  echo dsh CLI was not found on PATH.
  echo Open DeepSeek Harness -^> Plugins -^> Install third-party plugin and paste:
  echo   "%ROOT%"
  pause
  exit /b 1
)

echo Installing "%ROOT%" into profile "%~1"...
dsh plugin --profile "%~1" add "%ROOT%"
pause
