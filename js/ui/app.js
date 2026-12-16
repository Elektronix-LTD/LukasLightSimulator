/**
 * app.js — kontroler aplikacji: scena, widok, interakcja, panele, worker.
 */

import { Scene, PRESETS, buildPreset, planeWaveSource, beamSource, newId } from './scene.js';
import { FieldView } from '../render/fieldview.js';
import { COLORMAPS, buildLUT } from '../render/colormaps.js';
import { Chart, fft, setChartTheme } from '../render/chart.js';
import { buildGridMaterialMap, buildMaterialPatch } from '../physics/grid.js';
import { preflight, memory2D, recommendGrid } from '../physics/estimator.js';
import { CODATA, freqFromLambda, photonEnergyEv, bandName, isVisible, formatLength } from '../core/constants.js';
import { wavelengthToRGB, srgbEncode, SOURCE_PRESETS, presetSpectrum } from '../core/spectrum.js';
import { MAT_BY_ID, MATERIALS, MATERIAL_OPACITY, MATERIAL_THERMAL, nk, polesOf } from '../materials/library.js';
import { validateExpr, EXPR_EXAMPLES } from '../core/expr.js';
import { POL_PRESETS, jonesFrom, stokes, ellipseFromStokes, poincarePoint } from '../physics/polarization.js';
import { contains, bounds, equivalentRadius } from '../physics/geometry.js';
import { initHelp } from './help.js';
import { renderMarkdown } from './markdown.js';
import { THEMES, THEME_ORDER, SKIN as _skin, applyTheme, savedTheme } from './themes.js';
import { LANGS, lang as curLang, setLang, savedLang, startI18n, tr } from '../core/i18n.js';
import { APP_NAME, APP_VERSION, APP_TITLE } from '../core/version.js';
import { makeCylinderCloak, makeCarpetCloak, cloakWarnings } from '../physics/transformoptics.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

let updateVersion = null;   // nowsza wersja wykryta na serwerze (version.json)

/** Kolory rysowania — aktualizowane przez applyTheme() (patrz themes.js). */
let SKIN = { ..._skin };
/** hex -> rgba() (kolory z themes.js są zawsze heksami) */
const fText = () => SKIN.fText || SKIN.dim;
const fAcc = () => SKIN.fAccent || SKIN.accent;
const fInfo = () => SKIN.fInfo || SKIN.info;

