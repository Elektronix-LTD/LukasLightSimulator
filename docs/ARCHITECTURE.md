# Lukas Light Simulator (1.1) — architektura i model fizyczny

Solver pełnych równań Maxwella (FDTD, siatka Yee) do projektowania i weryfikacji
metamateriałów oraz płaszczy niewidzialności. Dokument opisuje model, dyskretyzację,
ograniczenia i stan implementacji. Wyniki liczbowe walidacji: `docs/VALIDATION.md`.

---

## 1. Cel i zakres

Symulacja propagacji fal EM od fal długich (km) przez radiowe, mikrofale, podczerwień,
światło widzialne do UV-B — **z pełnych równań Maxwella w dziedzinie czasu**, nie z optyki
promieni. Zjawiska (interferencja, dyfrakcja, Fresnel, TIR, fale zanikające, Brewster,
dyspersja, plazmony, ujemne załamanie, fotoniczne przerwy wzbronione, Mie, Talbot)
**wynikają z rozwiązania**, nie są rysowane.

**Poza zakresem (jawnie):**
- efekty kwantowe (pojedyncze fotony, splątanie, komplementarność),
- ogólna teoria względności, grawitacja,
- emisja termiczna i fluktuacje próżni (szum kwantowy),
- pełna spójność światła: przybliżamy ją szerokopasmowym impulsem + FFT albo
  uśrednianiem realizacji o losowej fazie (częściowo zaimplementowane jako widma presetów),
- generacja drugiej harmonicznej χ² i efekt Faradaya — wymagają solvera dwuczęstotliwościowego
  / pól zespolonych; opisane, nie zaimplementowane (etap 4).

---

## 2. Równania

\[
\frac{\partial \mathbf{H}}{\partial t}=-\frac{1}{\mu}\nabla\times\mathbf{E},\qquad
\frac{\partial \mathbf{D}}{\partial t}=\nabla\times\mathbf{H},\qquad
\mathbf{D}=\varepsilon_0\varepsilon\,\mathbf{E}+\mathbf{P},\quad \mathbf{B}=\mu_0\mu\,\mathbf{H}
\]

Jednostki wewnętrzne (bezwymiarowe): \(c_0=\varepsilon_0=\mu_0=1\), \(\eta_0=1\),
1 jednostka długości = 1 komórka siatki, 1 jednostka czasu = \(dx/c_0\).
Powód: float32 w przeglądarce ma 24 bity mantysy; \(dt\sim10^{-17}\,\mathrm{s}\) w SI
dawałoby katastrofę numeryczną. Wszystkie wielkości fizyczne pojawiają się tylko
w warstwie konwersji (`js/core/constants.js`).

### 2.1 Siatka Yee, 2D

`TMz` (E ∥ z): pola \(E_z(i,j)\), \(H_x(i,j{+}\tfrac12)\), \(H_y(i{+}\tfrac12,j)\).

```
Hx[i,j] -= dt·[(μ⁻¹)xx·(Ez[i,j+1]−Ez[i,j]) + (μ⁻¹)xy·(−(Ez[i+1,j]−Ez[i,j]))]
Hy[i,j] -= dt·[(μ⁻¹)xy·( Ez[i,j+1]−Ez[i,j]) + (μ⁻¹)yy·(−(Ez[i+1,j]−Ez[i,j]))]
Ez[i,j] += dt·(ε_zz)⁻¹·[(Hy[i,j]−Hy[i−1,j]) − (Hx[i,j]−Hx[i,j−1])]
```

`TEz` (H ∥ z) jest dualne: \(H_z\) w środkach komórek, \(E_x,E_y\) w węzłach krawędziowych.
Rząd: \(O(dt^2,dx^2)\).

### 2.2 Anizotropia

W 2D obsługujemy **pełny tensor 2×2** w płaszczyźnie \((\varepsilon_{xx},\varepsilon_{xy},\varepsilon_{yy}\)
i to samo dla μ) plus skalarne \(\varepsilon_{zz},\mu_{zz}\). To konieczne: płaszcz
Pendry’ego w TMz ma \(\mu_{rr}\neq\mu_{\varphi\varphi}\), co po obrocie do współrzędnych
kartezjańskich daje pełny 2×2 z niediagonalnym składnikiem.

