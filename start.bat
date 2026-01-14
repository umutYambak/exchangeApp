@echo off
chcp 65001 >nul
title Exchange App Launcher

echo.
echo ========================================
echo    🚀 Exchange Uygulaması Başlatılıyor
echo ========================================
echo.

:: PocketBase Sunucusu
echo [1/3] 📦 PocketBase başlatılıyor...
start "PocketBase Server" cmd /k "echo 📦 PocketBase Sunucusu && echo. && pocketbase.exe serve"
timeout /t 3 /nobreak >nul

:: Backend Sunucusu
echo [2/3] ⚙️  Backend başlatılıyor...
start "Backend Server" cmd /k "echo ⚙️  Backend Sunucusu && echo. && cd backend && npm start"
timeout /t 3 /nobreak >nul

:: Frontend Sunucusu
echo [3/3] 🎨 Frontend başlatılıyor...
start "Frontend Server" cmd /k "echo 🎨 Frontend Sunucusu && echo. && cd frontend && npm run dev"

echo.
echo ✅ Tüm servisler başlatıldı!
echo.
echo 📌 Açılan Terminaller:
echo    1. PocketBase  -^> http://127.0.0.1:8090
echo    2. Backend     -^> http://localhost:3000
echo    3. Frontend    -^> http://localhost:5173
echo.
echo 💡 Uygulamayı durdurmak için terminal pencerelerini kapatın.
echo.
pause
