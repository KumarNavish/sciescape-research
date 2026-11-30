// Progressive enhancement: original images and research links also work without JS.
const worlds = {
  bamboo: {
    title: 'Bamboo after rain',
    index: '01',
    yaw: 25,
    alt: 'Mist between tall bamboo trees, rain on stone steps, and a small wooden shelter.',
    regions: [
      { yawMin: -35, yawMax: 35, node: 'wet_stone_steps_01', desc: 'Anchored foreground path · rain specular surface' },
      { yawMin: 35, yawMax: 115, node: 'timber_shelter_01', desc: 'Covered wooden shrine · candidate edit object' },
      { yawMin: -115, yawMax: -35, node: 'bamboo_grove_west', desc: 'Dense vertical stalks · occlusion boundary check' },
      { yawMin: 115, yawMax: 180, node: 'mist_bamboo_corridor', desc: 'Deep atmospheric corridor · far depth horizon' },
      { yawMin: -180, yawMax: -115, node: 'mist_bamboo_corridor', desc: 'Deep atmospheric corridor · far depth horizon' },
    ],
  },
  canal: {
    title: 'Canal at dusk',
    index: '02',
    yaw: 42,
    alt: 'Warm windows and small boats reflected in a canal at dusk.',
    regions: [
      { yawMin: -40, yawMax: 45, node: 'stone_footbridge_arch', desc: 'Masonry bridge span · reflection consistency target' },
      { yawMin: 45, yawMax: 135, node: 'blue_hour_facade_east', desc: 'Warm lit windows · protected neighbor surface' },
      { yawMin: -135, yawMax: -40, node: 'moored_canal_boats', desc: 'Wooden hull & water reflections · depth edge' },
      { yawMin: 135, yawMax: 180, node: 'canal_waterway_far', desc: 'Evening dusk horizon · calm surface plane' },
      { yawMin: -180, yawMax: -135, node: 'canal_waterway_far', desc: 'Evening dusk horizon · calm surface plane' },
    ],
  },
  hut: {
    title: 'Mountain hut',
    index: '03',
    yaw: 0,
    alt: 'A wooden mountain hut with bunk beds, a stove and mountain views.',
    regions: [
      { yawMin: -40, yawMax: 55, node: 'alpine_doorway_opening', desc: 'Portal opening onto snow peak · doorway passage check' },
      { yawMin: 55, yawMax: 145, node: 'timber_wall_skis', desc: 'Interior cedar planks · foreground prop anchors' },
      { yawMin: -145, yawMax: -40, node: 'cast_iron_stove_01', desc: 'Wood stove & kettle · local edit anchor' },
      { yawMin: 145, yawMax: 180, node: 'hut_bunk_alcove', desc: 'Back cabin sleeping bunks · return-visit check' },
      { yawMin: -180, yawMax: -145, node: 'hut_bunk_alcove', desc: 'Back cabin sleeping bunks · return-visit check' },
    ],
  },
  'reading-room': {
    title: 'Quiet reading room',
    index: '04',
    yaw: 0,
    alt: 'An inviting furnished reading room with shelves and places to sit.',
    regions: [
      { yawMin: -45, yawMax: 45, node: 'emerald_reading_lamps', desc: 'Desk lamp row · 240/240 clean local edit demo' },
      { yawMin: 45, yawMax: 135, node: 'oak_book_shelves', desc: 'Floor-to-ceiling shelving · high-frequency texture guard' },
      { yawMin: -135, yawMax: -45, node: 'arched_clerestory_windows', desc: 'Daylight window bays · ambient lighting anchor' },
      { yawMin: 135, yawMax: 180, node: 'reading_table_aisle', desc: 'Long wooden study tables · walkable floor plane' },
      { yawMin: -180, yawMax: -135, node: 'reading_table_aisle', desc: 'Long wooden study tables · walkable floor plane' },
    ],
  },
  oasis: {
    title: 'Desert oasis',
    index: '05',
    yaw: 0,
    alt: 'A desert oasis surrounded by dunes beneath an open sky.',
    regions: [
      { yawMin: -50, yawMax: 50, node: 'reflective_oasis_basin', desc: 'Still water mirror · sky-to-surface reflection check' },
      { yawMin: 50, yawMax: 140, node: 'palm_canopy_east', desc: 'Date palms & shade boundary · fine foliage occlusion' },
      { yawMin: -140, yawMax: -50, node: 'sunlit_dune_ridge', desc: 'Wind-sculpted sand slope · smooth geometry gradient' },
      { yawMin: 140, yawMax: 180, node: 'open_desert_horizon', desc: 'Wide twilight sky dome · far-field lighting' },
      { yawMin: -180, yawMax: -140, node: 'open_desert_horizon', desc: 'Wide twilight sky dome · far-field lighting' },
    ],
  },
};

const imagePath = id => `assets/${id}.png`;
const dialog = document.querySelector('#world-viewer');
let canvas = document.querySelector('#panorama');
const status = document.querySelector('#viewer-status');
const fallback = document.querySelector('#viewer-fallback');
const film = document.querySelector('#research-film');
const telemetryEl = document.querySelector('#viewer-telemetry');
const gazeNodeEl = document.querySelector('#viewer-gaze-node');
const gazeDescEl = document.querySelector('#viewer-gaze-desc');
const hudToggle = document.querySelector('#viewer-hud-toggle');
const gazeBar = document.querySelector('#viewer-gaze-bar');
const viewerReticle = document.querySelector('#viewer-reticle');

let viewer, opener, currentWorld, loadVersion = 0;
let createPanorama;
let hudEnabled = true;

