# 🎤 Setup Local Whisper (Python Bridge) - 100% FREE!

## ✅ What You Get:
- **100% FREE** - No API costs ever!
- **Unlimited transcriptions** - No limits!
- **Privacy** - Audio stays on your computer
- **Excellent Arabic support** - Whisper is trained on Arabic
- **No internet required** - Works offline after setup

---

## 📋 Prerequisites

### 1. Python Installation

**Check if Python is installed:**
```cmd
python --version
```

**If not installed, download Python:**
- Go to: https://www.python.org/downloads/
- Download Python 3.8 or newer
- ⚠️ **IMPORTANT**: Check "Add Python to PATH" during installation!

### 2. FFmpeg Installation (Required by Whisper)

**Option A - Using Chocolatey (Recommended for Windows):**
```cmd
choco install ffmpeg
```

**Option B - Manual Installation:**
1. Download from: https://ffmpeg.org/download.html
2. Extract to `C:\ffmpeg`
3. Add to PATH:
   - Search "Environment Variables" in Windows
   - Edit "Path" variable
   - Add `C:\ffmpeg\bin`
4. Restart terminal

**Verify FFmpeg:**
```cmd
ffmpeg -version
```

---

## 🚀 Installation Steps

### Step 1: Install Whisper

Open Command Prompt or PowerShell:

```cmd
pip install openai-whisper
```

This will install:
- Whisper AI model
- PyTorch (deep learning framework)
- Other dependencies

**Note**: First installation may take 5-10 minutes and download ~1GB

### Step 2: Verify Installation

Test if Whisper works:

```cmd
cd backend
python transcribe.py
```

You should see:
```
Usage: python transcribe.py <audio_file_path>
```

### Step 3: Test with Sample Audio (Optional)

Create a test:
```cmd
python
>>> import whisper
>>> model = whisper.load_model("base")
>>> print("Whisper is ready!")
>>> exit()
```

---

## 🎯 Whisper Model Sizes

Choose based on your computer:

| Model | Size | Speed | Accuracy | RAM Needed | Best For |
|-------|------|-------|----------|------------|----------|
| `tiny` | 39 MB | ⚡⚡⚡⚡⚡ | ⭐⭐⭐ | 1 GB | Testing |
| `base` | 74 MB | ⚡⚡⚡⚡ | ⭐⭐⭐⭐ | 1 GB | **Recommended** |
| `small` | 244 MB | ⚡⚡⚡ | ⭐⭐⭐⭐ | 2 GB | Better quality |
| `medium` | 769 MB | ⚡⚡ | ⭐⭐⭐⭐⭐ | 5 GB | High quality |
| `large` | 1550 MB | ⚡ | ⭐⭐⭐⭐⭐ | 10 GB | Best quality (GPU) |

**Default in code**: `base` (good balance)

**To change model**, edit `transcribe.py`:
```python
model = whisper.load_model("small")  # or tiny, medium, large
```

---

## 🏃 Running the Server

### Simple Start:
```cmd
cd backend
node server.js
```

That's it! No API keys needed!

### First Run:
- Whisper will download the model (~74MB for base)
- This happens only once
- Stored in: `~/.cache/whisper/`

---

## 🧪 Testing

### Test 1: Check Python Script
```cmd
cd backend
python transcribe.py test.wav
```

### Test 2: Full System Test
1. Start backend: `node server.js`
2. Upload ESP32 code
3. Record an answer in Arabic
4. Check backend console for:
   ```
   Calling Python Whisper for transcription...
   Transcription successful: [Arabic text]
   ```

---

## 🔧 Troubleshooting

### Problem: "python: command not found"
**Solution**: 
- Reinstall Python with "Add to PATH" checked
- Or use full path: `C:\Python39\python.exe transcribe.py`

### Problem: "No module named 'whisper'"
**Solution**:
```cmd
pip install --upgrade openai-whisper
```

### Problem: "FFmpeg not found"
**Solution**:
- Install FFmpeg (see above)
- Verify: `ffmpeg -version`

### Problem: Slow transcription
**Solutions**:
- Use smaller model: `tiny` or `base`
- Close other programs
- First transcription is always slower (model loading)

