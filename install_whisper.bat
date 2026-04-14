@echo off
echo ========================================
echo Installing Whisper for Speech-to-Text
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed!
    echo.
    echo Please install Python from: https://www.python.org/downloads/
    echo Make sure to check "Add Python to PATH" during installation
    echo.
    pause
    exit /b 1
)

echo Python found!
python --version
echo.

REM Check if pip is available
pip --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: pip is not installed!
    echo.
    pause
    exit /b 1
)

echo pip found!
echo.

REM Install Whisper
echo Installing OpenAI Whisper...
echo This may take 5-10 minutes and download ~1GB
echo.
pip install openai-whisper

if errorlevel 1 (
    echo.
    echo ERROR: Failed to install Whisper
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.

REM Test Whisper
echo Testing Whisper installation...
python -c "import whisper; print('Whisper is ready!')"

if errorlevel 1 (
    echo.
    echo WARNING: Whisper test failed
    echo.
) else (
    echo.
    echo SUCCESS! Whisper is installed and working!
    echo.
    echo Next steps:
    echo 1. Make sure FFmpeg is installed
    echo 2. Run: node server.js
    echo 3. Start recording answers!
    echo.
)

pause
