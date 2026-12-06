# Endoscopy Polyp Segmentation — multi-page website (v3)

## Deploy
1. In GitHub Pages settings, select **GitHub Actions** as the source.
2. Push the workflow and `website/` changes to `main` together.
3. Check **Actions → Deploy research website**, then verify the published overview, results and CSV downloads.

## Preview locally
From the repository: `python -m http.server 8000 --directory website` then open `http://localhost:8000/`. Internet access is required for original notebook and figure files fetched from the public GitHub repository.

## Architecture
Eight independently navigable HTML pages, shared CSS, page-specific JavaScript, and three CSV downloads. No npm, bundler, framework, or backend. Original project images, notebooks, and supporting files are referenced at their public GitHub URLs rather than duplicated. Original notebook outputs are rendered on demand without executing code. The underlying source datasets are not included in the repository or this package. The published GitHub site will use its existing project subpath; all internal links are relative.

The experiment numbers are retained from the previous website and original saved logs. A redeploy does not rerun the experiments.