### Problem: "RuntimeError: Couldn't find ffmpeg or avconv"
**Solution**:
```cmd
pip install ffmpeg-python
```

### Problem: Arabic text shows as "???"
**Solution**:
- This is just console encoding issue
- Text is saved correctly in JSON
- Mobile app will display it properly

---

## ⚙️ Configuration

### Change Model Size

Edit `transcribe.py` line 28:
```python
model = whisper.load_model("base")  # Change to: tiny, small, medium, large
```

### Change Language

Default is Arabic (`ar`), but you can support multiple languages:

Edit `transcribe.py` line 33:
```python
result = model.transcribe(
    audio_path,
    language=language,  # ar, en, fr, etc.
    fp16=False
)
```

Or auto-detect language:
```python
result = model.transcribe(audio_path)  # Auto-detect
```

### Improve Accuracy

Add these options in `transcribe.py`:
```python
result = model.transcribe(
    audio_path,
    language='ar',
    fp16=False,
    temperature=0.0,  # More deterministic
    best_of=5,        # Try 5 times, pick best
    beam_size=5       # Better search
)
```

---

## 📊 Performance

### Typical Processing Times (base model):
- 5-second audio: ~2-5 seconds
- 30-second audio: ~10-15 seconds
- 1-minute audio: ~20-30 seconds

### First transcription is slower:
- Model loading: ~5 seconds
- After that, much faster!

### With GPU (if available):
- 10x faster!
- Edit `transcribe.py`:
```python
result = model.transcribe(
    audio_path,
    language='ar',
    fp16=True  # Enable GPU acceleration
)
```

---

## 🎓 How It Works

```
┌─────────────────────────────────────────────────┐
│  ESP32 Device                                   │
│  Records 5 seconds of Arabic speech             │
└─────────────────┬───────────────────────────────┘
                  │ HTTP POST (WAV file)
                  ▼
┌─────────────────────────────────────────────────┐
│  Node.js Backend (server.js)                    │
│  Receives audio file                            │
│  Saves to ./audio/ folder                       │
└─────────────────┬───────────────────────────────┘
                  │ exec("python transcribe.py")
                  ▼
┌─────────────────────────────────────────────────┐
│  Python Script (transcribe.py)                  │
│  Loads Whisper model                            │
│  Transcribes Arabic speech → text               │
│  Returns text to Node.js                        │
└─────────────────┬───────────────────────────────┘
                  │ stdout (text)
                  ▼
┌─────────────────────────────────────────────────┐
│  Node.js Backend                                │
│  Saves text to answers.json                     │
│  Sends response to ESP32                        │
└─────────────────┬───────────────────────────────┘
                  │ JSON response
                  ▼
┌─────────────────────────────────────────────────┐
│  Flutter Mobile App                             │
│  Displays Arabic text to doctor                 │
└─────────────────────────────────────────────────┘
```

---

## 💡 Tips

1. **First time is slow**: Model downloads and loads
2. **Keep model in memory**: Don't restart server frequently
3. **Use base model**: Best balance for most cases
4. **GPU helps a lot**: If you have NVIDIA GPU, enable fp16
5. **Test with short audio first**: Verify setup works

---

## 🆚 Comparison: Python Bridge vs OpenAI API

| Feature | Python Bridge (Local) | OpenAI API |
|---------|----------------------|------------|
| **Cost** | 🟢 FREE | 🟡 $0.006/min |
| **Setup** | 🟡 Medium | 🟢 Easy |
| **Speed** | 🟡 2-5 sec | 🟢 1-2 sec |
| **Accuracy** | 🟢 Excellent | 🟢 Excellent |
| **Privacy** | 🟢 100% Local | 🔴 Cloud |
| **Internet** | 🟢 Not needed | 🔴 Required |
| **Limits** | 🟢 Unlimited | 🟡 Pay per use |

---

## ✅ You're Ready!

Your system now has:
- ✅ Free, unlimited speech-to-text
- ✅ Excellent Arabic support
- ✅ Complete privacy
- ✅ No API costs

Just run:
```cmd
cd backend
node server.js
```

And start recording answers! 🎉
