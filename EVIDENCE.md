# What you can inspect today

Five generated places. A reusable, tested research utility. A clear record of what remains unsolved.

This is a curated release from Sciescape, Navish Kumar's independent research project. The main development repository remains private. The media below are original archived outputs, copied without retouching or regeneration.

## From words to a surrounding scene

| Place | Image | Archived worker stage |
| --- | --- | ---: |
| Bamboo after rain | [Full panorama](assets/bamboo.png) | 24.778 s |
| Canal at dusk | [Full panorama](assets/canal.png) | 24.806 s |
| Mountain hut | [Full panorama](assets/hut.png) | 29.615 s |
| Quiet reading room | [Full panorama](assets/reading-room.png) | 26.123 s |
| Desert oasis | [Full panorama](assets/oasis.png) | 24.610 s |

Each archived receipt records a completed text-to-panorama path, 24 depth views and a constructed 750,000-splat scene asset. This release includes the 1920 × 960 panorama images. It does not include the larger scene assets, model weights or a live inference service.

The times are recorded worker stages, not cold-start time or complete visitor response latency. These five selected scenes demonstrate visual generation; they are not a random sample or a benchmark of navigation reliability. A flat panorama also stretches its poles. The cover and gallery crop the original images through CSS. The interactive viewer projects each original panorama around a fixed viewpoint; it adds no geometry or new generated content. Each preview also links to the full original image.

[Machine-readable provenance and hashes](evidence/gallery.json) identify every image and source job. Local archived receipts were checked before release. Only the relevant fields are exported; private logs and infrastructure details are excluded.

### Generators and attribution

The images were generated with existing models, not a foundation model trained by Sciescape:

