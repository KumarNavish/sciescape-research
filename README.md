# Sciescape

## Somewhere starts with a sentence.

![Bamboo after rain: an actual generated panorama from the Sciescape research pipeline.](assets/bamboo.png)

**An independent research prototype by Navish Kumar.**

Imagine a place, step inside, and learn with a lifelike guide who understands the world you share. Sciescape investigates a dependable stack for spoken world creation, coherent movement, scene-grounded conversation and embodied presence.

**[Explore the visual showcase →](https://kumarnavish.github.io/sciescape-research/)**

**[Inspect the Nov 28 verifiable proof (~100 s worlds & <0.7% outdoor tears) →](https://kumarnavish.github.io/sciescape-research/#proof)**

**[Watch the research film →](https://kumarnavish.github.io/sciescape-research/#film)**

**[Launch the live ZeroGPU 3D lab →](https://huggingface.co/spaces/Navish/sciescape-world-benchmark)**

An 84-second, 1080p film presents the original panoramas and a recorded 3D baseline, alongside the ambition for coherent worlds and an embodied conversation. It includes an original ambient score, captions and a timed transcript. It does not claim a complete live journey. Playback starts only when requested.

### What exists

The working text-to-panorama pipeline has produced the five archived scenes below. This repository preserves the original image bytes and makes their provenance inspectable.

| Scene | Evidence |
| --- | --- |
| [Bamboo after rain](assets/bamboo.png) | Generated 360° panorama · mist, bamboo and wet stone paths |
| [Canal at dusk](assets/canal.png) | Generated 360° panorama · water, architecture and evening light |
| [Mountain hut](assets/hut.png) | Generated 360° panorama · a wooden interior with mountain views |
| [Quiet reading room](assets/reading-room.png) | Generated 360° panorama · a furnished interior |
| [Desert oasis](assets/oasis.png) | Generated 360° panorama · an open desert landscape |

The public research code also includes a bounded batch-runner example and tests in [`research/`](research/), supporting checkpointing, interrupted-run recovery and time limits for compute-constrained experiments.

### Latest verified milestones (28 November 2026)

- **Cold text → walkable 3D world in ~100 s (`4 / 6` frozen brand-new prompts):** 100.2–108.3 s from literal text request (preinstalled weights, fresh model processes, `derivedCacheHits = 0`) to first observed stereo WebXR frame qualified by a completed 10-minute emulated walk; the 2 failures (`glasshouse: nonplanar-footprint`, `library hall: obstructed-footprint`) were caught cleanly by the automated floor-support gate and are published alongside the 4 passes in [`evidence/w2w-nov28.json`](evidence/w2w-nov28.json).
- **Outdoor walkthrough tears cut from 5.96% to <0.7% in 11.5 s (`0` primary pixels altered):** Across 20 fixed headset views (`outdoor-1`), an additive `Big-LaMa` (Apache-2.0) + `MoGe` (MIT) fill closed 91.3% of all uncovered tear pixels (`27,250 → 2,382 px`, worst view `5.96% → 0.59%`, all-20 max `0.680%`) with zero primary pixels altered. Indoor floor geometry (`indoor-2`), object grounding (`0/5`), physical Quest 3 walks, and human-listened voice remain open. See [EVIDENCE.md](EVIDENCE.md#nov-28-2026-cold-100-s-walkable-worlds--07-outdoor-tear-fill).

### The next question

**Can a world keep its identity—and a guide its understanding—as a person moves, speaks and changes it?**

- **Coherent worlds:** stable geometry, object identity and edits across viewpoints.
- **Embodied presence:** a stronger lifelike 3D guide grounded in the scene and the visitor’s attention.
- **Natural interaction:** voice, world creation and reasoning in one continuous journey.

The images demonstrate generated visual outputs. They do not establish reliable free walking, persistent world edits, a lifelike interactive avatar or a validated end-to-end voice/XR experience. Technical novelty remains a research question to test through repeatable experiments and fair comparisons.

[Evidence, provenance and limits](EVIDENCE.md) · [Research direction](RESEARCH.md) · [License and attribution](LICENSE)

### Run the showcase locally

```sh
git clone https://github.com/KumarNavish/sciescape-research.git
cd sciescape-research
python3 -m http.server 8197 --bind 127.0.0.1
```

Open `http://127.0.0.1:8197`. No build step, package install, API key or GPU is needed. The static page uses local media and system fonts, respects reduced motion and supports keyboard navigation. Open any of the five worlds to look around a perspective-correct 360° panorama using drag, touch, arrow keys or the view controls. Escape returns focus to the entry link. These are image-based previews from one position, not free-walking geometry or a live voice demo.

The dependency-free WebGL viewer loads only on entry, draws only when needed, caps its drawing buffer at two million pixels, and releases its graphics resources on close. Unsupported devices retain a flat-image fallback and a link to the original. There are no trackers, background videos, continuous render loops or paid API calls.

The film uses `preload="none"` and no autoplay. It pauses when the page is hidden or a panorama opens. Its poster, MP4 and captions are local assets; no video service or third-party player is embedded.

This public showcase is separate from the private Sciescape application. It contains selected research outputs and public research code, not credentials or private operational records.

Showcase verification (15 November 2026): all five interactive views, keyboard/focus recovery, responsive layouts, reduced motion and loading fallback checked in Chrome. [Validation record](evidence/showcase-validation.json).

Film verification (16 November 2026): all 2,016 video frames and the stereo audio decoded successfully. Chrome playback, English captions, no initial video buffering, panorama-entry pause and 390-pixel layout bounds were checked. [Film sources, credits and reproduction](film/README.md).
