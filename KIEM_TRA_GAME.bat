@echo off
chcp 65001 >nul
title Kiểm tra Xưởng Tái Sinh
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chưa tìm thấy Node.js 20 trở lên.
  pause
  exit /b 1
)
call npm run check
if errorlevel 1 (
  echo.
  echo KIỂM TRA THẤT BẠI. Hãy xem lỗi phía trên.
  pause
  exit /b 1
)
echo.
echo KIỂM TRA HOÀN TẤT - MÃ NGUỒN KHÔNG CÓ LỖI CÚ PHÁP.
pause