// Playback is deliberate; stop it when the page or panorama takes over.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) film?.pause();
});
window.addEventListener('pagehide', () => film?.pause());

// Cover changes are deliberate with silky crossfade. No slideshow or background render loop.
const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
const switcher = document.querySelector('.scene-switcher');
const heroImg = document.querySelector('#hero-image');
const heroImgNext = document.querySelector('#hero-image-next');
let heroCrossfadeTimer = 0;

if (switcher) switcher.hidden = false;
document.querySelectorAll('[data-cover]').forEach(button => {
  button.addEventListener('click', () => {
    const id = button.dataset.cover;
    const world = worlds[id];
    const nextSrc = imagePath(id);
    if (heroImgNext && !prefersReducedMotion) {
      clearTimeout(heroCrossfadeTimer);
      heroImgNext.classList.remove('is-active');
      heroImgNext.src = nextSrc;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => heroImgNext.classList.add('is-active'));
      });
      heroCrossfadeTimer = window.setTimeout(() => {
        heroImg.src = nextSrc;
        heroImg.alt = world.alt;
        heroImgNext.classList.remove('is-active');
      }, 960);
    } else {
      heroImg.src = nextSrc;
      heroImg.alt = world.alt;
    }
    document.querySelector('#hero-title').textContent = world.title;
    document.querySelector('#hero-number').textContent = `World ${world.index} / 05`;
    const enter = document.querySelector('#hero-enter');
    enter.dataset.world = id;
    enter.href = nextSrc;
    document.querySelectorAll('[data-cover]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  });
});

// ================= CINEMATIC FILM PLAY CREST =================
const filmCrest = document.querySelector('#film-play-crest');
if (film && filmCrest) {
  const hideCrest = () => filmCrest.classList.add('is-hidden');
  const showCrest = () => { if (film.currentTime === 0 || film.ended) filmCrest.classList.remove('is-hidden'); };
  filmCrest.addEventListener('click', () => {
    hideCrest();
    film.play().catch(() => {});
  });
  film.addEventListener('play', hideCrest);
  film.addEventListener('ended', showCrest);
}

// ================= READING PROGRESS, FLOATING NAV & VISION PARALLAX =================
const scrollBar = document.querySelector('#scroll-progress');
const floatingNav = document.querySelector('#floating-nav');
const heroEl = document.querySelector('#top');
const visionImg = document.querySelector('.vision-image img');
const navSections = ['film', 'worlds', 'proof', 'state'].map(id => document.getElementById(id)).filter(Boolean);
let scrollTicking = false;

