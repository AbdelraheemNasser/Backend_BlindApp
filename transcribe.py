#!/usr/bin/env python3
"""
Arabic Speech-to-Text using Whisper
Called by Node.js backend to transcribe audio files
"""

import whisper
import sys
import os

def transcribe_audio(audio_path, language='ar'):
    """
    Transcribe audio file to text using Whisper
    
    Args:
        audio_path: Path to audio file (WAV, MP3, etc.)
        language: Language code (default: 'ar' for Arabic)
    
    Returns:
        Transcribed text
    """
    try:
        # Check if file exists
        if not os.path.exists(audio_path):
            print(f"Error: File not found: {audio_path}", file=sys.stderr)
            return ""
        
        # Load Whisper model
        # Options: tiny, base, small, medium, large
        # base is good balance between speed and accuracy
        model = whisper.load_model("base")
        
        # Transcribe with Arabic language
        result = model.transcribe(
            audio_path,
            language=language,
            fp16=False  # Disable FP16 for CPU compatibility
        )
        
        # Return the transcribed text
        return result["text"].strip()
        
    except Exception as e:
        print(f"Error during transcription: {str(e)}", file=sys.stderr)
        return ""

if __name__ == "__main__":
    # Check if audio file path is provided
    if len(sys.argv) < 2:
        print("Usage: python transcribe.py <audio_file_path>", file=sys.stderr)
        sys.exit(1)
    
    audio_file = sys.argv[1]
    
    # Get language if provided (default: Arabic)
    language = sys.argv[2] if len(sys.argv) > 2 else 'ar'
    
    # Transcribe and print result
    text = transcribe_audio(audio_file, language)
    
    if text:
        print(text)
    else:
        print("[لم يتم التعرف على النص]")
