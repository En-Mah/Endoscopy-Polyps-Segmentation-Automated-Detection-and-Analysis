# Deploy the research project website

1. Sign in to GitHub as `En-Mah`.
2. Open `En-Mah/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis` and back up the existing `index.html` (Git history also preserves the old version).
3. Replace the root `index.html` with the supplied file. No build dependencies are required.
4. Open Settings → Pages. Select Deploy from a branch, `main`, `/ (root)`, and Save. If the site already uses this source, no settings change is necessary.
5. Check the URL shown on the Pages settings screen and confirm the figure gallery, six notebook previews, two Markdown exports and CSV downloads load.

The site reads original repository assets from GitHub's raw-content host, using HTTPS; an internet connection and browser access to that host are required. The raw datasets are not present in the repository, so the site provides summaries and references instead. The site does not execute notebook code; HTML output is shown as a safe table or text source, and unsupported interactive output is displayed as its original representation. No original files are changed by the website except the root index.html if you choose to replace it.
