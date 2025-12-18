@echo off
title Wox Bot Baslatiliyor...
echo Bot baslatiliyor...
echo.

REM Bulundugun klasore gec
cd /d "%~dp0"

REM Botu calistir
node index.js

echo.
echo Bot kapandi. Cikmak icin bir tusa basin.
pause >nul
