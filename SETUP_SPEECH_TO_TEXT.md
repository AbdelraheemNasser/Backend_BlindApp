# Setup Speech-to-Text (Arabic)

This backend uses OpenAI's Whisper API to convert Arabic speech to text.

## Steps to Enable Speech-to-Text:

### 1. Get OpenAI API Key
1. Go to https://platform.openai.com/
2. Sign up or log in
3. Go to API Keys section
4. Create a new API key
5. Copy the key (starts with `sk-...`)

### 2. Set Environment Variable

#### On Windows (CMD):
```cmd
set OPENAI_API_KEY=sk-your-api-key-here
node server.js
```

#### On Windows (PowerShell):
```powershell
$env:OPENAI_API_KEY="sk-your-api-key-here"
node server.js
```

#### Or create a `.env` file:
Create a file named `.env` in the backend folder:
```
OPENAI_API_KEY=sk-your-api-key-here
```

Then install dotenv:
```cmd
npm install dotenv
```

And add this to the top of server.js:
```javascript
require('dotenv').config();
```

### 3. Install New Dependencies
```cmd
npm install
```

This will install:
- `axios` - For making HTTP requests to OpenAI API
- `form-data` - For sending audio files

## How It Works:

1. ESP32 records 5 seconds of audio from the microphone
2. Audio is sent as WAV file to the backend
3. Backend sends the audio to OpenAI Whisper API with language='ar' (Arabic)
4. Whisper transcribes the Arabic speech to text
5. Text is saved in answers.json along with the audio file
6. Doctor can view the transcribed text in the mobile app

## Without API Key:

If you don't set the API key, the system will still work but will save a placeholder message instead of the actual transcription:
```
[تم تسجيل الإجابة الصوتية - يرجى إضافة مفتاح OpenAI API للتحويل التلقائي]
```

The audio file will still be saved and can be listened to manually.

## Cost:

OpenAI Whisper API pricing (as of 2024):
- $0.006 per minute of audio
- 5 seconds = ~$0.0005 per answer
- Very affordable for educational use

## Alternative (Free):

If you want a free solution, you can use:
- Google Cloud Speech-to-Text (free tier available)
- Azure Speech Services (free tier available)
- Local Whisper model (requires more setup)

Let me know if you need help setting up any of these alternatives!
