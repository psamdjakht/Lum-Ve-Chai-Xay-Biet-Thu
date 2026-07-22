@echo off
chcp 65001 >nul
title Xưởng Tái Sinh - Khởi động
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chưa tìm thấy Node.js.
  echo Hãy cài Node.js 20 trở lên rồi chạy lại file này.
  pause
  exit /b 1
)
start "Xưởng Tái Sinh Server" cmd /k "cd /d ""%~dp0"" && node server.js"
timeout /t 2 /nobreak >nul
start "" "http://localhost:3000"
echo Game đã được mở trong trình duyệt.
echo Giữ cửa sổ Server đang mở trong lúc chơi.
timeout /t 4 /nobreak >nul