const rgbaOf = (hex, a) => {
  const h = hex.replace('#', '');
  const hh = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(hh, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

// ---------------------------------------------------------------- stan
const state = {
  scene: buildPreset('young', 550e-9),
  view: { cx: 0, cy: 0, scale: 1 },
  tool: 'select',
  selection: null,
  hover: null,
  drag: null,
  playing: false,
  busy: false,
  measuring: 0,   // licznik pomiarow (runSteady/runAB) — dopoki >0, frame NIE zdejmuje blokady
  frame: null,
  grid: null,
  mats: null,
  dftCount: 0,
  settings: {
    cellsPerLambda: 20, pml: 12, precision: 'f32', useDispersion: true,
    colormap: 'darkdiv', scaleMode: 'lin', viewKind: 'Ez', speed: 1,
    dftComp: 'Ez', autoRange: true, vmin: -1, vmax: 1,
    spectral: false, spectralN: 6, spectralSpread: 0.12, specKey: 'sun',
  },
  probeData: null,
  heat: null,
  heatHist: {},
  stats: { steps: 0, t: 0, ms: 0, frames: 0, fps: 0, lastT: 0 },
  frameCount: 0,
  metrics: null,
  abResult: null,
  multi: { sum: null, maps: [], plan: [], running: false, done: 0, elapsed: 0 },
  keys: new Set(),
  userActed: false,   // czy użytkownik już wcisnął Start/krok (blokuje autostart)
  savedSnapshot: null, // JSON sceny w chwili ostatniego zapisu/wczytania (do wykrywania zmian)
  dimHits: [],      // klikalne etykiety wymiarów (px ekranu)
  hoverDim: null,
  hoverHandle: null,
  hoverRot: false,
  rotHandle: null,
};

let field, worker, ov, ctx, glc;
let waiters = [];

// ---------------------------------------------------------------- start
// ---------------------------------------------------------------- aktualizacje
// Na telefonie nie ma Ctrl+F5. Sprawdzamy version.json (bez cache) i pokazujemy
// przycisk "Aktualizuj (wersja)" obok numeru wersji w nagłówku.
function isVersionNewer(remote, local) {
  const a = String(remote).split('.').map((x) => parseInt(x, 10) || 0);
  const b = String(local).split('.').map((x) => parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] || 0, y = b[i] || 0;
    if (x !== y) return x > y;
  }
  return false;
}

/** Wstawia przycisk także do starego HTML (gdy nowy app.js wczyta się z
 *  zcache'owanym szablonem) — wtedy nie polegamy na nowym markupie. */
function ensureUpdateButton() {
  let btn = document.getElementById('btnUpdate');
  if (btn) return btn;
  btn = document.createElement('button');
  btn.id = 'btnUpdate';
  btn.type = 'button';
  btn.className = 'updateBtn hidden';
  btn.style.cssText = 'display:none;border:1px solid var(--accentSoft,#777);border-radius:999px;' +
    'background:var(--accent,#e55);color:#1c0f05;font:600 10px/1.36 inherit;padding:2px 8px;' +
    'margin-left:8px;cursor:pointer;';
  const t = document.getElementById('appTitle');
  if (t && t.parentElement) t.parentElement.insertBefore(btn, t.nextSibling);
  else return null;
  return btn;
}

function refreshUpdateButton() {
  const btn = ensureUpdateButton();
  if (!btn) return;
  if (!updateVersion) {
    btn.classList.add('hidden');
    btn.style.display = 'none';
    btn.textContent = tr('Aktualizuj');
    return;
  }
  btn.classList.remove('hidden');
  btn.style.display = 'inline-flex';
  btn.disabled = false;
  btn.textContent = `${tr('Aktualizuj')} (${updateVersion})`;
  btn.title = `${tr('Aktualizuj')} ${APP_VERSION} → ${updateVersion}`;
}

async function checkForUpdate() {
  try {
    const res = await fetch(`version.json?ts=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const j = await res.json();
    if (j && j.version && isVersionNewer(j.version, APP_VERSION)) updateVersion = String(j.version);
    else updateVersion = null;
    refreshUpdateButton();
  } catch { /* offline / brak pliku — zostaw bez zmian */ }
}

/** Twarde odświeżenie: czyści Cache Storage, wymusza świeże pliki i omija cache HTML. */
async function hardUpdate() {
  const btn = document.getElementById('btnUpdate');
  if (btn) { btn.disabled = true; btn.textContent = tr('Aktualizuję…'); }
  try {
    if (typeof caches !== 'undefined' && caches.keys) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    // podgrzej świeże kopie głównych plików (cache:'reload' pomija cache HTTP)
    const base = document.baseURI;
    const prefetch = Promise.allSettled([
      fetch(new URL('index.html', base), { cache: 'reload' }),
      fetch(new URL('js/ui/app.js', base), { cache: 'reload' }),
      fetch(new URL('css/app.css', base), { cache: 'reload' }),
      fetch(new URL('version.json', base), { cache: 'reload' }),
    ]);
    // Nie blokuj przeładowania, jeśli sieć zawiesi się na pobieraniu.
    await Promise.race([prefetch, new Promise((r) => setTimeout(r, 2500))]);
  } catch { /* i tak spróbujemy przeładowania */ }
  const u = new URL(location.href);
  u.searchParams.set('v', String(Date.now()));
  location.replace(u.toString());
}

function initUpdateCheck() {
  const btn = ensureUpdateButton();
  if (btn) btn.onclick = hardUpdate;
  refreshUpdateButton();
  checkForUpdate();
  setInterval(checkForUpdate, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForUpdate(); });
  window.addEventListener('online', checkForUpdate);
}

function init() {
  ov = $('#ov'); ctx = ov.getContext('2d');
  glc = $('#gl');
  field = new FieldView(glc, document.createElement('canvas'));
  field.setColormap(state.settings.colormap);   // inaczej startuje z viridis, a legenda pokazuje darkdiv

  const sel = $('#cmap');
  for (const c of COLORMAPS) { const o = document.createElement('option'); o.value = c; o.textContent = c; sel.appendChild(o); }
  sel.value = state.settings.colormap;
  sel.onchange = () => { state.settings.colormap = sel.value; field.setColormap(sel.value); drawLegend(); };

  $('#viewKind').onchange = (e) => {
    state.settings.viewKind = e.target.value;
    if (e.target.value === 'multiRGB') {
      drawLegend();
      if (state.multi.rgb) renderMultiRGB();
      else startColorMode();
      return;
    }
    const signed = ['Ez','Hx','Hy','Ex','Ey','Hz','phase','scattered'].includes(e.target.value);
    state.settings.colormap = signed ? 'darkdiv' : 'ember';
    $('#cmap').value = state.settings.colormap; field.setColormap(state.settings.colormap);
    drawLegend();
  };
  $('#scaleMode').onchange = (e) => { state.settings.scaleMode = e.target.value; drawLegend(); };

  // Debounce: wpisanie "880" nie może przebudowywać siatki po "8" i "88"
  // (dla małej λ wychodziły dziesiątki tysięcy komórek i przeglądarka zamarzała).
  $('#lambda').oninput = () => scheduleLambda();
  $('#lambdaUnit').onchange = () => scheduleLambda();

  $('#btnPlay').onclick = () => { stopPlayHint(); togglePlay(); };
  $('#btnStep').onclick = () => { stopPlayHint(); stepOnce(); };
  $('#btnReset').onclick = () => resetSim();
  $('#speed').oninput = (e) => { state.settings.speed = +e.target.value; $('#speedVal').textContent = e.target.value; };
  $('#btnPng').onclick = exportPNG;
  $('#btnSave').onclick = saveProject;
  $('#btnLoad').onclick = () => $('#fileInput').click();
  $('#fileInput').onchange = loadProject;
  $('#btnHelp').onclick = () => openHelp();
  $('#aboutLink').onclick = () => showModal(aboutHTML());
  $('#btnInfo').onclick = () => showModal(aboutHTML());
  $('#btnAbout').onclick = () => showModal(aboutHTML());
  $('#btnAB').onclick = () => runAB();

  for (const t of $$('#toolbar .tool[data-tool]')) {
    t.onclick = () => setTool(t.dataset.tool);
  }
  $('#btnAdd').onclick = (e) => { e.stopPropagation(); $('#addMenu').classList.toggle('hidden'); };
  for (const it of $$('#addMenu .menuItem')) it.onclick = () => { addByKind(it.dataset.add); $('#addMenu').classList.add('hidden'); };
  buildOpenMenu();
  // "Detektory": sonda pola + ekran obserwacyjny pod jedna ikona (menu na hover)
  $('#btnDet').onclick = (e) => { e.stopPropagation(); $('#detWrap').classList.toggle('pinned'); };
  for (const it of $$('#detMenu .menuItem')) {
    it.onclick = () => { setTool(it.dataset.tool); $('#detWrap').classList.remove('pinned'); };
  }
  document.addEventListener('click', () => {
    $('#addMenu').classList.add('hidden');
    // menu wyboru obiektu zamykamy dopiero po chwili — inaczej ten sam klik,
    // który je otworzył (mouseup->click), gasiłby je natychmiast
    if (performance.now() - (state.pickMenuAt || 0) > 250) $('#ctxMenu').classList.add('hidden');
    $('#openMenuWrap')?.classList.remove('pinned'); $('#detWrap')?.classList.remove('pinned');
  });

  for (const b of $$('#tabs button')) b.onclick = () => { $$('#tabs button').forEach((x) => x.classList.toggle('active', x === b)); renderPanel(); };

  initUpdateCheck();

  document.title = `${APP_TITLE} — FDTD / Maxwell`;
  {
    const t = document.getElementById('appTitle');
    if (t) t.innerHTML = `${APP_NAME} <span class="ver">(${APP_VERSION})</span>`;
    const v = document.getElementById('appVer');
    if (v) v.textContent = `(${APP_VERSION})`;
  }
  initHelp();
  $('#btnNew').onclick = newSimulation;
  $('#btnLogo').onclick = () => newSimulation();
  $('#btnLogo').onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); newSimulation(); } };
  setupThemeMenu();
  setupLangMenu();
  setupWorker();
  setupMouse();
  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', (e) => state.keys.delete(e.key.toLowerCase()));

  onResize();
  fitView();
  onResize();
  const boot = rebuild();
  renderPanel();
  updateLambdaInfo();
  startPlayHint();
  startI18n();          // tłumaczenia interfejsu (7 języków, menu globusa)
  requestAnimationFrame(loop);
  setInterval(() => { if (state.playing && !state.busy) refreshProbes(); }, 700);

  // Autostart: po otwarciu strony symulacja od razu rusza (zachęta dla nowych).
  // Czekamy na zakończenie 'build', żeby nie wysyłać kroków przed solverem.
  boot.then(() => {
    markSaved();          // scena startowa jest punktem odniesienia dla 'niezapisane zmiany'
    setTimeout(() => {
      if (state.userActed || state.playing || state.busy || state.measuring) return;
      state.playing = true;
      $('#btnPlay').textContent = '❚❚';
      $('#btnPlay').classList.remove('attention');   // nie pulsuj, skoro już działa
      $('#btnPlay').title = 'Pauza (spacja)';
      clearTimeout(playHintTimer);
      hud('Symulacja startuje automatycznie — spacja zatrzymuje. Wczytaj inną scenę z ikony folderu.', 'info');
    }, 350);
  });
}

// ---------------------------------------------------------------- szaty graficzne
/** Nakłada szatę: zmienne CSS + kolory płótna; opcjonalnie komunikat. */
function useTheme(key, quiet = false) {
  const k = applyTheme(key);
  SKIN = { ...THEMES[k].canvas };
  drawLegend();
  drawOverlay();
  if (!quiet) hud(`Szata: ${THEMES[k].label}.`, 'info');
  return k;
}

/** Menu języków: 7 wariantów, zapamiętanie wyboru, natychmiastowa zmiana UI. */
function setupLangMenu() {
  const menu = $('#langMenu');
  const btn = $('#btnLang');
  if (!menu || !btn) return;
  menu.innerHTML = LANGS.map((l) => `<div class="menuItem langItem" data-lang="${l.id}">
      <span class="lbl">${l.label}</span><span class="code">${l.code}</span></div>`).join('');
  const mark = () => {
    const now = curLang();
    for (const it of menu.querySelectorAll('.langItem')) it.classList.toggle('on', it.dataset.lang === now);
  };
  for (const it of menu.querySelectorAll('.langItem')) {
    it.onclick = (e) => {
      e.stopPropagation();
      setLang(it.dataset.lang, { onChange: () => { renderPanel(); drawOverlay(); updateFpsBadge(); refreshUpdateButton();
        // jeśli pomoc jest otwarta, przeładuj README w nowym języku
        if (document.querySelector('#modalBody .md')) openHelp(); } });
      mark();
      menu.classList.add('hidden');
    };
  }
  btn.onclick = (e) => { e.stopPropagation(); menu.classList.toggle('hidden'); };
  menu.classList.add('hidden');
  setLang(savedLang(), { persist: false, onChange: () => {} });
  mark();
}

function setupThemeMenu() {
  const menu = $('#themeMenu');
  const btn = $('#btnTheme');
  if (!menu || !btn) return;
  menu.innerHTML = THEME_ORDER.map((k) => {
    const t = THEMES[k];
    return `<div class="menuItem themeItem" data-theme="${k}">
      <span class="sw">${t.swatch.map((c) => `<i style="background:${c}"></i>`).join('')}</span>
      <span class="tcol"><span class="tName">${t.label}</span><span class="tHint">${t.hint}</span></span>
    </div>`;
  }).join('');
  const mark = (k) => { for (const it of menu.querySelectorAll('.themeItem')) it.classList.toggle('on', it.dataset.theme === k); };
  for (const it of menu.querySelectorAll('.themeItem')) {
    it.onclick = (e) => {
      e.stopPropagation();
      mark(useTheme(it.dataset.theme));
      menu.classList.add('hidden');
    };
  }
  btn.onclick = (e) => { e.stopPropagation(); menu.classList.toggle('hidden'); };
  menu.classList.add('hidden');
  const k = useTheme(savedTheme(), true);   // szata zapamietana w poprzedniej sesji
  mark(k);
}

// ---------------------------------------------------------------- worker
function setupWorker() {
  // ?v=... : Workery mają osobny cache niż strony; bez tego stary kod zostaje w pamięci
  worker = new Worker(new URL('../worker/solver.worker.js?v=' + Date.now(), import.meta.url), { type: 'module' });
  worker.onmessage = (e) => {
    const m = e.data;
    if (m.type === 'frame') {
      if (!state.measuring) { state.busy = false; resumePendingRebuild(); }   // podczas pomiaru blokada trzyma do konca
      state.stats.steps = m.step; state.stats.t = m.t; state.stats.ms = m.ms;
      state.stats.frames++;
      const now = performance.now();
      if (now - state.stats.lastT > 500) {
        state.stats.fps = (state.stats.frames * 1000) / (now - state.stats.lastT);
        state.stats.frames = 0; state.stats.lastT = now;
        $('#fpsBadge').textContent = `${(1000 * m.steps / Math.max(1e-3, m.ms)).toFixed(0)} ${tr('kroków/s')} · ${state.stats.fps.toFixed(0)} FPS`;
      }
      showFrame(m.buf);
      $('#roStep').textContent = m.step.toLocaleString();
      const dxm = state.grid?.dx || 1e-9;
      $('#roTime').textContent = (m.t * dxm / 299792458 * 1e15).toFixed(2);
      worker.postMessage({ type: 'recycle', buf: m.buf }, [m.buf.buffer]);
      resolveWaiters('frame', m);
    } else if (m.type === 'built') {
      state.grid = { ...state.grid, dt: m.dt };
      const dxm2 = state.grid?.dx || 1e-9;
      $('#roDt').textContent = (m.dt * dxm2 / 299792458 * 1e15).toFixed(2) + ' as';
      resolveWaiters('built', m);
      // Po przebudowie solver stoi na t=0 — bez tego na pauzie widać STARĄ klatkę
      // (dlatego zmiana lambda/presetu "nic nie zmieniała").
      setTimeout(() => {
        if (!worker) return;
        // Podczas pomiaru nie wstrzykujemy podgladu: podmienilby klatki w srodku runSteady.
        if (state.measuring) return;
        // krotki podglad (ok. 2 lambda): po zmianie lambda widac nowa fale od razu,
        // zamiast pustej klatki t=0 albo starego obrazu
        const g2 = state.grid || {};
        const steps = Math.max(24, Math.round((2 * (g2.lambdaCells || 20)) / (g2.dt || 0.7)));
        worker.postMessage({ type: 'run', steps, display: { kind: displayKind(), comp: state.scene.pol === 'TMz' ? 'Ez' : 'Hz' } });
      }, 0);
    } else if (m.type === 'patched') {
      if (m.needFull) {
        hud('Przesunięty materiał jest dyspersyjny (ADE) — potrzebna pełna przebudowa; pola startują od zera.', 'info');
        rebuild();
      }
    } else if (m.type === 'mapDft') {
      resolveWaiters('mapDft', m);
    } else if (m.type === 'metrics') {
      resolveWaiters('metrics', m);
    } else if (m.type === 'heat') {
      state.heat = m.h;
      const tRel = state.stats.t;
      for (const k of Object.keys(m.h)) {
        const arr = (state.heatHist[k] = state.heatHist[k] || []);
        arr.push({ t: tRel, p: m.h[k].p, e: m.h[k].e });
        if (arr.length > 600) arr.shift();
      }
      if ((document.querySelector('#tabs button.active') || {}).dataset?.tab === 'metrics') renderPanel();
    } else if (m.type === 'lineProfile') {
      const o = state.scene.byId(m.id);
      if (o) { o._profile = m; drawOverlay(); if (state.selection === m.id) renderPanel(); }
      resolveWaiters('lineProfile', m);
    } else if (m.type === 'probes') {
      state.probeData = m;
      resolveWaiters('probes', m);
      paintProbeChart(m);
    } else if (m.type === 'error') {
      state.busy = false;
      resumePendingRebuild();
      console.error('worker:', m.message, m.stack);
      hud(`Błąd solvera: ${m.message}`, 'err');
      resolveWaiters('error', m);
    }
  };
}

function waitFor(type) { return new Promise((res) => waiters.push({ type, res })); }
function resolveWaiters(type, msg) {
  const keep = [];
  for (const w of waiters) {
    if (w.type !== type) { keep.push(w); continue; }
    if (w.filter && !w.filter(msg)) { keep.push(w); continue; }   // np. konkretny ekran
    w.res(msg);
  }
  waiters = keep;
}

// ---------------------------------------------------------------- budowa sceny
// Bezpiecznik pamięci: wysokie n (np. Si, n≈3.5) w dużych domenach potrafiło
// zrobić siatkę 2000×1200 i zamrozić kartę przy budowie mapy materiałów.
const MAX_GRID_CELLS = 600_000;
const MIN_CPL = 6;   // nie schodzimy poniżej tylu komórek/λ w materiale

function computeGrid() {
  const s = state.scene;
  const lam = s.lambda;
  let nMax = 1;
  for (const o of s.objects) {
    if (o.hidden || o.__tensor) continue;
    const id = o.material?.id;
    if (id && MAT_BY_ID[id] && id !== 'pec' && id !== 'pmc') {
      const { n, k } = nk(id, lam);
      // tylko materialy PRZEZROCZYSTE podnosza wymagania: dla metali/absorberow
      // o rozdzielczosci decyduje glebokosc wnikania, nie n (zlotо: n=1.77 dawalo 2x siatke)
      if (isFinite(n) && n < 20 && k < 0.05) nMax = Math.max(nMax, n);
    }
    if (o.material?.exprs?.eps) {
      const c = validateExpr(o.material.exprs.eps);
      if (c.ok && c.sample > 0) nMax = Math.max(nMax, Math.sqrt(c.sample));
    }
  }
  nMax = Math.min(4, Math.max(1, nMax));
  let cplEff = state.settings.cellsPerLambda;
  let dx = lam / (cplEff * nMax);
  let nx = Math.max(32, Math.round(s.domain.W / dx));
  let ny = Math.max(32, Math.round(s.domain.H / dx));
  let reduced = false;
  if (nx * ny > MAX_GRID_CELLS) {
    // najpierw łagodnie: zmniejsz rozdzielczość, ale nie poniżej MIN_CPL
    const scale = Math.sqrt((nx * ny) / MAX_GRID_CELLS);
    cplEff = Math.max(MIN_CPL, cplEff / scale);
    dx = lam / (cplEff * nMax);
    nx = Math.max(32, Math.round(s.domain.W / dx));
    ny = Math.max(32, Math.round(s.domain.H / dx));
    reduced = true;
  }
  if (nx * ny > MAX_GRID_CELLS) {
    // twardy limit pamięci (np. absurdalnie mała λ) — dalej zwiększamy dx
    dx *= Math.sqrt((nx * ny) / MAX_GRID_CELLS);
    nx = Math.max(32, Math.round(s.domain.W / dx));
    ny = Math.max(32, Math.round(s.domain.H / dx));
    cplEff = lam / (dx * nMax);
    reduced = true;
  }
  s.domain.W = nx * dx; s.domain.H = ny * dx;
  return { nx, ny, dx, lambda: lam, lambdaCells: lam / dx, fNorm: dx / lam, nMax, cellsPerLambda: lam / dx, cplEff, reduced };
}

/** Przebudowa zlecona w trakcie klatki/przebudowy nie może zginąć (stara λ wracała). */
function resumePendingRebuild() {
  if (!state.rebuildPending) return;
  state.rebuildPending = false;
  setTimeout(() => rebuild(), 0);
}

function rebuild() {
  if (state.busy) { state.rebuildPending = true; return Promise.resolve(); }
  state.rebuildPending = false;
  // Wynik "suma λ" jest przypięty do konkretnej siatki — po przebudowie jest nieaktualny.
  if (state.multi.sum) state.multi.sum = null;
  if (state.multi.rgb) state.multi.rgb = null;
  if (state.settings.viewKind === 'multi' || state.settings.viewKind === 'multiRGB') {
    state.settings.viewKind = 'intensityAvg';
    const sel = $('#viewKind'); if (sel) sel.value = 'intensityAvg';
  }
  const g = computeGrid();
  state.grid = g;
  $('#roCells').textContent = g.lambdaCells.toFixed(1);
  const mats = buildGridMaterialMap(state.scene, g.nx, g.ny, { useDispersion: state.settings.useDispersion, samples: 4 });
  state.mats = mats;
  // CFL: prędkość fazowa w ośrodku = 1/sqrt(εμ). Materiały ε<1 (ENZ, płaszcze) wymagają mniejszego dt.
  let minEps = 1, minMu = 1;
  for (let p = 0; p < mats.ieZZ.length; p += 3) {
    const e = 1 / mats.ieZZ[p]; if (e > 1e-3 && e < minEps) minEps = e;
    const ex = 1 / mats.ieXX[p], ey = 1 / mats.ieYY[p];
    if (ex > 1e-3 && ex < minEps) minEps = ex;
    if (ey > 1e-3 && ey < minEps) minEps = ey;
    const m = 1 / mats.imZZ[p]; if (m > 1e-3 && m < minMu) minMu = m;
    const mx = 1 / mats.imXX[p]; if (mx > 1e-3 && mx < minMu) minMu = mx;
  }
  let dtScale = Math.max(0.08, Math.min(1, Math.sqrt(Math.max(1e-6, minEps * minMu))));
  // Dyspersja: plazma/rezonans narzuca ostrzejszy warunek niż Courant.
  // Zmierzone: dt·ωp <= ~0.4 jest stabilne (0.5 granica, 0.7 wybuch dla złota).
  const tUnit = g.dx / 299792458;
  let wMax = 0;
  for (const o of state.scene.objects) {
    if (o.hidden || !o.material || o.material.dispersion !== true) continue;
    for (const q of polesOf(o.material.id ?? 'vacuum', state.scene.lambda).poles) {
      wMax = Math.max(wMax, (q.wp || 0) * tUnit, (q.w0 || 0) * tUnit);
    }
  }
  if (wMax > 0 && 0.4 / wMax < dtScale) { dtScale = 0.4 / wMax; }
  state.wMaxNorm = wMax;
  const dtNorm = 0.99 / Math.SQRT2 * dtScale;
  state.dtScale = dtScale;

  const sources = [];
  const lam = state.scene.lambda;
  for (const src of state.scene.sources) {
    const spec = { ...src, wave: { ...src.wave, f: g.fNorm, amp: src.wave?.amp ?? 1 } };
    if (src.boxWorld) {
      const b = src.boxWorld;
      spec.box = {
        i0: Math.max(1, Math.round(b.x0 / g.dx)), i1: Math.min(g.nx - 2, Math.round(b.x1 / g.dx)),
        j0: Math.max(1, Math.round(b.y0 / g.dx)), j1: Math.min(g.ny - 2, Math.round(b.y1 / g.dx)),
      };
      delete spec.boxWorld;
    }
    if (src.ixWorld !== undefined) {
      spec.ix = Math.round(src.ixWorld / g.dx); spec.iy = Math.round(src.iyWorld / g.dx);
      spec.halfWidth = Math.max(1, Math.round(src.halfWidthWorld / g.dx));
      delete spec.ixWorld; delete spec.iyWorld; delete spec.halfWidthWorld;
    }
    sources.push(spec);
  }

  const probes = state.scene.probes.map((p) => ({ ix: p.x / g.dx, iy: p.y / g.dx, comp: p.comp || 'Ez', name: p.name }));
  const comp = state.scene.pol === 'TMz' ? 'Ez' : 'Hz';
  // Jedna λ na przebieg. Wielo-λ realizujemy jako K OSOBNYCH przebiegów
  // (patrz runMultiLambda) — akumulacja K częstotliwości w jednym przebiegu
  // źródła jednotonowego była błędna (przeciek DFT 38% między binami).
  const dfts = [{ comp, f: g.fNorm }];
  // NTFF potrzebuje obu składowych H (dla TMz) / E (dla TEz) — dodajemy gdy jest fala płaska
  const hasTFSF = state.scene.sources.some((s2) => s2.type === 'tfsf' || s2.boxWorld);
  if (hasTFSF) {
    if (state.scene.pol === 'TMz') dfts.push({ comp: 'Hx', f: g.fNorm }, { comp: 'Hy', f: g.fNorm });
    else dfts.push({ comp: 'Ex', f: g.fNorm }, { comp: 'Ey', f: g.fNorm });
  }
  const warmup = Math.round(Math.max(6 / g.fNorm, 60) / g.dt * 0.35);

  // ostrzeżenia preflight
  const pf = preflight({
    nx: g.nx, ny: g.ny, lambdaCells: g.lambdaCells, dt: 0.99 / Math.SQRT2,
    steps: Math.round(30 / g.fNorm), precision: state.settings.precision, dfts: 1, pml: state.settings.pml,
  });
  drawHud(pf.warnings);
  if (dtScale < 0.75) hud(`dt zmniejszony ×${(1/dtScale).toFixed(1)}: ${wMax > 1 ? 'plazma/rezonans (ω_p=' + wMax.toFixed(2) + ')' : 'ε<1'} — to wymóg stabilności, symulacja jest wolniejsza.`, 'info');

  state.busy = true;
  const built = waitFor('built');
  worker.postMessage({
    type: 'build',
    cfg: { nx: g.nx, ny: g.ny, pol: state.scene.pol, precision: state.settings.precision, courant: 0.99, dt: dtNorm, periodicX: false, pml: { npml: state.settings.pml, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } },
    mats: { absCells: mats.absCells, absSigma: mats.absSigma, absSigmaCells: mats.absSigmaCells, ieXX: mats.ieXX, ieXY: mats.ieXY, ieYY: mats.ieYY, ieZZ: mats.ieZZ, imXX: mats.imXX, imXY: mats.imXY, imYY: mats.imYY, imZZ: mats.imZZ },
    dispGroups: mats.dispGroups,
    sources, probes, dfts, warmup,
  });
  // Timeout także na przebudowę: brak odpowiedzi workera nie może zostawić
  // aplikacji w stanie busy na zawsze (to blokowało m.in. tryb koloru).
  const done = Promise.race([
    built,
    new Promise((res) => setTimeout(() => res(null), 30000)),
  ]).then((m) => {
    state.busy = false;
    if (!m) hud('Solver nie odpowiedział przy przebudowie (30 s).', 'err');
    resumePendingRebuild();
  });
  fitFieldCanvas();
  renderPanel();          // renderPanel ma własny try/catch, więc busy zawsze się zwolni
  return done;
}

/** Usuwa obiekt; sondy nie wymagają rebuild (tylko aktualizacji listy w workerze). */
function removeObjectById(id) {
  const o = state.scene.byId(id);
  const wasProbe = !!o?.isProbe;
  state.scene.remove(id);
  if (state.selection === id) state.selection = null;
  if (wasProbe) syncProbes(); else rebuild();
  drawOverlay(); renderPanel();
}

/** Wysyła aktualne pozycje sond do workera — bez resetu pól. */
function syncProbes() {
  if (!worker || !state.grid) return;
  const g = state.grid;
  const list = state.scene.probes.map((p) => ({ ix: p.x / g.dx, iy: p.y / g.dx, comp: p.comp || 'Ez', name: p.name }));
  worker.postMessage({ type: 'probesUpdate', probes: list });
}

// ---------------------------------------------------------------- łatka materiału (po upuszczeniu)
// Pełna mapa 520x320 kosztuje ~3 s, więc po upuszczeniu obiektu przeliczamy TYLKO
// prostokąt obejmujący stary i nowy obrys i wstrzykujemy go do działającego
// solvera — bez resetu pól. Podczas samego przeciągania NIE ruszamy solvera
// (kilkadziesiąt zmian ε w trakcie ruchu fali dawało artefakty graficzne).

/** Czy obiekt wymaga pełnego rebuild? (ADE trzyma listy komórek, szyki mają własne kopie) */
function needsFullRebuild(o) {
  if (!o) return true;
  if (o.array) return true;
  if (o.__tensor) return false;
  const m = o.material || {};
  if (m.dispersion === true) return true;
  const t = MAT_BY_ID[m.id]?.model?.type;
  return t === 'drude' || t === 'drudeLorentz' || t === 'debye';
}

function patchRect(o, o0) {
  const g = state.grid, dx = g.dx, pad = 2 * dx;
  const a = bounds({ ...o, x: o0.x, y: o0.y, w: o0.w, h: o0.h });
  const b = bounds(o);
  return {
    i0: Math.floor((Math.min(a.minx, b.minx) - pad) / dx),
    i1: Math.ceil((Math.max(a.maxx, b.maxx) + pad) / dx),
    j0: Math.floor((Math.min(a.miny, b.miny) - pad) / dx),
    j1: Math.ceil((Math.max(a.maxy, b.maxy) + pad) / dx),
  };
}

/** Wysyła łatkę do workera. Zwraca false, gdy potrzebny jest pełny rebuild. */
function pushMaterialPatch(o, o0) {
  const g = state.grid;
  if (!g || !state.mats || !o) return false;
  if (needsFullRebuild(o)) return false;
  const patch = buildMaterialPatch(state.scene, g.nx, g.ny, patchRect(o, o0),
    { useDispersion: state.settings.useDispersion, samples: 4 });
  if (!patch) return false;
  // lokalna kopia mapy (rysowanie, grzanie) — trzymamy spójność z solverem
  for (let k = 0; k < patch.cells.length; k++) {
    const q = patch.cells[k];
    state.mats.ieXX[q] = patch.ieXX[k]; state.mats.ieXY[q] = patch.ieXY[k];
    state.mats.ieYY[q] = patch.ieYY[k]; state.mats.ieZZ[q] = patch.ieZZ[k];
    state.mats.imXX[q] = patch.imXX[k]; state.mats.imXY[q] = patch.imXY[k];
    state.mats.imYY[q] = patch.imYY[k]; state.mats.imZZ[q] = patch.imZZ[k];
  }
  const transfer = [patch.cells.buffer, patch.ieXX.buffer, patch.ieXY.buffer, patch.ieYY.buffer, patch.ieZZ.buffer,
    patch.imXX.buffer, patch.imXY.buffer, patch.imYY.buffer, patch.imZZ.buffer,
    patch.absCells.buffer, patch.absSigma.buffer];
  worker.postMessage({ type: 'patchMats', patch }, transfer);
  return true;
}

// ---------------------------------------------------------------- pętla
function loop() {
  requestAnimationFrame(loop);
  if (state.playing && !state.busy) {
    state.busy = true;
    worker.postMessage({ type: 'run', steps: Math.max(1, state.settings.speed), display: { kind: displayKind(), comp: state.scene.pol === 'TMz' ? 'Ez' : 'Hz' } });
  }
}
/** Wczytuje preset sceny po kluczu (menu folderu w pasku narzędzi). */
function loadPresetByKey(k) {
  if (!PRESETS[k]) return;
  state.scene = buildPreset(k, state.scene.lambda);
  state.selection = null; state.hover = null; state.hoverDim = null; state.hoverHandle = null;
  state.drag = null; state.metrics = null; state.abResult = null;
  state.probeData = null;
  fitView(); rebuild(); clearFieldView(); drawOverlay(); renderPanel();
  hud(`Wczytano scenę "${PRESETS[k].label}".`, 'info');
}

/** Menu ikony folderu: gotowe sceny (PRESETS) + otwieranie sceny z pliku. */
function buildOpenMenu() {
  const menu = $('#openMenu');
  if (!menu) return;
  const items = Object.entries(PRESETS)
    .map(([k, p]) => `<div class="menuItem" data-preset="${k}" title="${p.label}">${p.label}</div>`)
    .join('');
  menu.innerHTML = `${items}<div class="menuSep"></div><div class="menuItem" data-open="file">Otwórz scenę z pliku…</div>`;
  const wrap = menu.parentElement;
  for (const it of menu.querySelectorAll('[data-preset]')) {
    it.onclick = () => { loadPresetByKey(it.dataset.preset); wrap.classList.remove('pinned'); };
  }
  menu.querySelector('[data-open="file"]').onclick = () => { wrap.classList.remove('pinned'); $('#fileInput').click(); };
  // klik przypina menu (dotyk / gdy hover jest niewygodny); hover działa z CSS
  $('#btnOpen').onclick = (e) => { e.stopPropagation(); wrap.classList.toggle('pinned'); };
}

// ---------------------------------------------------------------- niezapisane zmiany
/** Sygnatura sceny do wykrywania zmian (bez pól runtime, np. _profile). */
function sceneSignature() {
  try { return JSON.stringify(state.scene.toJSON()); } catch { return ''; }
}
function markSaved() { state.savedSnapshot = sceneSignature(); }
function hasUnsavedChanges() {
  return state.savedSnapshot != null && sceneSignature() !== state.savedSnapshot;
}
function hasSceneContent() {
  const s = state.scene;
  return s.objects.length > 0 || s.sources.length > 0 || s.probes.length > 0
    || !!state.metrics || !!state.abResult || !!(state.multi && state.multi.sum);
}

/** Nowa symulacja: pyta o zapis, jeśli są niezapisane zmiany. */
function newSimulation() {
  if (state.measuring) { hud('Trwa pomiar — poczekaj na jego zakończenie.', 'err'); return; }
  // zatrzymaj bieżący bieg, żeby pytanie nie wisiało w trakcie liczenia
  state.playing = false;
  $('#btnPlay').textContent = '▶';
  const dirty = hasUnsavedChanges();
  const content = hasSceneContent();
  if (!content && !dirty) { doNewSimulation(); return; }

  showModal(`
    <div class="aboutBox">
      <h3>Nowa symulacja</h3>
      <p class="hint">Nowa symulacja <b>wyczyści obiekty, źródła, sondy i wyniki pomiarów</b>.
        Pola wystartują od t = 0, a siatka zostanie przebudowana pod bieżącą λ.</p>
      ${dirty
        ? `<p class="warnBox">Masz <b>niezapisane zmiany</b> w scenie.</p>
           <p class="hint">Zapisać je jako projekt (plik .json) przed wyczyszczeniem?</p>`
        : '<p class="hint">Scena nie ma niezapisanych zmian — możesz bezpiecznie wyczyścić.</p>'}
      <div class="modalActions">
        ${dirty ? '<button class="btn" id="nsSave">Zapisz projekt i wyczyść</button>' : ''}
        <button class="btn warn" id="nsClear">Wyczyść bez zapisu</button>
        <button class="btn" id="nsCancel">Anuluj</button>
      </div>
    </div>`);

  const close = () => $('#modal').classList.add('hidden');
  $('#modalClose').style.visibility = 'hidden';   // w tym dialogu 'Anuluj' wystarczy
  $('#nsCancel').onclick = close;
  $('#nsClear').onclick = () => { close(); doNewSimulation(); };
  const save = $('#nsSave');
  if (save) save.onclick = () => { close(); saveProject(); doNewSimulation(); };
}

/** Właściwe czyszczenie (bez pytania). */
async function doNewSimulation() {
  for (let i = 0; i < 40 && state.busy; i++) await new Promise((r) => setTimeout(r, 50));
  const sc = state.scene;
  const lam = sc.lambda;
  state.scene = new Scene();
  state.scene.lambda = lam;
  state.scene.domain = { W: 24 * lam, H: 16 * lam };
  state.selection = null; state.hover = null; state.hoverDim = null; state.hoverHandle = null;
  state.drag = null; state.metrics = null; state.abResult = null; state.probeData = null;
  state.multi = { sum: null, maps: [], plan: [], running: false, done: 0, elapsed: 0 };
  state.playing = false; $('#btnPlay').textContent = '▶';
  state.stats.steps = 0; state.stats.t = 0;
  $('#roStep').textContent = '0'; $('#roTime').textContent = '0';
  fitView(); rebuild(); clearFieldView(); drawOverlay(); renderPanel();
  markSaved();   // pusta scena = punkt odniesienia (czysto)
  hud('Nowa, pusta symulacja. Dodaj źródło (S) i obiekty (+).', 'info');
}

function togglePlay() {
  state.userActed = true;
  state.playing = !state.playing;
  $('#btnPlay').textContent = state.playing ? '❚❚' : '▶';
}

// Zachęta dla nowego użytkownika: przycisk Start pulsuje na czerwono,
// dopóki nie zacznie symulacji (albo 15 s). Nie wraca po starcie.
let playHintTimer = null;
function startPlayHint() {
  const b = $('#btnPlay');
  if (!b) return;
  b.classList.add('attention');
  b.title = 'Start/Pauza (spacja) — kliknij, aby zacząć';
  clearTimeout(playHintTimer);
  playHintTimer = setTimeout(stopPlayHint, 15000);
}
function stopPlayHint() {
  clearTimeout(playHintTimer);
  const b = $('#btnPlay');
  if (!b) return;
  b.classList.remove('attention');
  b.title = 'Start/Pauza (spacja)';
}
function stepOnce() {
  state.userActed = true;
  if (state.busy) return;
  state.busy = true;
  worker.postMessage({ type: 'run', steps: state.settings.speed, display: { kind: displayKind(), comp: state.scene.pol === 'TMz' ? 'Ez' : 'Hz' } });
}
function resetSim() { worker.postMessage({ type: 'reset' }); state.stats.steps = 0; showFrame(state.frame); }

// ---------------------------------------------------------------- rysowanie pola
/** Robotnik nie zna trybu RGB — w trakcie liczenia pokazujemy średnie |E|². */
function displayKind() {
  return state.settings.viewKind === 'multiRGB' ? 'intensityAvg' : state.settings.viewKind;
}

function showFrame(buf) {
  // W trybie koloru obowiązuje kompozycja RGB, nie pojedyncza klatka.
  if (state.settings.viewKind === 'multiRGB' && state.multi && state.multi.rgb) return;
  if (!state.grid) return;
  // Widok "suma λ": pokazujemy własny bufor (K przebiegów), nie klatkę workera.
  const useMulti = state.settings.viewKind === 'multi' && state.multi && state.multi.sum;
  const data = useMulti ? state.multi.sum : buf;
  if (!data) return;
  state.frame = data;
  state.frameCount = (state.frameCount || 0) + 1;
  const g = state.grid;
  if (glc.width !== g.nx || glc.height !== g.ny) {
    glc.width = g.nx; glc.height = g.ny;
    if (field.useGL) field.gl.viewport(0, 0, g.nx, g.ny);
  }
  field.upload(data, g.nx, g.ny);
  if (state.settings.autoRange) autoRange(data);
  field.render({
    vmin: state.settings.vmin, vmax: state.settings.vmax,
    mode: state.settings.scaleMode === 'db' ? 2 : 0,
  });
  drawLegend();
  fitFieldCanvas();
  const now = performance.now();
  if (state.scene.objects.some((o) => o.isScreen) && now > (state.nextScreenAt || 0)) {
    state.nextScreenAt = now + 500; refreshScreens();
  }
  if (state.mats && state.mats.dispGroups && state.mats.dispGroups.length && now > (state.nextHeatAt || 0)) {
    state.nextHeatAt = now + 400;
    worker.postMessage({ type: 'heat' });
  }
}

/** Gasi obraz pola od razu po zmianie sceny — stara klatka nie może udawać nowej
 *  (przy dużych siatkach podgląd startuje po kilkuset ms i było widać „duchy"). */
function clearFieldView() {
  state.frame = null;
  state.frameCount = 0;
  const g = state.grid;
  if (!g) return;
  const zero = new Float32Array(g.nx * g.ny);
  if (glc.width !== g.nx || glc.height !== g.ny) {
    glc.width = g.nx; glc.height = g.ny;
    if (field.useGL) field.gl.viewport(0, 0, g.nx, g.ny);
  }
  field.upload(zero, g.nx, g.ny);
  field.render({ vmin: -1, vmax: 1, mode: 0 });
  fitFieldCanvas();
  drawLegend();
}

function autoRange(buf) {
  // percentyle 1/99 — odporne na punkty osobliwe
  const n = buf.length;
  const step = Math.max(1, Math.floor(n / 4000));
  const vals = [];
  for (let i = 0; i < n; i += step) vals.push(buf[i]);
  vals.sort((a, b) => a - b);
  const q = (p) => vals[Math.floor(p * (vals.length - 1))];
  let lo = q(0.01), hi = q(0.99);
  const kind = state.settings.viewKind;
  const signed = ['Ez', 'Hx', 'Hy', 'Ex', 'Ey', 'Hz', 'phase', 'scattered'].includes(kind);
  if (signed) {
    const m = Math.max(Math.abs(lo), Math.abs(hi), 1e-9);
    // EMA: maksimum chwilowe fali oscyluje w okresie, więc skokowa zmiana skali
    // migocze i "wyprana" wygląda jak wygaszenie. Wygładzamy.
    const cur = state.settings.vmax;
    const first = state.frameCount < 3 || !(cur > 0);
    const m2 = first ? m : cur + 0.10 * (m - cur);
    state.settings.vmin = -m2; state.settings.vmax = m2;
  } else if (kind === 'eps' || kind === 'mu') {
    state.settings.vmin = -2; state.settings.vmax = 6;
  } else {
    if (!(hi > lo)) { hi = lo + 1e-9; }
    state.settings.vmin = 0; state.settings.vmax = hi;
  }
  if (state.settings.scaleMode === 'db') { state.settings.vmin = -40; state.settings.vmax = 0; }
}

function drawLegend() {
  const k = state.settings.viewKind;
  if (k === 'multiRGB') {
    const plan = state.multi.plan || [];
    const lamMin = plan.length ? plan[0].lam : 380e-9;
    const lamMax = plan.length ? plan[plan.length - 1].lam : 780e-9;
    const grad = [];
    for (let i = 0; i <= 12; i++) {
      const lam = lamMin + ((lamMax - lamMin) * i) / 12;
      const [r, g, b] = wavelengthToRGB(lam);
      grad.push(`rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)}) ${((i / 12) * 100).toFixed(1)}%`);
    }
    $('#legendBar').style.background = `linear-gradient(90deg, ${grad.join(',')})`;
    $('#legendUnit').textContent = tr('RGB (percepcja)');
    $('#legMin').textContent = (lamMin * 1e9).toFixed(0);
    $('#legMax').textContent = (lamMax * 1e9).toFixed(0);
    return;
  }
  const lut = buildLUT(state.settings.colormap);
  const grad = [];
  for (let i = 0; i <= 10; i++) {
    const kk = Math.round((i / 10) * 255);
    grad.push(`rgb(${lut[kk * 4]},${lut[kk * 4 + 1]},${lut[kk * 4 + 2]}) ${i * 10}%`);
  }
  $('#legendBar').style.background = `linear-gradient(90deg, ${grad.join(',')})`;
  const unit = { scattered: 'pole rozproszone', Ez: 'V/m (norm.)', Hy: 'A/m (norm.)', absE: '|E|', absE2: '|E|² (chwilowe)', intensityAvg: '⟨|E|²⟩ (średnia)', multi: 'Σ w·⟨|E|²⟩ (suma λ)', eps: 'ε_r', mu: 'μ_r', energy: 'u (norm.)', S: '|S|' }[k] || '';
  $('#legendUnit').textContent = unit;
  $('#legMin').textContent = fmtNum(state.settings.vmin);
  $('#legMax').textContent = fmtNum(state.settings.vmax);
}
const fmtNum = (v) => (!isFinite(v) ? '—' : Math.abs(v) < 1e-3 || Math.abs(v) >= 1e4 ? v.toExponential(1) : v.toFixed(3));

function fitFieldCanvas() {
  if (!state.grid) return;
  const [x0, y0] = w2s(0, state.scene.domain.H);
  const [x1, y1] = w2s(state.scene.domain.W, 0);
  glc.style.left = `${x0}px`; glc.style.top = `${y0}px`;
  glc.style.width = `${Math.max(1, x1 - x0)}px`; glc.style.height = `${Math.max(1, y1 - y0)}px`;
}

// ---------------------------------------------------------------- widok
function w2s(x, y) {
  const v = state.view;
  const W = ov.clientWidth, H = ov.clientHeight;
  return [(x - v.cx) * v.scale + W / 2, H / 2 - (y - v.cy) * v.scale];
}
function s2w(sx, sy) {
  const v = state.view;
  const W = ov.clientWidth, H = ov.clientHeight;
  return [(sx - W / 2) / v.scale + v.cx, (H / 2 - sy) / v.scale + v.cy];
}
function fitView() {
  const W = ov.clientWidth || 800, H = ov.clientHeight || 600;
  const s = state.scene;
  state.view.scale = Math.min((W - 40) / s.domain.W, (H - 40) / s.domain.H);
  state.view.cx = s.domain.W / 2; state.view.cy = s.domain.H / 2;
}

function onResize() {
  ov.width = ov.clientWidth; ov.height = ov.clientHeight;
  drawOverlay(); fitFieldCanvas();
}

// ---------------------------------------------------------------- overlay
function drawOverlay() {
  if (!ctx) return;
  const W = ov.width, H = ov.height;
  ctx.clearRect(0, 0, W, H);
  state.dimHits = [];
  state.rotHandle = null;
  const s = state.scene;
  // obramowanie domeny
  const [ax, ay] = w2s(0, s.domain.H), [bx, by] = w2s(s.domain.W, 0);
  ctx.strokeStyle = SKIN.grid; ctx.lineWidth = 1;
  ctx.strokeRect(ax, ay, bx - ax, by - ay);

  for (const o of s.objects) {
    if (o.hidden || o.isProbe) continue;
    const sel = state.selection === o.id;
    drawObject(o, sel);
  }
  // źródła
  for (const src of s.sources) drawSource(src);
  for (const o of s.objects) if (o.isScreen) drawScreen(o);
  for (const p of s.probes) {
    const [x, y] = w2s(p.x, p.y);
    if (state.selection === p.id) {
      ctx.strokeStyle = fAcc(); ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    // pierścień + krzyżyk: widoczne na każdym tle
    ctx.strokeStyle = '#000a'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.stroke();
    ctx.strokeStyle = SKIN.accent2; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x - 2, y); ctx.moveTo(x + 2, y); ctx.lineTo(x + 9, y);
    ctx.moveTo(x, y - 9); ctx.lineTo(x, y - 2); ctx.moveTo(x, y + 2); ctx.lineTo(x, y + 9); ctx.stroke();
    ctx.fillStyle = SKIN.accent2; ctx.font = 'bold 10px ui-monospace';
    ctx.fillText(tr(p.name || 'sonda'), x + 10, y - 6);
  }
  drawScaleBar();
}

/** Pasek skali (linijka) w prawym dolnym rogu. */
function drawScaleBar() {
  const lam = state.scene.lambda;
  const W = ov.width, H = ov.height;
  const worldLen = 120 / state.view.scale;
  const nL = worldLen / lam;
  const nice = [0.25, 0.5, 1, 2, 5, 10, 20, 50].reduce((a, b) => (Math.abs(Math.log(b / nL)) < Math.abs(Math.log(a / nL)) ? b : a), 1);
  const px = nice * lam * state.view.scale;
  const x = W - px - 18, y = H - 22;
  ctx.strokeStyle = fText(); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x, y); ctx.lineTo(x + px, y); ctx.lineTo(x + px, y - 4); ctx.stroke();
  ctx.fillStyle = fText(); ctx.font = '10px ui-monospace';
  ctx.fillText(`${nice}λ = ${(nice * lam * 1e9).toFixed(0)} nm`, x, y - 7);
}

function drawObject(o, sel) {
  const pts = localPts(o).map(([lx, ly]) => {
    const c = Math.cos(o.rot || 0), sn = Math.sin(o.rot || 0);
    return w2s(o.x + lx * c - ly * sn, o.y + lx * sn + ly * c);
  });
  const mat = o.__tensor ? { color: SKIN.accentLight } : (MAT_BY_ID[o.material?.id] || { color: SKIN.dim2 });
  const traceShape = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  };
  traceShape();
  const alpha = o.__tensor ? 0.22 : (MATERIAL_OPACITY[o.material?.id] ?? (o.material?.id === 'vacuum' ? 0.14 : 0.42));
  ctx.fillStyle = hexA(mat.color || SKIN.dim, alpha);
  ctx.fill();
  // Kreskowanie dla (prawie) czarnych pochłaniaczy — inaczej czarny na czarnym.
  if (HATCH_MATERIALS.has(o.material?.id)) {
    ctx.save();
    traceShape();          // clip MUSI użyć ścieżki obiektu
    ctx.clip();
    ctx.strokeStyle = rgbaOf(SKIN.accentLight, 0.28);
    ctx.lineWidth = 1;
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
    const span = maxy - miny, step = 7;
    ctx.beginPath();
    for (let k = minx - span; k < maxx + step; k += step) {
      ctx.moveTo(k, miny); ctx.lineTo(k + span, maxy);
    }
    ctx.stroke();
    ctx.restore();
  }
  traceShape();        // po restore sciezka jest pusta/od kresek — odtworz obrys
  // Podczas przeciągania obrys jest kreskowany: materia jeszcze NIE jest
  // zmieniona w solverze (zmiana następuje po upuszczeniu), więc obiekt jest
  // "duchem" w nowym miejscu, a fala wciąż widzi go tam, gdzie był.
  const dragging = state.drag && state.drag.id === o.id;
  if (dragging) {
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = 'rgba(76,201,240,0.9)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.strokeStyle = sel ? fAcc() : hexA(mat.color || SKIN.dim, 0.95);
    ctx.lineWidth = sel ? 2 : 1.2;
    ctx.stroke();
  }

  const b = bounds(o);
  const [x0, y0] = w2s(b.minx, b.maxy), [x1, y1] = w2s(b.maxx, b.miny);
  if (sel) {
    // 8 uchwytów, z podświetleniem tego pod kursorem
    for (const [nm, hx, hy] of handlePoints(o)) {
      const [px, py] = w2s(hx, hy);
      const s = state.hoverHandle === nm ? 5 : 4;
      ctx.fillStyle = state.hoverHandle === nm ? SKIN.accent : SKIN.stage;
      ctx.strokeStyle = fAcc(); ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(px - s, py - s, 2 * s, 2 * s, 1.5);
      else ctx.rect(px - s, py - s, 2 * s, 2 * s);
      ctx.fill(); ctx.stroke();
    }
    // KLIKALNE etykiety wymiarów (chip nad górną krawędzią i po prawej)
    const wtxt = `${(o.w * 1e9).toFixed(0)} nm · ${(o.w / state.scene.lambda).toFixed(2)}λ`;
    const htxt = `${(o.h * 1e9).toFixed(0)} nm · ${(o.h / state.scene.lambda).toFixed(2)}λ`;
    const rw = dimChip(wtxt, (x0 + x1) / 2, y0 - 13, 'center', state.hoverDim === `w:${o.id}`);
    state.dimHits.push({ id: o.id, axis: 'w', ...rw });
    const rh = dimChip(htxt, x1 + 14, (y0 + y1) / 2, 'left', state.hoverDim === `h:${o.id}`);
    state.dimHits.push({ id: o.id, axis: 'h', ...rh });
    // Uchwyt obrotu — poza prawym górnym narożnikiem zaznaczenia.
    if (!o.isProbe) {
      const rx = Math.min(ov.width - 12, x1 + 18), ry = Math.max(12, y0 - 18);
      state.rotHandle = { x: rx, y: ry, r: 10, id: o.id };
      ctx.save();
      ctx.strokeStyle = rgbaOf(fAcc(), 0.55);
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(x1, y0); ctx.lineTo(rx, ry); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(rx, ry, 8, 0, Math.PI * 2);
      ctx.fillStyle = state.hoverRot ? rgbaOf(fAcc(), 0.30) : rgbaOf(fText(), 0.14);
      ctx.fill();
      ctx.strokeStyle = fAcc(); ctx.lineWidth = 1.5; ctx.stroke();
      // symbol obrotu (łuk + grot)
      ctx.strokeStyle = fText(); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(rx, ry, 4.4, -Math.PI * 0.85, Math.PI * 0.55); ctx.stroke();
      const ex = rx + 4.4 * Math.cos(Math.PI * 0.55), ey = ry + 4.4 * Math.sin(Math.PI * 0.55);
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - 3.2, ey - 1.4); ctx.lineTo(ex - 1.0, ey - 3.4); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = fText(); ctx.font = '10px ui-monospace';
    ctx.fillText(tr(o.name || o.type), x0, y1 + 14);
  } else if (state.hover === o.id) {
    ctx.fillStyle = SKIN.accent; ctx.font = '10.5px ui-monospace';
    ctx.fillText(`${(o.w * 1e9).toFixed(0)} nm · ${(o.w / state.scene.lambda).toFixed(2)}λ`, x0, y0 - 6);
    ctx.fillText(`${(o.h * 1e9).toFixed(0)} nm · ${(o.h / state.scene.lambda).toFixed(2)}λ`, x1 + 5, (y0 + y1) / 2);
    ctx.fillStyle = SKIN.dim;
    ctx.fillText(tr(o.name || o.type), x0, y1 + 12);
  }
}

/** Chip z wymiarem: rysuje tło + tekst, zwraca prostokąt w px (do hit-testu). */
function dimChip(text, cx, cy, align = 'center', hot = false) {
  ctx.font = '600 10.5px ui-monospace';
  const tw = ctx.measureText(text).width;
  const w = tw + 12, h = 17;
  const x = align === 'center' ? cx - w / 2 : cx;
  const y = cy - h / 2;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, 4); else ctx.rect(x, y, w, h);
  ctx.fillStyle = hot ? rgbaOf(fAcc(), 0.28) : rgbaOf(fText(), 0.14);
  ctx.fill();
  ctx.strokeStyle = hot ? fAcc() : rgbaOf(fText(), 0.55);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = hot ? fText() : fText();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 6, y + h / 2 + 0.5);
  ctx.textBaseline = 'alphabetic';
  return { x, y, w, h };
}

function dimUnderPointer(sx, sy) {
  for (const d of state.dimHits) {
    if (sx >= d.x && sx <= d.x + d.w && sy >= d.y && sy <= d.y + d.h) return d;
  }
  return null;
}

/** Parsuje wpisany wymiar: "350", "350 nm", "1.2λ", "0.5 µm", "1e-6 m". Domyślnie nm. */
/** Zmiana geometrii istniejącego obiektu BEZ resetu pól (łatka), z fallbackiem na rebuild. */
function commitGeometry(o, apply) {
  if (!o) return false;
  const o0 = { x: o.x, y: o.y, w: o.w, h: o.h };
  apply();
  const ok = pushMaterialPatch(o, o0);
  if (!ok) rebuild();
  drawOverlay();
  return ok;
}

function parseDim(str) {
  let s = String(str).trim().replace(',', '.');
  if (!s) return NaN;
  if (s.includes('λ') || /lambda/i.test(s)) {
    return parseFloat(s.replace(/[λ]|lambda/gi, '')) * state.scene.lambda;
  }
  const m = s.match(/^([+-]?[0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?)\s*([a-zA-ZµÅ]*)$/);
  if (!m) return NaN;
  const v = parseFloat(m[1]);
  const u = m[2] || 'nm';
  const f = { nm: 1e-9, um: 1e-6, 'µm': 1e-6, mm: 1e-3, cm: 1e-2, m: 1, pm: 1e-12 }[u];
  return f === undefined ? NaN : v * f;
}

/** Otwiera edytor inline nad etykietą wymiaru. */
function startDimEdit(hit) {
  const o = state.scene.byId(hit.id);
  if (!o) return;
  const cur = hit.axis === 'w' ? o.w : o.h;
  const inp = document.createElement('input');
  inp.className = 'dimEdit mono';
  inp.value = (cur * 1e9).toFixed(1);
  const st = $('#stage'), r = st.getBoundingClientRect();
  inp.style.left = `${hit.x + 2}px`;
  inp.style.top = `${hit.y - 2}px`;
  inp.style.width = `${Math.max(92, hit.w + 26)}px`;
  st.appendChild(inp);
  inp.focus(); inp.select();
  let done = false;
  const close = (apply) => {
    if (done) return;
    done = true;
    if (apply) {
      const v = parseDim(inp.value);
      if (isFinite(v) && v > 0) {
        // Bez resetu pól: rozmiar zmienia się w działającym solverze (jak przy
        // przeciąganiu uchwytu). Wcześniej był tu rebuild(), który zerował t=0.
        const ok = commitGeometry(o, () => { if (hit.axis === 'w') o.w = v; else o.h = v; });
        if (ok) hud(`Wymiar zmieniony bez resetu pól (${(v * 1e9).toFixed(0)} nm).`, 'info');
      } else {
        hud(`Nie rozumiem wymiaru "${inp.value}" — użyj np. "350", "350 nm", "1.2λ".`, 'err');
      }
    }
    inp.remove();
    drawOverlay();
    renderPanel();
  };
  inp.onblur = () => close(true);
  inp.onkeydown = (ev) => {
    ev.stopPropagation();
    if (ev.key === 'Enter') { ev.preventDefault(); close(true); }
    else if (ev.key === 'Escape') { ev.preventDefault(); close(false); }
  };
  void r;
}

function drawScreen(o) {
  const [a2, b2] = screenEndpoints(o);
  const [ax, ay] = w2s(a2[0], a2[1]), [bx, by] = w2s(b2[0], b2[1]);
  const prof = o._profile;
  const nx = bx - ax, ny = by - ay, len = Math.hypot(nx, ny) || 1;
  const tx = nx / len, ty = ny / len;
  const px = -ty, py = tx;
  // subtelny pasek prążków wzdłuż ekranu (bez wykresu — ten jest w panelu)
  if (prof) {
    const mx = prof.max || 1e-30;
    for (let k = 0; k < prof.n; k++) {
      const t = k / (prof.n - 1);
      const I = Math.min(1, Math.sqrt(prof.I[k] / mx));
      const x = ax + nx * t, y = ay + ny * t;
      const L = 1 + 5 * I;
      ctx.strokeStyle = rgbaOf(fInfo(), (0.05 + 0.30 * I).toFixed(3));
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + px * L, y + py * L); ctx.stroke();
    }
  }
  // sama linia ekranu — grubsza, żeby było widać i łatwiej trafić
  ctx.strokeStyle = rgbaOf(fInfo(), 0.65); ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  ctx.fillStyle = rgbaOf(fText(), 0.9); ctx.font = '10px ui-monospace';
  ctx.fillText(tr('ekran'), (ax + bx) / 2 + 7, (ay + by) / 2 + 3);
}

function drawSource(src) {
  if (src.boxWorld) {
    const b = src.boxWorld;
    const [x0, y0] = w2s(b.x0, b.y1), [x1, y1] = w2s(b.x1, b.y0);
    ctx.setLineDash([5, 4]); ctx.strokeStyle = SKIN.accent2 + '88'; ctx.lineWidth = 1;
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); ctx.setLineDash([]);
    // strzałki kierunku
    const ang = (src.angle || 0) * Math.PI / 180;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    ctx.strokeStyle = SKIN.accent2; ctx.beginPath(); ctx.moveTo(cx - 20 * Math.cos(ang), cy + 20 * Math.sin(ang));
    ctx.lineTo(cx + 20 * Math.cos(ang), cy - 20 * Math.sin(ang)); ctx.stroke();
    ctx.fillStyle = SKIN.accent2; ctx.font = '10px ui-monospace';
    ctx.fillText(`TF/SF θ=${(src.angle || 0).toFixed(0)}°`, x0 + 4, y0 - 4);
  } else if (src.ixWorld !== undefined) {
    const [x, y] = w2s(src.ixWorld, src.iyWorld);
    ctx.strokeStyle = SKIN.accent2; ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x, y + 14); ctx.stroke();
    ctx.fillStyle = SKIN.accent2; ctx.fillText(tr('wiązka'), x + 4, y + 4);
  }
}

/** Materiały tak ciemne, że na czarnym tle znikają — rysujemy im kreskowanie. */
const HATCH_MATERIALS = new Set(['perfect_absorber', 'screen_black', 'absorber', 'absorber_soft']);

const hexA = (hex, a) => {
  if (hex.startsWith('rgb')) return hex.replace('rgb(', 'rgba(').replace(')', `,${a})`);
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return `rgba(${parseInt(v.slice(0, 2), 16)},${parseInt(v.slice(2, 4), 16)},${parseInt(v.slice(4, 6), 16)},${a})`;
};

function localPts(o) {
  const { w, h } = o;
  if (o.type === 'circle' || o.type === 'ellipse') {
    const pts = [];
    for (let i = 0; i < 48; i++) { const t = (i / 48) * Math.PI * 2; pts.push([(w / 2) * Math.cos(t), (h / 2) * Math.sin(t)]); }
    return pts;
  }
  if (o.shape === 'ring') {
    const r = w / 2, ri = (o.inner ?? 0.5) * r, pts = [];
    for (let i = 0; i < 48; i++) { const t = (i / 48) * Math.PI * 2; pts.push([r * Math.cos(t), r * Math.sin(t)]); }
    return pts;
  }
  if (o.points && (o.type === 'polygon' || o.type === 'path')) return o.points.map(([u, v]) => [u * w, v * h]);
  if (o.type === 'triangle') return [[-w / 2, -h / 2], [w / 2, -h / 2], [0, h / 2]];
  return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
}

// ---------------------------------------------------------------- interakcja
function setupMouse() {
  let pan = null;
  ov.addEventListener('wheel', (e) => {
    e.preventDefault();
    const [wx, wy] = s2w(e.offsetX, e.offsetY);
    const k = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    state.view.scale *= k;
    const [nx, ny] = s2w(e.offsetX, e.offsetY);
    state.view.cx += wx - nx; state.view.cy += wy - ny;
    drawOverlay(); fitFieldCanvas();
  }, { passive: false });

  ov.addEventListener('mousedown', (e) => {
    const [wx, wy] = s2w(e.offsetX, e.offsetY);
    if (e.button === 1 || state.tool === 'pan' || state.keys.has('h')) { pan = { x: e.offsetX, y: e.offsetY }; ov.style.cursor = 'grabbing'; return; }
    if (e.button === 2) { showContextMenu(e, wx, wy); return; }
    if (state.tool === 'probe') {
      const pr = state.scene.addProbe({ x: wx, y: wy });
      state.selection = pr.id;
      syncProbes();            // bez rebuild: pola NIE startują od zera
      setTool('select');       // jeden klik = jedna sonda; potem można ją zaznaczać
      drawOverlay(); renderPanel();
      hud('Sonda dodana. Możesz ją zaznaczyć, przesunąć i usunąć (Del).', 'info');
      return;
    }
    if (state.tool === 'screen') {
      if (!hitTest(wx, wy, e.offsetX, e.offsetY)) { addScreen(wx, wy); return; }
      // trafiono obiekt -> normalne zaznaczanie/przesuwanie
    }
    if (state.tool === 'select' || state.tool === 'screen') {
      // 0) uchwyt obrotu (poza prawym górnym narożnikiem zaznaczenia)
      if (rotUnderPointer(e.offsetX, e.offsetY)) {
        const o = state.scene.byId(state.selection);
        if (o && !o.locked && !o.hidden) {
          state.drag = {
            id: o.id, mode: 'rotate',
            cx: o.x, cy: o.y,
            a0: Math.atan2(wy - o.y, wx - o.x),
            r0: o.rot || 0,
          };
          ov.style.cursor = 'grabbing';
          return;
        }
      }
      // 1) klik w etykietę wymiaru -> edycja inline
      const dim = dimUnderPointer(e.offsetX, e.offsetY);
      if (dim) { startDimEdit(dim); return; }
      // 2) uchwyt zaznaczonego obiektu ma priorytet (tak jak w edytorach wektorowych)
      const hSel = handleUnderPointer(e.offsetX, e.offsetY);
      if (hSel) {
        const o = state.scene.byId(state.selection);
        state.drag = { id: o.id, mode: 'resize', handle: hSel, startX: wx, startY: wy, o0: { x: o.x, y: o.y, w: o.w, h: o.h } };
        ov.style.cursor = HANDLE_CURSOR[hSel];
        return;
      }
      // Kilka obiektów pod kursorem (np. przesłona leżąca pod drugą) — pytamy,
      // który zaznaczyć, zamiast bezgłośnie wybierać wierzchni.
      const stack = hitsAt(wx, wy, e.offsetX, e.offsetY);
      if (stack.length > 1) {
        showPickMenu(e, stack);
        return;
      }
      const hit = stack[0] || hitTest(wx, wy, e.offsetX, e.offsetY);
      if (hit) {
        state.selection = hit.id;
        if (hit.isScreen) {
          const cur = (document.querySelector('#tabs button.active') || {}).dataset?.tab;
          if (cur !== 'metrics') selectTab('metrics');   // podgląd prążków żyje w Metrykach
        } else if (hit.isProbe) {
          selectTab('mat');                              // karta sondy (pozycja + Usuń)
        }
        state.drag = { id: hit.id, mode: 'move', startX: wx, startY: wy, o0: { x: hit.x, y: hit.y, w: hit.w, h: hit.h } };
        ov.style.cursor = 'move';
        renderPanel(); drawOverlay();
      } else {
        state.selection = null; drawOverlay(); renderPanel();
      }
    }
  });

  ov.addEventListener('mousemove', (e) => {
    const [wx, wy] = s2w(e.offsetX, e.offsetY);
    if (pan) {
      state.view.cx -= (e.offsetX - pan.x) / state.view.scale;
      state.view.cy += (e.offsetY - pan.y) / state.view.scale;
      pan = { x: e.offsetX, y: e.offsetY };
      drawOverlay(); fitFieldCanvas(); return;
    }
    if (state.drag) {
      const o = state.scene.byId(state.drag.id);
      if (!o) return;
      let dx = wx - state.drag.startX, dy = wy - state.drag.startY;
      if (state.drag.mode === 'rotate') {
        let a = Math.atan2(wy - state.drag.cy, wx - state.drag.cx) - state.drag.a0 + state.drag.r0;
        if (e.shiftKey) a = Math.round(a / (Math.PI / 12)) * (Math.PI / 12);  // skok 15°
        o.rot = a;
      } else if (state.drag.mode === 'move') {
        if (state.keys.has('x')) dy = 0;   // blokada osi
        if (state.keys.has('y')) dx = 0;
        o.x = state.drag.o0.x + dx; o.y = state.drag.o0.y + dy;
      } else {
        applyResize(o, state.drag, wx, wy, e.shiftKey);
      }
      drawOverlay();
      // UWAGA: solver dostaje nową geometrię dopiero na mouseup (jedna zmiana),
      // bo kilkadziesiąt zmian ε w trakcie ruchu fali powodowało artefakty.
      return;
    }
    // hover: uchwyt obrotu > etykieta wymiaru > uchwyt > obiekt > tło
    if (rotUnderPointer(e.offsetX, e.offsetY)) {
      if (!state.hoverRot) { state.hoverRot = true; drawOverlay(); }
      ov.style.cursor = 'grab';
      return;
    }
    if (state.hoverRot) { state.hoverRot = false; drawOverlay(); }
    const dim = dimUnderPointer(e.offsetX, e.offsetY);
    if (dim) {
      const key = `${dim.axis}:${dim.id}`;
      if (state.hoverDim !== key) { state.hoverDim = key; drawOverlay(); }
      ov.style.cursor = 'text';
      return;
    }
    if (state.hoverDim) { state.hoverDim = null; drawOverlay(); }
    const hSel = handleUnderPointer(e.offsetX, e.offsetY);
    if (hSel) {
      if (state.hoverHandle !== hSel) { state.hoverHandle = hSel; drawOverlay(); }
      ov.style.cursor = HANDLE_CURSOR[hSel];
      return;
    }
    if (state.hoverHandle) { state.hoverHandle = null; drawOverlay(); }
    const hit = hitTest(wx, wy, e.offsetX, e.offsetY);
    const id = hit ? hit.id : null;
    if (id !== state.hover) { state.hover = id; drawOverlay(); }
    ov.style.cursor = hit ? 'move' : (state.tool === 'pan' ? 'grab' : 'crosshair');
  });

  window.addEventListener('mouseup', () => {
    if (state.drag) {
      const dr = state.drag;
      state.drag = null;
      ov.style.cursor = 'default';
      const o = state.scene.byId(dr.id);
      if (dr.mode === 'rotate') {
        state.hoverRot = false;
        if (o) {
          o.rot = normRot(o.rot || 0);
          rebuild();          // obrót zmienia mapę materiałów — pełna przebudowa
          clearFieldView();
          drawOverlay(); renderPanel();
        }
        pan = null;
        return;
      }
      if (o && o.isProbe) { syncProbes(); drawOverlay(); renderPanel(); pan = null; return; }
      // JEDNA zmiana geometrii — dopiero po upuszczeniu (bez resetu pól).
      // Gdy obiekt ma ADE/szyk — pełny rebuild (lista komórek dyspersji się zmienia).
      const ok = o && pushMaterialPatch(o, { x: dr.o0.x, y: dr.o0.y, w: dr.o0.w, h: dr.o0.h });
      if (!ok) rebuild();
      else drawOverlay();
    }
    pan = null;
  });
  ov.addEventListener('dblclick', () => { if (state.selection) { selectTab('mat'); } });
  ov.addEventListener('contextmenu', (e) => e.preventDefault());
}

/** Kursory dla uchwytów (nazwy jak w edytorach wektorowych). */
const HANDLE_CURSOR = {
  nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize',
  n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize',
};

/** Pozycje 8 uchwytów w świecie: róg + środek krawędzi. */
function handlePoints(o) {
  const b = bounds(o);
  const [x0, y0] = w2s(b.minx, b.maxy), [x1, y1] = w2s(b.maxx, b.miny);
  const pw = Math.abs(x1 - x0), ph = Math.abs(y1 - y0);
  const mx = (b.minx + b.maxx) / 2, my = (b.miny + b.maxy) / 2;
  const all = [
    ['nw', b.minx, b.maxy], ['n', mx, b.maxy], ['ne', b.maxx, b.maxy],
    ['w', b.minx, my], ['e', b.maxx, my],
    ['sw', b.minx, b.miny], ['s', mx, b.miny], ['se', b.maxx, b.miny],
  ];
  // na bardzo cienkim obiekcie (np. ekran 2 px) uchwyty środka krótszego boku
  // leżą na linii i przechwytują klik — wtedy je pomijamy
  return all.filter(([nm]) => {
    if ((nm === 'w' || nm === 'e') && pw < 12) return false;
    if ((nm === 'n' || nm === 's') && ph < 12) return false;
    return true;
  });
}

function handleUnderPointer(sx, sy) {
  const o = state.scene.byId(state.selection);
  if (!o || o.hidden || o.locked) return null;
  for (const [nm, x, y] of handlePoints(o)) {
    const [px, py] = w2s(x, y);
    if (Math.abs(px - sx) <= 9 && Math.abs(py - sy) <= 9) return nm;
  }
  return null;
}

/** Kąt w zakresie (-180°, 180°]. */
function normRot(a) {
  const t = Math.PI * 2;
  return ((a + Math.PI) % t + t) % t - Math.PI;
}

function rotUnderPointer(sx, sy) {
  const h = state.rotHandle;
  if (!h) return false;
  const dx = sx - h.x, dy = sy - h.y;
  return dx * dx + dy * dy <= (h.r + 2) * (h.r + 2);
}

/**
 * Skalowanie z zaczepieniem przeciwnej krawędzi (jak w Illustratorze/Figmie).
 * Shift = zachowanie proporcji. Oś y rośnie w górę, ekran w dół — stąd znaki.
 */
function applyResize(o, d, wx, wy, shift) {
  const o0 = d.o0;
  let dx = wx - d.startX, dy = wy - d.startY;
  if (state.keys.has('x')) dy = 0;
  if (state.keys.has('y')) dx = 0;
  const h = d.handle;
  const hasE = h.includes('e'), hasW = h.includes('w');
  const hasN = h.includes('n'), hasS = h.includes('s');
  let nw = o0.w, nh = o0.h;
  if (hasE) nw = o0.w + dx;
  if (hasW) nw = o0.w - dx;
  if (hasN) nh = o0.h + dy;
  if (hasS) nh = o0.h - dy;
  if (shift && (hasE || hasW) && (hasN || hasS)) {
    const k = Math.max(nw / Math.max(o0.w, 1e-12), nh / Math.max(o0.h, 1e-12));
    nw = o0.w * k; nh = o0.h * k;
  }
  const min = state.scene.lambda * 0.02;
  nw = Math.max(min, nw); nh = Math.max(min, nh);
  const left = o0.x - o0.w / 2, right = o0.x + o0.w / 2;
  const bottom = o0.y - o0.h / 2, top = o0.y + o0.h / 2;
  if (hasE) o.x = left + nw / 2;
  else if (hasW) o.x = right - nw / 2;
  if (hasN) o.y = bottom + nh / 2;
  else if (hasS) o.y = top - nh / 2;
  o.w = nw; o.h = nh;
}

/** Ekran obserwacyjny: cienki prostokąt, materiał = próżnia (nie wpływa na symulację). */
function addScreen(wx, wy) {
  const lam = state.scene.lambda;
  const o = {
    id: newId('screen'), type: 'rect', x: wx, y: wy, w: 0.06 * lam, h: 8 * lam, rot: 0,
    z: 0, d: 1, name: 'ekran obserwacyjny', layer: 'detektory', isScreen: true,
    material: { id: 'vacuum', exprs: {} },
  };
  state.scene.add(o);
  state.selection = o.id;
  setTool('select');            // od razu można go przesuwać, a nie stawiać kolejny
  selectTab('metrics');
  rebuild(); drawOverlay(); renderPanel();
  hud('Ekran dodany. Uruchom symulację — prążki pojawią się na ekranie.', 'info');
  return o;
}

/** Końce ekranu w świecie (wzdłuż dłuższego boku). */
function screenEndpoints(o) {
  const c = Math.cos(o.rot || 0), sn = Math.sin(o.rot || 0);
  const half = (o.h >= o.w ? o.h : o.w) / 2;
  const lx = o.h >= o.w ? 0 : half, ly = o.h >= o.w ? half : 0;
  return [
    [o.x + lx * c - ly * sn, o.y + lx * sn + ly * c],
    [o.x - lx * c + ly * sn, o.y - lx * sn - ly * c],
  ];
}

function requestScreenProfile(o) {
  if (!state.grid || state.busy) return;
  const g = state.grid;
  const [a, b] = screenEndpoints(o);
  waiters.push({ type: 'lineProfile', filter: (m) => m.id === o.id, res: () => {} });
  worker.postMessage({
    type: 'sampleLine', id: o.id, n: 180,
    p0: [a[0] / g.dx, a[1] / g.dx], p1: [b[0] / g.dx, b[1] / g.dx],
    comp: state.scene.pol === 'TMz' ? 'Ez' : 'Hz',
  });
}

function refreshScreens() {
  if (!state.grid || state.busy) return;
  for (const o of state.scene.objects) if (o.isScreen) requestScreenProfile(o);
}

/** Wszystkie obiekty pod punktem (od wierzchniego), bez tolerancji pikselowej. */
function hitsAt(wx, wy, sx, sy) {
  const objs = state.scene.objects;
  const out = [];
  for (let i = objs.length - 1; i >= 0; i--) {
    const o = objs[i];
    if (o.hidden || o.locked) continue;
    if (o.isProbe) {
      const [px, py] = w2s(o.x, o.y);
      if (sx !== undefined && Math.hypot(sx - px, sy - py) <= 10) out.push(o);
      continue;
    }
    if (contains(o, wx, wy)) out.push(o);
  }
  return out;
}

/** Menu wyboru, gdy kilka obiektów leży jeden pod drugim. */
function showPickMenu(e, list) {
  const menu = $('#ctxMenu');
  menu.innerHTML = '';
  const title = document.createElement('div');
  title.className = 'menuTitle';
  title.textContent = 'Który obiekt zaznaczyć?';
  menu.appendChild(title);
  for (const o of list) {
    const row = document.createElement('div');
    row.className = 'menuItem pickItem';
    const mat = o.isProbe ? 'sonda' : (o.__tensor ? 'metamateriał' : (MAT_BY_ID[o.material?.id]?.name || o.material?.id || '—'));
    const nm = document.createElement('span');
    nm.className = 'pName';
    nm.textContent = o.name || o.type;
    const sub = document.createElement('span');
    sub.className = 'pMat';
    sub.textContent = mat;
    row.appendChild(nm); row.appendChild(sub);
    row.onclick = (ev) => {
      ev.stopPropagation();
      menu.classList.add('hidden');
      state.selection = o.id;
      if (o.isScreen) selectTab('metrics');
      renderPanel(); drawOverlay();
      hud(`Zaznaczono „${o.name || o.type}" (${mat}).`, 'info');
    };
    menu.appendChild(row);
  }
  menu.style.left = `${Math.max(4, Math.min(e.clientX, window.innerWidth - 240))}px`;
  menu.style.top = `${Math.max(4, Math.min(e.clientY, window.innerHeight - 46 - list.length * 30))}px`;
  menu.classList.remove('hidden');
  state.pickMenuAt = performance.now();   // ten sam klik (mouseup->click) nie może go schować
  drawOverlay();
}

