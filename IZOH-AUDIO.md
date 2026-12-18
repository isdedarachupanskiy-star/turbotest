# Uzbek explanation audio

Generate the first ticket from this checkout with:

```powershell
& 'D:/Games/NavoiyTTS/venv/Scripts/python.exe' generate_izoh_audio.py 1
```

The script accepts a ticket number or `all` (`все`). It uses the local Navoiy checkpoint with the installed CosyVoice2 runtime, CUDA and FFmpeg. Use `--navoiy <directory>` for a different installation. Use `--texts-only <file>` to export one question ID and its normalized Uzbek explanation per line.

The MP3s and manifest live in `audio/uz/`. A rerun regenerates an explanation when its normalized text changes or its MP3 is missing. The Pages package copies the manifest and the listed tracks.

In TurboTest, choose Uzbek, start ticket 1 and select a wrong answer. The **🔊 Tinglash** button appears below **IZOH**. Click again to pause or resume.
