# Endoscopy Polyp Segmentation

**Medical computer vision · Deep learning · Semantic segmentation**

[![Project website](https://img.shields.io/badge/Project%20Website-Explore%20the%20Research-176B58?style=for-the-badge)](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/)

[Project website](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/) · [Results](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/results.html) · [Main notebook](Kvasir-SEG.ipynb) · [Full experiment log](Kvasir-SEG.md)

**Author:** [Mahla Entezari](https://github.com/En-Mah)

## Overview

This project investigates pixel-level polyp segmentation in colonoscopy images using deep learning. It combines exploratory data analysis, statistical hypothesis testing, image preprocessing, model training and qualitative evaluation. The experiments use a ResUNet-style architecture with an ImageNet-pretrained ResNet34 encoder and compare a Dice-loss baseline with an enhanced training configuration.

The goal is to study automated delineation of polyp regions and the effect of training choices on segmentation performance. This is a research prototype, not a clinically validated diagnostic system.

| Pooled image–mask records | Datasets | Final baseline Dice | Best logged enhanced Dice |
| :---: | :---: | :---: | :---: |
| 23,942 | 3 | 94.11% | 96.25% |

![Qualitative segmentation example: input image, ground-truth mask and predicted mask](Kvasir-SEG_files/Kvasir-SEG_51_0.png)

## Project website

The interactive [research website](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/) provides a structured presentation of the experiments, with figures, downloadable metrics and notebook documentation.

| Section | Contents |
| --- | --- |
| [Overview](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/) | Research objective and key findings |
| [Datasets](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/datasets.html) | Data sources and dataset statistics |
| [Exploratory analysis](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/exploratory-analysis.html) | Distributions, visualizations and hypothesis tests |
| [Methodology](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/methodology.html) | Preprocessing, architecture and training |
| [Results](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/results.html) | Interactive learning curves and qualitative predictions |
| [Figure library](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/figures.html) | Searchable collection of 33 saved PNG figures |
| [Notebooks](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/notebooks.html) | Six notebooks and the Markdown experiment log |
| [Supplementary files](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/supplementary.html) | Architecture files, report source and supporting material |

## Datasets

The experiments pool three publicly available segmentation datasets:

| Dataset | Image–mask pairs |
| --- | ---: |
| Kvasir-SEG | 1,000 |
| CVC-ClinicDB | 612 |
| Merged Polyp Segmentation Dataset (MPSD) | 22,330 |
| **Total records** | **23,942** |

The exploratory analysis identified 460 empty masks (1.92%) and 23,482 non-empty masks (98.08%). The notebook uses an 80/20 random image-level training/validation split. The pooled record count does not establish the number of unique images or patients, because MPSD combines datasets and cross-source duplication has not been ruled out.

Raw datasets are not included in this repository. The original notebook uses Kaggle input directories for the three datasets; their paths are documented in the [experiment log](Kvasir-SEG.md).

## Exploratory data analysis

The analysis covers image dimensions, aspect ratios, resolution, mask coverage, RGB intensity, contrast, lesion-size distributions and example mask overlays.

| Polyp coverage | RGB intensity |
| :---: | :---: |
| ![Coverage distribution](Kvasir-SEG_files/Kvasir-SEG_9_0.png) | ![RGB intensity distribution](Kvasir-SEG_files/Kvasir-SEG_12_0.png) |

![Intensity fingerprints](Kvasir-SEG_files/Intensity-Fingerprints.png)

### Statistical tests

| Analysis | Reported statistic | p-value |
| --- | --- | ---: |
| Shapiro–Wilk normality test on mask coverage | Not recorded in the printed output | 5.662e-100 |
| Spearman correlation: resolution vs. coverage | 0.169 | 1.071e-153 |
| t-test: portrait vs. landscape coverage | Not recorded in the printed output | 0.028 |
| Pearson correlation: coverage vs. contrast | 0.081 | 2.042e-36 |

The correlations are weak despite their small p-values. The normality test is labelled as a KS test in the original print statement, but the code actually calls `scipy.stats.shapiro`. These analyses are exploratory and do not establish causal effects or independent clinical generalization.

See the [complete exploratory analysis](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/exploratory-analysis.html) for additional plots and interpretations.

## Methodology

### Preprocessing and augmentation

- Pad image–mask pairs to a square and resize to 256 × 256 pixels.
- Normalize images using ImageNet statistics and convert masks to binary targets.
- Define training augmentations including flips, rotations, brightness and contrast changes, HSV shifts, Gaussian blur and spatial transformations.

The augmentation configuration is documented in the notebook; the shared dataset-transform issue described under limitations must be corrected before claiming that these transformations were applied as intended.

### Model architecture

The model uses a pretrained ResNet34 encoder and a decoder that recovers spatial resolution with upsampling and skip connections, producing a pixel-level segmentation output.

![Saved architecture diagram](Kvasir-SEG_files/arch.png)

The diagram is a repository illustration; the model definitions in the [experiment log](Kvasir-SEG.md) are the implementation reference.

### Training configurations

| Setting | Baseline run | Enhanced run |
| --- | --- | --- |
| Objective | Dice loss | Weighted BCE + 0.5 × Dice loss |
| Optimizer | Adam | AdamW |
| Initial learning rate | 1e-4 | 1e-4 |
| Positive-class BCE weight | — | 2.0 |
| Batch size | 8 | 8 |
| Epochs | 20 | 20 |

## Results

The following values are taken from the saved epoch logs in [Kvasir-SEG.md](Kvasir-SEG.md), rather than the rounded or inconsistent summaries in the earlier README and report.

| Run / checkpoint | Validation Dice | Logged IoU | Validation loss |
| --- | ---: | ---: | ---: |
| Baseline — epoch 20 | 0.9411 | 0.8637 | 0.0400 |
| Enhanced — epoch 20 | 0.9592 | 0.9554 | 0.0833 |
| Enhanced — best logged Dice, epoch 19 | **0.9625** | 0.9573 | 0.0649 |

At the final epoch, the enhanced run improved logged Dice by 1.81 percentage points relative to the baseline. The two loss values are not directly comparable because the objectives differ. The logged IoU values should not be treated as conventional per-image IoU without correcting and rerunning the metric implementation.

### Learning curves

| Baseline | Enhanced |
| :---: | :---: |
| ![Baseline training curves](Kvasir-SEG_files/Kvasir-SEG_47_0.png) | ![Enhanced training curves](Kvasir-SEG_files/Kvasir-SEG_50_0.png) |

[Explore interactive results](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/results.html) · [Download all 40 epoch records](website/data/epoch_metrics.csv)

### Qualitative predictions

Each saved example shows the input image, reference mask and model prediction from the validation loader.

![Validation example 2](Kvasir-SEG_files/Kvasir-SEG_51_1.png)
![Validation example 3](Kvasir-SEG_files/Kvasir-SEG_51_2.png)

Additional examples and original figures are available in the [figure library](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/figures.html).

## Limitations and future work

- **Split independence:** the pooled random split is image-level; patient/video-level independence and cross-dataset duplicate checks are not documented.
- **Transform isolation:** the training and validation subsets share a dataset object. Assigning the validation transform can overwrite the training transform; separate dataset instances are needed.
- **Metric implementation:** the saved IoU code reduces dimensions `[1, 2]` on NCHW tensors, leaving the width dimension. Recompute using both spatial axes and report the aggregation convention. Specify Dice aggregation and empty-mask handling as well.
- **Comparison:** use identical evaluation protocols and isolate the effect of each training change through ablation experiments.
- **External validation:** assess performance on independent datasets and stratify results by source and lesion size before making clinical or generalization claims.

## Repository structure

```text
.
├── Kvasir-SEG.ipynb          # Main experiment notebook
├── Kvasir-SEG.md             # Code and saved experiment outputs
├── Kvasir-SEG_files/         # Original plots and architecture figures
├── more_notebooks/          # Additional experiment notebooks
├── Model/                   # Architecture illustration sources
├── report.tex               # Original report source
├── website/                 # GitHub Pages research website
│   ├── index.html
│   ├── datasets.html
│   ├── exploratory-analysis.html
│   ├── methodology.html
│   ├── results.html
│   ├── figures.html
│   ├── notebooks.html
│   ├── supplementary.html
│   ├── assets/              # Shared styles and JavaScript
│   └── data/                # CSV experiment summaries
└── .github/workflows/       # Website deployment workflow
```

## Reproducibility

The [original notebook](Kvasir-SEG.ipynb) and [saved experiment log](Kvasir-SEG.md) preserve the historical run. Use [Kvasir-SEG-rerun.ipynb](Kvasir-SEG-rerun.ipynb) for a new development experiment.

1. Install compatible builds of PyTorch and torchvision for your device, then install the notebook dependencies:

   ```bash
   python -m pip install jupyter opencv-python-headless albumentations pillow numpy pandas scipy matplotlib seaborn tqdm
   ```

2. Obtain the three datasets through their respective providers. Set `POLYP_DATA_ROOT` to the input directory containing the following paths. The Kaggle default is `/kaggle/input`.

   | Source | Image directory | Mask directory |
   |---|---|---|
   | Kvasir-SEG | `kvasirseg/Kvasir-SEG/Kvasir-SEG/images` | `kvasirseg/Kvasir-SEG/Kvasir-SEG/masks` |
   | CVC-ClinicDB | `cvcclinicdb/PNG/Original` | `cvcclinicdb/PNG/Ground Truth` |
   | Merged polyp collection | `merged-polyp-segmentation-datasets/images_valid/images_valid` | `merged-polyp-segmentation-datasets/images_valid/masks_valid` |

3. Run the clean notebook. Both transforms resize to 256 × 256, and the development split keeps exact decoded RGB duplicates on the same side. The rerun computes foreground IoU over the two spatial axes and averages across images. The ImageNet encoder initialization may require an initial download.
4. Save environment versions and rerun outputs separately. Verify patient or video groups and near-duplicates before drawing independent validation conclusions. The notebook produces no new benchmark result until it is executed on the data.

### Downloadable summaries

- [Dataset summary (CSV)](website/data/dataset_summary.csv)
- [Epoch-level metrics (CSV)](website/data/epoch_metrics.csv)
- [Statistical tests (CSV)](website/data/statistical_tests.csv)

### Preview the website locally

From the repository root:

```bash
python3 -m http.server 8000 --directory website
```

Open `http://localhost:8000`. The website is static and is published through GitHub Pages; some original research assets are loaded from GitHub and require an internet connection.

## Author

**Mahla Entezari** · [GitHub profile](https://github.com/En-Mah) · [Research project website](https://en-mah.github.io/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/)