- [Qwen-Image — Alibaba/Qwen](https://huggingface.co/Qwen/Qwen-Image/blob/75e0b4be04f60ec59a75f475837eced720f823b6/LICENSE), revision `75e0b4be04f60ec59a75f475837eced720f823b6`.
- [QwenImage360 — CedarC](https://huggingface.co/CedarC/QwenImage360/blob/bb4cb1d4c24c404edde27b76641d7ca12f1b4398/README.md), revision `bb4cb1d4c24c404edde27b76641d7ca12f1b4398`.
- [Qwen-Image-Lightning — LightX2V](https://huggingface.co/lightx2v/Qwen-Image-Lightning/blob/d468c534b360e0754c6bf9e38ed49e1e09cd2e2a/README.md), revision `d468c534b360e0754c6bf9e38ed49e1e09cd2e2a`.

Their published licence declarations were checked as Apache-2.0 on 15 November 2026. Model licences and generated-media rights are distinct; no model weights are redistributed here. See [media terms](MEDIA_LICENSE.md).

## Nov 28, 2026: Cold ~100 s walkable worlds & <0.7% outdoor tear fill

Four days after initial fellowship applications (28 November 2026), two end-to-end GPU evaluation runs were archived on a single NVIDIA RTX PRO 6000 Blackwell Server Edition (96 GB) in emulated stereo Quest WebXR with mock voice (`derivedCacheHits = 0` for the held-out suite). All exact timestamps, pixel counts, floor dimensions, and SHA-256 hashes are exported in [evidence/w2w-nov28.json](evidence/w2w-nov28.json) and visualized interactively at [kumarnavish.github.io/sciescape-research/#proof](https://kumarnavish.github.io/sciescape-research/#proof).

### 1. Cold text-to-walkable-3D-world on 6 frozen brand-new prompts (`4 / 6` pass in `100.2–108.3 s`)

**Clock scope:** *"One VM from literal request to first observed stereo frame, qualified by the first walk. Preinstalled weights and fresh model processes."* Frozen prompt set (`seed 20261124`), never tuned on, zero derived cache hits (`derivedCacheHits = 0`).

| # | Frozen unseen prompt | First-picture master (Apache-2.0) | Picture | 360° Pano | RGB-D | Floor | First walkable stereo | 10-min visit | Clear floor rect | Verdict |
| :-: | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| 1 | *"A sunny monastery cloister with stone arches and a well in the middle."* | [req1-master.jpg](assets/w2w-nov28/req1-master.jpg) | 14.1 s | 57.9 s | 10.9 s | 2.9 s | **108.3 s** | 617.2 s ✓ | 3.2 × 10.6 m | **PASS** (`supported-footprint`) |
| 2 | *"A Japanese temple garden with raked gravel and old pine trees."* | [req2-master.jpg](assets/w2w-nov28/req2-master.jpg) | 13.1 s | 57.3 s | 10.2 s | 2.9 s | **100.2 s** | 613.7 s ✓ | 5.4 × 10.4 m | **PASS** (`supported-footprint`) |
| 3 | *"A small Mediterranean town square with pastel houses and a fountain."* | [req3-master.jpg](assets/w2w-nov28/req3-master.jpg) | 13.2 s | 57.5 s | 10.7 s | 2.7 s | **101.2 s** | 614.1 s ✓ | 4.6 × 9.4 m | **PASS** (`supported-footprint`) |
| 4 | *"A large glasshouse full of tropical plants with a tiled floor."* | [req4-master.jpg](assets/w2w-nov28/req4-master.jpg) | 13.1 s | 57.9 s | 10.5 s | 2.7 s | — | 0 | 2.0 × 14.4 m | **FAIL** (`nonplanar-footprint`) |
| 5 | *"An old university library hall with tall wooden bookcases."* | [req5-master.jpg](assets/w2w-nov28/req5-master.jpg) | 13.2 s | 57.7 s | 10.8 s | 2.6 s | — | 0 | 2.6 × 13.8 m | **FAIL** (`obstructed-footprint`) |
| 6 | *"An Alpine farmyard with a wooden barn and a stone water trough."* | [req6-master.jpg](assets/w2w-nov28/req6-master.jpg) | 13.2 s | 57.3 s | 10.1 s | 2.8 s | **100.2 s** | 613.9 s ✓ | 10.2 × 7.2 m | **PASS** (`supported-footprint`) |

Both failures were caught automatically by the 3.4 × 5.6 m floor-support gate rather than fabricating walkable space inside a 2.0 m glasshouse aisle or a 2.6 m bookcase corridor. Verify all six published `FLUX.2-klein-4B` (Apache-2.0) master images locally against [evidence/w2w-nov28.json](evidence/w2w-nov28.json):

```sh
shasum -a 256 assets/w2w-nov28/*.jpg
```

### 2. Outdoor walkthrough disocclusion fill (`5.96% → <0.7%` in `11.54 s`, `0` primary pixels altered)

Measured across **20 fixed headset views** (`448 × 252` = `112,896` pixels each; `2,257,920` pixels total) on development scene `outdoor-1` (`w2w-p1-development-20261128`). An `11.538 s` additive disocclusion fill (`Big-LaMa` Apache-2.0 + `MoGe-ViT-L` MIT lifted layer: `141,707` pixels, `12,187,041` bytes, SHA-256 `39da8ef7a28877c0abcb20e715f56467610923083cccc1ec5eda2166d599a38b`) reduced total uncovered tear pixels from **27,250 → 2,382 (−91.3%)** while changing **0 primary pixels** across all 20 views:

| Fixed headset camera (448 × 252) | Before fill (primary) | After 11.5 s fill | Tears closed | Primary px altered |
| :--- | ---: | ---: | ---: | ---: |
| `Left 2 m / 180°` *(worst pre-fill)* | **5.958%** (6,726 px) | **0.593%** (669 px) | −90.1% | 0 |
| `Behind 2 m / 180°` *(max post-fill)* | **4.290%** (4,843 px) | **0.680%** (768 px) | −84.1% | 0 |
| `Right 2 m / 000°` | 3.390% (3,827 px) | 0.236% (266 px) | −93.0% | 0 |
| `Ahead 2 m / 180°` | 2.559% (2,889 px) | 0.013% (15 px) | −99.5% | 0 |
| `Right 2 m / 180°` | 2.361% (2,665 px) | 0.242% (273 px) | −89.8% | 0 |
| `Behind 2 m / 000°` | 2.208% (2,493 px) | 0.269% (304 px) | −87.8% | 0 |
| `Ahead 2 m / 000°` | 2.089% (2,358 px) | 0.003% (3 px) | −99.9% | 0 |
| `Left 2 m / 000°` | 1.283% (1,449 px) | 0.074% (84 px) | −94.2% | 0 |
| 12 entry, 45°-down & 25°-up views | 0.000% (0 px) | 0.000% (0 px) | — | 0 |
| **All 20 fixed headset views** | **27,250 px (max 5.96%)** | **2,382 px (max 0.68%)** | **−91.3%** | **0 / 2,257,920** |

### Scope, honest limits & upstream licence hygiene (Nov 28 runs)

- **Development scope & indoor failure:** The `<0.7%` tear-fill measurement is on development scene `outdoor-1`; paired indoor case `indoor-2` stopped before fill with `no-supported-four-metre-square`. Fill-layer median border depth residual is `0.792 m`, and automated landmark/object binding scored `0 / 5` in the same run.
- **Emulated XR & mock voice:** Completed 10-minute visits (`~614–617 s`) ran in emulated stereo Quest WebXR on GPU with mock voice. Physical Meta Quest 3 field walks and human-listened live voice conversations remain open.
- **Upstream licences & withheld RGB sheets:** All six published prompt masters (`assets/w2w-nov28/req{1..6}-master.jpg`) were generated by `black-forest-labs/FLUX.2-klein-4B` (revision `e7b7dc27f91deacad38e78976d1f2b499d76a294`, Apache-2.0). Depth fusion uses `Ruicheng/moge-vitl` (MIT) and disocclusion fill uses `Big-LaMa` (Apache-2.0). Because the prototype panorama step in these Nov 28 runs used `tencent/HY-World-2.0` (`HY-Pano-2.0`, whose Community License Section 5(c) excludes Output display in the EU, UK, and South Korea), the raw 20-view RGB panorama sheets (`PRIMARY-SHEET.png` SHA-256 `6d67651cfefc9a61…`, `SHEET.png` SHA-256 `52f0f1f3a1c9e9d0…`) are archived locally for private audit and **withheld from worldwide public redistribution** while permissive Apache-2.0 panoramas replace that stage.

## The research film

[Watch the 84-second film](https://kumarnavish.github.io/sciescape-research/#film). It combines perspective views of the five unchanged panoramas with a recorded FlashWorld 3D baseline. The 3D excerpt is an actual camera path through a generated scene; it is not a live Sciescape walkthrough or evidence of a new method. The source clip, model revision, original hashes, editorial transformations and research limits are recorded in [the film manifest](evidence/film.json).

The film labels the remaining goals explicitly: coherent movement, persistent edits, a lifelike guide and integrated natural voice. Its original instrumental score contains no speech or third-party audio samples. [Attribution, media terms and reproducible renderer](film/README.md).

## A practical tool for limited compute

[The batch runtime](research/batch_runtime.py) preserves completed cases across interruptions, checks artifact hashes, rejects changed run identities and duplicate writers, and bounds child processes with a deadline. It never allocates cloud resources.

Its [23 CPU tests](tests/test_batch_runtime.py) passed on macOS on 15 November 2026, including interruption/resume, corrupted artifacts, deadline expiry and child cleanup:

```sh
python3 -B -m unittest discover -s tests -p test_batch_runtime.py -v
```

The runtime is an unchanged export from source revision `6af6e3ce4c5b84a0f17a2ced4d3b4ab6a8e15183`, SHA-256 `aa4e45933f3f074cc50d030dd926c1d85e0481a6852f868509a8f1f9f3b2ebfe`. The tests only change their import path and retain an adaptation notice. This is a useful reliability component, not a cloud billing cap or evidence that the immersive experience is solved.

## What remains open

The latest saved geometry evaluation completed 2 of 21 development cases against a target of 17. Those scenes had informed development, so they are not independent validation. A stronger avatar has not yet passed the shared speech-driver comparison. The complete natural-voice, freely navigable experience remains under development.

These failures motivate the next study: a persistent scene representation shared by rendering, movement, edits and the guide. See [the research plan](RESEARCH.md). No publication, novelty or human/Quest acceptance claim is made from this gallery.
