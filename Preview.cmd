@echo off
setlocal
cd /d "%~dp0" || exit /b 1
where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo Zainstaluj Node.js 24 z npm i ponownie uruchom Preview.cmd.
  pause
  exit /b 1
)
if not exist "node_modules\.bin\next.cmd" (
  call npm.cmd install --no-package-lock
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
echo Po komunikacie Ready otworz http://127.0.0.1:3000/preview/home
call npm.cmd run preview:local
if errorlevel 1 pause