function hitTest(wx, wy, sx, sy) {
  const objs = state.scene.objects;
  for (let i = objs.length - 1; i >= 0; i--) {
    const o = objs[i];
    if (o.hidden || o.locked) continue;
    if (o.isProbe) {
      if (sx !== undefined) { const [px, py] = w2s(o.x, o.y); if (Math.hypot(sx - px, sy - py) <= 10) return o; }
      else if (Math.hypot(wx - o.x, wy - o.y) <= 3 * (state.grid?.dx || 0)) return o;
      continue;
    }
    if (contains(o, wx, wy)) return o;
    // tolerancja w pikselach: ekran jest cienki (~2 px), więc sam kształt nie wystarcza
    if (sx !== undefined) {
      const bb = bounds(o);
      const [x0, y0] = w2s(bb.minx, bb.maxy), [x1, y1] = w2s(bb.maxx, bb.miny);
      const pad = 6;
      if (sx >= x0 - pad && sx <= x1 + pad && sy >= y0 - pad && sy <= y1 + pad) return o;
    }
  }
  return null;
}

function nearHandle(o, sx, sy) {
  const b = bounds(o);
  const corners = [['sw', b.minx, b.miny], ['se', b.maxx, b.miny], ['nw', b.minx, b.maxy], ['ne', b.maxx, b.maxy]];
  for (const [nm, x, y] of corners) {
    const [px, py] = w2s(x, y);
    if (Math.hypot(px - sx, py - sy) < 9) return nm;
  }
  return null;
}

