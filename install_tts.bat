@echo off
echo ========================================
echo Installing Text-to-Speech Libraries
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed!
    echo.
    echo Please install Python from: https://www.python.org/downloads/
    echo.
    pause
    exit /b 1
)

echo Python found!
python --version
echo.

REM Install gTTS
echo Installing gTTS (Google Text-to-Speech)...
pip install gtts

if errorlevel 1 (
    echo ERROR: Failed to install gTTS
    pause
    exit /b 1
)

echo.
echo Installing pydub (Audio conversion)...
pip install pydub

if errorlevel 1 (
    echo ERROR: Failed to install pydub
    pause
    exit /b 1
)

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.

REM Test TTS
echo Testing Text-to-Speech...
python text_to_speech.py "مرحبا" test.wav ar

if errorlevel 1 (
    echo.
    echo WARNING: TTS test failed
    echo Make sure FFmpeg is installed!
    echo.
) else (
    echo.
    echo SUCCESS! Text-to-Speech is working!
    echo.
    echo Test file created: test.wav
    echo.
    echo Next steps:
    echo 1. Make sure FFmpeg is installed
    echo 2. Run: node server.js
    echo 3. Press REPEAT button on ESP32 to hear questions!
    echo.
)

pause
