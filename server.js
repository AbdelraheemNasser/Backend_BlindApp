const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { exec } = require('child_process');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/audio', express.static('audio'));

// Storage for audio files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './audio';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Data files
const EXAMS_FILE = './data/exams.json';
const STUDENTS_FILE = './data/students.json';
const ANSWERS_FILE = './data/answers.json';

// Initialize data directory
if (!fs.existsSync('./data')) fs.mkdirSync('./data');
if (!fs.existsSync(EXAMS_FILE)) fs.writeFileSync(EXAMS_FILE, '[]');
if (!fs.existsSync(STUDENTS_FILE)) fs.writeFileSync(STUDENTS_FILE, '[]');
if (!fs.existsSync(ANSWERS_FILE)) fs.writeFileSync(ANSWERS_FILE, '[]');

// Helper functions
const readJSON = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const writeJSON = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2));

// ========== SPEECH TO TEXT FUNCTION (Python Bridge) ==========
async function convertArabicSpeechToText(audioFilePath) {
  return new Promise((resolve, reject) => {
    console.log('Calling Python Whisper for transcription...');
    
    // Call Python script with audio file path
    const pythonCommand = `python transcribe.py "${audioFilePath}" ar`;
    
    exec(pythonCommand, { 
      cwd: __dirname,
      maxBuffer: 1024 * 1024 * 10, // 10MB buffer
      timeout: 60000 // 60 second timeout
    }, (error, stdout, stderr) => {
      if (error) {
        console.error('Python transcription error:', error.message);
        console.error('stderr:', stderr);
        resolve('[خطأ في تحويل الصوت إلى نص - الملف الصوتي محفوظ]');
        return;
      }
      
      // Get transcribed text from Python output
      const transcribedText = stdout.trim();
      
      if (transcribedText && transcribedText.length > 0) {
        console.log('Transcription successful:', transcribedText);
        resolve(transcribedText);
      } else {
        console.warn('No text transcribed');
        resolve('[لم يتم التعرف على النص]');
      }
    });
  });
}

// ========== AUTH ENDPOINTS ==========
app.post('/api/login', (req, res) => {
  console.log('Login attempt:', req.body);
  const { email, password } = req.body;
  const students = readJSON(STUDENTS_FILE);
  const student = students.find(s => s.email === email && s.password === password);
  
  if (student) {
    console.log('Login successful:', email);
    res.json({ success: true, student: { id: student.id, name: student.name, email: student.email } });
  } else {
    console.log('Login failed:', email);
    res.status(401).json({ success: false, message: 'بيانات خاطئة' });
  }
});

// ========== EXAM ENDPOINTS ==========
app.get('/api/exams', (req, res) => {
  const exams = readJSON(EXAMS_FILE);
  res.json(exams);
});

app.get('/api/exams/:id', (req, res) => {
  const exams = readJSON(EXAMS_FILE);
  const exam = exams.find(e => e.id === req.params.id);
  if (exam) {
    res.json(exam);
  } else {
    res.status(404).json({ message: 'الامتحان غير موجود' });
  }
});

app.post('/api/exams', (req, res) => {
  const exams = readJSON(EXAMS_FILE);
  const newExam = {
    id: Date.now().toString(),
    ...req.body,
    createdAt: new Date().toISOString()
  };
  exams.push(newExam);
  writeJSON(EXAMS_FILE, exams);
  res.json(newExam);
});

// ========== TEXT TO SPEECH FUNCTION (Python Bridge) ==========
async function generateArabicSpeech(text, outputFile) {
  return new Promise((resolve, reject) => {
    console.log('Generating Arabic speech for:', text.substring(0, 50) + '...');
    
    // Call Python script with text and output file
    const pythonCommand = `python text_to_speech.py "${text}" "${outputFile}" ar`;
    
    exec(pythonCommand, { 
      cwd: __dirname,
      maxBuffer: 1024 * 1024 * 10,
      timeout: 30000
    }, (error, stdout, stderr) => {
      if (error) {
        console.error('TTS generation error:', error.message);
        console.error('stderr:', stderr);
        resolve(false);
        return;
      }
      
      if (stdout.includes('SUCCESS')) {
        console.log('Speech generated successfully');
        resolve(true);
      } else {
        console.warn('Speech generation failed');
        resolve(false);
      }
    });
  });
}

