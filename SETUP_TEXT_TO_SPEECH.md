# 🔊 Setup Text-to-Speech (Arabic TTS)

## Overview
The system now supports **FREE Arabic Text-to-Speech** for playing questions on the ESP32 device!

---

## 🎯 How It Works

```
1. ESP32 requests question audio
   ↓
2. Server generates Arabic speech (Python + gTTS)
   ↓
3. Server converts MP3 → WAV (16kHz, mono, 16-bit)
   ↓
4. Server caches audio file
   ↓
5. ESP32 downloads and plays through speaker
```

---

## 📦 Installation

### Step 1: Install Python Libraries

```cmd
pip install gtts pydub
```

**What these do:**
- `gtts` - Google Text-to-Speech (generates Arabic speech)
- `pydub` - Audio conversion (MP3 → WAV for ESP32)

### Step 2: Install FFmpeg (Required by pydub)

Already installed for Whisper! If not:

```cmd
choco install ffmpeg
```

Or download from: https://ffmpeg.org/download.html

### Step 3: Test TTS

```cmd
cd backend
python text_to_speech.py "مرحبا بك" test.wav ar
```

Should create `test.wav` file with Arabic speech!

---

## 🚀 Usage

### Automatic (Recommended):
Just start the server - TTS works automatically!

```cmd
cd backend
node server.js
```

When ESP32 presses "Repeat" button:
1. ESP32 requests: `GET /api/esp32/question-audio/1/1`
2. Server generates Arabic speech
3. ESP32 plays audio through speaker

### Manual Testing:

Test TTS generation:
```cmd
python text_to_speech.py "ما هو اسمك؟" question.wav ar
```

Test from browser:
```
http://localhost:3000/api/esp32/question-audio/1/1
```

Should download WAV file!

---

## ⚙️ Configuration

### Change Voice Speed

Edit `text_to_speech.py` line 27:
```python
tts = gTTS(text=text, lang=language, slow=True)  # Slower speech
```

### Change Audio Quality

Edit `text_to_speech.py` lines 32-34:
```python
audio = audio.set_frame_rate(22050)  # Higher quality (default: 16000)
audio = audio.set_channels(1)         # Keep mono
audio = audio.set_sample_width(2)     # Keep 16-bit
```

**Note**: Higher sample rates use more bandwidth and memory on ESP32!

### Change Language

Default is Arabic (`ar`). Support other languages:
```python
# Arabic dialects
'ar' - Standard Arabic
'ar-SA' - Saudi Arabic
'ar-EG' - Egyptian Arabic

# Other languages
'en' - English
'fr' - French
'es' - Spanish
```

---

## 🎤 ESP32 Audio Playback

### How ESP32 Plays Audio:

1. **Downloads WAV file** from server via HTTP
2. **Skips WAV header** (44 bytes)
3. **Streams audio data** to I2S speaker (MAX98357A)
4. **Shows progress** on OLED display

### Audio Format:
- **Sample Rate**: 16kHz (good quality, low bandwidth)
- **Channels**: Mono (1 channel)
- **Bit Depth**: 16-bit
- **Format**: WAV (uncompressed, easy to play)

### File Sizes:
- Short question (5 words): ~50-100 KB
- Medium question (15 words): ~150-300 KB
- Long question (30 words): ~300-500 KB

---

## 💾 Caching System

### How Caching Works:

1. **First request**: Server generates audio, saves to `audio/tts/`
2. **Subsequent requests**: Server sends cached file (instant!)
3. **Cache location**: `backend/audio/tts/question_[examId]_[questionId].wav`

### Benefits:
- ✅ Faster playback (no generation delay)
- ✅ Reduced server load
- ✅ Consistent audio quality

### Clear Cache:

Delete cached files:
```cmd
cd backend/audio/tts
del *.wav
```

Or delete specific exam:
```cmd
del question_1_*.wav
```

---

## 🔧 Troubleshooting

### Problem: "No module named 'gtts'"
**Solution**:
```cmd
pip install gtts pydub
```

### Problem: "FFmpeg not found"
**Solution**:
```cmd
choco install ffmpeg
# Or download from ffmpeg.org
```

### Problem: No audio on ESP32
**Solutions**:
- Check MAX98357A wiring
- Check I2S pins in Arduino code
- Check speaker is connected
- Increase volume (if adjustable)
- Check Serial Monitor for errors

### Problem: Audio is garbled
**Solutions**:
- Check sample rate matches (16kHz)
- Check I2S configuration
- Reduce audio quality in Python script
- Check WiFi connection stability