function showContextMenu(e, wx, wy) {
  const hit = hitTest(wx, wy);
  const menu = $('#ctxMenu');
  menu.innerHTML = '';
  if (!hit) { menu.classList.add('hidden'); return; }
  state.selection = hit.id;
  const items = [
    ['Wymiary…', () => editDims(hit)],
    ['Materiał / funkcje…', () => { selectTab('mat'); renderPanel(); }],
    ['Duplikuj', () => { const c = { ...hit, id: newId(hit.type), x: hit.x + 0.6 * state.scene.lambda, name: hit.name + ' (kopia)' }; state.scene.add(c); rebuild(); drawOverlay(); }],
    ['Szyk (3×3)…', () => { hit.array = { nx: 3, ny: 3, dx: 1.4 * state.scene.lambda, dy: 1.4 * state.scene.lambda }; rebuild(); }],
    [hit.locked ? 'Odblokuj' : 'Zablokuj', () => { hit.locked = !hit.locked; drawOverlay(); }],
    [hit.hidden ? 'Pokaż' : 'Ukryj', () => { hit.hidden = !hit.hidden; rebuild(); drawOverlay(); }],
    ['Usuń', () => { removeObjectById(hit.id); }],
  ];
  for (const [label, fn] of items) {
    const d = document.createElement('div');
    d.className = 'menuItem'; d.textContent = label;
    d.onclick = (ev) => { ev.stopPropagation(); menu.classList.add('hidden'); fn(); renderPanel(); };
    menu.appendChild(d);
  }
  menu.style.left = `${e.clientX}px`; menu.style.top = `${e.clientY}px`;
  menu.classList.remove('hidden');
  drawOverlay();
}

