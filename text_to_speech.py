#!/usr/bin/env python3
"""
Arabic Text-to-Speech using gTTS (Google Text-to-Speech)
Called by Node.js backend to generate audio from text
Converts to WAV format for ESP32 compatibility
"""

from gtts import gTTS
from pydub import AudioSegment
import sys
import os

def text_to_speech(text, output_file, language='ar'):
    """
    Convert text to speech audio file in WAV format
    
    Args:
        text: Text to convert to speech
        output_file: Path to save audio file (WAV)
        language: Language code (default: 'ar' for Arabic)
    
    Returns:
        True if successful, False otherwise
    """
    try:
        # Create temporary MP3 file
        temp_mp3 = output_file.replace('.wav', '_temp.mp3')
        
        # Generate speech with gTTS
        tts = gTTS(text=text, lang=language, slow=False)
        tts.save(temp_mp3)
        
        # Convert MP3 to WAV (16kHz, mono, 16-bit for ESP32)
        audio = AudioSegment.from_mp3(temp_mp3)
        audio = audio.set_frame_rate(16000)  # 16kHz sample rate
        audio = audio.set_channels(1)        # Mono
        audio = audio.set_sample_width(2)    # 16-bit
        
        # Export as WAV
        audio.export(output_file, format='wav')
        
        # Remove temporary MP3
        if os.path.exists(temp_mp3):
            os.remove(temp_mp3)
        
        print(f"Audio saved to: {output_file}")
        return True
        
    except Exception as e:
        print(f"Error generating speech: {str(e)}", file=sys.stderr)
        return False

if __name__ == "__main__":
    # Check if text and output file are provided
    if len(sys.argv) < 3:
        print("Usage: python text_to_speech.py <text> <output_file>", file=sys.stderr)
        sys.exit(1)
    
    text = sys.argv[1]
    output_file = sys.argv[2]
    
    # Ensure output file has .wav extension
    if not output_file.endswith('.wav'):
        output_file = output_file.replace('.mp3', '.wav')
    
    # Get language if provided (default: Arabic)
    language = sys.argv[3] if len(sys.argv) > 3 else 'ar'
    
    # Generate speech
    success = text_to_speech(text, output_file, language)
    
    if success:
        print("SUCCESS")
    else:
        print("FAILED")
        sys.exit(1)
