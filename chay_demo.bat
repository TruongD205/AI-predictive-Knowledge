@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Dang khoi dong Demo He thong Truy xuat Tri thuc NCKH...
start "" "http://localhost:3000"
node server.js
pause