function editDims(o) {
  const nm = prompt(`Szerokość (nm) — obecnie ${(o.w * 1e9).toFixed(1)}`, (o.w * 1e9).toFixed(1));
  if (nm !== null) o.w = parseFloat(nm) * 1e-9;
  const hm = prompt(`Wysokość (nm) — obecnie ${(o.h * 1e9).toFixed(1)}`, (o.h * 1e9).toFixed(1));
  if (hm !== null) o.h = parseFloat(hm) * 1e-9;
  rebuild(); drawOverlay(); renderPanel();
}

function onKeyDown(e) {
  const k = e.key.toLowerCase();
  state.keys.add(k);
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
  if (k === ' ') { e.preventDefault(); stopPlayHint(); togglePlay(); }
  else if (k === 'v') setTool('select');
  else if (k === 'h') setTool('pan');
  else if (k === '.') { stopPlayHint(); stepOnce(); }
  else if (k === 'r') resetSim();
  else if (k === 'a') $('#addMenu').classList.toggle('hidden');
  else if (k === 'n') newSimulation();
  else if (k === 'delete' || k === 'backspace') {
    if (state.selection) removeObjectById(state.selection);
  }
  else if (k === 'd' && (e.ctrlKey || e.metaKey)) {
    const o = state.scene.byId(state.selection);
    if (o) { state.scene.add({ ...o, id: newId(o.type), x: o.x + 0.5 * state.scene.lambda }); rebuild(); }
  }
  else if (k === 'f1') { e.preventDefault(); openHelp(); }
  else if (k === 'escape') { $('#ctxMenu').classList.add('hidden'); $('#addMenu').classList.add('hidden'); }
  else if (k === 'f') fitView();
}

function setTool(t) {
  state.tool = t;
  for (const b of $$('#toolbar .tool[data-tool]')) b.classList.toggle('active', b.dataset.tool === t);
  // "Detektory" jest aktywne, gdy wybrana jest sonda albo ekran (i pokazuje ktora)
  const det = $('#btnDet');
  if (det) det.classList.toggle('active', t === 'probe' || t === 'screen');
  for (const it of $$('#detMenu .menuItem')) it.classList.toggle('on', it.dataset.tool === t);
  ov.style.cursor = t === 'pan' ? 'grab' : t === 'probe' ? 'cell' : 'crosshair';
}

// ---------------------------------------------------------------- dodawanie
function addByKind(kind) {
  const lam = state.scene.lambda;
  const s = state.scene;
  const cx = s.domain.W / 2, cy = s.domain.H / 2;
  const base = (type, w, h, extra = {}) => s.add({ id: newId(type), type, x: cx, y: cy, w, h, rot: 0, z: 0, d: 1, name: kind, layer: 'obiekty', hidden: false, locked: false, material: { id: 'bk7', exprs: {} }, ...extra });
  switch (kind) {
    case 'rect': base('rect', 3 * lam, 3 * lam); break;
    case 'circle': base('circle', 3 * lam, 3 * lam); break;
    case 'triangle': base('triangle', 4 * lam, 4 * lam); break;
    case 'prism': {
      // Pryzmat: równoboczny trójkąt z BK7 (Sellmeier). Nazwa od razu mówi,
      // do czego służy — rozszczepienie widać w trybie światła wielobarwnego.
      base('triangle', 6 * lam, 6 * lam, { name: 'pryzmat BK7', layer: 'obiekty' });
      hud('Pryzmat BK7 dodany. Rozszczepienie zobaczysz, włączając światło wielobarwne (Źródło → „Policz sumę λ”).', 'info');
      break;
    }
    case 'polygon': base('polygon', 3 * lam, 3 * lam, { points: [[0, 0.5], [0.5, -0.5], [-0.5, -0.5]] }); break;
    case 'ring': base('circle', 4 * lam, 4 * lam, { shape: 'ring', inner: 0.6 }); break;
    case 'array': {
      base('circle', 0.4 * lam, 0.4 * lam, { array: { nx: 4, ny: 4, dx: 1.5 * lam, dy: 1.5 * lam }, material: { id: 'ag', exprs: {} } });
      break;
    }
    case 'pc': {
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
        s.add({ id: newId('rod'), type: 'circle', x: cx + (i - 2) * 1.3 * lam, y: cy + (j - 2) * 1.3 * lam, w: 0.5 * lam, h: 0.5 * lam, rot: 0, z: 0, d: 1, name: 'pręt', layer: 'kryształ', material: { id: 'si', exprs: {} } });
      }
      break;
    }
    case 'cloak':
      s.add(makeCylinderCloak({ cx, cy, R1: 1.8 * lam, R2: 5 * lam }));
      break;
    case 'carpet':
      s.add(makeCarpetCloak({ cx, cy: cy - 1.5 * lam, halfWidth: 3.5 * lam, height: 1.1 * lam, H: 2.6 * lam }));
      break;
    default: break;
  }
  rebuild(); drawOverlay(); renderPanel();
}

// ---------------------------------------------------------------- λ
function scheduleLambda() {
  clearTimeout(state.lambdaTimer);
  state.lambdaTimer = setTimeout(setLambda, 350);
}

function setLambda() {
  const v = parseFloat($('#lambda').value);
  const u = $('#lambdaUnit').value;
  const lam = v * (u === 'nm' ? 1e-9 : u === 'µm' ? 1e-6 : u === 'mm' ? 1e-3 : 1);
  if (!isFinite(lam) || lam <= 0) return;
  const prevLam = state.scene.lambda;
  const prevDom = { W: state.scene.domain.W, H: state.scene.domain.H };
  state.scene.lambda = lam;
  // przeskaluj obiekty proporcjonalnie? NIE — obiekty są fizyczne. Tylko domena.
  const g = computeGrid();
  if (g.nx * g.ny > MAX_GRID_CELLS || g.cplEff < MIN_CPL - 1e-6) {
    state.scene.lambda = prevLam;
    state.scene.domain.W = prevDom.W;
    state.scene.domain.H = prevDom.H;
    const per = { nm: 1e9, 'µm': 1e6, mm: 1e3, m: 1 }[u] || 1;
    $('#lambda').value = String(+(prevLam * per).toPrecision(6));
    updateLambdaInfo();
    hud(`λ = ${(lam * 1e9).toFixed(0)} nm jest za mała dla tej domeny: siatka ${g.nx}×${g.ny} = ${(g.nx * g.ny / 1e6).toFixed(1)} M komórek (limit ${MAX_GRID_CELLS / 1e6} M). Zwiększ λ lub zmniejsz domenę.`, '');
    return;
  }
  updateLambdaInfo();
  rebuild();
  drawOverlay();
}

function updateLambdaInfo() {
  const lam = state.scene.lambda;
  const f = freqFromLambda(lam);
  const ev = photonEnergyEv(lam);
  const [r, g, b] = wavelengthToRGB(lam);
  const band = bandName(lam);
  const vis = isVisible(lam);
  $('#lambdaInfo').innerHTML =
    `<span class="swatch" style="background:rgb(${(r * 255) | 0},${(g * 255) | 0},${(b * 255) | 0})"></span>` +
    `f=<b>${f.toExponential(3)}</b> Hz · E=<b>${ev.toFixed(2)}</b> eV · <span>${band}</span>${vis ? '' : ' · <b>niewidzialne</b>'}`;
}

// ---------------------------------------------------------------- pomoc kontekstowa w panelach
const ROW_HELP = {
  scene: { 'Domena': 'domW', 'wysokość': 'domH', 'polaryzacja': 'pol' },
  source: { 'typ': 'srcType', 'kąt [°]': 'srcAngle', 'amplituda': 'srcAmp', 'przebieg': 'srcWave', 'szerokość': 'srcBw', 'kąt pol. [°]': 'polAngle', 'eliptyczność': 'polChi' },
  mat: { 'szer. [nm]': 'objW', 'wys. [nm]': 'objH', 'obrót [°]': 'objRot', 'z biblioteki': 'matSel', 'ADE': 'useDisp' },
  num: { 'komórek/λ': 'cpl', 'PML': 'npml', 'precyzja': 'prec', 'ADE': 'dispAll' },
};
const TITLE_HELP = {
  'Materiał': 'matSel',
  'ε (skalar, izotropowo)': 'eps', 'μ (skalar)': 'mu',
  'ε_xx (tensor)': 'epsXX', 'ε_yy': 'epsYY', 'ε_xy (anizotropia)': 'epsXY',
  'μ_xx': 'muXX', 'μ_yy': 'muYY',
  'Funkcje materiałowe (ε, μ, n)': 'eps',
  'Metryki rozproszenia': 'runMetrics',
  'Sygnał sondy + FFT': 'probeChart',
  'Siatka i rozdzielczość': 'cpl',
};
const ACT_HELP = { runMetrics: 'runMetrics', applyMat: 'applyMat', refreshProbes: 'probeChart' };

function helpDotHTML(key) {
  return `<button class="helpDot" data-help="${key}" tabindex="-1" aria-label="Pomoc">?</button>`;
}

function injectHelpDots() {
  const tab = (document.querySelector('#tabs button.active') || {}).dataset?.tab || 'scene';
  const rowMap = ROW_HELP[tab] || {};
  for (const row of $$('#tabBody .row')) {
    const lab = row.querySelector('label');
    if (!lab || lab.querySelector('.helpDot')) continue;
    const k = rowMap[lab.textContent.trim()];
    if (k) lab.insertAdjacentHTML('beforeend', helpDotHTML(k));
  }
  for (const gt of $$('#tabBody .groupTitle')) {
    if (gt.querySelector('.helpDot')) continue;
    const k = TITLE_HELP[gt.textContent.trim()];
    if (k) gt.insertAdjacentHTML('beforeend', helpDotHTML(k));
  }
  for (const b of $$('#tabBody [data-act]')) {
    const k = ACT_HELP[b.dataset.act];
    if (k) b.setAttribute('data-help', k);
  }
}

// ---------------------------------------------------------------- panele
function selectTab(name) { for (const b of $$('#tabs button')) b.classList.toggle('active', b.dataset.tab === name); }
function renderPanel() {
  try { renderPanelInner(); } catch (err) { console.error('Panel UI:', err); }
}
function renderPanelInner() {
  const tab = ($('#tabs button.active') || {}).dataset?.tab || 'scene';
  const body = $('#tabBody');
  body.innerHTML = '';
  if (tab === 'scene') body.innerHTML = scenePanelHTML();
  else if (tab === 'source') body.innerHTML = sourcePanelHTML();
  else if (tab === 'mat') body.innerHTML = matPanelHTML();
  else if (tab === 'metrics') body.innerHTML = metricsPanelHTML();
  else if (tab === 'num') body.innerHTML = numPanelHTML();
  else body.innerHTML = scenePanelHTML();
  bindPanel();
}

const rowHTML = (label, inner) => `<div class="row"><label>${label}</label>${inner}</div>`;

function scenePanelHTML() {
  const s = state.scene;
  const items = s.objects.map((o, i) => {
    const mat = o.isProbe ? 'sonda' : (o.__tensor ? 'metamateriał' : (MAT_BY_ID[o.material?.id]?.name || o.material?.id || '—'));
    const col = o.isProbe ? SKIN.info : (o.__tensor ? SKIN.accentLight : (MAT_BY_ID[o.material?.id]?.color || SKIN.dim2));
    return `<div class="sceneItem ${state.selection === o.id ? 'sel' : ''}" data-id="${o.id}">
      <span class="dot" style="background:${col}"></span>
      <span class="nm" title="${o.name}">${o.name}</span>
      <span class="tag">${mat}</span>
      <button class="mini" data-act="vis" data-id="${o.id}" title="ukryj">${o.hidden ? '◌' : '●'}</button>
      <button class="mini" data-act="del" data-id="${o.id}" title="usuń">✕</button>
    </div>`;
  }).join('');
  const g = state.grid;
  return `
  <div class="group"><div class="groupTitle">Scena</div>
    ${rowHTML('Domena', `<input id="domW" type="number" value="${(s.domain.W * 1e6).toFixed(3)}"><span class="val">µm</span>`)}
    ${rowHTML('wysokość', `<input id="domH" type="number" value="${(s.domain.H * 1e6).toFixed(3)}"><span class="val">µm</span>`)}
    ${rowHTML('polaryzacja', `<select id="pol"><option value="TMz" ${s.pol === 'TMz' ? 'selected' : ''}>TMz (E ∥ z)</option><option value="TEz" ${s.pol === 'TEz' ? 'selected' : ''}>TEz (E w płaszczyźnie)</option></select>`)}
  </div>
  <div class="group"><div class="groupTitle">Obiekty (${s.objects.length})</div>
    <div class="sceneList">${items || '<div class="hint">Brak obiektów.</div>'}</div>
  </div>
  <div class="group"><div class="groupTitle">Siatka</div>
    <div class="kv"><span>komórki</span><span>${g ? `${g.nx}×${g.ny}` : '—'}</span></div>
    <div class="kv"><span>dx</span><span>${g ? (g.dx * 1e9).toFixed(2) + ' nm' : '—'}</span></div>
    <div class="kv"><span>komórek/λ (próżnia)</span><span>${g ? g.lambdaCells.toFixed(1) : '—'}</span></div>
    <div class="kv"><span>komórek/λ (materiał)</span><span>${g ? (g.lambdaCells / g.nMax).toFixed(1) : '—'}</span></div>
  </div>`;
}

function sourcePanelHTML() {
  const s = state.scene;
  const src = s.sources[0] || {};
  const preset = Object.entries(SOURCE_PRESETS)
    .map(([k, p]) => `<option value="${k}" ${state.settings.specKey === k ? 'selected' : ''}>${p.label}</option>`)
    .join('');
  return `
  <div class="group"><div class="groupTitle">Źródło (pierwsze)</div>
    ${rowHTML('typ', `<select id="srcType"><option value="tfsf" ${src.type === 'tfsf' ? 'selected' : ''}>fala płaska (TF/SF)</option><option value="beam" ${src.type === 'beam' ? 'selected' : ''}>wiązka gaussowska</option></select>`)}
    ${rowHTML('kąt [°]', `<input id="srcAngle" type="number" value="${src.angle ?? 0}" step="1">`)}
    ${rowHTML('amplituda', `<input id="srcAmp" type="number" value="${src.wave?.amp ?? 1}" step="0.1">`)}
    ${rowHTML('przebieg', `<select id="srcWave"><option value="cw" ${src.wave?.type === 'cw' ? 'selected' : ''}>CW (ciągły)</option><option value="pulse" ${(src.wave?.type || 'cw') === 'pulse' ? 'selected' : ''}>impuls szerokopasmowy</option><option value="ricker" ${src.wave?.type === 'ricker' ? 'selected' : ''}>Ricker</option></select>`)}
    ${rowHTML('szerokość', `<input id="srcBw" type="number" value="${src.wave?.bw ?? 0.5}" step="0.1" min="0.1" max="2">`)}
  </div>
  <div class="group"><div class="groupTitle">Preset widmowy (informacyjnie)</div>
    <select id="specPreset" style="width:100%;background:#1a1a1a;border:1px solid var(--border);border-radius:6px;padding:5px">${preset}</select>
    <canvas id="specCanvas" width="300" height="54" style="width:100%;height:54px;margin-top:8px;border:1px solid var(--border);border-radius:6px;background:#161616"></canvas>
    <div id="specInfo" class="hint"></div>
    <div class="row"><button class="btn" data-act="applySpecLambda">Ustaw λ = pik tego presetu</button></div>
  </div>
  <div class="group"><div class="groupTitle">Światło wielobarwne (K przebiegów)</div>
    <div class="hint">${tr('Każda λ liczona osobno (K niezależnych symulacji FDTD), potem niespójna suma natężeń Σ w·⟨|E|²⟩. Poprawne także dla materiałów zależnych od λ (złoto, płaszcze tensorowe) — kosztem K× czasu.')}</div>
    ${rowHTML('liczba λ', `<input id="multiN" type="number" min="1" max="10" step="1" value="${state.settings.spectralN}">`)}
    <div class="hint mono">${buildMultiPlan().map((x) => `${(x.lam * 1e9).toFixed(0)} nm · w=${x.w.toFixed(2)}`).join('  |  ')}</div>
    <div class="row"><button class="btn" data-act="runMulti">${tr('Policz sumę λ')} (${buildMultiPlan().length} ${tr('przebiegów')})</button></div>
    ${state.multi.running ? `<div class="row"><button class="btn warn" data-act="stopMulti">${tr('Stop')}</button></div>
      <div class="hint">${tr('trwa')}: ${state.multi.done} / ${buildMultiPlan().length}…</div>` : ''}
    ${state.multi.sum ? `<div class="hint">${tr('Ostatnia suma')}: ${state.multi.plan.length} λ, ${state.multi.elapsed.toFixed(0)} s</div>` : ''}
  </div>
  <div class="group"><div class="groupTitle">Polaryzacja (analitycznie)</div>
    <div class="polbox">
      <canvas id="poincare" width="150" height="150" style="width:150px;height:150px"></canvas>
      <div style="flex:1">
        ${rowHTML('kąt pol. [°]', `<input id="polAngle" type="range" min="0" max="180" value="0"><span class="val" id="polAngleV">0</span>`)}
        ${rowHTML('eliptyczność', `<input id="polChi" type="range" min="-45" max="45" value="0"><span class="val" id="polChiV">0</span>`)}
        <select id="polPreset" style="width:100%;background:#1a1a1a;border:1px solid var(--border);border-radius:6px;padding:4px">
          ${Object.entries(POL_PRESETS).map(([k, p]) => `<option value="${k}">${p.label}</option>`).join('')}
        </select>
      </div>
    </div>
    <div id="polInfo" class="hint mono"></div>
    <div class="hint">W 2D solver liczy jedną polaryzację (TMz lub TEz). Pełna polaryzacja kołowa wymaga 3D — tutaj pokazujemy stan analitycznie (Jones/Stokes/Poincaré).</div>
  </div>`;
}