function onScrollUpdate() {
  scrollTicking = false;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  if (scrollBar) scrollBar.style.transform = `scaleX(${ratio.toFixed(4)})`;

  if (floatingNav && heroEl) {
    const pastHero = window.scrollY > heroEl.offsetHeight * 0.65;
    floatingNav.hidden = false;
    floatingNav.classList.toggle('is-visible', pastHero);
    let currentId = '';
    const marker = window.scrollY + window.innerHeight * 0.35;
    for (const sec of navSections) {
      if (sec.offsetTop <= marker) currentId = sec.id;
    }
    floatingNav.querySelectorAll('a[href^="#"]').forEach(a => {
      a.classList.toggle('is-current', a.getAttribute('href') === `#${currentId}`);
    });
  }

  if (visionImg && !prefersReducedMotion) {
    const rect = visionImg.parentElement.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      const offset = (progress - 0.5) * 44;
      visionImg.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.06)`;
    }
  }
}

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(onScrollUpdate);
  }
}, { passive: true });
onScrollUpdate();

// ================= POINTER-REACTIVE WORLD PORTAL SHEEN =================
document.querySelectorAll('.world-card').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
  }, { passive: true });
});

// ================= CHOREOGRAPHED SCROLL REVEAL & METRIC COUNT-UP =================
if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  const revealTargets = document.querySelectorAll(
    '.section-heading, .film-stage, .evidence-cell, .world-card, .proof-panel, .prompt-card, .state-stage, .vision-opening, .vision-chapters article, .research-state article, .invitation'
  );
  document.documentElement.classList.add('has-reveal');
  revealTargets.forEach((el, idx) => {
    el.setAttribute('data-reveal', '');
    if (el.matches('.evidence-cell, .world-card, .prompt-card, .vision-chapters article, .research-state article')) {
      el.style.setProperty('--d', `${(idx % 6) * 55}ms`);
    }
  });
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.01, rootMargin: '0px 0px -16px 0px' });
  revealTargets.forEach(el => revealObs.observe(el));

  // One-shot silky count-up for the 4 headline evidence metrics
  const strip = document.querySelector('.evidence-strip');
  if (strip) {
    const metricSpecs = [
      { prefix: '~', end: 100, decimals: 0, suffix: ' <span>s</span>' },
      { prefix: '<', end: 0.7, decimals: 1, suffix: ' <span>%</span>' },
      { prefix: '', end: 0.37, decimals: 2, suffix: ' <span>cm</span>' },
      { prefix: '', end: 573, decimals: 0, suffix: '' },
    ];
    const countObs = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      countObs.disconnect();
      const els = strip.querySelectorAll('.evidence-value');
      const t0 = performance.now();
      const dur = 880;
      const tick = now => {
        const p = Math.min(1, (now - t0) / dur);
        const ease = 1 - Math.pow(1 - p, 3);
        els.forEach((el, i) => {
          const m = metricSpecs[i];
          if (!m) return;
          const val = (m.end * ease).toFixed(m.decimals);
          el.innerHTML = `${m.prefix}${val}${m.suffix}`;
        });
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    countObs.observe(strip);
  }
}

// ================= INTERACTIVE SHARED WORLD-STATE WALKTHROUGH =================
const stateConfig = {
  gaze: {
    img: 'assets/bamboo.png',
    alt: 'Bamboo after rain shelter gaze-raycast check',
    eyebrow: '01 / GAZE-TO-SURFACE GROUNDING',
    heading: 'The guide sees the exact surface you point to.',
    copy: 'When rendering and conversation run on separate pipelines, the guide guesses from flat 2D crops and drifts off-surface (5.13 cm median error). Reading one typed 3D scene graph lets the guide raycast onto the same geometry you see and verify visibility before speaking.',
    modes: [
      {
        id: 'shared',
        label: 'Shared World State (0.37 cm)',
        badge: 'SHARED WORLD STATE · VERIFIED',
        metric: '0.37 cm median gaze error · 20/20 IDs',
        reticle: { left: '89%', top: '66%', anchored: true, tag: 'timber_shelter_01 · 0.37 cm' },
        log: `> visitor.gaze_raycast(yaw=+68.2°, pitch=-4.1°)
  world_state.hit   : node("timber_shelter_01")
  visibility_check  : PASSED (occluded=false)
  surface_error     : 0.37 cm median  [20/20 walk-and-gaze IDs]
  guide.response    : "That wooden shelter sits right beside the wet steps."`,
      },
      {
        id: 'separate',
        label: 'Separate Pipelines (5.13 cm drift)',
        badge: 'UNANCHORED PIPELINE · DRIFT',
        metric: '5.13 cm median gaze error',
        reticle: { left: '66%', top: '44%', anchored: false, tag: 'unanchored_guess · 5.13 cm drift' },
        log: `> visitor.gaze_raycast(yaw=+68.2°, pitch=-4.1°)
  separate_vlm_crop : ambiguous background bamboo (no shared depth graph)
  visibility_check  : SKIPPED
  surface_error     : 5.13 cm median  [gaze drifts off foreground edge]
  guide.response    : Guesses nearby stalks instead of the wooden shelter.`,
      },
    ],
  },
  edit: {
    img: 'assets/reading-room.png',
    alt: 'Quiet reading room local voice edit check',
    eyebrow: '02 / LOCALIZED VOICE EDITS & UNDO',
    heading: 'Change one object without smearing the room.',
    copy: 'Naive image-to-image regeneration leaks edits into untouched books, woodwork, and lighting. Sciescape bounds edits inside a typed scene-state commit with occlusion-aware background restoration—keeping 240/240 neighboring pixels intact and every change cleanly reversible.',
    modes: [
      {
        id: 'commit43',
        label: 'Apply Voice Edit (Commit #043)',
        badge: 'COMMIT #043 · 240/240 CLEAN NEIGHBORS',
        metric: '240/240 untouched pixels · reversible',
        patch: { left: '43%', top: '53%', width: '17%', height: '24%', clean: true, warm: true },
        log: `> visitor.speak("Warm the brass reading lamp on the center desk.")
  commit_id         : #043 (parent: #042)
  target_node       : node("emerald_lamp_03")
  neighbor_guard    : 240 / 240 untouched neighbor pixels verified
  background_restore: PASSED · instant rollback available via Undo`,
      },
      {
        id: 'commit42',
        label: 'Undo Commit (#043 → #042)',
        badge: 'COMMIT #042 · RESTORED EXACTLY',
        metric: 'Deterministic state rollback',
        patch: { left: '43%', top: '53%', width: '17%', height: '24%', clean: true, warm: false },
        log: `> world_state.checkout(commit=#042)
  reverted_node     : node("emerald_lamp_03") -> original emerald shade
  scene_hash        : byte-identical geometry & lighting restored
  automated_suite   : 573 / 573 tests passing solo`,
      },
      {
        id: 'smear',
        label: 'Unconstrained Pixel Edit (Baseline)',
        badge: 'UNCONSTRAINED BASELINE · NEIGHBOR DRIFT',
        metric: 'Surrounding shelves & lighting altered',
        patch: { left: '28%', top: '34%', width: '48%', height: '54%', clean: false, warm: true },
        log: `> baseline.regenerate_frame("Warm the brass reading lamp...")
  commit_id         : NONE (disposable pixels)
  neighbor_guard    : FAILED — bookshelf alignment & table grain drifted
  rollback          : UNAVAILABLE`,
      },
    ],
  },
  frontier: {
    img: 'assets/hut.png',
    alt: 'Alpine mountain hut doorway looking onto snow peak',
    eyebrow: '03 / FALSIFIABLE P1–P5 PROTOCOL & HONEST FRONTIER',
    heading: 'Honest about what still breaks—and how we test it.',
    copy: 'Single-view depth looks sharp from the front, but walking all the way behind an edited object opens geometric voids (2 of 21 early local dev cases passed full multi-view criteria). Our next 48–80 GB GPU runs freeze 21 unseen scenes and publish every failure alongside wins.',
    modes: [
      {
        id: 'protocol',
        label: 'Frozen 21-Scene Disproof Suite (P1–P5)',
        badge: 'ACTIVE 48–80 GB GPU FRONTIER',
        metric: '21 unseen scenes · 2 seeds · Apache-2.0',
        reticle: { left: '61%', top: '51%', anchored: true, tag: 'doorway_portal_01 · walk-behind check' },
        log: `> benchmark.status(suite="P1-P5_held_out")
  open_runner       : 23 / 23 Apache-2.0 resumable batch tests passing
  held_out_study    : 21 frozen prompts · 2 seeds · 240 voice-grounding runs
  strict_rule       : timeouts count as failures · negative results published
  live_gpu_demo     : huggingface.co/spaces/Navish/sciescape-world-benchmark`,
      },
      {
        id: 'baseline',
        label: 'Why 48–80 GB GPUs Matter Next',
        badge: 'HONEST LIMITATION LOGGED',
        metric: '2/21 early local dev baseline',
        reticle: { left: '34%', top: '60%', anchored: false, tag: 'walk_behind_occlusion · needs 48-80 GB' },
        log: `> frontier.open_problems()
  [1] 360° walk-behind geometry on edited objects (2/21 local dev pass)
  [2] Close-up lifelike conversational guide synced to scene state
  [3] Sub-second multi-view splat updates within browser WebGPU budgets
  next_step         : Click "Run Live GPU 3D Surface Lab" to inspect live depth`,
      },
    ],
  },
};

let activeStateTab = 'gaze';
const stateImg = document.querySelector('#state-img');
const stateVisual = document.querySelector('#state-visual');
const stateReticle = document.querySelector('#state-reticle');
const reticleTag = document.querySelector('#reticle-tag');
const stateEditPatch = document.querySelector('#state-edit-patch');
const stateVisualBadge = document.querySelector('#state-visual-badge');
const stateVisualMetric = document.querySelector('#state-visual-metric');
const stateStepEyebrow = document.querySelector('#state-step-eyebrow');
const stateStepHeading = document.querySelector('#state-step-heading');
const stateStepCopy = document.querySelector('#state-step-copy');
const stateControls = document.querySelector('#state-controls');
const stateLog = document.querySelector('#state-log');

function renderStateMode(tabKey, modeId) {
  const cfg = stateConfig[tabKey];
  const mode = cfg.modes.find(m => m.id === modeId) || cfg.modes[0];
  stateVisualBadge.textContent = mode.badge;
  stateVisualMetric.textContent = mode.metric;
  stateLog.textContent = mode.log;

  stateControls.querySelectorAll('.mode-pill').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.mode === mode.id));
  });

  stateVisual.classList.toggle('is-warm-edit', Boolean(mode.patch?.warm));
  stateVisual.classList.toggle('is-smear', Boolean(mode.patch && !mode.patch.clean));

  if (mode.reticle) {
    stateReticle.hidden = false;
    stateReticle.style.left = mode.reticle.left;
    stateReticle.style.top = mode.reticle.top;
    stateReticle.classList.toggle('is-anchored', mode.reticle.anchored);
    stateReticle.classList.toggle('is-drift', !mode.reticle.anchored);
    reticleTag.textContent = mode.reticle.tag;
  } else {
    stateReticle.hidden = true;
  }

  if (mode.patch) {
    stateEditPatch.hidden = false;
    stateEditPatch.style.left = mode.patch.left;
    stateEditPatch.style.top = mode.patch.top;
    stateEditPatch.style.width = mode.patch.width;
    stateEditPatch.style.height = mode.patch.height;
    stateEditPatch.classList.toggle('is-clean', mode.patch.clean);
    stateEditPatch.classList.toggle('is-smear', !mode.patch.clean);
  } else {
    stateEditPatch.hidden = true;
  }
}

function selectStateTab(tabKey) {
  activeStateTab = tabKey;
  const cfg = stateConfig[tabKey];
  document.querySelectorAll('[data-state-tab]').forEach(btn => {
    btn.setAttribute('aria-selected', String(btn.dataset.stateTab === tabKey));
  });
  stateImg.src = cfg.img;
  stateImg.alt = cfg.alt;
  stateStepEyebrow.textContent = cfg.eyebrow;
  stateStepHeading.textContent = cfg.heading;
  stateStepCopy.textContent = cfg.copy;

  stateControls.innerHTML = '';
  cfg.modes.forEach((m, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mode-pill';
    b.dataset.mode = m.id;
    b.setAttribute('aria-pressed', String(idx === 0));
    b.textContent = m.label;
    b.addEventListener('click', () => renderStateMode(tabKey, m.id));
    stateControls.appendChild(b);
  });
  renderStateMode(tabKey, cfg.modes[0].id);
}

if (stateControls) {
  document.querySelectorAll('[data-state-tab]').forEach(btn => {
    btn.addEventListener('click', () => selectStateTab(btn.dataset.stateTab));
  });
  selectStateTab('gaze');
}

// ================= INTERACTIVE 360° VIEWER + LIVE GAZE HUD =================
function formatSigned(num) {
  const r = Math.round(num);
  return `${r >= 0 ? '+' : '−'}${String(Math.abs(r)).padStart(2, '0')}°`;
}

function updateViewerHud(view) {
  if (!currentWorld || !worlds[currentWorld]) return;
  if (telemetryEl) {
    telemetryEl.textContent = `YAW ${formatSigned(view.yaw)} · PITCH ${formatSigned(view.pitch)} · FOV ${Math.round(view.fov)}°`;
  }
  const regions = worlds[currentWorld].regions || [];
  const match = regions.find(r => view.yaw >= r.yawMin && view.yaw <= r.yawMax) || regions[0];
  if (match && gazeNodeEl && gazeDescEl) {
    gazeNodeEl.textContent = `node: ${match.node}`;
    gazeDescEl.textContent = match.desc;
  }
}

function applyHudVisibility() {
  if (gazeBar) gazeBar.hidden = !hudEnabled;
  if (viewerReticle) viewerReticle.hidden = !hudEnabled;
  if (hudToggle) {
    hudToggle.setAttribute('aria-pressed', String(hudEnabled));
    hudToggle.textContent = hudEnabled ? 'Gaze HUD: On' : 'Gaze HUD: Off';
  }
}

if (hudToggle) {
  hudToggle.addEventListener('click', () => {
    hudEnabled = !hudEnabled;
    applyHudVisibility();
  });
}

function showFallback() {
  if (!dialog.open) return;
  dialog.classList.remove('ready');
  dialog.classList.add('fallback');
  status.textContent = 'The interactive view is unavailable. You can still enjoy the image or open the original below.';
  canvas.setAttribute('tabindex', '-1');
}

async function selectWorld(id) {
  const version = ++loadVersion;
  currentWorld = id;
  const world = worlds[id];
  dialog.classList.remove('ready', 'fallback');
  status.textContent = `Opening ${world.title.toLowerCase()}…`;
  document.querySelector('#viewer-title').textContent = world.title;
  document.querySelector('#viewer-original').href = imagePath(id);
  fallback.src = imagePath(id);
  fallback.alt = world.alt;
  canvas.setAttribute('aria-label', `${world.title}. Drag to look around; use arrow keys to turn, plus or minus to zoom, and Home to reset.`);
  canvas.setAttribute('tabindex', '0');
  document.querySelectorAll('[data-select]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.select === id)));
  applyHudVisibility();
  try {
    if (!createPanorama) ({ createPanorama } = await import('./panorama.js'));
    if (version !== loadVersion || !dialog.open) return;
    if (!viewer) viewer = createPanorama(canvas, { onError: showFallback, onViewChange: updateViewerHud });
    await viewer.load(imagePath(id), { yaw: world.yaw, pitch: 0, fov: 75 });
    if (version !== loadVersion || !dialog.open) return;
    viewer.resize();
    updateViewerHud(viewer.getView());
    dialog.classList.add('ready');
    status.textContent = '';

    // One-shot 3.4s serene arrival glide (+16 deg ease-out), cancels instantly on user drag/key
    if (!prefersReducedMotion) {
      const startYaw = world.yaw;
      const startT = performance.now();
      const glideDur = 3400;
      let cancelled = false;
      const stopGlide = () => { cancelled = true; };
      canvas.addEventListener('pointerdown', stopGlide, { once: true });
      canvas.addEventListener('keydown', stopGlide, { once: true });
      const stepGlide = now => {
        if (cancelled || version !== loadVersion || !dialog.open || !viewer) return;
        const p = Math.min(1, (now - startT) / glideDur);
        const ease = 1 - Math.pow(1 - p, 3);
        const cur = viewer.getView();
        viewer.setView({ yaw: startYaw + 16 * ease, pitch: cur.pitch, fov: cur.fov });
        if (p < 1) requestAnimationFrame(stepGlide);
      };
      requestAnimationFrame(stepGlide);
    }
  } catch {
    if (version === loadVersion) showFallback();
  }
}

if (dialog && typeof dialog.showModal === 'function') {
  document.querySelectorAll('[data-world]').forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    film?.pause();
    document.body.classList.add('viewer-open');
    dialog.showModal();
    selectWorld(link.dataset.world);
  }));
  document.querySelector('#viewer-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    ++loadVersion;
    viewer?.destroy();
    viewer = null;
    const freshCanvas = canvas.cloneNode(false);
    canvas.replaceWith(freshCanvas);
    canvas = freshCanvas;
    dialog.classList.remove('ready', 'fallback');
    fallback.removeAttribute('src');
    document.body.classList.remove('viewer-open');
    opener?.focus({ preventScroll: true });
  });
  document.querySelectorAll('[data-select]').forEach(button => button.addEventListener('click', () => selectWorld(button.dataset.select)));
  document.querySelectorAll('[data-look]').forEach(button => button.addEventListener('click', () => {
    if (!viewer || !dialog.classList.contains('ready')) return;
    const view = viewer.getView();
    switch (button.dataset.look) {
      case 'left': view.yaw -= 18; break;
      case 'right': view.yaw += 18; break;
      case 'up': view.pitch += 12; break;
      case 'down': view.pitch -= 12; break;
      case 'in': view.fov -= 8; break;
      case 'out': view.fov += 8; break;
      case 'reset': Object.assign(view, { yaw: worlds[currentWorld].yaw, pitch: 0, fov: 75 }); break;
    }
    viewer.setView(view);
  }));
}

// ================= NOV 28 VERIFIABLE PROOF LAB (#proof) =================
const fallbackNov28 = {
  heldout_cold_generation: {
    clock_scope: 'One VM from literal request to first observed stereo frame, qualified by the first walk. Preinstalled weights and fresh model processes.',
    cases: [
      {
        id: 'request-1', title: 'Monastery cloister', status: 'pass', footprint_state: 'supported-footprint',
        prompt: 'A sunny monastery cloister with stone arches and a well in the middle.',
        prompt_sha256: '981551c1868790204edfcbd2d7b5ff9848d78b26d03399416484756fe9afb23b',
        first_walkable_seconds: 108.33, rgbd_ready_seconds: 84.99, long_visit_seconds: 617.23,
        stages_seconds: { text_to_picture: 14.084, panorama: 57.901, rgbd_depth_fusion: 10.927, floor_support_gate: 2.923, browser_load_and_first_walk: 22.5 },
        clear_floor_rectangle_m: { width: 3.2, depth: 10.6, area_m2: 33.92 },
        depth_fit_disagreement: 0.0193,
        master_image: { sha256: '35349a6f128d', generator: 'black-forest-labs/FLUX.2-klein-4B' },
      },
      {
        id: 'request-2', title: 'Japanese temple garden', status: 'pass', footprint_state: 'supported-footprint',
        prompt: 'A Japanese temple garden with raked gravel and old pine trees.',
        prompt_sha256: '9253fe2bdd504159fb97e2f5bdf91ef9cd1bd858a04d013b99a0a4971e5438dc',
        first_walkable_seconds: 100.18, rgbd_ready_seconds: 83.05, long_visit_seconds: 613.69,
        stages_seconds: { text_to_picture: 13.083, panorama: 57.272, rgbd_depth_fusion: 10.229, floor_support_gate: 2.892, browser_load_and_first_walk: 16.7 },
        clear_floor_rectangle_m: { width: 5.4, depth: 10.4, area_m2: 56.16 },
        depth_fit_disagreement: 0.0258,
        master_image: { sha256: 'f154a926051e', generator: 'black-forest-labs/FLUX.2-klein-4B' },
      },
      {
        id: 'request-3', title: 'Mediterranean town square', status: 'pass', footprint_state: 'supported-footprint',
        prompt: 'A small Mediterranean town square with pastel houses and a fountain.',
        prompt_sha256: '456afacb440ff8b32251f2ef893df57548e0f2144930ae591568ad384b65fb5c',
        first_walkable_seconds: 101.18, rgbd_ready_seconds: 83.81, long_visit_seconds: 614.15,
        stages_seconds: { text_to_picture: 13.159, panorama: 57.497, rgbd_depth_fusion: 10.664, floor_support_gate: 2.717, browser_load_and_first_walk: 17.14 },
        clear_floor_rectangle_m: { width: 4.6, depth: 9.4, area_m2: 43.24 },
        depth_fit_disagreement: 0.0209,
        master_image: { sha256: '47b3d7b549f2', generator: 'black-forest-labs/FLUX.2-klein-4B' },
      },
      {
        id: 'request-4', title: 'Tropical glasshouse', status: 'fail', footprint_state: 'nonplanar-footprint',
        prompt: 'A large glasshouse full of tropical plants with a tiled floor.',
        prompt_sha256: '959deacb10f71c682fdb107293af62b48d57bf07605cac1fad538fdcd158bebe',
        first_walkable_seconds: null, rgbd_ready_seconds: 83.93, long_visit_seconds: null,
        stages_seconds: { text_to_picture: 13.088, panorama: 57.903, rgbd_depth_fusion: 10.477, floor_support_gate: 2.706, browser_load_and_first_walk: null },
        clear_floor_rectangle_m: { width: 2.0, depth: 14.4, area_m2: 28.8 },
        depth_fit_disagreement: 0.0431,
        failure_reason: 'Narrow 2.0 m tiled walkway bounded by overhanging potted tropical foliage; automated floor-support check rejected the non-planar surface rather than fabricating a walkable 3.4 × 5.6 m room.',
        master_image: { sha256: '7fd04d0974af', generator: 'black-forest-labs/FLUX.2-klein-4B' },
      },
      {
        id: 'request-5', title: 'University library hall', status: 'fail', footprint_state: 'obstructed-footprint',
        prompt: 'An old university library hall with tall wooden bookcases.',
        prompt_sha256: '0f252369c39fb57f61f68a63c401bb38c4e43c9d9fd12352c4b41bd850c57fb1',
        first_walkable_seconds: null, rgbd_ready_seconds: 84.15, long_visit_seconds: null,
        stages_seconds: { text_to_picture: 13.2, panorama: 57.7, rgbd_depth_fusion: 10.799, floor_support_gate: 2.62, browser_load_and_first_walk: null },
        clear_floor_rectangle_m: { width: 2.6, depth: 13.8, area_m2: 35.88 },
        depth_fit_disagreement: 0.0294,
        failure_reason: 'Narrow 2.6 m aisle boxed in by tall wooden bookcases on both sides; stepping ±2 m sideways intersects solid shelving, so the automated floor gate rejected the obstructed footprint.',
        master_image: { sha256: 'bfec4b92be93', generator: 'black-forest-labs/FLUX.2-klein-4B' },
      },
      {
        id: 'request-6', title: 'Alpine farmyard', status: 'pass', footprint_state: 'supported-footprint',
        prompt: 'An Alpine farmyard with a wooden barn and a stone water trough.',
        prompt_sha256: '48ea38b2798867019d2063e5c7c777e208b8d094417f70b84e8e38fb6d1564a1',
        first_walkable_seconds: 100.23, rgbd_ready_seconds: 82.95, long_visit_seconds: 613.88,
        stages_seconds: { text_to_picture: 13.228, panorama: 57.284, rgbd_depth_fusion: 10.091, floor_support_gate: 2.848, browser_load_and_first_walk: 16.78 },
        clear_floor_rectangle_m: { width: 10.2, depth: 7.2, area_m2: 73.44 },
        depth_fit_disagreement: 0.0177,
        master_image: { sha256: '423b125ef1be', generator: 'black-forest-labs/FLUX.2-klein-4B' },
      },
    ],
  },
  outdoor_disocclusion_fill: {
    views: [
      { view: 'Left 2 m / 180°', pixels: 112896, before_uncovered_pixels: 6726, before_uncovered_pct: 5.958, after_uncovered_pixels: 669, after_uncovered_pct: 0.593, reduction_pct: 90.1, primary_pixels_changed: 0 },
      { view: 'Behind 2 m / 180°', pixels: 112896, before_uncovered_pixels: 4843, before_uncovered_pct: 4.29, after_uncovered_pixels: 768, after_uncovered_pct: 0.68, reduction_pct: 84.1, primary_pixels_changed: 0 },
      { view: 'Right 2 m / 000°', pixels: 112896, before_uncovered_pixels: 3827, before_uncovered_pct: 3.39, after_uncovered_pixels: 266, after_uncovered_pct: 0.236, reduction_pct: 93.0, primary_pixels_changed: 0 },
      { view: 'Ahead 2 m / 180°', pixels: 112896, before_uncovered_pixels: 2889, before_uncovered_pct: 2.559, after_uncovered_pixels: 15, after_uncovered_pct: 0.013, reduction_pct: 99.5, primary_pixels_changed: 0 },
      { view: 'Right 2 m / 180°', pixels: 112896, before_uncovered_pixels: 2665, before_uncovered_pct: 2.361, after_uncovered_pixels: 273, after_uncovered_pct: 0.242, reduction_pct: 89.8, primary_pixels_changed: 0 },
      { view: 'Behind 2 m / 000°', pixels: 112896, before_uncovered_pixels: 2493, before_uncovered_pct: 2.208, after_uncovered_pixels: 304, after_uncovered_pct: 0.269, reduction_pct: 87.8, primary_pixels_changed: 0 },
      { view: 'Ahead 2 m / 000°', pixels: 112896, before_uncovered_pixels: 2358, before_uncovered_pct: 2.089, after_uncovered_pixels: 3, after_uncovered_pct: 0.003, reduction_pct: 99.9, primary_pixels_changed: 0 },
      { view: 'Left 2 m / 000°', pixels: 112896, before_uncovered_pixels: 1449, before_uncovered_pct: 1.283, after_uncovered_pixels: 84, after_uncovered_pct: 0.074, reduction_pct: 94.2, primary_pixels_changed: 0 },
    ],
  },
};

function initProofLab(data) {
  const promptGrid = document.querySelector('#proof-prompt-grid');
  const detailBox = document.querySelector('#proof-prompt-detail');
  const detailEyebrow = document.querySelector('#detail-eyebrow');
  const detailTitle = document.querySelector('#detail-title');
  const detailPill = document.querySelector('#detail-pill');
  const detailNote = document.querySelector('#detail-note');
  const detailLog = document.querySelector('#detail-log');

  if (promptGrid && detailBox) {
    const cases = data.heldout_cold_generation.cases;
    const byId = Object.fromEntries(cases.map(c => [c.id, c]));
    let activeCase = cases[0];
    const copyShaBtn = document.querySelector('#copy-sha-btn');

    const renderPromptDetail = id => {
      const c = byId[id] || cases[0];
      activeCase = c;
      const isFail = c.status === 'fail';
      detailBox.classList.toggle('is-fail', isFail);
      promptGrid.querySelectorAll('.prompt-card').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.promptId === c.id));
      });
      detailEyebrow.textContent = `${c.id.toUpperCase()} · ${c.footprint_state.toUpperCase()} · DERIVED CACHE HITS: 0`;
      detailTitle.textContent = isFail
        ? `${c.title} — stopped cleanly at floor-support gate (${c.footprint_state})`
        : `${c.title} — ${c.first_walkable_seconds.toFixed(2)} s cold to first walkable stereo frame`;
      detailPill.textContent = isFail
        ? `No visit launched · RGB-D finished in ${c.rgbd_ready_seconds.toFixed(1)} s`
        : `10-min emulated WebXR visit: ${c.long_visit_seconds.toFixed(1)} s ✓`;
      detailNote.textContent = isFail
        ? c.failure_reason
        : `Clock scope: ${data.heldout_cold_generation.clock_scope} Thumbnail above is the Apache-2.0 FLUX.2-klein-4B first-picture output from stage 1.`;

      const s = c.stages_seconds;
      const r = c.clear_floor_rectangle_m;
      const lines = [
        `prompt                   : "${c.prompt}"`,
        `stage_01_text_to_picture : ${s.text_to_picture.toFixed(3).padStart(7)} s  (${c.master_image.generator}, Apache-2.0, seed 20261124)`,
        `stage_02_panorama        : ${s.panorama.toFixed(3).padStart(7)} s  (1920 x 960 360-deg surround)`,
        `stage_03_rgbd_fusion     : ${s.rgbd_depth_fusion.toFixed(3).padStart(7)} s  (24-view MoGe-ViT-L depth fit, disagreement ${c.depth_fit_disagreement})`,
        `stage_04_floor_gate      : ${s.floor_support_gate.toFixed(3).padStart(7)} s  (${c.footprint_state} · clear rect ${r.width} x ${r.depth} m = ${r.area_m2} m2)`,
      ];
      if (!isFail) {
        lines.push(`first_walkable_stereo    : ${c.first_walkable_seconds.toFixed(3).padStart(7)} s  (includes browser load + verified first thumbstick walk)`);
      } else {
        lines.push(`visit_gate_verdict       : STOPPED  (required 3.4 x 5.6 m clear room; refused to fake walkable floor)`);
      }
      lines.push(`prompt_sha256            : ${c.prompt_sha256}`);
      lines.push(`master_jpg_sha256        : ${c.master_image.sha256}`);
      detailLog.textContent = lines.join('\n');
      if (copyShaBtn) copyShaBtn.textContent = 'Copy SHA-256';
    };

    if (copyShaBtn) {
      copyShaBtn.addEventListener('click', async () => {
        const snippet = `${activeCase.id} | prompt_sha256=${activeCase.prompt_sha256} | master_jpg_sha256=${activeCase.master_image.sha256}`;
        try {
          await navigator.clipboard.writeText(snippet);
          copyShaBtn.textContent = 'Copied SHA-256 ✓';
          window.setTimeout(() => { copyShaBtn.textContent = 'Copy SHA-256'; }, 2000);
        } catch {
          copyShaBtn.textContent = activeCase.master_image.sha256.slice(0, 12);
        }
      });
    }

    promptGrid.querySelectorAll('.prompt-card').forEach(btn => {
      btn.addEventListener('click', () => renderPromptDetail(btn.dataset.promptId));
    });

    document.querySelectorAll('[data-prompt-filter]').forEach(filterBtn => {
      filterBtn.addEventListener('click', () => {
        const mode = filterBtn.dataset.promptFilter;
        document.querySelectorAll('[data-prompt-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === filterBtn)));
        let firstVisible = null;
        promptGrid.querySelectorAll('.prompt-card').forEach(card => {
          const show = mode === 'all' || card.dataset.status === mode;
          card.hidden = !show;
          if (show && !firstVisible) firstVisible = card.dataset.promptId;
        });
        if (firstVisible) renderPromptDetail(firstVisible);
      });
    });

    renderPromptDetail('request-1');
  }

  // Module 2: Interactive ±2m Tear-Fill Comparator
  const tearRows = document.querySelectorAll('.tear-row');
  const rigNodes = document.querySelectorAll('.rig-node');
  const auditView = document.querySelector('#tear-audit-view');
  const auditBefore = document.querySelector('#tear-audit-before');
  const auditBeforePx = document.querySelector('#tear-audit-before-px');
  const auditAfter = document.querySelector('#tear-audit-after');
  const auditAfterPx = document.querySelector('#tear-audit-after-px');
  const auditChanged = document.querySelector('#tear-audit-changed');
  const auditReduction = document.querySelector('#tear-audit-reduction');

  if (tearRows.length && auditView) {
    const viewMap = Object.fromEntries(data.outdoor_disocclusion_fill.views.map(v => [v.view, v]));
    const selectTearView = name => {
      const v = viewMap[name];
      if (!v) return;
      const tag = name === 'Left 2 m / 180°' ? ' (WORST PRE-FILL)' : name === 'Behind 2 m / 180°' ? ' (MAX POST-FILL <0.7%)' : '';
      auditView.textContent = `SELECTED CAMERA · ${name.toUpperCase()}${tag}`;
      auditBefore.textContent = `${v.before_uncovered_pct.toFixed(3)}%`;
      auditBeforePx.textContent = `${v.before_uncovered_pixels.toLocaleString()} / ${v.pixels.toLocaleString()} px`;
      auditAfter.textContent = `${v.after_uncovered_pct.toFixed(3)}%`;
      auditAfterPx.textContent = `${v.after_uncovered_pixels.toLocaleString()} / ${v.pixels.toLocaleString()} px`;
      auditChanged.textContent = `${v.primary_pixels_changed} px`;
      auditReduction.textContent = `${v.reduction_pct.toFixed(1)}% tears closed`;

      tearRows.forEach(row => row.classList.toggle('is-active', row.dataset.view === name));
      const stationPrefix = name.split(' ')[0];
      rigNodes.forEach(node => {
        node.classList.toggle('is-selected', node.dataset.rigView.startsWith(stationPrefix));
      });
    };

    tearRows.forEach(row => row.addEventListener('click', () => selectTearView(row.dataset.view)));
    rigNodes.forEach(node => {
      node.addEventListener('click', () => selectTearView(node.dataset.rigView));
      node.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectTearView(node.dataset.rigView);
        }
      });
    });
    selectTearView('Left 2 m / 180°');

    // Interactive "Replay 11.5 s Fill Sweep" animation
    const sweepBtn = document.querySelector('#tear-sweep-btn');
    const sweepReadout = document.querySelector('#tear-sweep-readout');
    if (sweepBtn && sweepReadout) {
      let sweeping = false;
      sweepBtn.addEventListener('click', () => {
        if (sweeping) return;
        sweeping = true;
        const rows = [...tearRows];
        const origAfterWidths = rows.map(r => r.querySelector('.track-after').style.width);
        const beforeWidths = rows.map(r => r.querySelector('.track-before').style.width);
        sweepReadout.hidden = false;
        sweepReadout.innerHTML = 'Primary panorama only: <strong>27,250 uncovered px</strong> (worst view 5.96%) — starting 11.54 s additive Big-LaMa + MoGe fill…';

        // Jump after-bars to match before-bars, then contract smoothly to final <0.7% widths
        rows.forEach((r, i) => {
          const aft = r.querySelector('.track-after');
          aft.style.transition = 'none';
          aft.style.width = beforeWidths[i];
        });
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            rows.forEach((r, i) => {
              const aft = r.querySelector('.track-after');
              aft.style.transition = 'width 1.45s cubic-bezier(.22,1,.36,1)';
              aft.style.width = origAfterWidths[i];
            });
            const t0 = performance.now();
            const dur = 1450;
            const tick = now => {
              const p = Math.min(1, (now - t0) / dur);
              const ease = 1 - Math.pow(1 - p, 3);
              const px = Math.round(27250 - (27250 - 2382) * ease);
              const worst = (5.958 - (5.958 - 0.680) * ease).toFixed(2);
              const pctClosed = (91.3 * ease).toFixed(1);
              sweepReadout.innerHTML = `Fill sweep: <strong>${px.toLocaleString()} px</strong> remaining · all-20 max <strong>${worst}%</strong> · <strong>−${pctClosed}%</strong> tears closed · <strong>0</strong> primary px altered`;
              if (p < 1) {
                requestAnimationFrame(tick);
              } else {
                sweeping = false;
              }
            };
            requestAnimationFrame(tick);
          });
        });
      });
    }
  }
}

if (document.querySelector('#proof')) {
  fetch('evidence/w2w-nov28.json')
    .then(r => (r.ok ? r.json() : fallbackNov28))
    .then(initProofLab)
    .catch(() => initProofLab(fallbackNov28));
}