### 2.3 Dyspersja — ADE

| model | równanie | współczynniki (aktualizacja) |
|---|---|---|
| Drude | \(\dot J+\gamma J=\varepsilon_0\omega_p^2E\) | \(J^{n+1/2}=aJ^{n-1/2}+bE^n\) |
| Lorentz | \(\dot J+\gamma J+\omega_0^2P=KE,\ \dot P=J\) | \(J^{n+1/2}=aJ^{n-1/2}+bE^n+cP^n\), \(P^{n+1}=P^n+dt\,J\) |
| Debye | \(\dot P+P/\tau=\varepsilon_0\Delta\varepsilon\,E/\tau\) | \(P^{n+1}=\alpha P^n+\beta E^n\) |

z \(a=(1-\gamma dt/2)/(1+\gamma dt/2)\), \(b=dt\,K/(1+\gamma dt/2)\), \(c=-dt\,\omega_0^2/(1+\gamma dt/2)\).
Udział polaryzacji: \(E^{n+1}=E^{n+1}_{\text{baza}}-dt\,J^{n+1/2}/\varepsilon_\infty\).

Sellmeier \(n^2=1+\sum B_i\lambda^2/(\lambda^2-C_i)\) jest **dokładnie** sumą oscylatorów
Lorentza o zerowym tłumieniu (\(\omega_0=2\pi c/\sqrt{C_i}\), \(K_i=B_i\omega_0^2\)) — więc jeden
mechanizm ADE obsługuje szkło, krzemionkę i metale.

Przewodność σ modelujemy jako biegun Drude z dużym γ: \(\sigma=\varepsilon_0\omega_p^2/\gamma\).

Pętla ADE chodzi tylko po **rzadkiej liście** komórek dyspersyjnych (`Int32Array`),
grupowanej po obiekcie — nie po całej domenie.

### 2.4 CPML

Pochodna w PML: \(\partial_x\to\kappa_x^{-1}\partial_x+\psi_x\),
\(\psi_x^{n+1}=b_x\psi_x^n+a_x\partial_x\),
\(b_x=e^{-(\sigma_x/\kappa_x+\alpha_x)dt}\),
\(a_x=\frac{\sigma_x}{\sigma_x\kappa_x+\kappa_x^2\alpha_x}(b_x-1)\),
\(\sigma(x)=\sigma_{max}(d/D)^m\).

**Krytyczny szczegół:** profil musi być liczony w rzeczywistej pozycji węzła.
Węzły E leżą w punktach całkowitych, H w połówkach. Jeden wspólny profil daje
niedopasowanie impedancji rzędu \(\sigma dx/2\) i odbicie **−25 dB**.
Dwa profile (E i H) → **−96 dB** przy 12 komórkach. Zmierzone: patrz `VALIDATION.md`.

### 2.5 Źródła TF/SF

Pole padające jest analityczne: \(E(\mathbf r,t)=u(t-\hat k\cdot\mathbf r/v_p)\), gdzie
\(v_p\) to **prędkość fazowa siatki Yee** z równania dyspersji
\(\sin^2(\omega dt/2)/dt^2=\sin^2(k_x/2)+\sin^2(k_y/2)\). Bez tego dryf fazy
\(\sim(k\Delta x)^2/24\) na komórkę daje przeciek kilku procent.

Korekcje na brzegu: węzłom TF dodajemy brakujący wkład padający, węzłom SF odejmujemy
przeciek. Poziomy czasu dobrane numerycznie (`tests/debug-tfsf-sweep.js`):
`tE = t − dt`, `tH = t − dt/2` → przeciek **7·10⁻⁸**.

---

## 3. Materiały

- biblioteka (`js/materials/library.js`): próżnia, powietrze, woda (optyczna i Debye),
  BK7, SiO₂, PMMA, Al₂O₃, Si₃N₄, Si, GaAs, InP, Au, Ag, Al, Cu (Rakic 1998), ITO, ENZ,
  μ<0, PEC/PMC,
