# Lukas Light Simulator (1.1)

Symulator propagacji fal elektromagnetycznych na **pełnych równaniach Maxwella**
(FDTD, siatka Yee, CPML, dyspersja ADE, TF/SF) — do projektowania i **weryfikacji**
metamateriałów oraz płaszczy niewidzialności. Zero zależności zewnętrznych,
czysty HTML/CSS/JavaScript (ES modules).

```
npm test                 # 17 testów fizycznych (node, bez zależności)
python -m http.server 8000
# otwórz http://localhost:8000
```

## Co jest zaimplementowane

**Rdzeń (`js/physics`)**
- 2D FDTD, polaryzacje TMz i TEz, pełny tensor 2×2 ε i μ + skalarne zz,
- CPML z profilami staggered (zmierzone −96 dB przy 12 komórkach),
- dyspersja: Drude, Lorentz, Debye (ADE), Sellmeier automatycznie jako oscylatory Lorentza,
- źródła: fala płaska TF/SF (dowolny kąt), wiązka gaussowska, punktowe, impulsy szerokopasmowe,
- subpikselowe uśrednianie ε na granicach (Farjadpour),
- DFT w locie (Float64), sondy, monitory strumienia (Kahan),
- NTFF 2D: SCS z dokładnego strumienia + wzorzec kątowy,
- optyka transformacyjna: płaszcz cylindryczny Pendry’ego, płaszcz dywanowy, generyczny tensor z mapowania,
- analityka: Fresnel (zespolone ε), Mie dla cylindra, szeregi Bessela,
- estimator: pamięć, czas, CFL, dobór siatki, ostrzeżenia.

**UI (`js/ui`, `js/render`)**
- scena 2D z obiektami, przeciąganiem (blokada osi X/Y), uchwytami, menu kontekstowym,
- edytor funkcji materiałowych z walidacją wyrażeń (ε, μ, składowe tensora),
- biblioteka materiałów z danymi n(λ), k(λ),
- presety widm (słońce 5778 K, lasery, LED, świetlówka, UV-B, mikrofale, fale długie),
  kolor z widma przez CIE 1931,
- polaryzacja: Jones / Stokes / sfera Poincarégo (analitycznie — pełna kołowa wymaga 3D),
- wizualizacja: Ez, |E|, |E|², H, |S|, energia, ε, μ, amplituda i faza DFT; skala dB;
  mapy kolorów (viridis, inferno, turbo, cividis, ciemna rozbieżna),
- metryki: σ, porównanie A/B, redukcja dB, wskaźnik niewidzialności, wykres kątowy,
- sonda + FFT, eksport PNG, zapis/wczytanie projektu, autozapis ustawień w JSON.

## Gotowe sceny

Young (2 szczeliny), siatka dyfrakcyjna, pryzmat BK7, falowód, kryształ fotoniczny,
ujemne załamanie, płaszcz Pendry’ego, płaszcz dywanowy, cylinder Mie, płytka Fresnela.

## Ograniczenia — czytaj przed użyciem

- **2D tylko.** Brak 3D (zaplanowane; szacowanie pamięci/czasu jest w UI).
- **WebGPU nie jest domyślne** — CPU worker jest referencją. Ścieżka GPU jest
  zaprojektowana, ale niezweryfikowana w tym środowisku, więc jej nie udajemy.
- **SCS bezwzględny** dla większych/rezonansowych obiektów zawyżony do ~2×
  (schodkowanie + interpolacja NTFF). Porównania A/B są odporniejsze.
- **Ekrany dyfrakcyjne** są domyślnie pochłaniające (ε = 1 + 0.7i, 1.2λ): odbicie −16 dB zamiast 0 dB dla PEC.
- **Pasywny płaszcz jest wąskopasmowy** (przyczynowość, Kramers–Kronig, Chu/Monticone–Alù).
  Idealny płaszcz transformacyjny jest osobliwy (ε→0, ∞) — regularyzacja psuje
  doskonałość i to jest w symulacji widoczne (zmierzone −1…−2 dB).
- Brak: χ² (SHG), efekt Faradaya, wzmocnienie, homogenizacja S-parametrami, adjoint.

Szczegóły i równania: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
Wyniki walidacji (liczby, nie obietnice): [`docs/VALIDATION.md`](docs/VALIDATION.md).

## Struktura

```
index.html, css/app.css
js/core/        constants (CODATA), units, spectrum (CIE, Plancka), expr (parser)
js/materials/   library (n,k, modele Drude/Lorentz/Debye/Sellmeier)
js/physics/     fdtd2d, cpml, grid, sources, ntff, mie, fresnel,
                transformoptics, geometry, estimator, metrics, polarization
js/render/      fieldview (WebGL2 + fallback), colormaps, chart (FFT)
js/ui/          app (kontroler), scene (presety)
js/worker/      solver.worker (obliczenia poza wątkiem UI)
tests/          testy fizyczne + skrypty diagnostyczne
docs/           architektura, walidacja
```

## Licencja

MIT.
