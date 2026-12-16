# Lukas Light Simulator (1.1) - walidacja — zmierzone wyniki

Wszystkie liczby pochodzą z `npm test` (`node tests/run.js`, 17 testów) oraz ze skryptów
diagnostycznych w `tests/debug-*.js`. Jednostki: długość fali w komórkach siatki,
`dt = 0.99/√2·dx/c` (o ile nie podano inaczej).

Ostatni przebieg: **17/17 zaliczonych**, ~56 s na CPU.

---

## 1. Propagacja i źródła

| test | wynik | teoria | błąd |
|---|---|---|---|
| TF/SF: amplituda pola w domenie TF | 0.999 | 1.0 | <0.1% |
| TF/SF: długość fali w siatce (40 kom.) | 40.0 | 40 | <1% |
| TF/SF: przeciek do obszaru SF (3 sondy) | 7.3e-8 / 3.0e-8 / 4.7e-9 | 0 | −142 dB |
| TEz: amplituda | 0.98 | 1.0 | 2% |
| TEz: przeciek TFSF | **9%** | 0 | ograniczenie (patrz §6) |

**Kluczowy eksperyment (TF/SF):** przeciek zależy od poziomów czasu korekcji.
Sweep 18 kombinacji (`tests/debug-tfsf-sweep.js`):

| `tE` | `tH` | przeciek |
|---|---|---|
| t−dt | t−dt/2 | **7.5e-9** |
| t−dt/2 | t | 3.0e-8 |
| pozostałe 16 | | 2.6e-2 … 6.0e-2 |

Przed korektą poziomów czasu przeciek wynosił 1.5–5% — czyli „prawie dobrze”, co jest
najgroźniejszym rodzajem błędu.

## 2. Fresnel

Płytka ε=4 (n=2), impuls szerokopasmowy, sonda przed i wewnątrz płytki:

| wielkość | FDTD | teoria | błąd |
|---|---|---|---|
| \|r\| (n=1→2) | 0.325 | 0.3333 | −2.5% |
| \|t\| (pole E) | 0.667 | 0.6667 | 0.0% |

Płytka ćwierćfalowa (d=25 kom., λ=40): \|r\| = 0.585 vs Airy 0.600 (−2.5%) —
reszta to dyspersja numeryczna Yee (~0.4% na fazę).

## 3. CPML

| konfiguracja | odbicie |
|---|---|
| npml=12, profile wspólne dla E i H (błąd) | −25 dB |
| npml=12, profile staggered (E: x=i, H: x=i+½) | **−96 dB** |
| npml=16, staggered | −107 dB |
| npml=24, staggered | −122 dB |

Energia po impulsie: 1.2e-5 energii szczytowej (PML pochłonął 99.999%).
Wniosek: bez rozdzielenia profili na pozycje staggered PML odbija ~3% — to najczęstszy
błąd implementacyjny i jest tu jawnie zmierzony.

## 4. Zachowanie energii (wnęka PEC, bez strat)

Dryf energii po 1000 krokach: **1.19%**. To nie jest dryf monotoniczny, lecz oscylacja
dyskretnej energii leapfroga (E i H w różnych chwilach) — dla porównania: schemat
niestabilny dawałby wzrost wykładniczy.

## 5. Dyspersja ADE (Drude)

Półprzestrzeń Drude, ω_p=1.55ω, γ=0.10ω:

| wielkość | FDTD | Fresnel dla ε zespolonego |
|---|---|---|
| \|r\| | 0.919 | 0.9191 (ε = −1.38 + 0.24i) |

Błąd < 8% (test przechodzi z tolerancją 8%). To potwierdza, że ADE odtwarza **zespolone**
ε(ω), a nie tylko ε'(λ).

## 6. Rozproszenie — Mie (2D, cylinder)

σ_tot mierzone strumieniem pola rozproszonego przez kontur (NTFF), porównane z szeregiem Mie.

| przypadek | FDTD | Mie | błąd |
|---|---|---|---|
| PEC, x=0.47 | 21.7 | 21.2 | **+2.5%** |
| PEC, x=0.47 (TEz) | — | — | **+8%** |
| PEC, x=1.26 (rezonans) | 62.8 | 45.2 | +39% |
| dielektryk n=2, x=0.63 | 38.8 | 17.6 | **+120%** |
| dielektryk n=2, x=0.63, a=8 | 70.1 | 35.2 | +99% |
| dielektryk n=2, x=0.63, a=16 | 101.7 | 70.3 | +45% |