- ε, μ jako tensory 3×3 (w 2D: 2×2 + zz) — anizotropia, dwójłomność,
- funkcje materiałowe: dowolne wyrażenia (`js/core/expr.js`, własny parser → natywny JS),
  zmienne `x,y,z,w,h,d,lambda,f,t`, walidacja z numerem kolumny, ostrzeżenia o
  niefizycznych `eps<0`/wzmocnieniu,
- **subpikselowe uśrednianie** (Farjadpour 2006): próbki 4×4 → średnia arytmetyczna
  `eps_a` i harmoniczna `eps_h`, normalna z gradientu `eps_a`,
  \(\varepsilon=\varepsilon_h\,\hat n\hat n^T+\varepsilon_a(I-\hat n\hat n^T)\).
  Bez tego schodkowanie daje fałszywe rozproszenie.

### 3a. Zmiana geometrii po upuszczeniu obiektu

Pełna mapa 520×320 z 16 próbkami kosztuje ~3 s (miliony testów `contains`), więc
po upuszczeniu obiektu przeliczamy **tylko prostokąt** obejmujący stary i nowy
obrys (`buildMaterialPatch()`, margines 2 komórki) — identycznie jak pełna mapa
(subpiksel, gradient, tensory, ramp σ) — a `FDTD2D.patchMaterials()` wstawia
wynik do **działającego** solvera:

- pola **nie są zerowane** — fala napotyka przesłonę w nowym miejscu
  (`t` i licznik kroków pozostają nietknięte),
- absorbery: komórki w łatce są usuwane z listy i dodawane na nowo z rampą σ,
- obiekty dyspersyjne (ADE) i szyki metaatomów wymagają pełnej przebudowy
  (listy komórek P/J są rzadkie i nie da się ich „przesunąć" bez resetu pamięci
  polaryzacji) — UI robi to po puszczeniu i mówi o tym w HUD,
- wydajność: łatka 4–5 tys. komórek to ~50–80 ms (prefiltr AABB obiektów).

Ta sama ścieżka (`commitGeometry` → `pushMaterialPatch`) obsługuje **każdą**
zmianę rozmiaru istniejącego obiektu: przeciąganie uchwytów, edycję wymiaru
z chipa na płótnie („660 nm · 1.20λ”) i pola szerokość/wysokość w panelu.
Wcześniej chip i panel wołały `rebuild()`, czyli zerowały pola (t=0) — stąd
wrażenie, że zmiana rozmiaru „nie działa” w trakcie symulacji.

**Podczas samego przeciągania solver NIE jest ruszany.** Wcześniejsza wersja
wysyłała łatkę co ~140 ms i przy ruchu fali oznaczało to kilkadziesiąt nagłych
zmian ε w tym samym miejscu — widać było artefakty (skoki pola, „rozjechane”
obrazy). Teraz obowiązuje jedna zmiana po `mouseup`; w trakcie przeciągania
obrys obiektu jest rysowany **kreskowany** (duch), co pokazuje, że materia
jeszcze nie jest zmieniona.

#### Pola „zamrożone” w metalu (ważne)

W PEC (ε→−∞, μ→∞) aktualizacje E i H mnożone są przez 1/ε ≈ 0 i 1/μ ≈ 0, więc
pola w komórce **zamarzają**, a nie gasną. Po odjechaniu metalu ten snapshot
uwalnia się jako silny, niespójny impuls — źródło fal siatkowych. Dlatego
`patchMaterials()`:

- komórki, które **są lub stały się przewodnikiem**, zerują E i H
  (metal je zwierają/pochłaniają — energia nie może „czekać” pod spodem),
- zmiany **dielektryczne** zachowują D: `E_nowe = E_stare·ε_stare/ε_nowe`
  (z klampem 0.01–100), co usuwa sztuczny ładunek i transient.

Zmierzone (`node tests/debug-move-pec.js`, PEC przesunięty znad fali):

| wariant | pod metalem | transient | po 600 krokach |
|---|---|---|---|
| tylko podmiana współczynników (stare) | 31.1 | 48.3 | **152.5 (×97 — eksplozja)** |
| z zerowaniem pól w PEC (jest) | 2.4 | 2.9 (×1.8) | **1.9 (×1.2 — stabilnie)** |

### 3b. Światło wielobarwne