function matPanelHTML() {
  const o = state.scene.byId(state.selection);
  if (!o) return `<div class="hint">Zaznacz obiekt na scenie (V → klik).</div>`;
  if (o.isProbe) {
    const lam = state.scene.lambda;
    return `<div class="group"><div class="groupTitle">Sonda pola</div>
      <div class="kv"><span>nazwa</span><span>${o.name}</span></div>
      <div class="kv"><span>składowa</span><span>${o.comp || 'Ez'}</span></div>
      <div class="kv"><span>x</span><span>${(o.x / lam).toFixed(2)} λ</span></div>
      <div class="kv"><span>y</span><span>${(o.y / lam).toFixed(2)} λ</span></div>
      <div class="row"><button class="btn warn" data-act="delProbe">Usuń sondę</button></div>
      <div class="hint">${tr('Przebieg czasowy i FFT są w karcie Metryki. Sondę można też przesuwać myszą i usunąć klawiszem Del.')}</div>
    </div>`;
  }
  const m = o.material || {};
  const optMat = MATERIALS.map((x) => `<option value="${x.id}" ${m.id === x.id ? 'selected' : ''}>${x.name}</option>`).join('');
  const mat = MAT_BY_ID[m.id];
  const { n, k } = m.id ? nk(m.id, state.scene.lambda) : { n: 1, k: 0 };
  const ex = m.exprs || {};
  const field = (key, label, ph) => `
    <div class="group" style="margin-bottom:8px">
      <div class="groupTitle">${label}</div>
      <textarea class="expr" id="expr_${key}" placeholder="${ph}">${ex[key] || ''}</textarea>
      <div class="hint" id="vexpr_${key}"></div>
    </div>`;
  return `
  <div class="group"><div class="groupTitle">Obiekt</div>
    ${rowHTML('nazwa', `<input id="objName" type="text" value="${o.name}">`)}
    ${rowHTML('szer. [nm]', `<input id="objW" type="number" value="${(o.w * 1e9).toFixed(1)}">`)}
    ${rowHTML('wys. [nm]', `<input id="objH" type="number" value="${(o.h * 1e9).toFixed(1)}">`)}
    ${rowHTML('obrót [°]', `<input id="objRot" type="number" value="${((o.rot || 0) * 180 / Math.PI).toFixed(1)}">`)}
  </div>
  <div class="group"><div class="groupTitle">Materiał</div>
    ${rowHTML('z biblioteki', `<select id="matSel">${optMat}<option value="custom" ${m.id === 'custom' ? 'selected' : ''}>własny (wyrażenia)</option></select>`)}
    <div class="kv"><span>n(λ)</span><span>${n.toFixed(3)}</span></div>
    <div class="kv"><span>k(λ)</span><span>${k.toFixed(4)}</span></div>
    <div class="kv"><span>ε_r(λ)</span><span>${(n * n - k * k).toFixed(3)}</span></div>
    <div class="hint">${mat?.notes || ''}</div>
    ${rowHTML('ADE', `<input id="useDisp" type="checkbox" ${m.dispersion ? 'checked' : ''} style="flex:0">`)}
    <div class="hint">Dyspersja (Drude/Lorentz/Debye przez ADE): dokładna w czasie, ale wymaga dt < 2/ω₀ i zwiększa koszt.</div>
  </div>
  <div class="group"><div class="groupTitle">Funkcje materiałowe (ε, μ, n)</div>
    <div class="hint">Zmienne: x, y (wewnątrz obiektu), w, h, lambda, f, t. Funkcje: sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…</div>
    ${field('eps', 'ε (skalar, izotropowo)', 'np. 1 + 0.5*sin(2*pi*x/w)')}
    ${field('mu', 'μ (skalar)', '')}
    ${field('epsXX', 'ε_xx (tensor)', '')}
    ${field('epsYY', 'ε_yy', '')}
    ${field('epsXY', 'ε_xy (anizotropia)', '')}
    ${field('muXX', 'μ_xx', '')}
    ${field('muYY', 'μ_yy', '')}
    <div class="row"><button class="btn" data-act="applyMat">Zastosuj i przelicz</button></div>
    <div class="row"><button class="btn" data-act="examples">Przykłady…</button></div>
  </div>
  ${o.cloak ? `<div class="group"><div class="groupTitle">Płaszcz</div>
    <div class="hint">${o.cloak.kind === 'pendry' ? `R1=${(o.cloak.R1 * 1e9).toFixed(0)} nm, R2=${(o.cloak.R2 * 1e9).toFixed(0)} nm` : ''}</div>
    <div class="row"><button class="btn warn" data-act="cloakWarn">Sprawdź ograniczenia fizyczne</button></div>
  </div>` : ''}`;
}

/** Karta podglądu ekranu obserwacyjnego (wspólna dla zakładek Scena i Metryki). */
function screenCardHTML(scr) {
  const pr = scr && scr._profile;
  return `<div class="group"><div class="groupTitle">Ekran obserwacyjny ${helpDotHTML('toolScreen')}</div>
    <div class="hint">Prążki padające na ekran — liczone z pola w solverze (DFT = stan ustalony).</div>
    <div class="chartWrap"><canvas id="screenChart" class="chart" width="300" height="150"></canvas></div>
    ${pr ? `<div class="kv"><span>maks. |E|²</span><span>${pr.max.toFixed(4)}</span></div>
      <div class="kv"><span>widoczność prążków</span><span>${(pr.vis * 100).toFixed(0)}%</span></div>
      <div class="kv"><span>źródło</span><span>${pr.useDFT ? 'DFT (ustalone)' : 'chwilowe'}</span></div>`
      : '<div class="hint">Brak danych — uruchom symulację (albo kliknij „Odśwież profil”).</div>'}
    <div class="row"><button class="btn info" data-act="sampleScreen">Odśwież profil</button></div>
  </div>`;
}

/** Karta nagrzewania: P̄ = średnia po okresie z Σ J·E, ΔT = model skupiony. */
/** Pojemność cieplna na jednostkę powierzchni: C_A = ρ·c_p·t  [J/(m²·K)]. */
function arealHeatCapacity(o) {
  const th = MATERIAL_THERMAL[o.material?.id] || { rho: 2000, cp: 800 };
  const t = o.thermal?.t ?? 1e-6;
  return { CA: th.rho * th.cp * t, rho: th.rho, cp: th.cp, t, rc: th.rho * th.cp };
}

function heatCardHTML(o) {
  const th = arealHeatCapacity(o);
  const h0 = (state.heat && state.heat[o.id]) || { p: 0, e: 0 };
  const A = Math.max(1e-18, o.w * o.h);
  const dT = h0.e / (th.CA * A);
  return `<div class="group"><div class="groupTitle">Nagrzewanie obiektu ${helpDotHTML('heat')}</div>
    <div class="chartWrap"><canvas id="heatChart" class="chart" width="300" height="150"></canvas></div>
    <div class="kv"><span>materiał</span><span>${(MAT_BY_ID[o.material?.id] || {}).name || o.material?.id || '—'}</span></div>
    <div class="kv"><span>ρ·c_p</span><span>${th.rc.toExponential(3)} J/(m³·K)</span></div>
    <div class="row"><label>grubość t <button class="helpDot" data-help="heatC" tabindex="-1">?</button></label><input id="heatT" type="number" value="${(th.t * 1e6).toFixed(3)}" step="0.1" min="0.001"><span class="val">µm</span></div>
    <div class="kv"><span>C_A = ρ·c_p·t</span><span><b>${th.CA.toFixed(3)}</b> J/(m²·K)</span></div>
    <div class="kv"><span>moc pochłaniana P̄</span><span>${h0.p.toFixed(6)}</span></div>
    <div class="kv"><span>energia E_abs</span><span>${h0.e.toFixed(3)}</span></div>
    <div class="kv"><span>ΔT (względny)</span><span>${dT.toExponential(2)}</span></div>
    <div class="hint">C_A bierze się z materiału (ρ, c_p) i grubości — zmiana materiału zmienia pojemność. ΔT ∝ E_abs/(C_A·A); kelviny bezwzględne wymagają kalibracji mocy źródła.</div>
  </div>`;
}

function metricsPanelHTML() {
  const m = state.metrics;
  const sel = state.scene.byId(state.selection);
  const scr = sel && sel.isScreen ? sel : null;
  const pr = scr && scr._profile;
  const selObj = sel && !sel.isScreen && !sel.isProbe ? sel : null;
  return `
  ${scr ? screenCardHTML(scr) : ''}
  ${selObj ? heatCardHTML(selObj) : ''}
  <div class="group"><div class="groupTitle">Metryki rozproszenia</div>
    <div class="row"><button class="btn info" data-act="runMetrics">Zmierz SCS (stan ustalony)</button></div>
    <div class="hint" style="margin-top:6px">${tr('Porównanie A/B uruchamiasz przyciskiem A/B w pasku narzędzi.')}</div>
    ${m ? `<div class="kv"><span>σ obiekt</span><span>${m.sigma.toFixed(2)} λ</span></div>
      <div class="kv"><span>σ (dalekie pole)</span><span>${isFinite(m.sigmaFar) ? m.sigmaFar.toFixed(2) + ' λ' : '—'}</span></div>
      <div class="kv"><span>spójność NTFF</span><span>${isFinite(m.consistency) ? m.consistency.toFixed(2) : '—'}</span></div>` : '<div class="hint">Brak pomiaru. Ustaw scenę i kliknij.</div>'}
    ${state.abResult ? `
      <div class="kv"><span>σ bez płaszcza</span><span>${state.abResult.bare.toFixed(2)} λ</span></div>
      <div class="kv"><span>σ z płaszczem</span><span>${state.abResult.cloaked.toFixed(2)} λ</span></div>
      <div class="kv"><span>redukcja</span><span style="color:${state.abResult.db < -6 ? 'var(--ok)' : 'var(--accent2)'}">${state.abResult.db.toFixed(1)} dB</span></div>
      <div class="kv"><span>niewidzialność</span><span>${(state.abResult.invis * 100).toFixed(0)}%</span></div>
      ${state.abResult.contourR ? `<div class="kv"><span>kontur NTFF (A=B)</span><span>R = ${state.abResult.contourR.toFixed(2)} λ</span></div>` : ''}
      <div class="chartWrap"><canvas id="patChart" class="chart" width="300" height="150"></canvas></div>
    ` : ''}
  </div>
  <div class="group"><div class="groupTitle">Sygnał sondy + FFT</div>
    <div class="chartWrap"><canvas id="probeChart" class="chart" width="300" height="150"></canvas></div>
    <div class="chartWrap"><canvas id="fftChart" class="chart" width="300" height="150"></canvas></div>
    <div class="row"><button class="btn info" data-act="refreshProbes">Odśwież wykresy</button></div>
  </div>
  <div class="group"><div class="groupTitle">Uczciwie o granicach</div>
    <div class="hint">Pasywny płaszcz nie może działać szerokopasmowo (przyczynowość, Kramers–Kronig, granice Chu/Monticone–Alù). Wynik „−20 dB” w wąskim paśmie jest realny; „−60 dB w całym widzialnym” — nie.</div>
  </div>`;
}

function numPanelHTML() {
  const g = state.grid;
  const mem = g ? memory2D(g.nx, g.ny, { precision: state.settings.precision, dfts: 1 }) : { total: 0 };
  const dtPhys = g && g.dt ? (g.dt * g.dx) / 299792458 : null;
  const pf = g ? preflight({ nx: g.nx, ny: g.ny, lambdaCells: g.lambdaCells, dt: 0.99 / Math.SQRT2, steps: 1500 }) : null;
  return `
  <div class="group"><div class="groupTitle">Siatka i rozdzielczość</div>
    ${rowHTML('komórek/λ', `<input id="cpl" type="number" value="${state.settings.cellsPerLambda}" step="1" min="6" max="60">`)}
    ${rowHTML('PML', `<input id="npml" type="number" value="${state.settings.pml}" step="2" min="4" max="30">`)}
    ${rowHTML('precyzja', `<select id="prec"><option value="f32" ${state.settings.precision === 'f32' ? 'selected' : ''}>float32 (szybko)</option><option value="f64" ${state.settings.precision === 'f64' ? 'selected' : ''}>float64 (referencja)</option></select>`)}
    ${rowHTML('ADE', `<input id="dispAll" type="checkbox" ${state.settings.useDispersion ? 'checked' : ''} style="flex:0">`)}
    <div class="hint" style="margin-top:6px">Zmiany stosują się od razu — siatka przebudowuje się po każdej edycji.</div>
  </div>
  <div class="group"><div class="groupTitle">Zasoby</div>
    <div class="kv"><span>komórki</span><span>${g ? `${(g.nx * g.ny / 1000).toFixed(0)} k` : '—'}</span></div>
    <div class="kv"><span>pamięć</span><span>${(mem.total / 1e6).toFixed(1)} MB</span></div>
    <div class="kv"><span>Δt</span><span>${dtPhys ? (dtPhys * 1e15).toFixed(3) + ' as' : '—'}</span></div>
    <div class="kv"><span>CFL</span><span>dt = 0.99/√2 · dx/c</span></div>
    <div class="kv"><span>kroków/okres</span><span>${g && g.dt ? (g.lambdaCells / g.dt).toFixed(0) : '—'}</span></div>
  </div>
  <div class="group"><div class="groupTitle">Ostrzeżenia</div>
    ${pf?.warnings?.length ? pf.warnings.map((w) => `<div class="hint" style="color:${w.level === 'error' ? 'var(--danger)' : w.level === 'warn' ? 'var(--accent2)' : 'var(--dim)'}">• ${w.msg}</div>`).join('') : '<div class="hint">Brak ostrzeżeń.</div>'}
  </div>
  <div class="group"><div class="groupTitle">Silnik</div>
    <div class="hint">Obliczenia: Web Worker (CPU), Float32Array fast path. WebGPU (compute shaders) jest w planie etapu 3 — wymaga osobnej ścieżki i autoweryfikacji względem CPU:</div>
    <div class="hint mono" style="padding:6px;background:#1a1a1a;border:1px solid var(--border);border-radius:6px">${tr('cpu')}: ${(21e6 / 1e6).toFixed(0)} M ${tr('komórek·krok/s (zmierzone)')}<br>${tr('gpu (szac.)')}: ${(1.1e9 / 1e6).toFixed(0)} M ${tr('komórek·krok/s')}</div>
  </div>`;
}

