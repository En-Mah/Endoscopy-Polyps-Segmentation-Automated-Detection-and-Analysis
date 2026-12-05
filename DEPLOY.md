# Endoscopy Polyp Segmentation — multi-page website (v3)

## Deploy
1. Unzip the package.
2. Copy the **contents of the included docs folder** into the existing repository's `docs/` folder on `main`, replacing the old `docs/index.html`. Keep the `assets/` and `data/` directories intact. Do not copy the outer folder into `docs/`.
3. Commit all files together. The existing `.github/workflows/pages.yml` already publishes `docs/`; no change is needed.
4. Check Actions → Deploy project website, then visit the published URL.

## Preview locally
From the extracted package: `python -m http.server 8000 --directory docs` then open `http://localhost:8000/`. Internet access is required for original notebook and figure files fetched from the public GitHub repository.

## Architecture
Eight independently navigable HTML pages, shared CSS, page-specific JavaScript, and three CSV downloads. No npm, bundler, framework, or backend. Original project images, notebooks, and supporting files are referenced at their public GitHub URLs rather than duplicated. Original notebook outputs are rendered on demand without executing code. The underlying source datasets are not included in the repository or this package. The published GitHub site will use its existing project subpath; all internal links are relative.

The experiment numbers are retained from the previous website and original saved logs; no experiments were rerun.