Jedna λ na przebieg; wielo-λ to **K niezależnych symulacji** (`runMultiLambda`):
dla każdej λ własna siatka (dx = λ/N), stan ustalony, mapa amplitudy DFT
(`mapDft` z workera), a na końcu niespójna suma Σ w·⟨|E|²⟩ resamplowana
bilinearnie na siatkę ostatniej λ (świat → komórki, bo każda λ ma inne dx).
Wagi pochodzą z presetu widmowego (`buildMultiPlan`): linie widmowe → K
najsilniejszych, widmo ciągłe → K próbek z gęstością widmową, mono → 1 λ.

Wynik jest **statyczny** (widok „suma λ”): trzymamy bufor w `state.multi.sum`
i renderujemy go zamiast klatek workera; każda przebudowa siatki go unieważnia.

---

## 4. Płaszcze i optyka transformacyjna

`js/physics/transformoptics.js`:

- **cylindryczny (Pendry)**: \(\varepsilon_r=\mu_r=(r-R_1)/r\), \(\varepsilon_\varphi=\mu_\varphi=r/(r-R_1)\),
  \(\varepsilon_z=\mu_z=(R_2/(R_2-R_1))^2(r-R_1)/r\), obrót do kartezjańskich.
- **dywanowy (carpet)**: mapowanie \(y'=(y-h(x))H/(H-h(x))\), tensor \(JJ^T/\det J\).
- **generyczny**: `tensorFromMap(mapX, mapY)` — dowolne mapowanie współrzędnych,
  jakobian numeryczny.

**Regularyzacja (konieczna):** idealny płaszcz jest osobliwy przy \(r=R_1\)
(\(\varepsilon_r\to0,\varepsilon_\varphi\to\infty\)); bez ograniczenia
\(1/\varepsilon\to\infty\) i schemat wybucha (zmierzone: eksplozja przy kroku ~320).
Clamp: \(\varepsilon_r\ge0.2,\ \varepsilon_\varphi\le6\). To zmienia fizykę i psuje
idealną niewidzialność — pokazujemy to jako resztkowe rozproszenie.

---

## 5. Numeryka — decyzje i ograniczenia

| zagadnienie | decyzja |
|---|---|
| stabilność | \(dt=0.99/\sqrt2\cdot dx/c\), dodatkowo skalowane przez \(\sqrt{\min(\varepsilon\mu)}\) dla materiałów \(\varepsilon<1\) (ENZ, płaszcze). Bez tego niestabilność. |
| float32 vs 64 | CPU worker: Float32Array (szybki) + tryb `f64` (referencja). DFT i strumienie w Float64 (Kahan). |
| DFT | akumulator zespolony Float64, z `dftWarmup` (pomija transient źródła — bez tego błąd ~1/N). |
| NTFF | strumień pola rozproszonego przez kontur (dokładny) + transformacja dalekiego pola (wzorzec kątowy, kalibrowany do strumienia). |
| okresowość | periodyczne X/Y (rzeczywiste); faza Blocha analizowana w dziedzinie DFT. |
| domena 3D | **niezaimplementowana** — szacowanie pamięci/czasu (`estimator.js`) i plan (etap 3). |

**Błąd numeryczny Yee:** dyspersja \(\sim(k\Delta x)^2/24\); przy 20 komórkach/λ
błąd fazy ~0.8%, przy 12 — ~2.3%, przy 8 — ~5%.

---

## 6. Interfejs

Okno pomocy (`?` / F1) renderuje **README w języku interfejsu** (README.md = EN, README.pl.md, README.es.md, README.ro.md, README.fr.md, README.hi.md, README.zh.md) wbudowanym rendererem Markdown
(`js/ui/markdown.js`: nagłówki, tabele, listy, cytaty, bloki kodu, linki i kotwice;
bez zewnętrznych bibliotek). Dlatego README jest jednocześnie dokumentacją repo
i treścią pomocy w aplikacji — jedno źródło prawdy.

- 2D: TMz/TEz, obiekty (prostokąt, koło, elipsa, trójkąt, wielokąt, pierścień),
  przeciąganie z blokadą osi (X/Y), uchwyty skali, menu kontekstowe, szyk, drzewo sceny,
- źródła: fala płaska TF/SF (dowolny kąt), wiązka gaussowska, punktowe; presety widm,
- polaryzacja: Jones/Stokes/Poincaré (analitycznie; pełna kołowa wymaga 3D),
- wizualizacja: Ez, |E|, |E|², H, |S|, energia, ε, μ, amplituda/faza DFT; skala liniowa/dB;
  mapy kolorów (viridis, inferno, turbo, cividis, ciemna rozbieżna),
- metryki: σ (SCS) z NTFF, porównanie A/B, redukcja dB, wskaźnik niewidzialności,
  wykres kątowy, sonda + FFT,
- eksport PNG, zapis/wczytanie projektu JSON, panel ostrzeżeń (PML, CFL, pamięć, rozdzielczość).

### Biblioteki — wybór i uzasadnienie
**Brak zależności zewnętrznych.** Świadoma decyzja:
- three.js nie jest potrzebny (2D; wizualizacja to jeden quad + LUT) — a wprowadzałby
  600 kB i własny renderer,
- math.js: potrzebujemy kompilacji wyrażeń do **natywnego JS** i (docelowo) WGSL —
  własny parser (200 linii) robi to bez 150 kB i z walidacją kolumn,
- Tweakpane/lil-gui: panele są specyficzne (drzewo sceny, edytor wyrażeń) — własne
  widgety dają spójny styl,
- Chart.js/uPlot: 5 typów wykresów → własne 150 linii (`render/chart.js`), bez CDN,
- WebM/GIF: `MediaRecorder` + `canvas.captureStream()` (API przeglądarki, etap 3).

---

## 7. Plan etapów

| etap | zakres | stan |
|---|---|---|
| 1 | 2D FDTD TE/TM, CPML, TF/SF, Fresnel, Mie, PML, energia, PNG | **gotowe, zwalidowane** |
| 2 | ADE (Drude/Lorentz/Debye), anizotropia, funkcje materiałowe, SCS/NTFF, A/B | **gotowe** |
| 3 | 3D, near-to-far 3D, WebGPU compute, generator płaszcza z UI, eksport STL | częściowo: 3D **nie**, generator płaszcza **tak**, WebGPU — projekt + fallback |
| 4 | adjoint/inverse design, przemiatanie parametrów, eksport do Meep/COMSOL, homogenizacja S-parametrami | niezaimplementowane (szkice w UI) |

### Dlaczego WebGPU nie jest głównym silnikiem w tej wersji
Compute shadery byłyby 10–50× szybsze, ale:
1. nie da się ich zweryfikować w tym środowisku (brak gwarancji WebGPU w przeglądarce),
2. CPU worker jest **referencją** dla przyszłego GPU (self-test GPU vs CPU),
3. float32 na GPU wymaga normalizacji (zrobione) i Kahan/DFT w float64 (zrobione na CPU).

Ścieżka GPU jest zaprojektowana (kernels 8×8, storage buffers, ping-pong) i opisana
w kodzie; włączenie wymaga autoweryfikacji. **Nie udajemy, że działa.**

---

## 8. Znane niedokładności (podsumowanie)

1. **SCS bezwzględny**: małe obiekty (\(x<1\)) 10–20%, większe/rezonansowe do 2×
   (schodkowanie geometrii, interpolacja NTFF, fazor DFT). Porównania A/B są odporniejsze,
   bo obciążenie się kasuje.
2. **Płaszcz transformacyjny**: regularyzacja \(\varepsilon\in[0.2,6]\) psuje idealną
   niewidzialność; zmierzone −1…−2 dB zamiast −20 dB. To jest fizyka, nie błąd.
3. **Dyspersja numeryczna Yee**: 0.8% przy 20 komórkach/λ, rośnie kwadratowo.
4. **TEz TFSF**: przeciek ~9% (TMz: 7·10⁻⁸) — różnica w obsłudze węzłów Hz.
5. **2D**: brak pełnej polaryzacji kołowej, brak rozpraszania w z; 3D niezaimplementowane.
6. **Brak χ², Faradaya, wzmocnienia** (wzmocnienie ostrzegane w UI).