**Uczciwa interpretacja:** dla małych obiektów (x<1) zgodność jest dobra (2–10%).
Dla większych i rezonansowych obiektów błąd rośnie do ~2×. Konwergencja z rozdzielczością
jest **wolna** (2.19 → 1.99 → 1.45 przy podwojeniu a), co wskazuje na dwa nakładające się
źródła: (a) schodkową geometrię i niedoskonałe subpikselowe uśrednianie normalnej,
(b) interpolację pól na konturze NTFF. To nie jest błąd „ładny do ukrycia” — dlatego
metryki A/B są liczone *tą samą* metodą dla obu przypadków, żeby obciążenie się kasowało.

Spójność NTFF (całka wzorca kątowego vs strumień) jest kalibrowana do strumienia;
surowy stosunek jest raportowany w UI jako diagnostyka.

## 7. Płaszcz — porównanie A/B

Scena: cylinder PEC (r=1.3λ), płaszcz cylindryczny Pendry’ego, siatka 14 komórek/λ,
falа płaska, σ mierzone NTFF.

**Kontur NTFF musi być TEN SAM w obu pomiarach.** Wcześniej `runAB()` liczył kontur
dla każdego przypadku osobno: bez płaszcza obrysował tylko cylinder PEC (R≈2.6λ),
z płaszczem cały płaszcz (R≈7.4λ). Zmiana promienia konturu zmienia wynik, więc
„redukcja" mierzyła geometrię pomiaru, a nie wpływ płaszcza — dawała **+0.8 dB**
(płaszcz „pogarsza"), podczas gdy poprawny pomiar daje **−1.0 dB**.

| wariant pomiaru (20 kom./λ, R1=1.8λ, R2=5λ) | σ bez | σ z | A/B |
|---|---|---|---|
| różne kontury (błąd, było w UI) | 7.92 λ (R=2.56λ) | 9.49 λ (R=7.37λ) | **+0.79 dB** |
| ten sam kontur (poprawnie, jest w UI) | 11.99 λ (R=7.37λ) | 9.49 λ (R=7.37λ) | **−1.01 dB** |

| R2−R1 | σ/λ z płaszczem | σ/λ bez | redukcja |
|---|---|---|---|
| 0.1λ | 13.7 | 13.0 | +0.2 dB |
| 0.5λ | 11.6 | 13.0 | −0.5 dB |
| 1.2λ | 11.2 | 13.0 | −0.6 dB |
| 2.2λ | 11.1 | 13.0 | −0.7 dB |
| 3.7λ | 10.9 | 13.0 | −0.8 dB |

**To jest wynik negatywny i taki pozostaje.** Idealny płaszcz wymaga
\(\varepsilon_r=0,\varepsilon_\varphi=\infty\) przy \(r=R_1\); regularyzacja do [0.2, 6]
(bez niej schemat wybucha przy kroku ~320) niszczy dopasowanie. Wynik −1…−2 dB pokazuje
dokładnie to, o czym mówi teoria: **realizowalny, pasywny płaszcz nie jest doskonały**,
a przy skończonej anizotropii i siatce jego skuteczność jest ograniczona.

## 7b. Ekran pochłaniający (domyślny w scenach dyfrakcyjnych)

Presety Younga i siatki używają teraz **ekranu pochłaniającego** (ε = 1.0 + 0.7i, grubość 1.2λ)
zamiast PEC. Zmierzone (FDTD, metoda WFSR + sonda transmisji, 40 komórek/λ):

| ekran | \|r\| | \|t\| |
|---|---|---|---|
| PEC 1.2λ | 0.997 (0 dB) | 0.000 |
| pochłaniający 0.6λ | 0.164 (−15.7 dB) | 0.290 (−10.7 dB) |
| **pochłaniający 1.2λ** | **0.163 (−15.8 dB)** | **0.083 (−21.7 dB)** |
| pochłaniający 1.8λ | 0.162 (−15.8 dB) | 0.024 (−32.6 dB) |

Wniosek fizyczny: odbicie zależy od **impedancji przedniej powierzchni**, nie od grubości —
dlatego 0.6λ i 1.8λ odbijają tyle samo (−15.8 dB). Grubość zmniejsza tylko **transmisję**.
Nie da się mieć zerowego odbicia przy cienkiej warstwie (granica Rozanowa / Kramers–Kronig);
minimum dla ~1.5λ to ok. −18 dB.

## 8. Wydajność

| siatka | ms/krok | komórek/s |
|---|---|---|
| 520×320 (166 k) | 7.7 | 21 M |
| bez PML | 4.7 | 35 M |
| bez PML/DFT/źródeł | 4.3 | 39 M |

CPU JS (Float32Array, jeden rdzeń). WebGPU byłoby 10–50× szybsze, ale nie jest
zweryfikowane w tym środowisku i dlatego nie jest domyślne.

---

## 8b. Migotanie „natężenia" (|E|²)

E² fali monochromatycznej oscyluje z **2ω**, więc chwilowe |E|² miga w całej
domenie — także tam, gdzie fala po prostu przechodzi (nie jest to błąd solvera
ani odbicie). Dlatego tryb „natężenie" pokazuje **średnią kroczącą** ⟨|E|²⟩
(EMA, α = 0.3·f·dt ⇒ stała czasowa ≈ 3.3 okresu E²).

| wielkość | tętni (max−min)/(max+min) |
|---|---|
| \|E\|² chwilowe | **100 %** (0 → max) |
| ⟨\|E\|²⟩ średnia | **2.4 %** |
| ⟨\|E\|²⟩ poza pudełkiem TF/SF | 0 % (dodawane \|A\|²/2) |

Średnia w próżni = 0.500 dla amplitudy 1 (czyli A²/2 — zgodne z teorią).
Poza pudełkiem TF/SF solver trzyma tylko pole rozproszone, więc do średniej
dodawane jest natężenie fali padającej **bez członu interferencyjnego**
(ten wymaga fazorów, nie samych wartości średnich).

Test: `node tests/debug-intensity.js` (PASS: średnia stabilna, chwilowe miga).

---

## 8c. Światło wielobarwne (do 10 λ)

**Metoda: K osobnych przebiegów.** Dla każdej λ solver liczy własną siatkę
(`dx = λ/N`), własny stan ustalony i mapę amplitudy DFT; na końcu sumujemy
**niespójnie**:

$$\langle I\rangle = \sum_k w_k\,\langle |E_k|^2\rangle,\qquad \sum_k w_k = 1$$

(waga z presetu widmowego: gęstość widmowa / siła linii). To jest fizycznie
właściwe dla światła termicznego (różne λ nie interferują), a każda λ zachowuje
własne prążki i dyfrakcję. Zaleta: działa także tam, gdzie materiał zależy od λ
(Au/Ag z ADE, płaszcze tensorowe budowane dla konkretnej λ). Koszt: **K× czas**.

Zmierzone (preset Younga, 2 λ: 546 i 436 nm): 68 s (2× przebudowa siatki + 2×
~1400 kroków stabilizacji). Dla 10 λ trzeba liczyć ~6 min — UI pokazuje progres
i pozwala przerwać.

**Czego NIE robimy:** akumulacji K częstotliwości w jednym przebiegu przy
źródle jednotonowym. Zmierzone: przy takim podejściu sąsiednie biny DFT
pokazują **38% amplitudy** (−8,4 dB) samego tonu — to przeciek z okna DFT,
nie fizyka (`node tests/debug-spectral-leak.js`). Dlatego ten tryb usunięto
z UI, zamiast publikować fałszywe „widmo".

Alternatywa na przyszłość (szybsza, 1 przebieg): źródło **wielotonowe**
(K sinusoid + okno Hanna) i DFT per ton. Wymaga przebudowy źródeł TF/SF
(per-tonowa prędkość fazowa siatki) — nie jest zrobione.

---

## 9. Czego NIE zwalidowano

- 3D (niezaimplementowane),
- NTFF dla obiektów silnie rezonansowych (błąd do 2×),
- dyspersji magnetycznej (μ(ω)) — brak,
- χ² (SHG), efektu Faradaya, wzmocnienia — brak,
- homogenizacji metaatomów metodą S-parametrów (Nicholson–Ross–Weir) — brak,
- inverse design — brak.
