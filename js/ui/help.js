/**
 * help.js — kontekstowa pomoc do każdego pola UI.
 *
 * Każdy wpis: co to jest (bez żargonu), 2-3 przykładowe wartości i co konkretnie
 * zmieni się w symulacji. Ikona „?” przy etykiecie; hover = podgląd, klik = przypięcie.
 */

export const HELP = {
  // ---------------------------------------------------------------- scenа
  domW: {
    title: 'Szerokość domeny',
    what: 'To „pudełko”, w którym liczymy fale. Poza nim nic nie istnieje. Szerokość jest w mikrometrach, ale w nawiasie zawsze przeliczamy ją na długości fali (λ) — bo to one decydują, ile „miejsca” ma fala.',
    examples: [['14.3 µm', '≈ 26 λ dla światła 550 nm — typowa scena dyfrakcyjna'], ['1 mm', 'dla mikrofal 12 cm to tylko 1/100 λ — fala się tam nie zmieści'], ['300 nm', 'mniej niż jedna λ — nic sensownego nie zobaczysz']],
    effect: 'Większa domena = więcej miejsca na zjawiska, ale koszt rośnie kwadratowo (2× bok = 4× wolniej i 4× pamięci). Symulator przeliczy siatkę i pokaże ostrzeżenie, jeśli przesadzisz.',
  },
  domH: {
    title: 'Wysokość domeny',
    what: 'Drugi wymiar „pudełka”. W 2D fala rozchodzi się tylko w tej płaszczyźnie — trzeci wymiar (z) jest nieskończony i jednorodny.',
    examples: [['8.8 µm', '≈ 16 λ — dość, by zmieścić ekran z 2 szczelinami'], ['2 λ', 'za mało na ekran i pole za nim'], ['40 λ', 'dużo miejsca, ale wolno']],
    effect: 'Zmiana wysokości zmienia, ile rzędów siatki liczymy. Obiekty nie są skalowane — jeśli zmiejszysz domenę, obiekt może zacząć wystawać poza nią.',
  },
  pol: {
    title: 'Polaryzacja (TMz / TEz)',
    what: 'Fala elektromagnetyczna ma dwie składowe: pole elektryczne E i magnetyczne H, prostopadłe do siebie i do kierunku biegu. W 2D liczymy jedną z dwóch konfiguracji: TMz — E „wychodzi z ekranu” (wzdłuż z), TEz — E leży w płaszczyźnie ekranu.',
    examples: [['TMz', 'płaszcz Pendry’ego (μ_rr≠μ_φφ), większość demonstracji'], ['TEz', 'dualne zjawiska, ładunek powierzchniowy, kąt Brewstera']],
    effect: 'Zmiana polaryzacji to inna fizyka: inaczej „widzą” ją anizotropowe materiały i szczeliny. Wyniki z TMz nie przenoszą się wprost na TEz.',
  },
  preset: {
    title: 'Gotowe sceny',
    what: 'Zestawy obiektów i źródeł przygotowane tak, żeby pokazać konkretne zjawisko (Young, pryzmat, falowód, kryształ fotoniczny, płaszcz…).',
    examples: [['Young', 'dwie szczeliny — klasyczna interferencja'], ['Pryzmat', 'dyspersja: różne λ załamują się inaczej'], ['Płaszcz Pendry’ego', 'metamateriał ukrywający cylinder']],
    effect: 'Wczytanie sceny **zastępuje** obecną (obiekty, źródła, sondy). Zapisz projekt, jeśli chcesz wrócić.',
  },

  // ---------------------------------------------------------------- źródło
  srcType: {
    title: 'Rodzaj źródła',
    what: 'Fala płaska (TF/SF) to nieskończenie szeroki, płaski front — jak światło lasera rozszerzone soczewką. Wiązka to wąski „pasek” światła o profilu gaussowskim — jak skupiona wiązka.',
    examples: [['Fala płaska', 'dyfrakcja, Fresnel, Mie — mierzalne przekroje'], ['Wiązka', 'optyka geometryczna, falowody, pryzmat']],
    effect: 'Fala płaska pozwala mierzyć SCS (rozproszenie) w sposób porównywalny z teorią; wiązka jest lepsza do pokazania „promienia”, ale nie do metryk.',
  },
  srcAngle: {
    title: 'Kąt padania',
    what: 'Kierunek, z którego nadchodzi fala, w stopniach. 0° = z lewej strony w prawo, dodatnie = „w górę”, ujemne = „w dół”.',
    examples: [['0°', 'prostopadłe padanie — najprostsze wzory'], ['30°', 'Fresnel zależy od polaryzacji, widać przesunięcie wiązki'], ['−25°', 'płaszcz dywanowy, odbicie od pochyłej powierzchni']],
    effect: 'Kąt zmienia rozkład odbicia/transmisji (kąt Brewstera!), fazę i to, gdzie pojawia się cień. Dla fali płaskiej pudełko TF/SF też się obraca.',
  },
  srcAmp: {
    title: 'Amplituda źródła',
    what: '„Jasność” fali padającej. W naszych jednostkach 1 = fala o amplitudzie 1 (wartość względna, nie wolty).',
    examples: [['1', 'standard — wszystkie metryki liczone względem tego'], ['0.1', 'słabsze źródło; wzór interferencyjny identyczny, tylko ciemniejszy'], ['2', 'jaśniej, ale ryzyko wejścia w zakres nieliniowy, jeśli χ³ > 0']],
    effect: 'W optyce liniowej amplituda **nie zmienia kształtu** wzoru — tylko skalę |E|. Zmienia się natomiast to, czy materiały nieliniowe (Kerr) zaczną reagować.',
  },
  srcWave: {
    title: 'Przebieg czasowy',
    what: 'CW (ciągły) to sinusoida włączona na stałe — po chwili ustala się obraz stały w czasie. Impuls to krótki „klaps” o szerokim widmie — pojedyncze zdarzenie, które można obejrzeć w czasie i rozłożyć na częstotliwości.',
    examples: [['CW', 'mapy amplitudy/fazy DFT, pomiary SCS'], ['Impuls', 'widmo (FFT), czasy przelotu, chwilowe obrazy']],
    effect: 'CW daje „stan ustalony” i stabilne metryki; impuls pokazuje propagację i dyspersję, ale wymaga okna czasowego i FFT.',
  },
  srcBw: {
    title: 'Szerokość pasma impulsu',
    what: 'Jak „kolorowy” jest impuls. 0.3 = prawie monochromatyczny (wąskie widmo), 1.0 = szerokopasmowy (wiele λ naraz).',
    examples: [['0.2', 'wąskie pasmo — zachowuje się jak jedna λ'], ['0.5', 'kompromis: widać dyspersję, ale obraz jest czytelny'], ['1.0', 'bardzo szerokie — silna dyspersja i rozmycie pakietu']],
    effect: 'Szersze pasmo = krótszy impuls w czasie = więcej częstotliwości. W materiale dyspersyjnym pakiet się rozjeżdża (prędkość grupowa ≠ fazowa).',
  },
  specPreset: {
    title: 'Preset widma (informacyjnie)',
    what: 'Rzeczywiste widma źródeł: słońce (5778 K), żarówka, LED, świetlówka, lasery, UV-B, mikrofale. Pokazujemy kolor przez CIE 1931 i szerokość pasma.',
    examples: [['Słońce', 'continuum 300–2500 nm, pik ~500 nm'], ['Laser 532 nm', 'linia ~0.1 nm → spójność rzędu metrów'], ['Świetlówka', 'linie Hg + luminofor — dlatego „dziwne” kolory']],
    effect: 'To nie zmienia samej symulacji (solver liczy jedną λ), ale pokazuje, jak realne źródło wygląda i jak wąskie pasmo jest potrzebne do spójności.',
  },
  polAngle: {
    title: 'Kąt polaryzacji (analitycznie)',
    what: 'Obrót elipsy polaryzacji w płaszczyźnie poprzecznej (0–180°). W 2D solver liczy jedną polaryzację liniową (TMz albo TEz) — tutaj pokazujemy, jak wyglądałby stan 3D.',
    examples: [['0°', 'E poziomo'], ['45°', 'E pod 45° — równe składowe'], ['90°', 'E pionowo']],
    effect: 'W trybie 2D **nie zmienia** symulacji — to podgląd formalizmu Jonesa/Stokesa. W 3D (etap 3) będzie sterować źródłem.',
  },
  polChi: {
    title: 'Eliptyczność (analitycznie)',
    what: '0° = liniowa, +45° = kołowa prawoskrętna, −45° = kołowa lewoskrętna. Wartości pośrednie = elipsa.',
    examples: [['0°', 'liniowa'], ['+45°', 'kołowa (obraca się w prawo)'], ['20°', 'eliptyczna — jak w odbiciu od metalu']],
    effect: 'Jak wyżej: w 2D tylko podgląd. Sfera Poincarégo pokazuje, gdzie jesteś na kuli stanów polaryzacji.',
  },
  polPreset: {
    title: 'Presety polaryzacji',
    what: 'Skróty do typowych stanów (liniowa 0/45/90°, kołowa L/P, eliptyczna, niespolaryzowana).',
    examples: [['kołowa', 'S3 = ±1 na sferze Poincarégo'], ['niespolaryzowana', 'środek kuli — mieszanina faz']],
    effect: 'Ustawia suwaki; symulacja w 2D pozostaje liniowa (patrz wyżej).',
  },

  // ---------------------------------------------------------------- materiał
  objW: {
    title: 'Szerokość obiektu',
    what: 'Fizyczny rozmiar przeszkody w nm. Można też podać w λ (np. „1.2λ”) — wtedy obiekt skaluje się razem z długością fali.',
    examples: [['330 nm', '0.6 λ — wąska przesłona, silna dyfrakcja'], ['1.5 µm', 'płytka szklana, wyraźne odbicia Fresnela'], ['10 λ', 'obiekt „duży” — cienie i optyka geometryczna']],
    effect: 'Zmiana rozmiaru zmienia, ile λ mieści się w obiekcie, a więc reżim: Rayleigh (≪λ) → Mie (≈λ) → optyka geometryczna (≫λ).',
  },
  objH: {
    title: 'Wysokość obiektu',
    what: 'Drugi wymiar w płaszczyźnie symulacji. Dla szczelin to długość przesłony; dla płytek — grubość warstwy.',
    examples: [['405 nm', '≈ 0.7 λ szczeliny'], ['4 λ', 'gruba płytka — wiele odbić wewnętrznych (Airy)'], ['0.25 λ', 'powłoka ćwierćfalowa (antyrefleksyjna)']],
    effect: 'Grubość w jednostkach λ decyduje o interferencji wielowiązkowej (płytka), o liczbie modów (falowód) i o tym, czy warstwa działa jak AR (λ/4).',
  },
  objRot: {
    title: 'Obrót obiektu',
    what: 'Kąt obrotu wokół środka, w stopniach. Służy do pokazania padania ukośnego, pryzmatów itp.',
    examples: [['0°', 'prosto'], ['30°', 'pochylona płytka — wiązka się przesuwa'], ['45°', 'pryzmat / zwierciadło pod kątem']],
    effect: 'Obrót zmienia geometrię i fazę odbicia; przy anizotropii (płaszcze) obraca też osie tensora ε.',
  },
  matSel: {
    title: 'Materiał z biblioteki',
    what: 'ε (epsilon) mówi, jak mocno materiał reaguje na pole elektryczne; μ (mi) — na magnetyczne. W zwykłych materiałach μ≈1, a ε decyduje o współczynniku załamania n = √(εμ).',
    examples: [['Szkło BK7', 'n≈1.52 → światło zwalnia do c/1.52'], ['Złoto/srebro', 'ε<0 → metal, silne odbicie i plazmony'], ['PEC', 'przewodnik idealny: E=0 wewnątrz, odbicie 100%'], ['Absorber', 'ε z częścią urojoną → pochłania zamiast odbijać']],
    effect: 'Materiał decyduje o wszystkim: odbicie (Fresnel), prędkości (n), stratach (ε″), dyspersji. Metale i absorbery wymagają włączonego ADE.',
  },
  useDisp: {
    title: 'Dyspersja (ADE)',
    what: 'Włącza liczenie zależności ε od częstotliwości w czasie rzeczywistym (model Drude’a/Lorentza/Debye’a). Bez tego bierzemy ε tylko dla wybranej λ — jakby materiał był „bez koloru”.',
    examples: [['Wyłączone', 'szybko, dobre dla dielektryków przy jednej λ'], ['Włączone (metal)', 'poprawny plazmon, ale dt musi być mniejsze'], ['Włączone (szkło)', 'Sellmeier → rezonanse w UV wymuszają małe dt']],
    effect: 'ADE spowalnia symulację (mniejsze dt) i dodaje pamięć, ale dopiero wtedy metal zmienia znak ε, a impulsy się rozjeżdżają fizycznie.',
  },
  eps: {
    title: 'ε — funkcja materiałowa',
    what: 'Wzór na przenikalność elektryczną w każdym punkcie obiektu. x, y to współrzędne **wewnątrz obiektu** (od środka), w i h to jego wymiary, lambda — długość fali. ε=1 to próżnia, ε=2.25 to szkło n=1.5, ε<0 to zachowanie metaliczne.',
    examples: [['1', 'próżnia — nic nie zmienia'], ['2.25', 'szkło n=1.5'], ['1 + 0.5*sin(2*pi*x/w)', 'materiał periodyczny — soczewka/GRIN'], ['-1', 'ε ujemne (plazma/metamateriał); do ujemnego załamania potrzebne też μ<0'], ['1 + 3*exp(-0.5*pow(x/(w/6),2))', 'gradient gaussowski — soczewka gradientowa']],
    effect: 'Wzór jest próbkowany raz na komórkę (i wygładzany subpikselowo na granicach). Zmiana ε zmienia n, a więc kąt załamania, prędkość i fazę.',
  },
  mu: {
    title: 'μ — funkcja materiałowa',
    what: 'Przenikalność magnetyczna. Dla prawie wszystkich naturalnych materiałów w optyce μ=1 (nie reagują na pole magnetyczne). Wartości ≠1 to domena metamateriałów (SRR, ferryty).',
    examples: [['1', 'wszystko naturalne w optyce'], ['-1', 'μ ujemne — razem z ε<0 daje ujemne załamanie (n<0)'], ['0.5', 'materiał magnetyczny „sztuczny” — zmienia impedancję']],
    effect: 'μ zmienia impedancję Z=√(μ/ε), a więc **ile się odbija** na granicy, oraz prędkość fali. μ=ε (obie takie same) = brak odbicia — to zasada absorbera dopasowanego.',
  },
  epsXX: {
    title: 'ε_xx (tensor, anizotropia)',
    what: 'W materiałach anizotropowych (kryształy, metamateriały) ε zależy od kierunku. ε_xx działa na składową E wzdłuż x. Puste pole = wartość izotropowa z „ε”.',
    examples: [['2.0', 'E wzdłuż x widzi n=1.41'], ['0.5', 'oś „szybka” — fala biegnie szybciej'], ['-3', 'plazmon wzdłuż x']],
    effect: 'Różne ε_xx i ε_yy → dwójłomność: fala rozpada się na dwie o różnych prędkościach i polaryzacjach.',
  },
  epsYY: {
    title: 'ε_yy (tensor)',
    what: 'To samo dla składowej E wzdłuż y. Razem z ε_xx i ε_xy tworzy pełny tensor 2×2 w płaszczyźnie.',
    examples: [['2.0', 'izotropowo w płaszczyźnie'], ['3.0', 'oś „wolna”'], ['0.2', 'ENZ (epsilon-near-zero) w jednym kierunku']],
    effect: 'ε_yy ≠ ε_xx daje dwójłomność; skrajne wartości (≈0 lub ujemne) wymagają dyspersji, inaczej model jest nierealizowalny.',
  },
  epsXY: {
    title: 'ε_xy (skręt osi)',
    what: 'Składowa „mieszająca” x i y. Niezerowa wartość oznacza, że osie materiału nie pokrywają się z osiami ekranu — tak wygląda obrócony kryształ albo płaszcz cylindryczny we współrzędnych kartezjańskich.',
    examples: [['0', 'osie zgodne z ekranem'], ['0.5', 'osie obrócone o ~20°'], ['2.0', 'silna anizotropia skośna (płaszcze, metasurface)']],
    effect: 'Powoduje sprzężenie polaryzacji: fala TMz może częściowo zamienić się w TEz. To jest źródło „magii” płaszczy transformacyjnych.',
  },
  muXX: {
    title: 'μ_xx (tensor magnetyczny)',
    what: 'Odpowiednik ε_xx dla pola magnetycznego. W płaszczu Pendry’ego μ_rr ≠ μ_φφ — właśnie dlatego potrzebny jest pełny tensor.',
    examples: [['1', 'niemagnetyczny'], ['0.2', 'silna anizotropia magnetyczna (płaszcz)'], ['-1', 'ujemne μ w jednym kierunku']],
    effect: 'Zmienia impedancję w kierunku x — a więc odbicie i dopasowanie. Płaszcz działa tylko wtedy, gdy μ jest anizotropowe.',
  },
  muYY: {
    title: 'μ_yy (tensor magnetyczny)',
    what: 'To samo dla kierunku y.',
    examples: [['1', 'normalnie'], ['6', 'duże μ → duża impedancja → silne odbicie']],
    effect: 'Różnica μ_xx − μ_yy razem z ε decyduje o kierunku propagacji i o tym, czy płaszcz „przepuszcza” falę bez cienia.',
  },
  nkReadout: {
    title: 'n i k materiału',
    what: 'n = współczynnik załamania (ile razy wolniej biegnie fala), k = współczynnik ekstynkcji (jak szybko gaśnie, czyli jak bardzo materiał pochłania). To są wielkości, które zmierzysz w laboratorium.',
    examples: [['n=1.52, k=0', 'szkło — przezroczyste'], ['n=0.2, k=3', 'metal — fala wnika tylko na ~10 nm'], ['n=1.33, k≈0', 'woda']],
    effect: 'Odczyt, nie ustawienie. Pokazuje, co solver faktycznie bierze dla wybranej λ — dobra kontrola, czy wybrany materiał ma sens.',
  },
  applyMat: {
    title: 'Zastosuj materiał',
    what: 'Przelicza mapę ε/μ na siatce i restartuje solver. Potrzebne po ręcznej zmianie wyrażeń.',
    examples: [['Po edycji wzoru', 'kliknij, żeby zobaczyć efekt'], ['Po zmianie λ', 'mapa i tak przelicza się sama']],
    effect: 'Bez tego wzór jest tylko zapisany — symulacja liczy starą mapę.',
  },

  // ---------------------------------------------------------------- metryki
  runMetrics: {
    title: 'Zmierz SCS (σ)',
    what: 'SCS (scattering cross-section) to „efektywna powierzchnia”, jaką obiekt wystawia na falę: ile mocy rozprasza w stosunku do natężenia padającego. Liczona z pól na konturze wokół obiektu (NTFF).',
    examples: [['σ = 2 λ', 'obiekt rozprasza jak pasek szerokości 2λ'], ['σ małe', 'prawie niewidzialny'], ['σ duże', 'silny rozpraszacz (rezonans Mie)']],
    effect: 'Uruchamia stabilizację (kilkanaście okresów), potem pomiar. To trwa — patrz pasek postępu. Wynik zależy od λ, kąta i polaryzacji.',
  },
  runAB: {
    title: 'Porównanie A/B',
    what: 'Liczy σ dwa razy: z płaszczem i bez niego, w tej samej scenie i siatce. Różnica w dB mówi, ile płaszcz realnie daje.',
    examples: [['−3 dB', 'połowa mocy rozproszonej'], ['−10 dB', '10× mniej — dobry płaszcz'], ['−0.5 dB', 'praktycznie nic — typowe dla uproszczonego płaszcza']],
    effect: 'Wymaga obiektu z płaszczem. Metoda A/B kasuje część błędu solvera, więc jest wiarygodniejsza niż σ bezwzględne.',
  },
  consistency: {
    title: 'Spójność NTFF',
    what: 'Kontrola jakości: całka z rozkładu kątowego powinna dać to samo σ, co strumień przez kontur. Wartość bliska 1 = metody się zgadzają.',
    examples: [['1.00', 'idealnie'], ['1.4', 'ok. 40% rozbieżności — traktuj wzorzec kątowy ostrożnie']],
    effect: 'Diagnostyka, nie ustawienie. Jeśli mocno odbiega od 1, wzorzec kątowy jest mniej pewny niż σ.',
  },
  probeChart: {
    title: 'Sygnał sondy',
    what: 'Przebieg pola w jednym punkcie w czasie. Sonda to „mikrofon” pola — pokazuje, jak drga E w tym miejscu.',
    examples: [['sinus', 'fala ustalona o jednej częstotliwości'], ['pik', 'przejście impulsu'], ['zanik', 'straty/absorpcja']],
    effect: 'Pozwala zobaczyć amplitudę, fazę i tłumienie w konkretnym miejscu — np. czy PML rzeczywiście pochłania.',
  },
  fftChart: {
    title: 'Widmo (FFT) sondy',
    what: 'Rozkład sygnału na częstotliwości. Dla impulsu pokazuje, jakie λ są w nim obecne.',
    examples: [['jeden pik', 'źródło monochromatyczne'], ['szerokie pasmo', 'impuls — wiele λ'], ['piki obok siebie', 'dwa źródła lub mody']],
    effect: 'Diagnostyka źródeł i dyspersji. Pozwala sprawdzić, czy materiał filtruje jakieś częstotliwości.',
  },

  // ---------------------------------------------------------------- numeryka
  cpl: {
    title: 'Komórek na długość fali',
    what: 'Jak gęsto próbkujemy falę. To najważniejszy parametr dokładności: fala musi być opisana wieloma punktami, inaczej „rozmywa się” numerycznie.',
    examples: [['10', 'szybko, ale błąd fazy ~4% — do podglądu'], ['20', 'domyślnie — błąd ~0.8%, dobra równowaga'], ['30–40', 'bardzo dokładnie, ale ~3× wolniej niż 20']],
    effect: 'Zwiększasz dokładność kosztem czasu (koszt rośnie jak N²). Poniżej 10 komórek/λ wyniki przestają być wiarygodne — UI to zgłasza.',
  },
  npml: {
    title: 'Grubość PML',
    what: 'PML to „gąbka” na brzegach domeny, która pochłania fale zamiast je odbijać. Grubość w komórkach.',
    examples: [['8', 'minimum — czasem widać echa (~−60 dB)'], ['12', 'domyślnie, zmierzone −96 dB'], ['20', 'bardzo cicho, ale zajmuje więcej domeny']],
    effect: 'Za cienka PML = fale wracają od brzegu i psują obraz („duchy”). Zbyt gruba = mniej miejsca na fizykę.',
  },
  prec: {
    title: 'Precyzja obliczeń',
    what: 'float32 liczy szybko, ale ma ~7 cyfr znaczących. float64 jest dokładniejszy, ale ~2× wolniejszy i 2× więcej pamięci.',
    examples: [['float32', 'normalna praca, GPU-friendly'], ['float64', 'weryfikacja małych scen, porównania z teorią']],
    effect: 'Do codziennego projektowania wystarcza f32; f64 używaj, gdy sprawdzasz subtelne efekty (małe różnice faz, słabe rozpraszanie).',
  },
  dispAll: {
    title: 'Dyspersja globalnie',
    what: 'Włącza ADE dla wszystkich materiałów, które mają model dyspersyjny. Wygodne przy porównaniach, ale mocno zwalnia i wymusza mniejsze dt.',
    examples: [['Wyłączone', 'szybkie podglądy przy jednej λ'], ['Włączone', 'rzetelne metale i impulsy szerokopasmowe']],
    effect: 'Może zmniejszyć dt nawet 5× (ε<1), więc symulacja zwalnia. UI pokaże ostrzeżenie o CFL.',
  },
  applyNum: {
    title: 'Przebuduj siatkę',
    what: 'Po zmianie rozdzielczości/PML/precyzji trzeba przeliczyć siatkę i mapę materiałów.',
    examples: [['Po zmianie komórek/λ', 'kliknij — inaczej liczy się stara siatka']],
    effect: 'Resetuje solver do t=0 (bo zmienia się siatka). Scena zostaje.',
  },

  // ---------------------------------------------------------------- nagłówek / widok
  lambda: {
    title: 'Długość fali λ',
    what: 'Odległość między kolejnymi grzbietami fali. Decyduje o „kolorze”, energii fotonu i o tym, jak duże obiekty „widzą” falę. Pod polem pokazujemy częstotliwość, energię w eV i nazwę pasma.',
    examples: [['550 nm', 'zielone światło, E≈2.25 eV — domyślne'], ['1064 nm', 'laser Nd:YAG, podczerwień'], ['122 mm', 'mikrofale 2.45 GHz (kuchenka)'], ['1500 m', 'fale długie — domena musiałaby mieć kilometry']],
    effect: 'Zmiana λ przelicza siatkę (dx = λ/(N·n_max)) i całą fizykę: interferencję, dyspersję, rezonanse. Obiekty zostają w nm — jeśli λ urośnie do mm, a obiekt ma 300 nm, to jest on 10⁻⁶ λ i praktycznie znika.',
  },
  viewKind: {
    title: 'Co pokazujemy',
    what: 'Kolor na ekranie to wybrana wielkość fizyczna, nie „efekt graficzny”. Ez = pole elektryczne (znak!), |E| = moduł (gubi znak, więc pulsuje 0→A z 2ω), |E|² natężenie = średnia po okresie (stabilna jasność), |E|² chwilowe = surowe E² (miga z 2ω), ε = mapa materiału, faza = gdzie fala jest w cyklu, „pole rozproszone” = co zrobił obiekt (bez fali padającej).',
    examples: [['Ez', 'widzisz grzbiety i doliny fali (czerwone/niebieskie), bez migotania'], ['|E|', 'moduł: jasność pulsuje 0→A dwa razy na okres (|cos|)'], ['|E|² natężenie', 'jasność — do cieni i interferencji, bez migotania'], ['|E|² chwilowe', 'surowe E²: oscyluje z 2ω, w całej domenie (to fizyka, nie błąd)'], ['suma λ', 'K osobnych przebiegów: Σ w·⟨|E|²⟩ (światło wielobarwne)'], ['ε', 'kontrola geometrii materiałów'], ['pole rozproszone', 'czy ekran odbija — bez fali padającej']],
    effect: 'Zmienia tylko wizualizację. Migotanie |E| i |E|² wynika z tego, że |cos| i cos² przechodzą przez zero 2× na okres — tak samo po prawej stronie, gdzie fala tylko przechodzi. Stały obraz: „|E|² natężenie”, „|E| (DFT)” lub pauza.',
  },
  cmap: {
    title: 'Mapa kolorów',
    what: 'Paleta, którą tłumaczymy liczby na kolory. Ciemna rozbieżna (blue–czerwony) jest dobra dla pól ze znakiem, viridis/inferno — dla jasności; cividis jest przyjazna dla daltonistów.',
    examples: [['darkdiv', 'zero = czarne, +czerwone, −niebieskie'], ['viridis', 'czarne→żółte, monotoniczne (dobra dla |E|²)'], ['cividis', 'bezpieczna dla deuteranopii']],
    effect: 'Tylko wygląd. Ale wybór wpływa na to, co zauważysz: w viridis zero jest ciemne, w darkdiv — też, a znak widać po kolorze.',
  },
  scaleMode: {
    title: 'Skala: liniowa / dB',
    what: 'Liniowa pokazuje wartości wprost (±). dB to skala logarytmiczna: 0 dB = maksimum, −20 dB = 100× słabiej. Właśnie w dB widać słabe rozproszenie i „niewidzialność”.',
    examples: [['liniowa', 'interferencja, kształty fal'], ['dB (−40…0)', 'cień, słabe listki dyfrakcyjne, resztki odbicia']],
    effect: 'Nie zmienia danych — zmienia sposób pokazania. Do oceny płaszcza używaj dB, bo różnice rzędu −20 dB są w liniowej niewidoczne.',
  },
  speed: {
    title: 'Prędkość animacji',
    what: 'Ile kroków czasowych wykonujemy na jedną klatkę ekranu. To **nie** jest prędkość fizyczna fali — fizykę wyznacza λ i dt.',
    examples: [['10', 'płynnie, wolno w czasie fizycznym'], ['40', 'domyślnie'], ['120', 'szybciej, ale mniej płynnie (duże obciążenie)']],
    effect: 'Zmienia tylko tempo przewijania. Zbyt duża wartość = spadki FPS, bo jeden krok to cała siatka.',
  },
  btnPlay: {
    title: 'Start / pauza',
    what: 'Uruchamia lub zatrzymuje liczenie. Spacja działa tak samo.',
    examples: [['▶', 'licz dalej'], ['❚❚', 'zatrzymaj, żeby obejrzeć klatkę']],
    effect: 'Po pauzie możesz klikać obiekty, edytować wymiary i mierzyć — solver stoi.',
  },
  btnStep: {
    title: 'Jeden krok',
    what: 'Wykonuje dokładnie jedną porcję kroków (tyle, ile ustawiono w „prędkości”).',
    examples: [['Krok', 'do precyzyjnego oglądania ewolucji']],
    effect: 'Pozwala „przewijać” fizykę klatka po klatce.',
  },
  btnReset: {
    title: 'Reset do t=0',
    what: 'Zeruje pola i licznik czasu. Scena i materiały zostają.',
    examples: [['R', 'skrót klawiszowy']],
    effect: 'Przydatne po zmianie źródła, żeby zobaczyć czysty przebieg bez starej fali.',
  },
  btnPng: {
    title: 'Zrzut PNG',
    what: 'Zapisuje aktualny obraz pola jako PNG (bez interfejsu).',
    examples: [['PNG', 'do publikacji/prezentacji']],
    effect: 'Zapisuje to, co widzisz — łącznie z wybraną mapą kolorów i skalą.',
  },
  btnSave: {
    title: 'Zapisz projekt',
    what: 'Zapisuje scenę, źródła, sondy i ustawienia do pliku JSON.',
    examples: [['projekt.json', 'wczytasz później przez „Wczytaj”']],
    effect: 'Nie zapisuje stanu pól (t), tylko przepis na symulację.',
  },
  btnAB: {
    title: 'A/B (płaszcz)',
    what: 'Skrót do porównania z płaszczem i bez — pokazuje redukcję rozproszenia w dB.',
    examples: [['−6 dB', '4× mniej mocy rozproszonej']],
    effect: 'Uruchamia dwa pełne pomiary, więc trwa. Wynik pojawia się w panelu Metryki.',
  },
  toolSelect: {
    title: 'Zaznaczanie i przesuwanie',
    what: 'Klik zaznacza obiekt, przeciągnięcie przesuwa. Uchwyty na rogach/krawędziach skalują. Przytrzymaj X lub Y, żeby zablokować oś. Gdy w danym punkcie leży kilka obiektów (np. przesłona pod drugą), pojawia się menu „Który obiekt zaznaczyć?” z listą warstw od wierzchniej.',
    examples: [['V', 'skrót'], ['Shift + róg', 'skalowanie z zachowaniem proporcji'], ['X', 'tylko poziomo'], ['nakładające się obiekty', 'klik → wybór z listy (Esc zamyka)']],
    effect: 'Geometria w solverze zmienia się dopiero po puszczeniu przycisku — jedna zmiana, bez resetu pól.',
  },
  toolPan: {
    title: 'Przesuwanie widoku',
    what: 'Przesuwa kamerę (nie obiekty). Działa też środkowy przycisk myszy i skrót H. Scroll przybliża względem kursora.',
    examples: [['H', 'skrót'], ['scroll', 'zoom']],
    effect: 'Nie zmienia symulacji — tylko patrzysz z innej strony.',
  },
  heat: {
    title: 'Nagrzewanie obiektu',
    what: 'Część energii fali, która w materiale zamienia się w ciepło. Liczymy ją z pracy prądu polaryzacji: P = ⟨Σ J·E⟩ uśrednione po okresie fali. Dla ośrodka bezstratnego ta średnia wynosi zero (energia tylko „krąży”), więc grzanie pojawia się wyłącznie przy stratach (metale, absorbery, ADE).',
    examples: [['PEC, bez strat', 'P̄ = 0 — nic się nie grzeje'], ['absorber', 'P̄ > 0, rośnie z natężeniem'], ['metal (Drude)', 'grzanie od prądu powierzchniowego']],
    effect: 'Wzrost mocy źródła lub absorpcji → szybszy przyrost ΔT. To model skupiony (jedna temperatura na obiekt), nie równanie przewodnictwa cieplnego.',
  },
  heatC: {
    title: 'Pojemność cieplna C',
    what: 'Ile energii trzeba, żeby podnieść ΔT o jednostkę: ΔT = E_abs/(C·N). Większe C = wolniejsze grzanie (np. masywny metal vs cienka warstwa).',
    examples: [['1', 'domyślnie — skala odniesienia'], ['5', 'masywny element, grzeje się 5× wolniej'], ['0.2', 'cienka folia, grzeje się szybko']],
    effect: 'Skaluje tylko wykres ΔT — nie wpływa na samą symulację pola.',
  },
  toolDetectors: {
    title: 'Detektory (menu)',
    what: 'Jedna ikona (oko) grupuje dwa narzędzia pomiarowe: sondę pola (punkt, pełny przebieg czasowy) i ekran obserwacyjny (linia, profil natężenia). Oba mierzą pole — żaden nie wpływa na symulację.',
    examples: [['Sonda pola', 'punkt: przebieg w czasie + FFT'], ['Ekran obserwacyjny', 'linia: prążki i profil natężenia'], ['P / L', 'skróty klawiszowe obu narzędzi']],
    effect: 'Najedź na ikonę, aby rozwinąć menu (albo kliknij, żeby je przypiąć). Wybrane narzędzie zostaje podświetlone w menu, więc widzisz, co masz aktywne.',
  },
  toolScreen: {
    title: 'Ekran obserwacyjny',
    what: 'Wstawia cienki ekran-detektor. Nie wpływa na symulację (materiał = próżnia) — tylko mierzy natężenie |E|² wzdłuż siebie, jak ekran w prawdziwym doświadczeniu.',
    examples: [['Za szczelinami', 'zobaczysz prążki interferencyjne'], ['Przed przeszkodą', 'falę stojącą (odbicie)'], ['Daleko (10–15 λ)', 'przybliżenie dyfrakcji Fraunhofera']],
    effect: 'Po uruchomieniu symulacji na ekranie rysują się słupki jasności, a w panelu Metryki pojawia się wykres, widoczność prążków i maksimum |E|². Kliknięcie ekranu pokazuje podgląd.',
  },
  toolProbe: {
    title: 'Sonda pola',
    what: 'Kliknięcie dodaje punkt pomiarowy. W panelu Metryki zobaczysz jego przebieg w czasie i widmo FFT.',
    examples: [['Sonda za ekranem', 'sprawdź, czy jest cień'], ['Sonda przed PML', 'sprawdź, czy PML odbija']],
    effect: 'Dodaje punkt do sceny i przebudowuje solver (sondy są zapisywane od t=0).',
  },
};

