import argparse
import hashlib
import json
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "audio/uz"
LIMIT = 60_000_000


def normalize_explanation(text, number_to_words, normalize):
    text = re.sub(r"\bYHQ\b", "Yo‘l harakati qoidalari", text, flags=re.I)
    text = re.sub(r"(?<=\d)\s*t\b", " tonna", text)
    text = re.sub(r"\bt\b", "tonna", text)
    text = re.sub(r"\b([MN])(?=\d)", lambda m: {"M": "em ", "N": "en "}[m[1]], text)
    classes = {"I": "birinchi", "II": "ikkinchi", "III": "uchinchi"}
    text = re.sub(r"\b(I{1,3})(?=\s+(?:klass|sinf|toifa))", lambda m: classes[m[1]], text)
    text = re.sub(r"\b\d+(?:\.\d+)+\b",
                  lambda m: " nuqta ".join(number_to_words(part) for part in m[0].split(".")),
                  text)
    text = re.sub(r"[«»“”„\"[\]{}•*#]", " ", text)
    return normalize(text, mode="infer").strip()


def main():
    parser = argparse.ArgumentParser(description="Generate Uzbek explanation MP3s with Navoiy TTS.")
    parser.add_argument("ticket", help="Ticket number, all, or все")
    parser.add_argument("--navoiy", type=Path, default=Path("D:/Games/NavoiyTTS"))
    parser.add_argument("--texts-only", type=Path, help="Export normalized ID/text pairs without generating audio")
    args = parser.parse_args()

    navoiy = args.navoiy.resolve()
    source = ROOT / "avtotestu_uz_source/app-data.js"
    bank = json.loads(source.read_text(encoding="utf-8").split("=", 1)[1].strip().removesuffix(";"))
    ticket = None if args.ticket in ("all", "все") else int(args.ticket)
    if ticket is not None and ticket not in {item["number"] for item in bank["tickets"]}:
        parser.error("Ticket number is outside the bank.")

    sys.path.insert(0, str(navoiy / "navoiy-tts"))
    from uztts.normalize import normalize, number_to_words

    phrases = {
        q["number"]: normalize_explanation(q["explanation_uz"], number_to_words, normalize)
        for q in bank["questions"] if (ticket is None or q["ticket_number"] == ticket) and q.get("explanation_uz")
    }
    if args.texts_only:
        args.texts_only.write_text(
            "".join(f"{number}\t{' '.join(text.split())}\n" for number, text in phrases.items()), encoding="utf-8"
        )
        return

    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        parser.error("Install FFmpeg and add it to PATH.")
    original = json.loads((OUTPUT / "manifest.json").read_text(encoding="utf-8")) if (OUTPUT / "manifest.json").is_file() else {}
    hashes = {
        number: hashlib.sha256(("navoiy-calm-16k-16kbps-v1\n" + text).encode()).hexdigest()
        for number, text in phrases.items()
    }
    pending = [
        (number, text) for number, text in phrases.items()
        if original.get(str(number)) != hashes[number] or not (OUTPUT / f"{number}.mp3").is_file()
        or not (OUTPUT / f"{number}.mp3").stat().st_size
    ]
    if not pending:
        print("All selected explanations are up to date.")
        return

    cosyvoice = navoiy / "CosyVoice"
    sys.path[:0] = [str(cosyvoice), str(cosyvoice / "third_party/Matcha-TTS")]
    import torch
    import torchaudio
    from cosyvoice.cli.cosyvoice import CosyVoice2
    from inference import load_emotions, unwrap_state_dict

    if not torch.cuda.is_available():
        parser.error("Navoiy inference requires a CUDA GPU.")
    _, emotions = load_emotions(navoiy / "navoiy-tts/emotions_40h.json")
    instruction = emotions["calm"]["instruct"].strip() + "<|endofprompt|>"
    # Uzbek normalization is handled locally. CosyVoice's optional Wetext downloads other languages.
    sys.modules["wetext"] = None
    model = CosyVoice2(str(navoiy / "models/CosyVoice2-0.5B"), load_jit=False, load_trt=False, fp16=True)
    checkpoint = torch.load(navoiy / "navoiy-tts/emotion_600h_joint.pt", map_location="cpu", weights_only=True)
    model.model.llm.load_state_dict(unwrap_state_dict(checkpoint), strict=False)
    model.model.llm.eval()
    reference = str(navoiy / "ref/reference_clean.wav")
    OUTPUT.mkdir(parents=True, exist_ok=True)
    current_size = sum(file.stat().st_size for file in OUTPUT.glob("*.mp3"))
    temp_parent = navoiy / "work"
    temp_parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="turbotest-", dir=temp_parent) as tmp:
        wav = Path(tmp) / "speech.wav"
        for number, text in pending:
            print(f"Generating {number}", flush=True)
            random.seed(1986)
            torch.manual_seed(1986)
            with torch.inference_mode():
                chunks = [result["tts_speech"].detach().cpu() for result in model.inference_instruct2(
                    text, instruction, reference, stream=False, speed=1.0
                )]
            if not chunks:
                raise RuntimeError(f"No audio for question {number}")
            speech = torch.cat(chunks, dim=1)
            torchaudio.save(str(wav), speech, model.sample_rate)
            target = OUTPUT / f"{number}.mp3"
            staging = OUTPUT / f"{number}.mp3.tmp"
            subprocess.run([ffmpeg, "-loglevel", "error", "-y", "-i", str(wav),
                            "-ac", "1", "-ar", "16000", "-b:a", "16k", "-f", "mp3", str(staging)], check=True)
            next_size = current_size + staging.stat().st_size - (target.stat().st_size if target.exists() else 0)
            updated = {**original, str(number): hashes[number]}
            manifest_text = json.dumps(updated, indent=2) + "\n"
            if next_size + len(manifest_text.encode()) > LIMIT:
                staging.unlink()
                raise RuntimeError("Audio would exceed 60 MB. Use R2 or re-encode at a lower bitrate.")
            os.replace(staging, target)
            current_size = next_size
            original = updated
            manifest = OUTPUT / "manifest.json.tmp"
            manifest.write_text(manifest_text, encoding="utf-8")
            os.replace(manifest, OUTPUT / "manifest.json")
            print(f"Ready {number}: {speech.shape[-1] / model.sample_rate:.2f}s", flush=True)


if __name__ == "__main__":
    main()
