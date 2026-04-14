@echo off
echo ========================================
echo   Blind Quiz Backend Server
echo ========================================
echo.
echo Installing dependencies...
call npm install
echo.
echo Starting server...
echo.
echo Server will run on: http://0.0.0.0:3000
echo.
echo To find your IP address, open another terminal and run: ipconfig
echo Look for "IPv4 Address"
echo.
echo Press Ctrl+C to stop the server
echo.
call npm start
pause
