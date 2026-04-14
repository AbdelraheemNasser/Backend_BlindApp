# Blind Quiz System - Backend

Node.js backend server for the Blind Quiz System with FREE speech-to-text and text-to-speech capabilities.

## Features

- REST API for exam management
- User authentication
- Speech-to-Text using Whisper AI (FREE, local processing)
- Text-to-Speech using gTTS (FREE, Google TTS)
- Audio file storage and caching
- JSON-based database
- CORS enabled for mobile app

## Requirements

- Node.js 16 or higher
- Python 3.8 or higher
- FFmpeg (for audio processing)

## Installation

### 1. Install Node.js Dependencies

```cmd
npm install
```

### 2. Install Python Libraries

```cmd
pip install openai-whisper gtts pydub
```

### 3. Install FFmpeg

Windows (using Chocolatey):
```cmd
choco install ffmpeg
```

Or download from: https://ffmpeg.org/

## Configuration

No configuration needed for basic setup. The server will:
- Run on port 3000
- Create data directory automatically
- Initialize JSON database files
- Create audio storage folders

## Running the Server

```cmd
node server.js
```

Server will start on: `http://0.0.0.0:3000`

## API Endpoints

### Authentication
- `POST /api/login` - User login

### Exams
- `GET /api/exams` - Get all exams
- `GET /api/exams/:id` - Get exam by ID
- `POST /api/exams` - Create new exam

### ESP32 Endpoints
- `GET /api/esp32/exam/:examId` - Get exam for ESP32 device
- `GET /api/esp32/question-audio/:examId/:questionId` - Get question audio (TTS)
- `POST /api/esp32/answer` - Submit answer with audio

### Answers
- `GET /api/answers/:studentId` - Get student answers
- `GET /api/student/exams/:studentId` - Get student exams with answers

## Project Structure

```
backend/
├── server.js                   # Main server file
├── transcribe.py              # Speech-to-text (Whisper)
├── text_to_speech.py          # Text-to-speech (gTTS)
├── package.json               # Node.js dependencies
├── data/                      # JSON database
│   ├── exams.json
│   ├── students.json
│   └── answers.json
└── audio/                     # Audio files
    ├── tts/                   # TTS cache
    └── [recorded answers]
```

## Speech-to-Text (Whisper)

The backend uses OpenAI's Whisper model running locally via Python bridge.

### How it works:
1. ESP32 sends audio file
2. Backend saves audio
3. Python script transcribes Arabic speech
4. Text is saved to database

### Features:
- FREE and unlimited
- Excellent Arabic support
- Local processing (privacy)
- No API costs

## Text-to-Speech (gTTS)

The backend generates Arabic speech for questions using Google TTS.

### How it works:
1. ESP32 requests question audio
2. Backend generates speech (if not cached)
3. Converts MP3 to WAV for ESP32
4. Caches for future requests

### Features:
- FREE (uses Google TTS)
- Good Arabic quality
- Smart caching system
- WAV format for ESP32 compatibility

## Test Credentials

Default users in `data/students.json`:

Doctor Account:
- Email: doctor@test.com
- Password: 123456

Student Account:
- Email: student@test.com
- Password: 123456

## Troubleshooting

### Port already in use
Change port in `server.js` line 9:
```javascript
const PORT = 3000;  // Change to another port
```

### Python module not found
```cmd
pip install openai-whisper gtts pydub
```

### FFmpeg not found
Install FFmpeg and add to PATH, then restart terminal.

### Firewall blocking connections
Add firewall rule to allow port 3000:
```cmd
netsh advfirewall firewall add rule name="Blind Quiz Backend" dir=in action=allow protocol=TCP localport=3000
```

## Performance

### Processing Times (base Whisper model):
- 5-second audio transcription: 2-5 seconds
- First transcription: ~10 seconds (model loading)
- TTS generation: 2-3 seconds
- Cached TTS: Instant

### Storage:
- Whisper models: ~500 MB (one-time download)
- Audio files: ~80 KB per 5-second answer
- TTS cache: ~50-500 KB per question

## Development

### Enable Debug Logging

The server logs all requests to console. Check for:
- Login attempts
- API requests
- Speech-to-text processing
- TTS generation

### Testing Endpoints

Test with curl or Postman:

```cmd
# Get exams
curl http://localhost:3000/api/exams

# Login
curl -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d "{\"email\":\"doctor@test.com\",\"password\":\"123456\"}"

# Create exam
curl -X POST http://localhost:3000/api/exams -H "Content-Type: application/json" -d "{\"title\":\"Test Exam\",\"subject\":\"Math\",\"duration\":30,\"questions\":[{\"text\":\"Question 1\",\"duration\":60}]}"
```

## License

MIT License

## Support

For issues or questions, please open an issue on GitHub.
