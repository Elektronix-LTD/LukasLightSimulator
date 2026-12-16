# Lukas Light Simulator

**2D electromagnetic wave simulator - full Maxwell equations, FDTD (Yee grid).**
Version: see the app header (bumped on every commit).

Documentation languages: **EN** (this file) · [PL](README.pl.md) · [ES](README.es.md) · [RO](README.ro.md) · [RU](README.ru.md) · [FR](README.fr.md) · [HI](README.hi.md) · [ZH](README.zh.md)

Author: **Łukasz Wyporek** · contact: [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com) · website: [lukashp.pl](https://lukashp.pl)

Repository: [github.com/Elektronix-LTD/LukasLightSimulator](https://github.com/Elektronix-LTD/LukasLightSimulator)

This is not ray tracing or a rainbow animation. Maxwell's equations are solved in the time domain:
propagation, reflection, refraction, diffraction, interference, resonances, material dispersion and
transformation optics (cloaks). The colour on screen is the real E/M field, not a graphic effect.

> The simulator may contain bugs (and it does). The repository is public - pull requests and fixes
> are very welcome. I tried hard to catch as many as I could (hundreds), but I am an amateur
> physics enthusiast, not a professional numerical analyst.

---

## Table of contents

1. [What it does](#what-it-does)
2. [Quick start](#quick-start)
3. [Interface](#interface)
4. [Keyboard shortcuts](#keyboard-shortcuts)
5. [View modes](#view-modes)
6. [Why |E| and |E|² flicker](#why-e-and-e2-flicker)
7. [Materials](#materials)
8. [Cloaks and transformation optics](#cloaks-and-transformation-optics)
9. [Multicolour light](#multicolour-light)
10. [Changing geometry during a run](#changing-geometry-during-a-run)
11. [Metrics and detectors](#metrics-and-detectors)
12. [How to check the simulator is not lying](#how-to-check-the-simulator-is-not-lying)
13. [Validation - measured numbers](#validation---measured-numbers)
14. [Performance](#performance)
15. [Project structure](#project-structure)
16. [Out of scope](#out-of-scope)
17. [Author and contact](#author-and-contact)
18. [License](#license)

---

## What it does

- **Real-time 2D FDTD** (Web Worker, CPU): **TMz** (E ∥ z) and **TEz** (H ∥ z) polarization.
- **Yee grid** with subpixel boundary averaging (Farjadpour 2006) - without it staircasing causes fake scattering.
- **CPML** (convolutional PML) - measured reflection suppression **-96 dB**.
- **TF/SF** - plane wave injected analytically with the numerical phase velocity; leakage **7·10⁻⁸**.
- **ADE dispersion**: Drude, Drude-Lorentz, Lorentz, Debye (gold, silver, aluminium, water, plasma).
- **2×2 + zz tensor materials** - anisotropy, birefringence, negative ε/μ, ENZ, PEC/PMC.
- **Material functions** - custom ε(x,y), μ(x,y) expressions with a dependency-free parser.
- **Transformation optics**: Pendry cylindrical cloak and carpet cloak.
- **Multicolour light** (up to 10 λ) as K independent runs and an incoherent intensity sum.
- **Scattering metrics** (NTFF, SCS), **A/B** cloak comparison, field probes, observation screen, absorber heating.
- **Live editing**: move and resize objects while the simulation runs, without resetting fields.

---

## Quick start

1. Start a server in the project directory (ES modules do not work from `file://`):

```
python -m http.server 8123
```

2. Open `http://127.0.0.1:8123/index.html`.
3. **The simulation starts automatically** - you immediately see a running wave (default scene: Young's double slit, 1 step per frame). Space or the Start button pauses/resumes.
4. Load another scene: **folder icon** in the left bar (hover to expand) → e.g. *Prism* or *Pendry cloak*.
5. Add your own objects with **`+`** (shortcut **A**); the speed slider accelerates the run.

---

## Interface

- **Left bar**: new simulation, scene folder, `+` (add object), source, **Detectors** (field probe + observation screen), **A/B**, info.
- **Colour scheme icon** (top right) = 4 GUI themes (choice remembered, incl. the vivid "Dziecięca").
- **Globe icon** = interface language: Polish, English, Spanish, Romanian, French, Hindi, Chinese. The choice is remembered; `tests/debug-i18n.js` enforces that every key exists in all languages.
- **App icon click** (waves → prism, top left) = **New simulation**. If the scene has unsaved changes, you are asked whether to *save the project and clear*, *clear without saving*, or *cancel*.
- **Canvas**: colour = selected field quantity; on top: objects, dimensions, probes, screen.
- **Right panel**: tabs *Scene*, *Source*, *Material*, *Metrics*, *Numerics*.
- **Bottom bar**: Start/Pause, step, reset, speed, readouts (step, t, Δt, λ/cell), PNG export, project save/load.

Clicking a dimension label on the canvas (**660 nm · 1.20λ**) opens an inline editor - you can type `350`, `350 nm`, `1.2λ`, etc.

When several objects overlap, clicking shows a **"Which object to select?"** menu ordered from topmost.

---

## Keyboard shortcuts

| key | action |
|---|---|
| V | select / move |
| H | pan view (or middle mouse button) |
| X / Y | while dragging: lock an axis |
| space | start / pause |
| . | single step |
| R | reset to t = 0 |
| F | fit view |
| A | add-object menu |
| N | new empty simulation |
| P / L | field probe / observation screen |
| Ctrl+D | duplicate object |
| Del | delete object |
| F1 | help (this file) |
| Esc | close menu |

---

## View modes

| mode | shows |
|---|---|
| Ez / Hy / Hx | instantaneous field (signed) |
| scattered field | total - incident (what the object did) |
| \|E\| | field magnitude (loses sign) |
| \|E\|² intensity (period average) | ⟨\|E\|²⟩ - stable brightness, for shadows and interference |
| \|E\|² instantaneous | raw E², flickers at 2ω (physics, not a bug) |
| \|S\| | Poynting magnitude (approximation) |
| energy density | u = ½(εE² + μH²) |
| ε_r / μ_r | material map |
| \|E\| (DFT) | steady-state phasor amplitude (no flicker) |
| phase (DFT) | phase map (relative, slope accurate) |
| λ sum | multicolour result (K runs) |

Scale: **linear** or **dB** (0 dB = maximum, -20 dB = 10× weaker). Use dB to judge a cloak.

---

## Why |E| and |E|² flicker

A monochromatic wave is `E(t) = A·cos(ωt)`; magnitude and square lose the sign:

| quantity | formula | behaviour |
|---|---|---|
| Ez | A·cos(ωt) | signed - looks like a wave, calm |
| \|E\| | A·\|cos(ωt)\| | zero **twice per period**, brightness pulses 0 → A |
| \|E\|² | A²·cos²(ωt) = (A²/2)(1 + cos 2ωt) | pulses at **2ω**, 0 → A² |

In a travelling wave the nodes move, so **the whole field flickers at 2ω** - also where the wave
simply passes through. It is a trigonometric identity, not reflection and not a solver bug.
In a standing wave the nodes are fixed and only the arrows pulse.

Three ways to get a stable image: **\|E\|² intensity (period average)** (2.4% ripple),
**\|E\| (DFT)** (phasor amplitude), or **pause** at a chosen phase.

---

## Materials

Library (`js/materials/library.js`): vacuum, air, water (optical and Debye), BK7, SiO₂, PMMA,
Al₂O₃, Si₃N₄, Si, GaAs, InP, Au, Ag, Al, Cu (Rakic 1998), ITO, ENZ, μ<0, PEC, PMC and a
**perfect absorber** (physically unrealizable, see below).

- ε and μ are **2×2 tensors + zz** - anisotropy and birefringence are possible.
- **Material functions**: arbitrary expressions, variables `x, y, z, w, h, d, lambda, f, t`;
  functions `sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss`, etc.
- **ADE dispersion** (Drude/Lorentz/Debye): exact in time, but needs a smaller step
  (`dt·ω_p ≲ 0.4`); the HUD shows when `dt` was reduced.
- **PEC/PMC**: ε = -10⁸, μ = 10⁸ (PEC) - implemented as the ideal-conductor limit.
- **Perfect absorber**: σ_e = σ_m (Z = 1) with a σ ramp - reflects nothing and decays exponentially.
  It does not exist in reality (needs magnetic conductivity); numerically it acts like a PML in one cell.

---

## Cloaks and transformation optics

- **Cylindrical cloak (Pendry 2006)** - mapping `r' = R1 + r(R2-R1)/R2`:
  ε_r = μ_r = (r-R1)/r, ε_φ = μ_φ = r/(r-R1), ε_z = μ_z = (R2/(R2-R1))²(r-R1)/r.
- **Carpet cloak** - tensor from the mapping Jacobian `ε = μ = J Jᵀ / det J`.

Physics we do not hide:

- the ideal cloak is **singular** at `r = R1` (ε_r → 0, ε_φ → ∞); without regularization the scheme
  blows up, so the code clamps the range (ε_r ≥ 0.2, ε_φ ≤ 6) - this spoils the matching,
- a passive cloak is **narrowband** (causality, Kramers-Kronig),
- the measured result on this solver is **-1.0 dB** scattering reduction (not "invisibility"),
  an honest negative result documented in `docs/VALIDATION.md`.

---

## Multicolour light

**K runs mode** (up to 10 λ): each wavelength is simulated **separately** (own grid `dx = λ/N`, own
steady state, own DFT amplitude map), then combined **incoherently**:

```
⟨I⟩ = Σ w_k ⟨|E_k|²⟩,   Σ w_k = 1
```

- weights come from the **spectral preset** (sun, fluorescent lamp, LED, lasers): lines → K strongest,
  continuous spectrum → K samples weighted by spectral density, mono → 1 λ,
- advantage: correct also for wavelength-dependent materials (gold, tensor cloaks),
- cost: **K× time** (2 λ on Young ≈ 68 s; 10 λ ≈ 6 min), with progress and a Stop button,
- the result is a **static map** (view "λ sum"), invalidated by any grid rebuild.

What we do **not** do: accumulating K frequencies in a single run with a single-tone source -
measured: neighbouring DFT bins read 38% of the tone amplitude (-8.4 dB), i.e. DFT window leakage,
not physics. That mode was removed from the UI.

---

## Changing geometry during a run

Moving and resizing objects works **without resetting fields**:

- the full material map for 520×320 costs ~3 s, so only the **rectangle** covering the old and new
  outline is recomputed (`buildMaterialPatch`), and the solver swaps ε/μ in those cells,
- the change reaches the solver **once, when the drag ends** (on mouse-up / committed dimension);
  while dragging the outline is dashed ("ghost"), because the material is not yet changed,
- cells that are or became **conductors** get their fields zeroed (in PEC fields "freeze" and would be
  released as a grid wave when the metal leaves - measured ×97 without this safeguard),
- dielectric changes preserve `D` (`E_new = E_old·ε_old/ε_new`), so there is no field jump,
- objects with ADE (dispersion) and meta-atom arrays require a full rebuild - then fields start from zero
  and the HUD says so explicitly.

---

## Metrics and detectors

- **Field probe**: measurement point, time trace + FFT (Metrics panel).
- **Observation screen**: a line (material = vacuum), |E|² profile, fringe visibility, inline preview.
- **SCS / NTFF**: scattering cross-section from a far-field contour; NTFF consistency shows measurement quality.
- **A/B cloak comparison**: two measurements with **the same contour** (otherwise you measure contour
  geometry, not the cloak) → reduction in dB and an "invisibility" percentage.
- **Heating**: P̄ = Σ J·E, absorbed energy `E_abs`, temperature rise `C_A = ρ·c_p·t` (relative calibration).

---

## How to check the simulator is not lying

- **Fresnel**: place a slab and measure |r|, |t| - compare with (1-n)/(1+n).
- **Mie**: scenario "PEC cylinder" - compare SCS with the Mie series (Metrics panel).
- **PML**: pulse + probe - no returning echo (tests: -96 dB).
- **Dispersion**: gold/silver with ADE - check that ε(λ) changes sign at the plasmon.
- **TF/SF**: outside the box the field should be purely scattered (leakage ~10⁻⁷).

Tests: `node tests/run.js` → **17/17** (Fresnel, CPML, TF/SF, energy, Drude, Mie/NTFF, TEz/TMz duality).

---

## Validation - measured numbers

| test | result | expected |
|---|---|---|
| Fresnel (n = 1.5) | \|r\| = 0.2, \|t\| = 0.8 | 0.2 / 0.8 |
| CPML (reflection) | -96 dB | < -60 dB |
| TF/SF (leakage) | 7·10⁻⁸ | ~0 |
| energy (PEC cavity) | drift < 0.1% | lossless |
| Drude (ε = -1.38 + 0.24i) | \|r\| = 0.919 | 0.919 |
| Mie PEC (x = 0.47) | matches | Mie series |
| dielectric n = 2 | 1.0-2.5× Mie | staircase convergence |
| cloak A/B | 12.2 λ → 9.6 λ = -1.0 dB | negative, consistent |
| absorber 1.2λ | \|r\| = 0.163, \|t\| = 0.083 | -15.8 / -21.7 dB |
| "intensity" average | 2.4% ripple | stable |

Full descriptions: `docs/VALIDATION.md`; architecture: `docs/ARCHITECTURE.md`.

---

## Performance

| configuration | ms/step | cells/s |
|---|---|---|
| 520×320 (166 k) | 7.7 | 21 M |
| without PML | 4.7 | 35 M |
| without PML/DFT/sources | 4.3 | 39 M |

CPU JS (`Float32Array`, single core, Web Worker). WebGPU would be 10-50× faster, but is not verified
in this environment - so it is not the default and not advertised as working.

Practical notes: fewer cells/λ = faster but worse; with gold `dt` drops (plasma); a BK7 prism raises
resolution (transparent material), so it runs slower.

---

## Project structure

```
index.html              app shell
css/app.css             styling (theme tokens)
js/core/                physical constants, spectrum, expression parser, version, i18n
js/physics/             FDTD solver, CPML, sources, materials→grid, NTFF, transformation optics
js/materials/           material library and ε(λ) models
js/render/              colormaps, charts, field renderer
js/ui/                  interface, scenes, contextual help, themes, README in help
js/worker/              solver in a Web Worker (message protocol)
tests/                  tests (npm test) + diagnostics
docs/                   ARCHITECTURE.md, VALIDATION.md
assets/icon.svg         app icon (waves → prism → three components)
```

---

## Out of scope

- **Quantum effects** (single photons, entanglement, which-path), GR, thermal emission, vacuum fluctuations.
- **3D** - the solver is 2D (TMz/TEz); full polarization (Jones/Stokes/Poincaré) is shown analytically, not computed.
- **Partially coherent light** - approximated by a broadband pulse or an incoherent sum of K λ.
- **Nonlinearity** - only a simple Kerr effect; materials are otherwise linear.
- **WebGPU** - designed, unverified, unused.

All limitations are also described in `docs/ARCHITECTURE.md` and `docs/VALIDATION.md`.
I do not promise "perfect invisibility" or "full physics" - the simulator shows what it can compute
and says what it cannot.

---

## Author and contact

- **Author:** Łukasz Wyporek
- **E-mail:** [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com)
- **Website:** [lukashp.pl](https://lukashp.pl)
- **Bug reports and fixes:** very welcome - write to the address above or open a pull request in the public repository.
- **Disclaimer:** a hobby project; code shared in good faith, without any guarantee of physical or numerical correctness.

---

## License

GNU Affero General Public License v3.0 - see [LICENSE](LICENSE).
You may use, modify and redistribute the code under the AGPL terms; there is no warranty of correctness.
If you find a bug - write to [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com) or open a pull request.
