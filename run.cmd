@echo off
setlocal
cd /d "%~dp0"
set "CLI=..\.cache\ServaKov\kova-out\release\servakov.exe"
if not exist "%CLI%" set "CLI=servakov.exe"
"%CLI%" build . --strict
if errorlevel 1 goto failed
"%CLI%" serve . --port 3030
if not errorlevel 1 exit /b 0
:failed
pause
exit /b 1
