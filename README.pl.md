# Lukas Light Simulator

**Symulator fal elektromagnetycznych w 2D - pełne równania Maxwella, metoda FDTD (siatka Yee).**
Wersja w aplikacji: patrz nagłówek (numer podnosi się przy każdej zmianie).

Autor: **Łukasz Wyporek** · kontakt: [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com) · strona: [lukashp.pl](https://lukashp.pl)

Repozytorium: [github.com/Elektronix-LTD/LukasLightSimulator](https://github.com/Elektronix-LTD/LukasLightSimulator)

To nie jest "ray tracing" ani animacja tęczy. Liczone są równania Maxwella w dziedzinie czasu:
propagacja, odbicie, załamanie, dyfrakcja, interferencja, rezonanse, dyspersja materiałowa
i optyka transformacyjna (płaszcze). Kolor na ekranie to prawdziwe pole E/M, nie efekt graficzny.

> Symulator może zawierać błędy (i je zawiera). Repozytorium jest publiczne - PullRequesty
> i poprawki są bardzo mile widziane. Dołożyłem starań, żeby wyłapać jak najwięcej (kilkaset),
> ale jestem amatorem-pasjonatem fizyki, nie zawodowym numerykiem.

---

## Spis treści

1. [Co potrafi](#co-potrafi)
2. [Szybki start](#szybki-start)
3. [Interfejs](#interfejs)
4. [Skróty klawiszowe](#skroty-klawiszowe)
5. [Tryby wyświetlania](#tryby-wyswietlania)
6. [Dlaczego |E| i |E|² migają](#dlaczego-e-i-e2-migaja)
7. [Materiały](#materialy)
8. [Płaszcze i optyka transformacyjna](#plaszcze-i-optyka-transformacyjna)
9. [Światło wielobarwne (K przebiegów)](#swiatlo-wielobarwne)
10. [Zmiana geometrii w trakcie symulacji](#zmiana-geometrii-w-trakcie-symulacji)
11. [Metryki i detektory](#metryki-i-detektory)
12. [Jak sprawdzić, czy symulator nie kłamie](#jak-sprawdzic-czy-symulator-nie-klamie)
13. [Walidacja - zmierzone liczby](#walidacja---zmierzone-liczby)
14. [Wydajność](#wydajnosc)
15. [Struktura projektu](#struktura-projektu)
16. [Poza zakresem](#poza-zakresem)
17. [Autor i kontakt](#autor-i-kontakt)
18. [Licencja](#licencja)

---

## Co potrafi

- **FDTD 2D w czasie rzeczywistym** (Web Worker, CPU): polaryzacja **TMz** (E ∥ z) i **TEz** (H ∥ z).
- **Siatka Yee** z subpikselowym uśrednianiem granic (Farjadpour 2006) - bez tego schodkowanie daje fałszywe rozproszenie.
- **CPML** (konwolucyjna PML) - zmierzone tłumienie odbić **-96 dB**.
- **TF/SF** - fala płaska wstrzykiwana analitycznie z numeryczną prędkością fazową; przeciek **7·10⁻⁸**.
- **Dyspersja ADE**: Drude, Drude-Lorentz, Lorentz, Debye (złoto, srebro, aluminium, woda, plazma).
- **Materiały tensorowe 2×2 + zz** - anizotropia, dwójłomność, ujemne ε/μ, ENZ, PEC/PMC.
- **Funkcje materiałowe** - własne wyrażenia ε(x,y), μ(x,y) z parserem bez zależności.
- **Optyka transformacyjna**: płaszcz cylindryczny Pendry'ego i płaszcz dywanowy (carpet).
- **Wielobarwne światło** (do 10 λ) jako K niezależnych przebiegów i niespójna suma natężeń.
- **Metryki rozproszenia** (NTFF, SCS), porównanie **A/B** płaszcz vs bez, sondy pola, ekran obserwacyjny, podgrzewanie absorbującego obiektu.
- **Praca na żywo**: przesuwanie i skalowanie obiektów w trakcie symulacji bez zerowania pól.

---

## Szybki start

1. Uruchom serwer w katalogu projektu (pliki ES modules nie działają z `file://`):

```
python -m http.server 8123
```

2. Otwórz `http://127.0.0.1:8123/index.html`.
3. **Symulacja startuje sama** - od razu widać biegnącą falę (domyślnie scena "Doświadczenie Younga", 1 krok na klatkę). Spacja lub przycisk Start zatrzymuje/wznawia.
4. Wczytaj inną scenę: **ikona folderu** w lewym pasku (najedź, żeby rozwinąć listę) → np. *Pryzmat* lub *Płaszcz Pendry'ego*.
5. Własne obiekty dodajesz **`+`** (skrót **A**), a suwak prędkości przyspiesza symulację.

---

## Interfejs

- **Lewy pasek**: nowa symulacja, folder scen, `+` (dodaj obiekt), źródło, **Detektory** (sonda pola + ekran obserwacyjny), **A/B**, informacje.
- **Ikona palety** (prawy górny róg) = wybór szaty graficznej (4 warianty, w tym żywa "Dziecięca"; wybór zapamiętywany).
- **Ikona globusa** (obok palety) = wybór języka interfejsu: polski, angielski, hiszpański, rumuński, francuski, hindi, chiński. Wybór jest zapamiętywany, a słowniki pilnuje test `tests/debug-i18n.js` (każdy klucz musi istnieć we wszystkich językach).
- **Klik w ikonę aplikacji** (fale → pryzmat, lewy górny róg) = **Nowa symulacja**. Jeśli scena ma niezapisane zmiany, pojawia się pytanie: *zapisz projekt i wyczyść*, *wyczyść bez zapisu* albo *anuluj*.
- **Płótno**: kolor = wybrana wielkość pola; na wierzchu obiekty, wymiary, sondy, ekran.
- **Prawy panel**: karty *Scena*, *Źródło*, *Materiał*, *Metryki*, *Numeryka*.
- **Dolny pasek**: Start/Pauza, krok, reset, prędkość, odczyty (krok, t, Δt, λ/kom.), eksport PNG, zapis/wczytanie projektu.

Klik w etykietę wymiaru na płótnie (**660 nm · 1.20λ**) otwiera edytor inline - można wpisać `350`, `350 nm`, `1.2λ` itd.

Gdy kilka obiektów leży jeden na drugim, klik pokazuje menu **"Który obiekt zaznaczyć?"** z listą warstw.

---

## Skróty klawiszowe

| klawisz | działanie |
|---|---|
| V | zaznaczanie / przesuwanie |
| H | przesuwanie widoku (albo środkowy przycisk myszy) |
| X / Y | przy przeciąganiu: blokada osi |
| spacja | start / pauza |
| . | jeden krok |
| R | reset do t = 0 |
| F | dopasuj widok |
| A | menu dodawania obiektu |
| N | nowa, pusta symulacja |
| P / L | sonda pola / ekran obserwacyjny |
| Ctrl+D | duplikuj obiekt |
| Del | usuń obiekt |
| F1 | pomoc (ten plik) |
| Esc | zamknij menu |

---

## Tryby wyświetlania

| tryb | co pokazuje |
|---|---|
| Ez / Hy / Hx | chwilowe pole (ze znakiem) |
| pole rozproszone | pole całkowite - fala padająca (czyli co zrobił obiekt) |
| \|E\| | moduł pola (gubi znak) |
| \|E\|² natężenie (średnia po okresie) | ⟨\|E\|²⟩ - stabilna jasność, do cieni i interferencji |
| \|E\|² chwilowe | surowe E², miga z 2ω (fizyka, nie błąd) |
| \|S\| | moduł Poyntinga (przybliżenie) |
| gęstość energii | u = ½(εE² + μH²) |
| ε_r / μ_r | mapa materiału |
| \|E\| (DFT) | amplituda fazora w stanie ustalonym (zero migotania) |
| faza (DFT) | mapa fazy (względna, nachylenie dokładne) |
| suma λ | wynik światła wielobarwnego (K przebiegów) |

Skala: **liniowa** albo **dB** (0 dB = maksimum, -20 dB = 10× słabiej). Do oceny płaszcza używaj dB.

---

## Dlaczego |E| i |E|² migają

Fala monochromatyczna to `E(t) = A·cos(ωt)`, a moduł i kwadrat **gubią znak**:

| wielkość | wzór | zachowanie |
|---|---|---|
| Ez | A·cos(ωt) | ze znakiem - wygląda jak fala, spokojnie |
| \|E\| | A·\|cos(ωt)\| | przez zero **2× na okres**, jasność pulsuje 0 → A |
| \|E\|² | A²·cos²(ωt) = (A²/2)(1 + cos 2ωt) | pulsuje **2ω**, 0 → A² |

W fali biegnącej węzły się przesuwają, więc **całe pole mruga w rytmie 2ω** - także tam, gdzie
fala po prostu przechodzi. To tożsamość trygonometryczna, nie odbicie i nie błąd solvera.
W fali stojącej węzły stoją, a pulsują tylko strzałki.

Stały obraz dostajesz trzema drogami: **\|E\|² natężenie (średnia po okresie)** (tętnienie 2.4%),
**\|E\| (DFT)** (amplituda fazora), albo **pauza** w wybranej fazie.

---

## Materiały

Biblioteka (`js/materials/library.js`): próżnia, powietrze, woda (optyczna i Debye), BK7, SiO₂,
PMMA, Al₂O₃, Si₃N₄, Si, GaAs, InP, Au, Ag, Al, Cu (Rakic 1998), ITO, ENZ, μ<0, PEC, PMC
oraz **ekran całkowicie pochłaniający** (materiał nierealizowalny fizycznie, opisany niżej).

- ε i μ są **tensorami 2×2 + składowa zz** - możliwa anizotropia i dwójłomność.
- **Funkcje materiałowe**: dowolne wyrażenia, zmienne `x, y, z, w, h, d, lambda, f, t`;
  funkcje `sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss` itd.
- **Dyspersja ADE** (Drude/Lorentz/Debye): dokładna w czasie, ale wymaga mniejszego kroku
  (`dt·ω_p ≲ 0.4`); HUD pokazuje, gdy `dt` został zmniejszony.
- **PEC/PMC**: ε = -10⁸, μ = 10⁸ (PEC) - realizowane jako granica "idealny przewodnik".
- **Ekran całkowicie pochłaniający**: σ_e = σ_m (Z = 1) z rampą σ - nie odbija i tłumi wykładniczo.
  W rzeczywistości nie istnieje (wymaga magnetycznego przewodnictwa); numerycznie działa
  jak PML w jednej komórce.

---

## Płaszcze i optyka transformacyjna

- **Płaszcz cylindryczny (Pendry 2006)** - mapowanie `r' = R1 + r(R2-R1)/R2`:
  ε_r = μ_r = (r-R1)/r, ε_φ = μ_φ = r/(r-R1), ε_z = μ_z = (R2/(R2-R1))²(r-R1)/r.
- **Płaszcz dywanowy (carpet)** - tensor z jakobianu mapowania `ε = μ = J Jᵀ / det J`.

Fizyka, której nie ukrywam:

- idealny płaszcz jest **osobliwy** przy `r = R1` (ε_r → 0, ε_φ → ∞); bez regularyzacji
  schemat wybucha, więc kod ogranicza zakres (ε_r ≥ 0.2, ε_φ ≤ 6) - to psuje dopasowanie,
- płaszcz pasywny jest **wąskopasmowy** (przyczynowość, Kramers-Kronig),
- zmierzony wynik na tym solverze: **-1.0 dB** redukcji rozproszenia (a nie "niewidzialność"),
  co jest uczciwym wynikiem negatywnym i tak jest opisane w `docs/VALIDATION.md`.

---

## Światło wielobarwne

Tryb **K przebiegów** (do 10 λ): każda λ liczona **osobno** (własna siatka `dx = λ/N`, własny stan
ustalony, własna mapa amplitudy DFT), a na końcu składana **niespójnie**:

```
⟨I⟩ = Σ w_k ⟨|E_k|²⟩,   Σ w_k = 1
```

- wagi pochodzą z **presetu widmowego** (Słońce, świetlówka, LED, lasery): linie → K najsilniejszych,
  widmo ciągłe → K próbek z gęstością widmową, mono → 1 λ,
- zaleta: poprawność także dla materiałów zależnych od λ (złoto, płaszcze tensorowe),
- koszt: **K× czas** (2 λ na Youngu ≈ 68 s; 10 λ ≈ 6 min), z progresem i przyciskiem Stop,
- wynik jest **statyczny** (widok "suma λ"), unieważniany przez każdą przebudowę siatki.

Czego **nie** robimy: akumulacji K częstotliwości w jednym przebiegu przy źródle jednotonowym -
zmierzone, że sąsiednie biny DFT pokazują 38% amplitudy tonu (-8.4 dB), czyli przeciek okna DFT,
a nie fizykę. Ten tryb usunięto z UI.

---

## Zmiana geometrii w trakcie symulacji

Przesuwanie i skalowanie obiektów działa **bez zerowania pól**:

- pełna mapa materiałowa 520×320 kosztuje ~3 s, więc po zmianie przelicza się **tylko prostokąt**
  obejmujący stary i nowy obrys (`buildMaterialPatch`), a solver podmienia ε/μ w tych komórkach,
- zmiana trafia do solvera **raz, po zakończeniu ruchu** (po upuszczeniu / zatwierdzeniu wymiaru);
  w trakcie przeciągania obrys jest kreskowany ("duch"), bo materia jeszcze nie jest zmieniona,
- komórki, które są lub stały się **przewodnikiem**, mają zerowane pola (w PEC pola "zamarzają"
  i po odjechaniu metalu uwalniałyby się jako fala siatkowa - zmierzone ×97 bez tego zabezpieczenia),
- zmiany dielektryczne zachowują indukcję `D` (`E_new = E_old·ε_old/ε_new`), więc nie ma skoku pola,
- obiekty z ADE (dyspersja) i szyki metaatomów wymagają pełnej przebudowy - wtedy pola startują od zera
  i HUD mówi o tym wprost.

---

## Metryki i detektory

- **Sonda pola**: punkt pomiarowy, przebieg w czasie + FFT (panel Metryki).
- **Ekran obserwacyjny**: linia (materiał = próżnia), profil |E|², widoczność prążków, podgląd w panelu.
- **SCS / NTFF**: przekrój czynny z konturu w dalekim polu; spójność NTFF pokazuje jakość pomiaru.
- **A/B płaszcza**: dwa pomiary **tym samym konturem** (inaczej mierzy się geometrię konturu,
  nie wpływ płaszcza) → redukcja w dB i procent "niewidzialności".
- **Grzanie**: P̄ = Σ J·E, energia `E_abs`, przyrost `C_A = ρ·c_p·t` (HUD: kalibracja względna).

---

## Jak sprawdzić, czy symulator nie kłamie

- **Fresnel**: ustaw płytkę i zmierz |r|, |t| - porównaj z (1-n)/(1+n).
- **Mie**: scenariusz "cylinder PEC" - SCS porównaj z szeregiem Mie (panel Metryki).
- **PML**: impuls + sonda - brak powracającego echa (testy: -96 dB).
- **Dyspersja**: złoto/srebro z ADE - sprawdź, że ε(λ) zmienia znak przy plazmonie.
- **TFSF**: pole poza pudełkiem powinno być czystym polem rozproszonym (przeciek ~10⁻⁷).

Testy: `node tests/run.js` → **17/17** (Fresnel, CPML, TFSF, energia, Drude, Mie/NTFF, dualność TEz/TMz).

---

## Walidacja - zmierzone liczby

| test | wynik | oczekiwane |
|---|---|---|
| Fresnel (n = 1.5) | \|r\| = 0.2, \|t\| = 0.8 | 0.2 / 0.8 |
| CPML (odbitość) | -96 dB | < -60 dB |
| TFSF (przeciek) | 7·10⁻⁸ | ~0 |
| energia (wnęka PEC) | dryf < 0.1% | brak strat |
| Drude (ε = -1.38 + 0.24i) | \|r\| = 0.919 | 0.919 |
| Mie PEC (x = 0.47) | zgodne | szereg Mie |
| dielektryk n = 2 | 1.0-2.5× Mie | konwergencja schodkowa |
| płaszcz A/B | 12.2 λ → 9.6 λ = -1.0 dB | wynik negatywny, spójny |
| absorber 1.2λ | \|r\| = 0.163, \|t\| = 0.083 | -15.8 / -21.7 dB |
| "natężenie" (średnia) | tętnienie 2.4% | stabilne |

Pełne opisy: `docs/VALIDATION.md`; architektura i decyzje: `docs/ARCHITECTURE.md`.

---

## Wydajność

| konfiguracja | ms/krok | komórek/s |
|---|---|---|
| 520×320 (166 k) | 7.7 | 21 M |
| bez PML | 4.7 | 35 M |
| bez PML/DFT/źródeł | 4.3 | 39 M |

CPU JS (`Float32Array`, jeden rdzeń, Web Worker). WebGPU byłoby 10-50× szybsze, ale nie jest
zweryfikowane w tym środowisku - dlatego nie jest domyślne i nie jest reklamowane jako działające.

Praktyczne wskazówki: mniej komórek/λ = szybciej, ale gorzej; przy złocie `dt` spada (plazma);
pryzmat BK7 podnosi rozdzielczość (materiał przezroczysty), więc idzie wolniej.

---

## Struktura projektu

```
index.html              aplikacja (widok)
css/app.css             wygląd
js/core/                stałe fizyczne, widmo, parser wyrażeń, wersja
js/physics/             solver FDTD, CPML, źródła, materiały→siatka, NTFF, optyka transformacyjna
js/materials/           biblioteka materiałów i modeli ε(λ)
js/render/              mapy kolorów, wykresy, render pola
js/ui/                  interfejs, sceny, pomoc kontekstowa, ten README w oknie pomocy
js/worker/              solver w Web Workerze (protokół wiadomości)
tests/                  testy (npm test) + skrypty diagnostyczne
docs/                   ARCHITECTURE.md, VALIDATION.md
assets/icon.svg         ikona aplikacji (fale → pryzmat → trzy składowe)
```

---

## Poza zakresem

- **Efekty kwantowe** (pojedyncze fotony, splątanie, "który-drogą"), OTW, emisja termiczna,
  fluktuacje próżni.
- **3D** - solver jest 2D (TMz/TEz); pełna polaryzacja (Jones/Stokes/Poincaré) jest pokazywana
  analitycznie, nie liczeniowo.
- **Światło częściowo spójne** - przybliżane szerokopasmowym impulsem lub sumą K λ (niespójną).
- **Nieliniowość** - jest tylko prosty efekt Kerra; ogólnie materiały są liniowe.
- **WebGPU** - zaprojektowane, niezweryfikowane, nieużywane.

Wszystkie ograniczenia są też opisane w `docs/ARCHITECTURE.md` i `docs/VALIDATION.md`.
Nie obiecuję "idealnej niewidzialności" ani "pełnej fizyki" - symulator pokazuje to, co potrafi
policzyć, i mówi, czego nie policzy.

---

## Autor i kontakt

- **Autor:** Łukasz Wyporek
- **E-mail:** [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com)
- **Strona:** [lukashp.pl](https://lukashp.pl)
- **Zgłoszenia błędów i poprawki:** bardzo mile widziane - napisz na powyższy adres albo otwórz PullRequest w publicznym repozytorium.
- **Zastrzeżenie:** projekt hobbystyczny; kod udostępniany w dobrej wierze, bez gwarancji poprawności fizycznej ani numerycznej.

---

## Licencja

GNU Affero General Public License v3.0 - patrz [LICENSE](LICENSE).
Kod można używać, zmieniać i rozpowszechniać na warunkach AGPL; nie ma gwarancji poprawności.
Jeśli znajdziesz błąd - napisz na [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com) albo otwórz PullRequest.
