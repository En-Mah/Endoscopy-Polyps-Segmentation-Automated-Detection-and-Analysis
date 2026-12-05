# Web-Supervised Monocular Relative Depth Estimation

**Mahla Entezari** · Computer vision · Dense prediction · Ordinal scene geometry

[![Research website](https://img.shields.io/badge/Research%20website-Explore%20project-245f9f?style=for-the-badge)](https://en-mah.github.io/Web-Supervised-Monocular-Depth-Estimation/)

**[Explore the research website →](https://en-mah.github.io/Web-Supervised-Monocular-Depth-Estimation/)**

[Dataset](https://en-mah.github.io/Web-Supervised-Monocular-Depth-Estimation/dataset.html) · [Exploratory analysis](https://en-mah.github.io/Web-Supervised-Monocular-Depth-Estimation/analysis.html) · [Methodology](https://en-mah.github.io/Web-Supervised-Monocular-Depth-Estimation/methodology.html) · [Results](https://en-mah.github.io/Web-Supervised-Monocular-Depth-Estimation/results.html) · [Figure library](https://en-mah.github.io/Web-Supervised-Monocular-Depth-Estimation/figures.html) · [Notebook](https://en-mah.github.io/Web-Supervised-Monocular-Depth-Estimation/notebook.html) · [Research archive](https://en-mah.github.io/Web-Supervised-Monocular-Depth-Estimation/references.html)

A PyTorch implementation of dense monocular **relative** depth estimation using ReDWeb V1, a weakly supervised ResNeXt-101 32×8d encoder, residual multi-scale feature fusion and pairwise ordinal ranking loss. The goal is to learn scene ordering from a single RGB image, not to recover physical distances in meters.

![RGB inputs and corresponding relative-depth labels](Plots/visualize_samples.png)

*ReDWeb RGB inputs and corresponding dataset depth maps. These are ground-truth examples, not model predictions.*

## At a glance

| Property | Recorded experiment |
|---|---:|
| RGB/depth pairs | 3,600 |
| Train / validation / test | 2,520 / 540 / 540 |
| Input resolution | 384 × 384 |
| Trainable parameters | 104,182,785 |
| Training epochs | 7 |
| Best recorded validation ranking loss | 1431.0780 (epoch 4) |

The repository records training/validation ranking loss and dataset diagnostics. It does **not** contain a saved final prediction visualization or formal held-out test-set score. No metric-depth or benchmark performance is claimed.

## Research workflow

1. Pair RGB images and relative-depth maps by filename stem.
2. Split the dataset with `random_state=42` (70/15/15).
3. Apply paired augmentation and resize to 384 × 384.
4. Analyze image resolutions, depth encoding, color statistics and spatial structure.
5. Train a ResNeXt-based dense depth model with ordinal ranking supervision and hard-pair mining.
6. Save a final checkpoint and define a qualitative test-inference routine.

## Dataset and preprocessing

[ReDWeb V1](https://sites.google.com/site/redwebcvpr18/) contains 3,600 RGB / relative-depth pairs derived from web stereo imagery. The dataset itself is not included in this repository.

| Split | Pairs | Share |
|---|---:|---:|
| Training | 2,520 | 70% |
| Validation | 540 | 15% |
| Test | 540 | 15% |

Training applies optional brightness variation (50%, HSV value multiplier 0.9–1.1), paired horizontal flipping (50%), paired random resized crop (scale 0.8–1.0), square resize and division by 255. Validation and test apply deterministic resize and scaling. The limitations of the current color conversion, normalization and aspect-ratio handling are discussed below.

## Exploratory analysis

| Diagnostic | Source figure |
|---|---|
| Paired RGB and depth samples | [visualize_samples.png](Plots/visualize_samples.png) |
| Native RGB/depth resolution | [RGB_Distribution.png](Plots/RGB_Distribution.png) |
| Global relative-depth distribution | [Depth_Value_Distribution.png](Plots/Depth_Value_Distribution.png) |
| Scene-specific depth histograms | [Per-image_depth_histograms.png](Plots/Per-image_depth_histograms.png) |
| RGB/depth registration | [overlay_depth_grid.png](Plots/overlay_depth_grid.png) |
| Vertical depth profile | [Vertical_depth_profile_example.png](Plots/Vertical_depth_profile_example.png) |
| RGB edges and depth gradients | [Depth_edge_vs_RGB_edge_example.png](Plots/Depth_edge_vs_RGB_edge_example.png) |

![RGB and relative-depth overlays](Plots/overlay_depth_grid.png)

Native image sizes are heterogeneous. Among up to 500 inspected samples, the most common dimensions were 484 × 356 (24), 772 × 572 (10), 772 × 581 (6), 484 × 366 (6) and 484 × 371 (5).

For non-zero pixels from up to 200 depth maps, the recorded range was 1–255, with mean 160.5413 and standard deviation 72.1454. These are encoding values, not physical distances. The notebook also records B/G/R means of 0.40112686, 0.43245274, 0.44964454, and mean per-image standard deviations of 0.24469190, 0.23198783, 0.23853187, respectively.

![Depth distribution](Plots/Depth_Value_Distribution.png)

The global histogram, per-image histograms, overlays, vertical profiles and edge comparison are complementary diagnostic checks. Texture edges detected by Canny do not necessarily correspond to geometric depth discontinuities detected by Sobel gradients.

## Model architecture

```text
RGB input (3 × 384 × 384)
           ↓
WSL ResNeXt-101 32×8d encoder
  Layer 1 / 2 / 3 / 4: 256 / 512 / 1024 / 2048 channels
           ↓
3×3 skip projections → 256 channels at each scale
           ↓
Residual multi-scale feature fusion + bilinear upsampling
           ↓
Output head: 256 → 128 → 32 → 1
           ↓
Relative-depth map (1 × 384 × 384)
```

The encoder is loaded through `torch.hub` from `facebookresearch/WSL-Images`. The classification head is omitted. Each decoder fusion block combines residual-refined skip features with decoder features and upsamples by a factor of two. The model summary reports 104,182,785 trainable parameters (approximately 397.43 MB of parameter memory).

### Ordinal objective

For each image, the default ranking-loss function samples 1,000 random pixel pairs. Let `g_i`, `g_j` denote normalized target depths and `p_i`, `p_j` predictions. The tolerance is `sigma = 0.02`.

- Label +1 if `g_i / g_j > 1 + sigma`; −1 if `g_j / g_i > 1 + sigma`; 0 otherwise.
- Equal pairs: `(p_i - p_j)^2`.
- Unequal pairs: `log(1 + exp((p_j - p_i) * label))`.
- Discard the lowest-loss 25% of unequal pairs; retain the harder 75%.

The implemented loss sums contributing pairs across the batch. Its magnitude is specific to the sampling and aggregation procedure, not a standardized depth metric.

## Training and results

| Setting | Value |
|---|---|
| Framework | PyTorch, CUDA |
| Optimizer | Adam |
| Learning rate | 1e-4 |
| Train / validation batch size | 4 / 4 |
| Test batch size | 8 |
| Ranking pairs per image | 1,000 (default) |
| Ordinal tolerance | 0.02 |
| Hard-pair retention | 75% of unequal pairs |

| Epoch | Training loss | Validation loss |
|---:|---:|---:|
| 1 | 1682.0791 | 1515.0409 |
| 2 | 1590.5203 | 1511.4130 |
| 3 | 1547.6383 | 1507.8587 |
| 4 | 1513.9415 | **1431.0780** |
| 5 | 1467.9698 | 1442.8243 |
| 6 | 1433.7750 | 1434.2833 |
| 7 | **1412.5344** | 1434.8410 |

Training loss decreases monotonically. Validation reaches its lowest recorded value at epoch 4, then fluctuates. The final checkpoint is saved at epoch 7 rather than at the best-validation epoch. Validation uses randomly sampled pairs, so the recorded minimum should not be overinterpreted.

[Interactive learning curves](https://en-mah.github.io/Web-Supervised-Monocular-Depth-Estimation/results.html) · [Epoch metrics CSV](docs/data/epoch_metrics.csv) · [Dataset split CSV](docs/data/dataset_summary.csv) · [EDA statistics CSV](docs/data/eda_statistics.csv)

### Qualitative inference

The final inference cell defines a comparison between RGB input, ground-truth relative depth and predicted relative depth. No corresponding figure is saved in that cell. The notebook also records a checkpoint reload error. A formal test-set evaluation (for example WHDR or ordinal accuracy) remains future work.

## Reproducibility

Open the [original notebook](Phase-2/cv-project.ipynb) or use the [website notebook explorer](https://en-mah.github.io/Web-Supervised-Monocular-Depth-Estimation/notebook.html), which displays all 44 cells and saved outputs without executing them.

```bash
pip install torch torchvision numpy matplotlib opencv-python
pip install scikit-learn tqdm torchsummary
```

Prepare ReDWeb V1 separately:

```text
ReDWeb_V1/
├── Imgs/
└── RDs/
```

Adjust `data_path = Path('/kaggle/input/dataset-redweb/ReDWeb_V1')` in the notebook to the actual dataset location. The original implementation expects CUDA and downloads WSL pretrained weights via `torch.hub` on first use. Run the dataset, split, augmentation, EDA, model, loss and training cells in order. The early archive-extraction cell reports an error when the dataset path is already a directory; the later cells access that directory directly.

### Checkpoint reload

The recorded code serializes `criterion` (a Python function). PyTorch's weight-only checkpoint loader rejects that function, producing an `UnpicklingError`. A suggested improvement is to store a string or plain configuration instead of a function object:

```python
torch.save({
    'epoch': epoch,
    'model_state_dict': model.state_dict(),
    'optimizer_state_dict': optimizer.state_dict(),
    'loss_name': 'ranking_loss',
}, 'checkpoint.pth')
```

This is a proposed change, not a modification to the original experiment. A safer new checkpoint can then be loaded with `weights_only=True` and its model and optimizer states restored. Do not load untrusted serialized checkpoints with unsafe options.

## Limitations and future work

- Convert every BGR input to RGB consistently, then apply encoder-compatible normalization; re-evaluate after changing preprocessing.
- Preserve aspect ratio and choose depth interpolation deliberately.
- Mask invalid/zero depths before ordinal ratio comparisons.
- Vectorize pair sampling, normalize the loss by contributing pairs and use a numerically stable logistic loss.
- Save the best validation checkpoint, record seeds and package/GPU versions, and make validation sampling reproducible.
- Evaluate on the held-out test set using WHDR or ordinal accuracy, and preserve qualitative prediction outputs.
- Consider learning-rate scheduling, mixed precision, portable device handling and experiment tracking.

## Research archive

- [Phase 1 project report](Phase-1/CV-Project-Phase1.pdf)
- [Milestone 1](Phase-1/cv_project___milestone_1.pdf)
- [LLM interaction record](Phase-1/LLM-Interaction.pdf)
- [Make3D paper](Make3D%20Learning%203D%20Scene%20Structure%20from%20a%20Single%20Still%20Image.pdf) · [Mind map](Make3D%20Learning%203D%20Scene%20Structure%20from%20a%20Single%20Still%20Image-Mind%20Map.png)
- [Web stereo supervision paper](Monocular%20Relative%20Depth%20Perception%20with%20Web%20Stereo%20Data%20Supervision.pdf) · [Mind map](Monocular%20Relative%20Depth%20Perception%20with%20Web%20Stereo%20Data%20Supervision-Mind%20Map.png)

## Repository structure

```text
.
├── Phase-1/                  # Phase 1 PDFs
├── Phase-2/cv-project.ipynb  # Experiment source and saved outputs
├── Plots/                    # Seven EDA figures
├── MiDaS/                    # Existing Git submodule reference
├── *.pdf                    # Literature PDFs
├── *-Mind Map.png           # Literature mind maps
├── docs/                    # Eight-page research website
│   ├── assets/              # CSS and JavaScript
│   └── data/                # Extracted numerical CSVs
├── .github/workflows/pages.yml
└── README.md
```

## References and usage

- Xian et al., *Monocular Relative Depth Perception with Web Stereo Data Supervision*, CVPR 2018. [Paper](https://openaccess.thecvf.com/content_cvpr_2018/html/Xian_Monocular_Relative_Depth_CVPR_2018_paper.html) · [ReDWeb](https://sites.google.com/site/redwebcvpr18/).
- Mahajan et al., *Exploring the Limits of Weakly Supervised Pretraining*, ECCV 2018. [Paper](https://arxiv.org/abs/1805.00932) · [WSL-Images](https://github.com/facebookresearch/WSL-Images).

No explicit project software license is declared. ReDWeb and the pretrained WSL models have their own usage terms. Review upstream conditions before redistributing data or weights.
