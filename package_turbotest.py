import argparse
import base64
import hashlib
import json
import shutil
from pathlib import Path

from PIL import Image


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def startup_document(root):
    """Serve the complete Mini App startup path in a single cacheable response."""
    page = (root / "index.html").read_text(encoding="utf-8")
    mini = root / "assets/mini-v8"
    parts = [
        ('<link rel="stylesheet" href="./fonts.css">', 'style', root / "fonts.css"),
        ('<link rel="stylesheet" id="miniStyle" media="not all" href="./assets/mini-v8/ui.css">',
         'style id="miniStyle" media="not all"', mini / "ui.css"),
        ('<script src="./config.js?v=pro-access-1"></script>', 'script', root / "config.js"),
        ('<script src="./assets/mini-v8/bridge.js"></script>', 'script', mini / "bridge.js"),
        ('<script type="module" src="./assets/mini-v8/main.js"></script>', 'script type="module"', mini / "main.js"),
    ]
    for marker, tag, path in parts:
        code = path.read_text(encoding="utf-8")
        if path.name == "ui.css":
            code = code.replace("url(./", "url(./assets/mini-v8/")
        element = tag.split()[0]
        if page.count(marker) != 1 or f"</{element}" in code.lower():
            raise ValueError(f"Cannot inline {path.name} into index.html")
        page = page.replace(marker, f"<{tag}>{code}</{element}>")
    return page


def write_startup(root, site):
    # Derive the worker version from the exact public files to invalidate old releases.
    document = startup_document(root).encode("utf-8")
    (site / "index.html").write_bytes(document)
    digest = hashlib.sha256(document)
    integrity = "sha256-" + base64.b64encode(digest.digest()).decode("ascii")
    files = sorted((root / "assets/fonts").glob("manrope-*.woff2"))
    art = root / "assets/mini-v8"
    files.append(art / "logo.svg")
    for name in ("empty-road", "malibu-rear", "practice", "perks"):
        files.extend([art / (name + ".avif"), art / (name + ".webp")])
    names = [file.relative_to(root).as_posix() for file in files]
    source = (root / "mini-app/start-sw.js").read_text(encoding="utf-8")
    digest.update(source.encode("utf-8"))
    for name, file in zip(names, files):
        digest.update(name.encode("utf-8"))
        digest.update(file.read_bytes())
    header = (f"const RELEASE = '{digest.hexdigest()[:20]}';\n"
              f"const SHELL_INTEGRITY = '{integrity}';\n"
              f"const HOME_FILES = {json.dumps(names)};\n")
    (site / "start-sw.js").write_text(header + source, encoding="utf-8")


def package(output):
    root = Path(__file__).resolve().parent
    source = (root / "avtotestu_uz_source/app-data.js").read_text(encoding="utf-8")
    bank = json.loads(source.split("=", 1)[1].strip().removesuffix(";"))
    catalog_file = root / "video-lessons/catalog.json"

    output.mkdir(parents=True, exist_ok=True)
    if any(output.iterdir()):
        raise SystemExit("Choose an empty output directory.")
    site = output / "site"
    site.mkdir()
    write_startup(root, site)
    for name in ("config.js", "app.js", "fonts.css", "style.css", "redesign.css", "mini-app.css"):
        shutil.copyfile(root / name, site / name)
    shutil.copytree(root / "assets", site / "assets")
    audio_dir = root / "audio/uz"
    manifest = audio_dir / "manifest.json"
    if manifest.is_file():
        selected = json.loads(manifest.read_text(encoding="utf-8"))
        published = site / "audio/uz"
        published.mkdir(parents=True)
        private_audio = output / "r2/explanation-audio/uz"
        private_audio.mkdir(parents=True)
        for number in selected:
            name = f"{int(number)}.mp3"
            shutil.copyfile(audio_dir / name, private_audio / name)
        shutil.copyfile(manifest, published / manifest.name)

    rendered_images = set()
    for question in bank["questions"]:
        if not question["image"]:
            continue
        source_image = root / question["image"]
        filename = "question-media/" + source_image.stem + ".jpg"
        if filename not in rendered_images:
            target = site / filename
            target.parent.mkdir(exist_ok=True)
            with Image.open(source_image) as image:
                image.convert("RGB").save(target, quality=92, optimize=True)
            rendered_images.add(filename)
        question["image"] = filename

    public_questions = [
        {key: value for key, value in question.items() if not key.startswith("explanation")}
        for question in bank["questions"]
    ]
    public_by_number = {question["number"]: question for question in public_questions}
    first_ticket = next(ticket for ticket in bank["tickets"] if ticket["number"] == 1)
    if first_ticket["question_numbers"] != list(range(1, 21)):
        raise ValueError("First ticket question IDs have changed; check free explanation scope.")
    first_ticket_explanations = {
        question["number"]: {
            field: question[field] for field in ("explanation", "explanation_uz", "explanation_uz_cyrl", "explanation_type")
            if field in question
        }
        for question in bank["questions"]
        if question["ticket_number"] == 1 and question["number"] in first_ticket["question_numbers"]
    }
    for ticket in bank["tickets"]:
        number = ticket["number"]
        questions = [public_by_number[qid] for qid in ticket["question_numbers"]]
        if number == 1:
            questions = [{**question, **first_ticket_explanations[question["number"]]} for question in questions]
        write_json(site / f"question-tickets/open-1/{number}.json", {"number": number, "questions": questions})

    write_json(output / "r2/questions/public.json", {
        "tickets": bank["tickets"],
        "questions": public_questions,
    })
    write_json(output / "r2/questions/full.json", bank)

    public_videos = site / "video-lessons"
    public_videos.mkdir()
    shutil.copyfile(catalog_file, public_videos / "catalog.json")
    for folder in sorted((root / "video-lessons").iterdir()):
        if folder.is_dir():
            shutil.copytree(folder, public_videos / folder.name)
    for video in (root / "video-lessons").glob("*.mp4"):
        shutil.copyfile(video, output / "r2" / video.name)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    package(parser.parse_args().output)