function bindPanel() {
  const s = state.scene;
  // UWAGA: nazwa zdarzenia musi być zamieniona na właściwość DOM ('change' -> 'onchange')
  const on = (id, ev, fn) => { const el = document.getElementById(id); if (el) el[ev.startsWith('on') ? ev : 'on' + ev] = fn; };

  on('domW', 'change', (e) => { s.domain.W = parseFloat(e.target.value) * 1e-6; rebuild(); });
  on('domH', 'change', (e) => { s.domain.H = parseFloat(e.target.value) * 1e-6; rebuild(); });
  on('pol', 'change', (e) => { s.pol = e.target.value; rebuild(); });
  on('cpl', 'change', (e) => { state.settings.cellsPerLambda = Math.max(6, +e.target.value); rebuild(); });
  on('npml', 'change', (e) => { state.settings.pml = +e.target.value; rebuild(); });
  on('prec', 'change', (e) => { state.settings.precision = e.target.value; rebuild(); });
  on('dispAll', 'change', (e) => { state.settings.useDispersion = e.target.checked; rebuild(); });
  on('srcType', 'change', rebuild);
  on('srcAngle', 'change', (e) => { if (s.sources[0]) s.sources[0].angle = +e.target.value; rebuild(); });
  on('srcAmp', 'change', (e) => { if (s.sources[0]) s.sources[0].wave.amp = +e.target.value; rebuild(); });
  on('srcWave', 'change', (e) => { if (s.sources[0]) { s.sources[0].wave.type = e.target.value; rebuild(); } });
  on('srcBw', 'change', (e) => { if (s.sources[0]) { s.sources[0].wave.bw = +e.target.value; rebuild(); } });
  on('specPreset', 'change', (e) => {
    const key = e.target.value;
    state.settings.specKey = key;
    drawSpectrum(key);
    // preset ustawia TEZ lambda0 = pik widma (inaczej fala wygladala identycznie)
    const sp = presetSpectrum(key);
    if (sp && isFinite(sp.peakLambda) && sp.peakLambda > 0) {
      state.scene.lambda = sp.peakLambda;
      const inp = document.getElementById('lambda');
      if (inp) { inp.value = (sp.peakLambda * 1e9).toFixed(1); document.getElementById('lambdaUnit').value = 'nm'; }
      updateLambdaInfo(); fitView();
      hud('λ0 = ' + (sp.peakLambda * 1e9).toFixed(0) + ' nm (pik presetu). Szerokość widma ' + (sp.bandwidth * 1e9).toFixed(1) + ' nm — wplywa tylko w trybie widmowym.', 'info');
    }
    rebuild();
  });
  // wielobarwne: liczba λ nie wymaga przebudowy (plan liczymy przy starcie)
  on('multiN', 'change', (e) => { state.settings.spectralN = Math.max(1, Math.min(10, +e.target.value)); renderPanel(); });
  on('heatT', 'change', (e) => { const o = s.byId(state.selection); if (o) { o.thermal = { ...(o.thermal || {}), t: Math.max(1e-9, +e.target.value * 1e-6) }; renderPanel(); } });
  on('polAngle', 'input', (e) => { const v = document.getElementById('polAngleV'); if (v) v.textContent = e.target.value; drawPoincare(); });
  on('polChi', 'input', (e) => { const v = document.getElementById('polChiV'); if (v) v.textContent = e.target.value; drawPoincare(); });
  on('polPreset', 'change', (e) => {
    const pr = POL_PRESETS[e.target.value];
    if (!pr) return;
    const a = document.getElementById('polAngle'), c = document.getElementById('polChi');
    if (a) { a.value = pr.alpha; document.getElementById('polAngleV').textContent = pr.alpha; }
    if (c) { c.value = pr.chi; document.getElementById('polChiV').textContent = pr.chi; }
    drawPoincare();
  });

  on('objName', 'change', (e) => { const o = s.byId(state.selection); if (o) { o.name = e.target.value; drawOverlay(); renderPanel(); } });
  on('objW', 'change', (e) => { const o = s.byId(state.selection); if (o) commitGeometry(o, () => { o.w = +e.target.value * 1e-9; }); });
  on('objH', 'change', (e) => { const o = s.byId(state.selection); if (o) commitGeometry(o, () => { o.h = +e.target.value * 1e-9; }); });
  on('objRot', 'change', (e) => {
    const o = s.byId(state.selection);
    if (!o) return;
    o.rot = normRot((+e.target.value * Math.PI) / 180);
    rebuild();
    clearFieldView();
    drawOverlay(); renderPanel();
  });
  on('matSel', 'change', (e) => {
    const o = s.byId(state.selection);
    if (!o) return;
    o.material.id = e.target.value;
    const mat = MAT_BY_ID[e.target.value];
    const t = mat?.model?.type;
    // absorbery, metale, woda (Debye) wymagają ADE; Sellmeier zostaje statyczny (inaczej dt runie)
    if (t === 'drude' || t === 'drudeLorentz' || t === 'lossyDielectric' || t === 'debye') o.material.dispersion = true;
    rebuild(); renderPanel();
  });
  on('useDisp', 'change', (e) => { const o = s.byId(state.selection); if (o) { o.material.dispersion = e.target.checked; rebuild(); } });

  for (const key of ['eps', 'mu', 'epsXX', 'epsYY', 'epsXY', 'muXX', 'muYY']) {
    const el = document.getElementById('expr_' + key);
    if (!el) continue;
    el.oninput = () => {
      const v = validateExpr(el.value);
      const msg = document.getElementById('vexpr_' + key);
      msg.textContent = v.ok ? (el.value.trim() ? v.message : '') : v.message;
      msg.style.color = v.ok ? 'var(--dim)' : 'var(--danger)';
      const o = s.byId(state.selection);
      if (o) { o.material.exprs = o.material.exprs || {}; o.material.exprs[key] = el.value; if (o.material.id !== 'custom') o.material.id = o.material.id || 'custom'; }
    };
  }

  for (const el of $$('[data-act]')) {
    el.onclick = () => {
      const a = el.dataset.act;
      if (a === 'applyMat') { rebuild(); }
      else if (a === 'examples') { showModal(EXPR_EXAMPLES.map((e) => `<div class="hint mono">${e.label}<br><code>${e.src}</code></div>`).join('')); }
      else if (a === 'cloakWarn') { const o = state.scene.byId(state.selection); if (o?.cloak) showModal(cloakWarnings(o.cloak, state.scene.lambda).map((w) => `<div class="hint">• ${w}</div>`).join('')); }
      else if (a === 'runMetrics') runMetrics();
      else if (a === 'delProbe') removeObjectById(state.selection);
      else if (a === 'refreshProbes') refreshProbes();
      else if (a === 'runMulti') { runMultiLambda(); }
      else if (a === 'stopMulti') { stopMultiLambda(); }
      else if (a === 'applySpecLambda') {
        const key = document.getElementById('specPreset')?.value;
        const sp = presetSpectrum(key);
        if (sp) {
          state.scene.lambda = sp.peakLambda;
          const inp = document.getElementById('lambda');
          if (inp) { inp.value = (sp.peakLambda * 1e9).toFixed(1); document.getElementById('lambdaUnit').value = 'nm'; }
          updateLambdaInfo(); fitView(); rebuild(); drawOverlay();
          hud(`λ = ${(sp.peakLambda * 1e9).toFixed(0)} nm (pik presetu "${sp.name}"). Szerokość widma ${(sp.bandwidth * 1e9).toFixed(1)} nm — solver nadal liczy jedną λ.`,'info');
        }
      }
      else if (a === 'sampleScreen') { const o = state.scene.byId(state.selection); if (o) requestScreenProfile(o); }
      else if (a === 'vis') { const o = s.byId(el.dataset.id); if (o) { o.hidden = !o.hidden; rebuild(); drawOverlay(); renderPanel(); } }
      else if (a === 'del') { removeObjectById(el.dataset.id); }
    };
  }
  for (const it of $$('.sceneItem')) {
    it.onclick = (e) => { if (e.target.dataset.act) return; state.selection = it.dataset.id; drawOverlay(); renderPanel(); };
  }

  drawSpectrum($('#specPreset')?.value);
  drawPoincare();
  if (state.abResult) drawPatternChart();
  if (state.metrics) drawPatternChart();
  const tabNow = (document.querySelector('#tabs button.active') || {}).dataset?.tab;
  if (tabNow === 'metrics') {
    if (state.probeData) paintProbeChart(state.probeData);
    else if (state.scene.probes.length && state.grid && !state.busy) refreshProbes();
  }
  const scrSel = state.scene.byId(state.selection);
  if (scrSel && !scrSel.isScreen && tabNow === 'metrics') drawHeatChart(scrSel);
  if (scrSel && scrSel.isScreen) {
    drawScreenChart(scrSel);
    if (!scrSel._profile && state.grid && !state.busy) requestScreenProfile(scrSel);
  }
  injectHelpDots();
}

// ---------------------------------------------------------------- polaryzacja UI
function drawPoincare() {
  const c = document.getElementById('poincare');
  if (!c) return;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 150, 150);
  g.strokeStyle = SKIN.border; g.lineWidth = 1;
  g.beginPath(); g.arc(75, 75, 58, 0, 7); g.stroke();
  g.beginPath(); g.ellipse(75, 75, 58, 20, 0, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(17, 75); g.lineTo(133, 75); g.moveTo(75, 17); g.lineTo(75, 133); g.stroke();
  const aEl = document.getElementById('polAngle'), cEl = document.getElementById('polChi');
  const a = aEl ? +aEl.value : 0, chi = cEl ? +cEl.value : 0;
  const j = jonesFrom(a, chi);
  const st = stokes(j);
  const p = poincarePoint(st);
  const x = 75 + 58 * p.x, y = 75 - 58 * p.z;
  g.fillStyle = SKIN.accent; g.beginPath(); g.arc(Math.max(18, Math.min(132, x)), Math.max(18, Math.min(132, y)), 5, 0, 7); g.fill();
  g.fillStyle = SKIN.dim; g.font = '9px ui-monospace';
  g.fillText('S1', 120, 84); g.fillText('S3', 78, 22);
  const info = document.getElementById('polInfo');
  const e = ellipseFromStokes(st);
  if (info) info.innerHTML = `Jones: Ex=${j.ex.re.toFixed(2)}, Ey=${j.ey.re.toFixed(2)}${j.ey.im >= 0 ? '+' : ''}${j.ey.im.toFixed(2)}i<br>Stokes: S1=${st.Q.toFixed(2)} S2=${st.U.toFixed(2)} S3=${st.V.toFixed(2)}<br>ψ=${e.psi.toFixed(1)}° χ=${e.chi.toFixed(1)}° (${e.handed})`;
}

function drawSpectrum(key) {
  const c = document.getElementById('specCanvas');
  if (!c) return;
  const g = c.getContext('2d');
  const W = c.width, H = c.height;
  g.fillStyle = rgbaOf(SKIN.stage, 0.85); g.fillRect(0, 0, W, H);
  const spec = presetSpectrum(key || 'sun');
  if (!spec) return;
  const samp = spec.samples(160);
  const lams = samp.map((x) => x.lam);
  let lo = Math.min(...lams), hi = Math.max(...lams);
  if (spec.kind === 'mono') { lo = spec.lambda * 0.95; hi = spec.lambda * 1.05; }
  const wmax = Math.max(...samp.map((x) => x.w));
  for (let x = 0; x < W; x++) {
    const lam = lo + (hi - lo) * (x / W);
    const [r, gg, b] = wavelengthToRGB(lam);
    g.fillStyle = `rgba(${r * 255 | 0},${gg * 255 | 0},${b * 255 | 0},0.18)`;
    g.fillRect(x, 0, 1, H);
  }
  g.strokeStyle = SKIN.accent; g.beginPath();
  for (let x = 0; x < W; x++) {
    const lam = lo + (hi - lo) * (x / W);
    let w = 0;
    for (const sp of samp) if (Math.abs(sp.lam - lam) < (hi - lo) / 40) w = Math.max(w, sp.w);
    const y = H - 4 - (w / wmax) * (H - 10);
    if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.stroke();
  const info = document.getElementById('specInfo');
  if (info) {
    const pk = spec.peakLambda;
    const [r, gg, b] = spec.color();
    info.innerHTML = `${spec.name}<br>λ_pik=${(pk * 1e9).toFixed(0)} nm · szerokość=${(spec.bandwidth * 1e9).toFixed(1)} nm · L_spójności=${(spec.coherenceLength * 1e9 / 1e3).toFixed(1)} µm<br><span class="swatch" style="background:rgb(${r * 255 | 0},${gg * 255 | 0},${b * 255 | 0})"></span>kolor postrzegany`;
  }
}

/** Czeka, aż solver skończy bieżącą klatkę (max ~3 s) — pomiar nie może
 *  "po cichu" wracać tylko dlatego, że akurat leci klatka symulacji. */
async function waitIdle(maxMs = 3000) {
  const t0 = performance.now();
  while (state.busy && performance.now() - t0 < maxMs) await new Promise((r) => setTimeout(r, 40));
}

// ---------------------------------------------------------------- metryki
/** Kontur NTFF wokół obiektów sceny (bez ukrytych i ekranów). */
function metricsContour(scene, g, skipHidden = true) {
  let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
  for (const o of scene.objects) {
    if ((skipHidden && o.hidden) || o.isScreen || o.isProbe) continue;
    const b = bounds(o);
    minx = Math.min(minx, b.minx); miny = Math.min(miny, b.miny);
    maxx = Math.max(maxx, b.maxx); maxy = Math.max(maxy, b.maxy);
  }
  if (!isFinite(minx)) return null;
  const cx = (minx + maxx) / 2 / g.dx, cy = (miny + maxy) / 2 / g.dx;
  const R = Math.hypot((maxx - minx) / 2 / g.dx, (maxy - miny) / 2 / g.dx) + 6;
  return { cx, cy, R: Math.min(R, Math.min(g.nx, g.ny) / 2 - 3) };
}

async function runMetrics(contourOverride = null) {
  if (state.measuring) return;
  state.playing = false; $('#btnPlay').textContent = '▶';
  await waitIdle();
  hud('Pomiar: stabilizacja pola i DFT…', 'info');
  await runSteady();
  const g = state.grid;
  const src = state.scene.sources.find((s) => s.type === 'tfsf' || s.boxWorld);
  if (!src) { hud('Brak źródła TF/SF — pomiar SCS wymaga fali płaskiej.', 'err'); return; }
  const angle = (src.angle || 0) * Math.PI / 180;
  const inc = {
    k: 2 * Math.PI / g.lambdaCells, amp: src.wave?.amp ?? 1,
    kx: Math.cos(angle), ky: Math.sin(angle),
    HxS: Math.sin(angle), HyS: -Math.cos(angle),
    ExS: -Math.sin(angle), EyS: Math.cos(angle),
  };
  // kontur wokół wszystkich obiektów (albo podany z zewnątrz — A/B mierzy oba
  // przypadki TYM SAMYM konturem, inaczej różnica σ jest efektem geometrii pomiaru)
  const c = contourOverride || metricsContour(state.scene, g);
  if (!c) { hud('Brak obiektów do pomiaru.', 'err'); return; }
  const msg = await new Promise((res, rej) => {
    waiters.push({ type: 'metrics', res });
    waiters.push({ type: 'error', res: (m) => rej(new Error(m.message)) });
    worker.postMessage({ type: 'metrics', contour: { cx: c.cx, cy: c.cy, R: c.R, M: 240 }, inc });
  }).catch((e) => { hud('Pomiar nieudany: ' + e.message, 'err'); return null; });
  if (!msg) return;
  state.metrics = { ...msg.res, sigmaCells: msg.res.sigma, sigma: msg.res.sigma / g.lambdaCells, sigmaFar: msg.res.sigmaFar / g.lambdaCells };
  hud(`σ = ${msg.res.sigma.toFixed(2)} λ (spójność NTFF: ${msg.res.consistency.toFixed(2)})`, 'info');
  renderPanel();
}
// ---------------------------------------------------------------- A/B płaszcza

async function runAB() {
  if (state.measuring) return;
  state.playing = false; $('#btnPlay').textContent = '▶';
  await waitIdle();
  const cloak = state.scene.objects.find((o) => o.cloak);
  if (!cloak) { hud('Brak płaszcza na scenie — dodaj z menu „+” → płaszcz.', 'err'); return; }
  state.measuring++;
  try {
    // TEN SAM kontur dla obu przypadków — inaczej "redukcja" mierzy zmianę
    // geometrii konturu, a nie wpływ płaszcza (błąd systematyczny +dB).
    const contour = metricsContour(state.scene, state.grid);
    hud('A/B: pomiar z płaszczem…', 'info');
    await runMetrics(contour);
    const withCloak = state.metrics?.sigma;
    const withPattern = state.metrics?.pattern;
    cloak.hidden = true;
    await rebuild();
    hud('A/B: pomiar bez płaszcza…', 'info');
    await runMetrics(contour);
    const bare = state.metrics?.sigma;
    cloak.hidden = false;
    await rebuild();
    if (!(withCloak > 0) || !(bare > 0)) { hud('A/B: pomiar nieudany (brak σ).', 'err'); return; }
    const db = 10 * Math.log10(withCloak / bare);
    state.abResult = { cloaked: withCloak, bare, db, invis: Math.max(0, 1 - withCloak / bare), pattern: withPattern, contourR: contour ? contour.R / state.grid.lambdaCells : null };
    hud(`A/B: σ ${bare.toFixed(1)}λ → ${withCloak.toFixed(1)}λ = ${db.toFixed(1)} dB`, db < -3 ? 'info' : 'err');
    renderPanel();
  } finally {
    state.measuring = Math.max(0, state.measuring - 1);
  }
}

async function runSteady() {
  // jeśli właśnie trwa przebudowa siatki (edycja sceny), poczekaj — inaczej pomiar startuje w połowie
  for (let i = 0; i < 60 && state.busy; i++) await new Promise((r) => setTimeout(r, 50));
  const g = state.grid;
  const periods = 18;
  const stepsPerPeriod = Math.round(g.lambdaCells / g.dt);
  // musimy najpierw NApełnić domenę (przejście fali), potem uśrednić w stanie ustalonym
  const cross = Math.round(1.9 * Math.max(g.nx, g.ny) / g.dt);
  const total = Math.max(periods * stepsPerPeriod, cross);
  const chunk = Math.max(1, Math.min(total, Math.round(stepsPerPeriod / 2)));
  state.busy = true;
  state.measuring++;
  worker.postMessage({ type: 'reset' });
  const t0 = performance.now();
  let prog = null;
  try {
    for (let done = 0; done < total; done += chunk) {
      const wait = waitFor('frame');
      worker.postMessage({ type: 'run', steps: chunk, display: { kind: 'absE2', comp: 'Ez' } });
      // Nie czekaj wiecznie: błąd solvera / zgubiona wiadomość nie może zawiesić
      // wielo-λ ani pomiaru w stanie "busy" na zawsze.
      const got = await Promise.race([
        wait,
        new Promise((res) => setTimeout(() => res(null), 30000)),
      ]);
      if (!got) {
        hud('Solver nie odpowiedział w 30 s — przerywam przebieg.', 'err');
        break;
      }
      const frac = Math.min(1, done / total);
      if (!prog) { prog = document.createElement('div'); prog.className = 'hudItem info'; $('#hud').appendChild(prog); }
      prog.textContent = `Symulacja: ${(frac * 100).toFixed(0)}% (krok ${done}/${total}, ${((performance.now() - t0) / 1000).toFixed(1)} s)`;
    }
  } finally {
    if (prog) prog.remove();
    state.measuring = Math.max(0, state.measuring - 1);
    state.busy = false;
  }
  refreshScreens();
  worker.postMessage({ type: 'heat' });
  await refreshProbes();
}

// ---------------------------------------------------------------- światło wielobarwne (K przebiegów)
/**
 * Plan λ z presetu widmowego: mono -> 1 λ, linie -> K najsilniejszych linii,
 * widmo ciągłe -> K próbek w zakresie (widzialne przycinamy do 380–780 nm),
 * waga = gęstość widmowa (uśredniona w oknie).
 */
function buildMultiPlan() {
  const K = Math.max(1, Math.min(10, state.settings.spectralN | 0));
  const spec = presetSpectrum(state.settings.specKey) || presetSpectrum('sun');
  if (spec.kind === 'mono') return [{ lam: spec.lambda, w: 1 }];
  if (spec.kind === 'lines') {
    const lines = [...spec.lines].sort((a, b) => b.w - a.w).slice(0, K);
    const wmax = Math.max(...lines.map((l) => l.w), 1e-12);
    return lines.map((l) => ({ lam: l.lam, w: l.w / wmax }));
  }
  const s = spec.samples(600).filter((x) => x.w > 0);
  const vis = s.filter((x) => x.lam >= 380e-9 && x.lam <= 780e-9);
  const pool = vis.length >= 20 ? vis : s;
  const lo = pool[0].lam, hi = pool[pool.length - 1].lam;
  const out = [];
  const hw = Math.max((hi - lo) / (2 * K), 1e-12);
  for (let k = 0; k < K; k++) {
    const lam = K === 1 ? 0.5 * (lo + hi) : lo + ((hi - lo) * k) / (K - 1);
    let sum = 0, cnt = 0;
    for (const x of pool) if (Math.abs(x.lam - lam) <= hw) { sum += x.w; cnt++; }
    out.push({ lam, w: cnt ? sum / cnt : 1e-6 });
  }
  const wmax = Math.max(...out.map((x) => x.w), 1e-12);
  for (const x of out) x.w /= wmax;   // wagi względne (1 = najjaśniejsza λ)
  return out;
}

function requestDftMap() {
  return new Promise((res) => {
    // timeout: gdyby wiadomość zginęła, bieg wielo-λ nie może wisieć w nieskończoność
    const timer = setTimeout(() => res(null), 10000);
    waiters.push({ type: 'mapDft', res: (m) => { clearTimeout(timer); res(m); } });
    worker.postMessage({ type: 'mapDft', kind: 'dftAmp', comp: state.scene.pol === 'TMz' ? 'Ez' : 'Hz' });
  });
}

/**
 * Wielo-λ jako K OSOBNYCH przebiegów FDTD:
 *   dla każdej λ: przebuduj siatkę (dx = λ/N) → stan ustalony → mapa amplitudy DFT
 *   potem: Σ w_k·⟨|E_k|²⟩ (niespójnie, bo różne λ nie interferują w świetle termicznym)
 * Zaletą jest pełna poprawność (materiały zależne od λ, płaszcze tensorowe),
 * kosztem K× czasu.
 */
/** Start trybu koloru: czeka na wolny solver i uruchamia przebiegi λ. */
async function startColorMode() {
  const sel = document.querySelector('#viewKind');
  const revert = () => {
    state.multi.wantRGB = false;
    if (state.settings.viewKind === 'multiRGB') {
      state.settings.viewKind = 'intensityAvg';
      if (sel) sel.value = 'intensityAvg';
      drawLegend();
    }
  };
  if (state.multi.rgb) { renderMultiRGB(); return; }

  // Jeśli wielo-λ już trwa, dopisujemy się do niego: runMultiLambda na końcu
  // sprawdzi wantRGB i zbuduje także obraz koloru.
  state.multi.wantRGB = true;
  if (state.multi.running) {
    hud('Wielo-λ już trwa — kolor zostanie policzony po jego zakończeniu.', 'info');
    return;
  }

  hud('Tryb koloru (RGB): liczę K przebiegów λ (kilka minut; Stop przerywa).', 'info');
  // zatrzymaj bieżące odtwarzanie, żeby state.busy nie blokowało startu
  state.playing = false; $('#btnPlay').textContent = '▶';
  // czekaj do 20 s na wolny solver (dłuższe przebudowy / klatki)
  for (let i = 0; i < 200 && (state.busy || state.measuring); i++) {
    await new Promise((r) => setTimeout(r, 100));
  }
  if (state.multi.running) {
    hud('Wielo-λ już trwa — kolor zostanie policzony po jego zakończeniu.', 'info');
    return;
  }
  if (state.busy || state.measuring) {
    revert();
    hud('Nie mogę teraz wystartować trybu koloru (solver zajęty) — spróbuj ponownie.', 'err');
    return;
  }
  runMultiLambda();
  // runMultiLambda ustawia running synchronicznie, przed pierwszym await
  if (!state.multi.running) {
    revert();
    hud('Tryb koloru: nie udało się wystartować przebiegów λ.', 'err');
  }
}

function renderMultiRGB() {
  const rgb = state.multi.rgb;
  const g = state.grid;
  if (rgb && g && rgb.nx === g.nx && rgb.ny === g.ny) {
    field.renderRGB(rgb.bytes, rgb.nx, rgb.ny);
    fitFieldCanvas();
  }
  drawLegend();
}

async function runMultiLambda() {
  if (state.busy || state.measuring || state.multi.running) return;
  const plan = buildMultiPlan();
  if (!plan.length) return;
  let wantRGB = !!(state.multi.wantRGB || state.settings.viewKind === 'multiRGB');
  state.multi.wantRGB = false;
  state.rebuildPending = false;   // zaległa przebudowa nie może unieważnić wyniku
  const lam0 = state.scene.lambda;
  const W = state.scene.domain.W, H = state.scene.domain.H;
  state.multi.running = true; state.multi.done = 0;
  state.multi.total = plan.length;
  state.measuring++;
  state.playing = false; $('#btnPlay').textContent = '▶';
  const maps = [];
  const t0 = performance.now();
  // Trwały pasek postępu: lambda, numer przebiegu i procent. Element musi
  // przetrwać drawHud() wołane przez rebuild() — dlatego doklejamy go ponownie.
  const prog = document.createElement('div');
  prog.className = 'hudItem info';
  const setProg = (text) => {
    prog.textContent = text;
    if (!prog.isConnected) $('#hud').appendChild(prog);
  };
  try {
    for (let k = 0; k < plan.length && state.multi.running; k++) {
      const { lam, w } = plan[k];
      const nm = (lam * 1e9).toFixed(0);
      const line = `${tr('Kolor RGB: obliczam λ =')} ${nm} nm (${k + 1}/${plan.length}, ${Math.round((k / plan.length) * 100)}%)…`;
      setProg(line);
      state.scene.lambda = lam;
      await rebuild();
      setProg(line);               // drawHud() w rebuild() czyści #hud
      await runSteady();
      const m = await requestDftMap();
      if (!m || !m.buf) break;
      maps.push({ lam, w, nx: m.nx, ny: m.ny, dx: W / m.nx, dftCount: m.dftCount, buf: m.buf });
      state.multi.done = k + 1;
      setProg(`${tr('Kolor RGB: obliczam λ =')} ${nm} nm (${k + 1}/${plan.length}, ${Math.round(((k + 1) / plan.length) * 100)}%) ✓`);
    }
  } catch (e) {
    console.error('multi-λ:', e);
    hud(`Wielo-λ: błąd — ${e.message || e}`, 'err');
  } finally {
    state.multi.running = false;
    state.scene.lambda = lam0;      // wracamy do λ sceny
    await rebuild();
    state.measuring--;
  }
  // Jeśli użytkownik wybrał kolor już w trakcie przebiegu, dokończ go w RGB.
  wantRGB = wantRGB || !!state.multi.wantRGB || state.settings.viewKind === 'multiRGB';
  state.multi.wantRGB = false;
  if (!maps.length) { prog.remove(); hud('Wielo-λ: brak wyników.', 'err'); renderPanel(); return; }
  state.rebuildPending = false;   // jw.: świeżo policzone mapy nie mogą zostać zaraz unieważnione

  const wsum = maps.reduce((s, m) => s + m.w, 0) || 1;
  const g = state.grid;             // siatka po powrocie do λ0
  const dx0 = g.dx;
  const N = g.nx * g.ny;
  const sum = new Float32Array(N);
  // Kompozycja koloru (wizualizacja percepcyjna): każdą λ sprowadzamy do
  // porównywalnej jasności (percentyl mapy), barwimy pełnym nasyceniem λ
  // i sumujemy w liniowym RGB; na końcu jedna ekspozycja + sRGB.
  const R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N);
  const toLin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  for (const m of maps) {
    const ww = 0.5 * (m.w / wsum);  // 0.5: amplituda fazora -> średnie natężenie A²/2
    // 99,5 percentyl amplitudy tej λ -> równe „jasności" kolorów w obrazie
    const samp = [];
    const st = Math.max(1, Math.floor(m.buf.length / 3000));
    for (let q = 0; q < m.buf.length; q += st) samp.push(m.buf[q] * m.buf[q]);
    samp.sort((a, b) => a - b);
    const pA = samp.length ? samp[Math.floor(0.995 * (samp.length - 1))] : 0;
    const inv = (m.w || 1) / Math.max(pA, 1e-12);
    const [cr, cg, cb] = wavelengthToRGB(m.lam, true).map(toLin);
    for (let j = 0; j < g.ny; j++) {
      const fy = ((j + 0.5) * dx0) / m.dx - 0.5;
      const j0 = Math.max(0, Math.min(m.ny - 1, Math.floor(fy)));
      const j1 = Math.min(m.ny - 1, j0 + 1);
      const ty = Math.max(0, Math.min(1, fy - j0));
      for (let i = 0; i < g.nx; i++) {
        const fx = ((i + 0.5) * dx0) / m.dx - 0.5;
        const i0 = Math.max(0, Math.min(m.nx - 1, Math.floor(fx)));
        const i1 = Math.min(m.nx - 1, i0 + 1);
        const tx = Math.max(0, Math.min(1, fx - i0));
        const b = m.buf, N2 = m.nx;
        const a0 = b[i0 + j0 * N2], a1 = b[i1 + j0 * N2], b0 = b[i0 + j1 * N2], b1 = b[i1 + j1 * N2];
        const A = (a0 * (1 - tx) + a1 * tx) * (1 - ty) + (b0 * (1 - tx) + b1 * tx) * ty;
        const A2 = A * A;
        const idx = i + j * g.nx;
        sum[idx] += ww * A2;
        // pierwiastek: kompresja dynamiki, inaczej wiązki po pryzmacie
        // (kilka % amplitudy źródła) były praktycznie czarne
        const qq = Math.pow(Math.max(A2 * inv, 0), 0.5);
        R[idx] += qq * cr; G[idx] += qq * cg; B[idx] += qq * cb;
      }
    }
  }

  // Ekspozycja: percentyl 99,5 najjaśniejszego kanału (odporny na piki), potem sRGB.
  const lum = [];
  const lstep = Math.max(1, Math.floor(N / 4000));
  for (let i = 0; i < N; i += lstep) lum.push(Math.max(R[i], G[i], B[i]));
  lum.sort((a, b) => a - b);
  const p995 = lum.length ? lum[Math.floor(0.995 * (lum.length - 1))] : 0;
  const escale = 1 / Math.max(p995, 1e-12);
  const bytes = new Uint8ClampedArray(N * 4);
  // Lekkie podbicie cieni (gamma 0.6), inaczej wiązki po pryzmacie są zbyt ciemne
  // względem bliskiego pola źródła i "tęcza" ginie na czarnym tle.
  const tone = (v) => Math.pow(srgbEncode(v), 0.6);
  for (let i = 0; i < N; i++) {
    const r = tone(Math.min(1, Math.max(0, R[i] * escale)));
    const gg = tone(Math.min(1, Math.max(0, G[i] * escale)));
    const b = tone(Math.min(1, Math.max(0, B[i] * escale)));
    bytes[i * 4] = r * 255; bytes[i * 4 + 1] = gg * 255; bytes[i * 4 + 2] = b * 255; bytes[i * 4 + 3] = 255;
  }
  const rgb = { bytes, nx: g.nx, ny: g.ny, lamMin: maps[0].lam, lamMax: maps[maps.length - 1].lam };

  state.multi = {
    ...state.multi, maps, sum, rgb, elapsed: (performance.now() - t0) / 1000,
    plan: maps.map((m) => ({ lam: m.lam, w: m.w / wsum })),
  };
  state.rebuildPending = false;
  state.settings.viewKind = wantRGB ? 'multiRGB' : 'multi';
  const sel = $('#viewKind'); if (sel) sel.value = state.settings.viewKind;
  renderPanel();
  drawOverlay();
  const nm = (l) => (l * 1e9).toFixed(0);
  if (wantRGB) {
    renderMultiRGB();
    hud(`Kolor RGB: ${maps.length} λ (${nm(maps[0].lam)}–${nm(maps[maps.length - 1].lam)} nm), ${state.multi.elapsed.toFixed(0)} s. Wizualizacja percepcyjna (CIE/sRGB), nie pomiar widma. Wąska wiązka i większa domena = wyraźniejszy rozdział barw.`, 'info');
  } else {
    showFrame(state.multi.sum);
    hud(`Suma ${maps.length} λ: ${nm(maps[0].lam)}–${nm(maps[maps.length - 1].lam)} nm, ${state.multi.elapsed.toFixed(0)} s. Skala: średnia ważona ⟨|E|²⟩.`, 'info');
  }
  prog.remove();
}

