import argparse
import json
import re
import shutil
from pathlib import Path

from PIL import Image


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def package(output):
    root = Path(__file__).resolve().parent
    config = (root / "config.js").read_text(encoding="utf-8")
    limits = dict(re.findall(r"(FREE_\w+):\s*(\d+)", config))
    free_tickets = int(limits["FREE_TICKETS"])
    free_video_ticket = int(limits["FREE_VIDEO_TICKET"])
    free_video_count = int(limits["FREE_VIDEO_COUNT"])

    source = (root / "avtotestu_uz_source/app-data.js").read_text(encoding="utf-8")
    bank = json.loads(source.split("=", 1)[1].strip().removesuffix(";"))
    catalog_file = root / "video-lessons/catalog.json"
    catalog = json.loads(catalog_file.read_text(encoding="utf-8"))

    output.mkdir(parents=True, exist_ok=True)
    if any(output.iterdir()):
        raise SystemExit("Choose an empty output directory.")
    site = output / "site"
    site.mkdir()
    for name in ("index.html", "config.js", "app.js", "fonts.css", "style.css", "redesign.css", "mini-app.css"):
        shutil.copyfile(root / name, site / name)
    shutil.copytree(root / "assets", site / "assets")
    audio_dir = root / "audio/uz"
    manifest = audio_dir / "manifest.json"
    if manifest.is_file():
        selected = json.loads(manifest.read_text(encoding="utf-8"))
        published = site / "audio/uz"
        published.mkdir(parents=True)
        for number in selected:
            shutil.copyfile(audio_dir / f"{int(number)}.mp3", published / f"{int(number)}.mp3")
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

    public_tickets = bank["tickets"][:free_tickets]
    public_numbers = {number for ticket in public_tickets for number in ticket["question_numbers"]}
    write_json(output / "r2/questions/free.json", {
        "tickets": public_tickets,
        "questions": [question for question in bank["questions"] if question["number"] in public_numbers],
    })
    write_json(output / "r2/questions/full.json", bank)

    if catalog[str(free_video_ticket)][:free_video_count] != list(range(1, free_video_count + 1)):
        raise ValueError("Free videos are missing from the catalog.")
    public_videos = site / "video-lessons"
    public_videos.mkdir()
    shutil.copyfile(catalog_file, public_videos / "catalog.json")
    video_prefix = f"ticket-{free_video_ticket:02d}-question-"
    public_names = {f"{video_prefix}{number:02d}-uz.mp4" for number in range(1, free_video_count + 1)}
    for video in (root / "video-lessons").glob("*.mp4"):
        shutil.copyfile(video, output / "r2" / video.name)
        if video.name in public_names:
            shutil.copyfile(video, public_videos / video.name)
    if len(list(public_videos.glob("*.mp4"))) != free_video_count:
        raise ValueError("Free video files are missing.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    package(parser.parse_args().output)