### Problem: Slow download
**Solutions**:
- Use faster WiFi
- Reduce audio quality (lower sample rate)
- Check server is on same network
- Use cached audio (second playback is faster)

### Problem: "Audio size: 0 bytes"
**Solutions**:
- Check Python script works: `python text_to_speech.py "test" test.wav`
- Check server logs for errors
- Verify gTTS and pydub are installed
- Check internet connection (gTTS needs internet)

---

## 📊 Performance

### Generation Times:
| Text Length | Generation Time | File Size |
|-------------|----------------|-----------|
| 5 words | ~2-3 seconds | ~80 KB |
| 15 words | ~3-5 seconds | ~200 KB |
| 30 words | ~5-8 seconds | ~400 KB |

### Playback Times:
| File Size | Download Time | Playback Time |
|-----------|---------------|---------------|
| 80 KB | ~1-2 seconds | ~5 seconds |
| 200 KB | ~2-3 seconds | ~12 seconds |
| 400 KB | ~3-5 seconds | ~25 seconds |

**Note**: First playback is slower (generation + download). Subsequent playbacks use cache (instant download)!

---

## 🎯 ESP32 Button Functions

### Updated Button Behavior:

| Button | Function | Action |
|--------|----------|--------|
| **PREV** (GPIO 32) | Previous Question | Navigate to previous question |
| **REPEAT** (GPIO 33) | Play Question | Downloads and plays Arabic TTS |
| **NEXT** (GPIO 27) | Record Answer | Records 5-second answer |

### Workflow:

1. Press **REPEAT** → Plays question in Arabic
2. Listen to question
3. Press **NEXT** → Records answer
4. Speak answer in Arabic (5 seconds)
5. Press **NEXT** again → Move to next question

---

## 🆚 TTS Options Comparison

| Solution | Cost | Quality | Internet | Setup |
|----------|------|---------|----------|-------|
| **gTTS (Current)** | 🟢 FREE | ⭐⭐⭐⭐ | 🔴 Required | ⭐ Easy |
| pyttsx3 (Offline) | 🟢 FREE | ⭐⭐ | 🟢 Not needed | ⭐⭐ Medium |
| Azure TTS | 🟡 5M chars/month free | ⭐⭐⭐⭐⭐ | 🔴 Required | ⭐⭐ Medium |
| Amazon Polly | 🟡 5M chars/month free | ⭐⭐⭐⭐⭐ | 🔴 Required | ⭐⭐⭐ Hard |
| Google Cloud TTS | 🟡 1M chars/month free | ⭐⭐⭐⭐⭐ | 🔴 Required | ⭐⭐⭐ Hard |

**Winner**: gTTS - Free, good quality, easy setup!

---

## 💡 Tips

1. **Test audio first**: Generate test file before using with ESP32
2. **Use caching**: Second playback is instant!
3. **Keep questions short**: Shorter = faster download
4. **Check WiFi**: Stable connection is important
5. **Monitor Serial**: Check ESP32 Serial Monitor for errors

---

## 🔮 Future Enhancements

### Possible Improvements:

1. **Offline TTS**: Use pyttsx3 for offline generation
2. **Better Voices**: Use Azure/Google for premium voices
3. **Audio Compression**: Use MP3 with decoder library
4. **Streaming**: Stream audio instead of full download
5. **Pre-generation**: Generate all audio when exam is created
6. **Multiple Voices**: Different voices for different question types
7. **Speed Control**: Let student adjust playback speed

---

## ✅ Testing Checklist

- [ ] Python libraries installed (gtts, pydub)
- [ ] FFmpeg installed
- [ ] Python script works manually
- [ ] Server starts without errors
- [ ] Can access audio endpoint in browser
- [ ] ESP32 downloads audio
- [ ] ESP32 plays audio through speaker
- [ ] Audio is clear and understandable
- [ ] Caching works (second playback faster)
- [ ] All questions can be played

---

## 📚 API Endpoint

### Get Question Audio

**Endpoint**: `GET /api/esp32/question-audio/:examId/:questionId`

**Parameters**:
- `examId` - Exam ID (e.g., "1")
- `questionId` - Question number (1-based, e.g., "1", "2", "3")

**Response**: WAV audio file (16kHz, mono, 16-bit)

**Example**:
```
GET http://192.168.1.100:3000/api/esp32/question-audio/1/1
```

Returns WAV file with Arabic speech of question 1 from exam 1.

---

## 🎉 You're Ready!

Your system now has:
- ✅ FREE Arabic Text-to-Speech
- ✅ Automatic audio generation
- ✅ Smart caching system
- ✅ ESP32 audio playback
- ✅ No memory issues on ESP32

Just press the **REPEAT** button and listen! 🔊✨