function stopMultiLambda() {
  if (state.multi.running) { state.multi.running = false; hud('Wielo-λ: przerwano po zakończeniu bieżącej λ.', 'err'); }
}

async function refreshProbes() {
  if (state.busy) return;
  const msg = await new Promise((res) => { waiters.push({ type: 'probes', res }); worker.postMessage({ type: 'probes' }); });
  paintProbeChart(msg);
}

function paintProbeChart(msg) {
  const c = document.getElementById('probeChart');
  if (!c) return;
  const list = (msg.probes || []).filter((p) => p.history && p.history.length > 4);
  if (!list.length) {
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = SKIN.dim; g.font = '11px ui-monospace';
    g.fillText(tr('Brak danych — uruchom symulację z sondą'), 12, 22);
    return;
  }
  // pokaż ostatnie ~8 okresów, żeby sinus był czytelny (1500 punktów to czarny blok)
  const h = list[0].history.slice(-560);
  const h1 = list[1] ? list[1].history.slice(-560) : null;
  const n = h.length;
  const chart = new Chart(c, { padding: 40 });
  const series = [{ x: Array.from(h, (_, i) => i * (msg.dt || 1)), y: Array.from(h), color: SKIN.accent2, label: list[0].name || 'sonda 1' }];
  if (h1) series.push({ x: Array.from(h1, (_, i) => i * (msg.dt || 1)), y: Array.from(h1), color: SKIN.info, label: list[1].name || 'sonda 2' });
  chart.plot(series, { xLabel: 't (jedn. siatki)', yLabel: 'pole' });
  const fc = document.getElementById('fftChart');
  if (fc && n > 64) {
    const full = list[0].history;
    let N = 1; while (N * 2 <= full.length && N < 4096) N *= 2;
    const re = new Float64Array(N), im = new Float64Array(N);
    let mean = 0; for (let i = 0; i < N; i++) mean += full[full.length - N + i]; mean /= N;
    for (let i = 0; i < N; i++) {
      const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));   // okno Hanna: mniej przecieku
      re[i] = (full[full.length - N + i] - mean) * w;
    }
    fft(re, im);
    const xs = [], ys = [];
    for (let i = 1; i < N / 2; i++) { xs.push(i / (N * (msg.dt || 1))); ys.push(Math.hypot(re[i], im[i])); }
    new Chart(fc, { padding: 40 }).plot([{ x: xs, y: ys, color: SKIN.info, label: '|FFT|' }], { xLabel: 'f (1/komórkę)', yLabel: 'amplituda' });
  }
}

/** Wykres profilu na ekranie obserwacyjnym (panel po prawej). */
function drawScreenChart(o) {
  const c = document.getElementById('screenChart');
  const pr = o && o._profile;
  if (!c || !pr) return;
  const mx = pr.max || 1;
  const xs = Array.from({ length: pr.n }, (_, k) => k / (pr.n - 1));
  const ys = Array.from(pr.I, (v) => v / mx);
  new Chart(c, { padding: 40 }).plot([{ x: xs, y: ys, color: SKIN.info, label: '|E|²' }],
    { xLabel: 'pozycja na ekranie →', yLabel: 'I / I_max' });
}

function drawHeatChart(o) {
  const c = document.getElementById('heatChart');
  if (!c) return;
  const hist = state.heatHist[o.id] || [];
  if (!hist.length) return;
  const dx = state.grid ? state.grid.dx : 1;
  const th = arealHeatCapacity(o);
  const A = Math.max(1e-18, o.w * o.h);
  const seriesP = { x: hist.map((p) => p.t), y: hist.map((p) => p.p), color: SKIN.accent2, label: 'P̄' };
  const seriesT = { x: hist.map((p) => p.t), y: hist.map((p) => p.e / (th.CA * A)), color: SKIN.info, label: 'ΔT (wzgl.)' };
  new Chart(c, { padding: 40 }).plot([seriesP, seriesT], { xLabel: 't (jedn. siatki)', yLabel: 'P̄ , ΔT' });
}

function drawPatternChart() {
  const c = document.getElementById('patChart');
  if (!c) return;
  const pat = state.abResult?.pattern || state.metrics?.pattern;
  const phi = state.metrics?.phi;
  if (!pat || !phi) return;
  const ys = pat.map((v) => 10 * Math.log10(Math.max(v, 1e-20)));
  new Chart(c, { padding: 32 }).plot([{ x: phi, y: ys, color: SKIN.info, label: 'dσ/dφ' }], { xLabel: 'φ [°]', yLabel: 'dB' });
}

// ---------------------------------------------------------------- HUD / modal
function hud(text, cls = 'info') {
  const el = document.createElement('div');
  el.className = `hudItem ${cls}`; el.textContent = text;
  $('#hud').appendChild(el);
  setTimeout(() => el.remove(), 6000);
}
function drawHud(warnings) {
  $('#hud').innerHTML = '';
  for (const w of warnings || []) {
    const el = document.createElement('div');
    el.className = `hudItem ${w.level === 'error' ? 'err' : w.level === 'info' ? 'info' : ''}`;
    el.textContent = w.msg;
    $('#hud').appendChild(el);
  }
}
function showModal(html) {
  $('#modalBody').innerHTML = html;
  $('#modal').classList.remove('hidden');
  const c = $('#modalClose'); if (c) c.style.visibility = '';   // domyślnie widoczny
}
$('#modalClose') && ($('#modalClose').onclick = () => $('#modal').classList.add('hidden'));
$('#modal') && ($('#modal').onclick = (e) => { if (e.target.id === 'modal') $('#modal').classList.add('hidden'); });

function aboutHTML() {
  const email = 'lukas.home.page@gmail.com';
  return `<div class="aboutBox">
    <h3>${APP_NAME} (${APP_VERSION})</h3>
    <div class="aboutAuthor">${tr('autor')}: Łukasz Wyporek</div>
    <div class="aboutMail">${tr('kontakt')}: <a href="mailto:${email}">${email}</a> · ${tr('strona')}: <a href="https://lukashp.pl" target="_blank" rel="noreferrer">lukashp.pl</a></div>
    <div class="aboutMail">GitHub: <a href="https://github.com/Elektronix-LTD/LukasLightSimulator" target="_blank" rel="noreferrer">Elektronix-LTD/LukasLightSimulator</a></div>
    <p class="aboutText">${tr('Symulator może zawierać błędy (i je zawiera). Bardzo zachęcam do poprawek jeśli ktoś ma czas - repozytorium na GitHub jest publiczne i bardzo chętnie przyjmuje PullRequesty. Symulator został zvibecodowany na moje własne potrzeby, ale zdecydowałem się go upublicznić (abyście nie musieli przepalać tylu milionów tokenów które na niego przepaliłem). Dołożyłem wszelkich starań aby wyłapać błędy (wyłapałem kilkaset), jednak moja wiedza jest ograniczona ponieważ jestem tylko amatorem-pasjonatą fizyki.')}</p>
    <p class="aboutThanks">Podziękowania dla Igora, twórcy kanału <a href="https://www.youtube.com/c/Smartgasm" target="_blank" rel="noreferrer">Smartgasm</a> na YouTube, za inspirację do eksperymentów z fizyką.</p>
    <p class="aboutAds">Strona wyświetla reklamy Google AdSense (pliki cookie i personalizacja reklam).</p>
    <div class="aboutPatch">${tr('Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF · weryfikacja: tests/ + docs/VALIDATION.md')}</div>
  </div>`;
}

/** Odświeża badge tempa — natychmiast po zmianie języka (bez czekania na klatkę). */
function updateFpsBadge() {
  const badge = $('#fpsBadge');
  if (!badge) return;
  const rate = state.stats.rate;
  const fps = state.stats.fps;
  if (!(rate > 0)) return;   // brak danych: nie nadpisuj badge
  badge.textContent = `${rate.toFixed(0)} ${tr('kroków/s')} · ${fps.toFixed(0)} FPS`;
}

// ---------------------------------------------------------------- pomoc (README w wielu językach)
const HELP_FILES = {
  pl: 'README.pl.md', en: 'README.md', es: 'README.es.md',
  ro: 'README.ro.md', ru: 'README.ru.md', fr: 'README.fr.md', hi: 'README.hi.md', zh: 'README.zh.md',
};
const helpCache = new Map();   // file -> treść

/** Wczytuje README w języku interfejsu (fallback: EN, potem PL). */
async function openHelp() {
  const lng = curLang();
  const primary = HELP_FILES[lng] || HELP_FILES.en;
  const chain = [primary, HELP_FILES.en, HELP_FILES.pl].filter((f, i, a) => f && a.indexOf(f) === i);
  showModal('<div class="hint">Loading documentation…</div>');
  let src = null, used = null, lastErr = null;
  for (const file of chain) {
    try {
      if (!helpCache.has(file)) {
        const res = await fetch(file, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        helpCache.set(file, await res.text());
      }
      src = helpCache.get(file);
      used = file;
      break;
    } catch (e) { lastErr = e; }
  }
  if (!src) {
    showModal(`<h3>Help unavailable</h3>
      <p class="hint">Could not load documentation (${String(lastErr?.message || lastErr)}).
      Open the app via HTTP, e.g. <code>python -m http.server 8123</code>.</p>
      <p class="hint">Shortcuts: <b>V</b> select, <b>H</b> pan, <b>space</b> start/pause,
      <b>.</b> step, <b>R</b> reset, <b>A</b> add object, <b>P</b> probe, <b>L</b> screen, <b>F1</b> help.</p>`);
    return;
  }
  try {
    const { html } = renderMarkdown(src);
    showModal(html);
    for (const a of $$('#modalBody a[href^="#"]')) {
      a.onclick = (e) => {
        e.preventDefault();
        const el = document.getElementById(a.getAttribute('href').slice(1));
        if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
      };
    }
    void used;
  } catch (err) {
    showModal(`<h3>Help unavailable</h3>
      <p class="hint">Markdown rendering failed: ${String(err.message || err)}.</p>`);
  }
}

// ---------------------------------------------------------------- eksport
function exportPNG() {
  const scale = 1;
  const w = state.grid?.nx || 800, h = state.grid?.ny || 600;
  const c = document.createElement('canvas');
  c.width = w * scale; c.height = h * scale;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(glc, 0, 0, c.width, c.height);
  c.toBlob((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `lukas_light_simulator_${state.settings.viewKind}_${Date.now()}.png`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
}
function saveProject() {
  const j = state.scene.toJSON();
  j.settings = state.settings;
  const blob = new Blob([JSON.stringify(j, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `lukas_light_simulator_project_${Date.now()}.json`;
  a.click(); URL.revokeObjectURL(a.href);
  markSaved();
}
function loadProject(e) {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const j = JSON.parse(r.result);
      state.scene = Scene.fromJSON(j);
      if (j.settings) Object.assign(state.settings, j.settings);
      $('#lambda').value = (state.scene.lambda * 1e9).toFixed(1);
      $('#lambdaUnit').value = 'nm';
      fitView(); rebuild(); clearFieldView(); drawOverlay(); updateLambdaInfo();
      markSaved();
      hud('Projekt wczytany.', 'info');
    } catch (err) { hud('Błąd wczytywania: ' + err.message, 'err'); }
  };
  r.readAsText(f);
}

// ---------------------------------------------------------------- debug/API
window.__api = { state, get worker() { return worker; }, stepOnce, rebuild, runSteady, runMetrics, runAB, drawOverlay, buildPreset, startDimEdit, parseDim, dimUnderPointer, drawObjectScore: () => state.dimHits };

init();
