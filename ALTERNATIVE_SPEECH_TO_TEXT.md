# Alternative Speech-to-Text Solutions

## Current: OpenAI Whisper (Paid but Cheap)
- Cost: $0.006/minute ($0.0005 per 5-second answer)
- Quality: Excellent
- Arabic Support: Excellent
- Setup: Very easy

---

## Alternative 1: Google Cloud Speech-to-Text (FREE TIER)

### Free Tier:
- **60 minutes free per month** (720 answers of 5 seconds each)
- After free tier: $0.006/minute (same as OpenAI)

### Setup:

1. Go to https://cloud.google.com/speech-to-text
2. Create Google Cloud account
3. Enable Speech-to-Text API
4. Create service account and download JSON key
5. Install library:
```cmd
npm install @google-cloud/speech
```

6. Update server.js:
```javascript
const speech = require('@google-cloud/speech');
const client = new speech.SpeechClient({
  keyFilename: './google-credentials.json'
});

async function convertArabicSpeechToText(audioFilePath) {
  try {
    const file = fs.readFileSync(audioFilePath);
    const audioBytes = file.toString('base64');

    const request = {
      audio: { content: audioBytes },
      config: {
        encoding: 'LINEAR16',
        sampleRateHertz: 16000,
        languageCode: 'ar-SA', // Arabic (Saudi Arabia)
      },
    };

    const [response] = await client.recognize(request);
    const transcription = response.results
      .map(result => result.alternatives[0].transcript)
      .join('\n');
    
    return transcription || '[لم يتم التعرف على النص]';
  } catch (error) {
    console.error('Speech to text error:', error.message);
    return '[خطأ في تحويل الصوت إلى نص]';
  }
}
```

---

## Alternative 2: Azure Speech Services (FREE TIER)

### Free Tier:
- **5 audio hours free per month** (3,600 answers!)
- After free tier: $1 per audio hour

### Setup:

1. Go to https://azure.microsoft.com/en-us/services/cognitive-services/speech-services/
2. Create Azure account
3. Create Speech resource
4. Get API key and region
5. Install library:
```cmd
npm install microsoft-cognitiveservices-speech-sdk
```

6. Update server.js:
```javascript
const sdk = require('microsoft-cognitiveservices-speech-sdk');

async function convertArabicSpeechToText(audioFilePath) {
  try {
    const speechConfig = sdk.SpeechConfig.fromSubscription(
      process.env.AZURE_SPEECH_KEY,
      process.env.AZURE_SPEECH_REGION
    );
    speechConfig.speechRecognitionLanguage = 'ar-SA'; // Arabic

    const audioConfig = sdk.AudioConfig.fromWavFileInput(
      fs.readFileSync(audioFilePath)
    );
    
    const recognizer = new sdk.SpeechRecognizer(speechConfig, audioConfig);

    return new Promise((resolve, reject) => {
      recognizer.recognizeOnceAsync(result => {
        if (result.reason === sdk.ResultReason.RecognizedSpeech) {
          resolve(result.text);
        } else {
          resolve('[لم يتم التعرف على النص]');
        }
        recognizer.close();
      });
    });
  } catch (error) {
    console.error('Speech to text error:', error.message);
    return '[خطأ في تحويل الصوت إلى نص]';
  }
}
```

---

## Alternative 3: Local Whisper Model (100% FREE)

### Pros:
- Completely free
- No API limits
- Privacy (data stays on your computer)

### Cons:
- Requires powerful computer (GPU recommended)
- More complex setup
- Slower processing

### Setup:

1. Install Python and Whisper:
```cmd
pip install openai-whisper
```

2. Create Python script `transcribe.py`:
```python
import whisper
import sys

model = whisper.load_model("base")  # or "small", "medium", "large"
result = model.transcribe(sys.argv[1], language="ar")
print(result["text"])
```

3. Update server.js to call Python:
```javascript
const { exec } = require('child_process');

async function convertArabicSpeechToText(audioFilePath) {
  return new Promise((resolve, reject) => {
    exec(`python transcribe.py "${audioFilePath}"`, (error, stdout, stderr) => {
      if (error) {
        console.error('Error:', error);
        resolve('[خطأ في تحويل الصوت إلى نص]');
      } else {
        resolve(stdout.trim() || '[لم يتم التعرف على النص]');
      }
    });
  });
}
```

### Whisper Model Sizes:
- `tiny`: Fastest, less accurate (39M parameters)
- `base`: Good balance (74M parameters)
- `small`: Better accuracy (244M parameters)
- `medium`: Very good (769M parameters)
- `large`: Best accuracy (1550M parameters, requires GPU)

---

## Alternative 4: AssemblyAI (FREE TIER)

### Free Tier:
- **3 hours free per month**
- Good Arabic support

### Setup:

1. Sign up at https://www.assemblyai.com/
2. Get API key
3. Install axios (already installed)
4. Update server.js:
```javascript
async function convertArabicSpeechToText(audioFilePath) {
  try {
    const apiKey = process.env.ASSEMBLYAI_API_KEY;
    
    // Upload file
    const audioData = fs.readFileSync(audioFilePath);
    const uploadResponse = await axios.post(
      'https://api.assemblyai.com/v2/upload',
      audioData,
      { headers: { authorization: apiKey } }
    );
    
    // Transcribe
    const transcriptResponse = await axios.post(
      'https://api.assemblyai.com/v2/transcript',
      {
        audio_url: uploadResponse.data.upload_url,
        language_code: 'ar'
      },
      { headers: { authorization: apiKey } }
    );
    
    // Poll for result
    const transcriptId = transcriptResponse.data.id;
    let result;
    while (true) {
      result = await axios.get(
        `https://api.assemblyai.com/v2/transcript/${transcriptId}`,
        { headers: { authorization: apiKey } }
      );
      if (result.data.status === 'completed') break;
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    return result.data.text || '[لم يتم التعرف على النص]';
  } catch (error) {
    console.error('Speech to text error:', error.message);
    return '[خطأ في تحويل الصوت إلى نص]';
  }
}
```

---

## Comparison Table:

| Solution | Free Tier | Cost After | Arabic Quality | Setup Difficulty |
|----------|-----------|------------|----------------|------------------|
| **OpenAI Whisper** | $5 credit | $0.006/min | ⭐⭐⭐⭐⭐ | ⭐ Easy |
| **Google Cloud** | 60 min/month | $0.006/min | ⭐⭐⭐⭐ | ⭐⭐ Medium |
| **Azure Speech** | 5 hours/month | $1/hour | ⭐⭐⭐⭐⭐ | ⭐⭐ Medium |
| **Local Whisper** | Unlimited | FREE | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ Hard |
| **AssemblyAI** | 3 hours/month | $0.00025/sec | ⭐⭐⭐ | ⭐⭐ Medium |

---

## Recommendation:

### For Testing/Small Classes (< 100 students):
✅ **OpenAI Whisper** - Easiest setup, $5 free credit is enough

### For Medium Classes (100-500 students):
✅ **Azure Speech Services** - Best free tier (5 hours/month)

### For Large Classes (> 500 students) or Privacy Concerns:
✅ **Local Whisper Model** - Free forever, but needs good computer

### For Budget-Conscious:
✅ **Google Cloud** - 60 minutes free per month, then pay as you go

---

## My Recommendation for Your Project:

Start with **OpenAI Whisper** because:
1. Easiest to set up (already implemented!)
2. $5 free credit = 5,000 answers
3. Excellent Arabic support
4. Can switch to free alternatives later if needed

The code is already written and ready to use! Just add your API key and you're done.