/** Inicjalizacja popoverów: hover = podgląd, klik = przypięcie. */
export function initHelp() {
  const pop = document.getElementById('helpPop');
  if (!pop) return;
  let pinned = null;
  let hideTimer = 0;

  const render = (key) => {
    const h = HELP[key];
    if (!h) return '';
    const ex = (h.examples || []).map(([v, d]) => `<tr><td class="hEx">${v}</td><td>${d}</td></tr>`).join('');
    return `<div class="hTitle">${h.title}</div>
      <div class="hWhat">${h.what}</div>
      ${ex ? `<div class="hLabel">Przykłady</div><table class="hTable">${ex}</table>` : ''}
      ${h.effect ? `<div class="hLabel">Co się zmieni w symulacji</div><div class="hEffect">${h.effect}</div>` : ''}`;
  };

  const place = (el) => {
    const r = el.getBoundingClientRect();
    const pw = 330;
    let left = r.right + 10;
    if (left + pw > window.innerWidth - 8) left = r.left - pw - 10;
    if (left < 8) left = 8;
    let top = r.top - 6;
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    // po pokazaniu dopasuj wysokość do ekranu
    const h = pop.offsetHeight;
    if (top + h > window.innerHeight - 8) pop.style.top = `${Math.max(8, window.innerHeight - h - 8)}px`;
  };

  const show = (el, key, pin) => {
    const html = render(key);
    if (!html) return;
    pop.innerHTML = `${html}<div class="hHint">${pin ? 'Kliknij gdzie indziej, aby zamknąć' : 'Kliknij „?”, aby przypiąć'}</div>`;
    pop.classList.remove('hidden');
    place(el);
    el.classList.add('helpActive');
    if (pin) pinned = el;
  };
  const hide = () => {
    pop.classList.add('hidden');
    for (const e of document.querySelectorAll('.helpActive')) e.classList.remove('helpActive');
    pinned = null;
  };

  document.addEventListener('mouseover', (e) => {
    const el = e.target.closest?.('[data-help]');
    if (!el || pinned) return;
    clearTimeout(hideTimer);
    show(el, el.dataset.help, false);
  });
  document.addEventListener('mouseout', (e) => {
    const el = e.target.closest?.('[data-help]');
    if (!el || pinned) return;
    hideTimer = setTimeout(hide, 220);
  });
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('.helpDot');   // przypina tylko ikona „?”, nie samo pole
    if (el && el.dataset.help) {
      e.preventDefault(); e.stopPropagation();
      if (pinned === el) { hide(); return; }
      hide();
      show(el, el.dataset.help, true);
      return;
    }
    if (pinned) hide();
  });
  window.addEventListener('scroll', hide, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
}
