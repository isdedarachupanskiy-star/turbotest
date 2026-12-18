# TurboTest deployment

Build from this checkout with `python -m pip install Pillow` and `python package_turbotest.py <empty-output-directory>`.

- Publish only `site/`. For GitHub Pages, set the source to GitHub Actions and run **Deploy TurboTest Mini App**. Images stay public for Telegram quiz attachments.
- Upload `r2/` to the private `turbotest-pro-lessons` bucket, preserving object keys. Keep existing R2 objects. This checkout contains 100 videos. Any remaining lessons in the catalog need matching MP4 objects already in R2 or a separate upload from the lesson source.
- Upload the R2 assets before deploying the Worker. Publish the site before enabling channel quizzes so Telegram can fetch the images.
- If an old Pages deployment served the full bank or premium MP4s, replace that deployment. Existing copies and public Git history remain accessible independently.
