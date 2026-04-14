@echo off
echo ========================================
echo Blind Quiz Backend Server
echo ========================================
echo.

REM Check if API key is provided as argument
if "%1"=="" (
    echo Usage: start_with_api_key.bat YOUR_OPENAI_API_KEY
    echo.
    echo Example: start_with_api_key.bat sk-proj-abc123...
    echo.
    echo Or edit this file and add your key directly
    echo.
    pause
    exit /b
)

echo Setting OpenAI API Key...
set OPENAI_API_KEY=%1

echo Starting server...
echo.
node server.js

pause