// ========== ESP32 ENDPOINTS ==========
app.get('/api/esp32/exam/:examId', (req, res) => {
  const exams = readJSON(EXAMS_FILE);
  const exam = exams.find(e => e.id === req.params.examId);
  
  if (!exam) {
    return res.status(404).json({ error: 'Exam not found' });
  }
  
  // Send simplified format for ESP32
  res.json({
    examId: exam.id,
    title: exam.title,
    questions: exam.questions.map((q, idx) => ({
      id: idx + 1,
      text: q.text,
      duration: q.duration || 60
    }))
  });
});

// Get audio for a specific question
app.get('/api/esp32/question-audio/:examId/:questionId', async (req, res) => {
  try {
    const { examId, questionId } = req.params;
    
    // Get exam and question
    const exams = readJSON(EXAMS_FILE);
    const exam = exams.find(e => e.id === examId);
    
    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }
    
    const questionIndex = parseInt(questionId) - 1;
    if (questionIndex < 0 || questionIndex >= exam.questions.length) {
      return res.status(404).json({ error: 'Question not found' });
    }
    
    const questionText = exam.questions[questionIndex].text;
    
    // Create audio directory if not exists
    const audioDir = './audio/tts';
    if (!fs.existsSync(audioDir)) fs.mkdirSync(audioDir, { recursive: true });
    
    // Generate unique filename
    const audioFileName = `question_${examId}_${questionId}.wav`;
    const audioFilePath = path.join(audioDir, audioFileName);
    
    // Check if audio already exists (cache)
    if (fs.existsSync(audioFilePath)) {
      console.log('Using cached audio:', audioFileName);
      return res.sendFile(path.resolve(audioFilePath));
    }
    
    // Generate new audio
    console.log('Generating new audio for question:', questionText);
    const success = await generateArabicSpeech(questionText, audioFilePath);
    
    if (success && fs.existsSync(audioFilePath)) {
      res.sendFile(path.resolve(audioFilePath));
    } else {
      res.status(500).json({ error: 'Failed to generate audio' });
    }
    
  } catch (error) {
    console.error('Error generating question audio:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/esp32/answer', upload.single('audio'), async (req, res) => {
  try {
    const { examId, questionId, studentId } = req.body;
    const audioFile = req.file ? req.file.filename : null;
    
    console.log('Received answer:', { examId, questionId, studentId, audioFile });
    
    let answerText = '';
    
    // Convert audio to text if audio file exists
    if (audioFile) {
      console.log('Converting Arabic speech to text...');
      answerText = await convertArabicSpeechToText(path.join('./audio', audioFile));
      console.log('Transcribed text:', answerText);
    }
    
    const answers = readJSON(ANSWERS_FILE);
    const answer = {
      id: Date.now().toString(),
      examId,
      questionId: parseInt(questionId),
      studentId,
      audioFile,
      answerText,
      submittedAt: new Date().toISOString()
    };
    
    answers.push(answer);
    writeJSON(ANSWERS_FILE, answers);
    
    console.log('Answer saved successfully');
    res.json({ success: true, message: 'Answer saved', answerText });
  } catch (error) {
    console.error('Error saving answer:', error);
    res.status(500).json({ success: false, message: 'Error saving answer', error: error.message });
  }
});

// ========== STUDENT ANSWERS ENDPOINTS ==========
app.get('/api/answers/:studentId', (req, res) => {
  const answers = readJSON(ANSWERS_FILE);
  const studentAnswers = answers.filter(a => a.studentId === req.params.studentId);
  res.json(studentAnswers);
});

app.get('/api/student/exams/:studentId', (req, res) => {
  const answers = readJSON(ANSWERS_FILE);
  const studentAnswers = answers.filter(a => a.studentId === req.params.studentId);
  
  // Group by exam
  const examMap = {};
  studentAnswers.forEach(answer => {
    if (!examMap[answer.examId]) {
      examMap[answer.examId] = {
        examId: answer.examId,
        answers: []
      };
    }
    examMap[answer.examId].answers.push(answer);
  });
  
  res.json(Object.values(examMap));
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Server running on http://0.0.0.0:${PORT}`);
  console.log(`📱 Use your laptop IP address for Flutter and ESP32`);
});
