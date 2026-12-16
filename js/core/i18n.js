/**
 * i18n.js — tłumaczenia interfejsu (7 języków).
 *
 * Zasada: kluczem jest tekst polski (bo taki jest w kodzie/HTML), a słowniki
 * podają odpowiedniki. Dzięki temu nowy tekst w UI wystarczy dopisać raz —
 * a test `tests/debug-i18n.js` pilnuje, żeby KAŻDY klucz istniał we wszystkich
 * językach (spójność przy aktualizacjach).
 *
 * Tłumaczone są: etykiety, przyciski, nagłówki paneli, podpowiedzi (title),
 * komunikaty HUD i okno „O programie". Długie teksty pomocy/README pozostają
 * na razie po polsku (osobny etap).
 */

export const LANGS = [
  { id: 'pl', label: 'Polski', code: 'PL' },
  { id: 'en', label: 'English', code: 'EN' },
  { id: 'es', label: 'Español', code: 'ES' },
  { id: 'ro', label: 'Română', code: 'RO' },
  { id: 'fr', label: 'Français', code: 'FR' },
  { id: 'hi', label: 'हिन्दी', code: 'HI' },
  { id: 'zh', label: '中文', code: 'ZH' },
];

// klucz: tekst polski
const EN = {
  'pełne równania Maxwella · Yee FDTD · metamateriały i płaszcze': 'full Maxwell equations · Yee FDTD · metamaterials and cloaks',
  'Symulator może zawierać błędy.': 'The simulator may contain bugs.',
  'O programie': 'About',
  'Pomoc (F1)': 'Help (F1)',
  'Szata graficzna': 'Color scheme',
  'Języki': 'Languages',
  'Nowa symulacja — czyści wszystko (N)': 'New simulation — clears everything (N)',
  'Otwórz scenę — gotowe sceny lub plik (najedź, aby zobaczyć listę)': 'Open scene — presets or a file (hover for the list)',
  'Dodaj obiekt (A)': 'Add object (A)',
  'Dodaj źródło (S)': 'Add source (S)',
  'Detektory — sonda pola (P), ekran obserwacyjny (L)': 'Detectors — field probe (P), observation screen (L)',
  'Porównanie A/B (płaszcz vs bez)': 'A/B comparison (cloak vs bare)',
  'Sonda pola': 'Field probe',
  'Ekran obserwacyjny': 'Observation screen',
  'Scena': 'Scene', 'Źródło': 'Source', 'Materiał': 'Material', 'Metryki': 'Metrics', 'Numeryka': 'Numerics',
  'Domena': 'Domain', 'wysokość': 'height', 'polaryzacja': 'polarization', 'Obiekty': 'Objects', 'Siatka': 'Grid',
  'komórki': 'cells', 'dx': 'dx', 'komórek/λ (próżnia)': 'cells/λ (vacuum)', 'komórek/λ (materiał)': 'cells/λ (material)',
  'Brak obiektów.': 'No objects.',
  'prędkość': 'speed', 'krok': 'step',
  'Zapisz': 'Save', 'Wczytaj': 'Load',
  'Zmierz SCS (stan ustalony)': 'Measure SCS (steady state)',
  'Odśwież wykresy': 'Refresh charts',
  'Odśwież profil': 'Refresh profile',
  'Nowa symulacja': 'New simulation',
  'Zapisz projekt i wyczyść': 'Save project and clear',
  'Wyczyść bez zapisu': 'Clear without saving',
  'Anuluj': 'Cancel', 'Zamknij': 'Close',
  'Wyświetlana wielkość': 'Displayed quantity', 'Mapa kolorów': 'Color map', 'Skala': 'Scale',
  'liniowa': 'linear', 'dB': 'dB',
  'autor': 'author', 'kontakt': 'contact', 'strona': 'website',
  'Nowa, pusta symulacja. Dodaj źródło (S) i obiekty (+).': 'New, empty simulation. Add a source (S) and objects (+).',
  'Symulacja startuje automatycznie — spacja zatrzymuje. Wczytaj inną scenę z ikony folderu.':
    'The simulation starts automatically — space pauses. Load another scene from the folder icon.',
  'Preset widmowy (informacyjnie)': 'Spectral preset (info)',
  'Ustaw λ = pik tego presetu': 'Set λ = preset peak',
  'Światło wielobarwne (K przebiegów)': 'Multicolor light (K runs)',
  'liczba λ': 'number of λ',
  'Policz sumę λ': 'Compute λ sum',
  'Trwa pomiar — poczekaj na jego zakończenie.': 'A measurement is running — please wait.',
  'Projekt wczytany.': 'Project loaded.',
  'Zaznacz obiekt na scenie (V → klik).': 'Select an object on the canvas (V → click).',
  'Ustaw scenę i kliknij.': 'Set up a scene and click.',
  'Brak pomiaru. Ustaw scenę i kliknij.': 'No measurement. Set up a scene and click.',
  'Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF': 'Numerical methods: FDTD (Yee), CPML, ADE, TF/SF',
  'Pochodzenie': 'Source', 'Polaryzacja': 'Polarization',
  'Prędkość': 'Speed', 'Czas': 'Time',
};

const ES = {
  'pełne równania Maxwella · Yee FDTD · metamateriały i płaszcze': 'ecuaciones de Maxwell completas · Yee FDTD · metamateriales y capas',
  'Symulator może zawierać błędy.': 'El simulador puede contener errores.',
  'O programie': 'Acerca de',
  'Pomoc (F1)': 'Ayuda (F1)',
  'Szata graficzna': 'Esquema de color',
  'Języki': 'Idiomas',
  'Nowa symulacja — czyści wszystko (N)': 'Nueva simulación — borra todo (N)',
  'Otwórz scenę — gotowe sceny lub plik (najedź, aby zobaczyć listę)': 'Abrir escena — presets o archivo (pasa el cursor para ver la lista)',
  'Dodaj obiekt (A)': 'Añadir objeto (A)',
  'Dodaj źródło (S)': 'Añadir fuente (S)',
  'Detektory — sonda pola (P), ekran obserwacyjny (L)': 'Detectores — sonda de campo (P), pantalla de observación (L)',
  'Porównanie A/B (płaszcz vs bez)': 'Comparación A/B (capa vs sin capa)',
  'Sonda pola': 'Sonda de campo',
  'Ekran obserwacyjny': 'Pantalla de observación',
  'Scena': 'Escena', 'Źródło': 'Fuente', 'Materiał': 'Material', 'Metryki': 'Métricas', 'Numeryka': 'Numérico',
  'Domena': 'Dominio', 'wysokość': 'altura', 'polaryzacja': 'polarización', 'Obiekty': 'Objetos', 'Siatka': 'Rejilla',
  'komórki': 'celdas', 'dx': 'dx', 'komórek/λ (próżnia)': 'celdas/λ (vacío)', 'komórek/λ (materiał)': 'celdas/λ (material)',
  'Brak obiektów.': 'Sin objetos.',
  'prędkość': 'velocidad', 'krok': 'paso',
  'Zapisz': 'Guardar', 'Wczytaj': 'Cargar',
  'Zmierz SCS (stan ustalony)': 'Medir SCS (estado estacionario)',
  'Odśwież wykresy': 'Actualizar gráficos',
  'Odśwież profil': 'Actualizar perfil',
  'Nowa symulacja': 'Nueva simulación',
  'Zapisz projekt i wyczyść': 'Guardar proyecto y borrar',
  'Wyczyść bez zapisu': 'Borrar sin guardar',
  'Anuluj': 'Cancelar', 'Zamknij': 'Cerrar',
  'Wyświetlana wielkość': 'Magnitud mostrada', 'Mapa kolorów': 'Mapa de color', 'Skala': 'Escala',
  'liniowa': 'lineal', 'dB': 'dB',
  'autor': 'autor', 'kontakt': 'contacto', 'strona': 'sitio web',
  'Nowa, pusta symulacja. Dodaj źródło (S) i obiekty (+).': 'Nueva simulación vacía. Añade una fuente (S) y objetos (+).',
  'Symulacja startuje automatycznie — spacja zatrzymuje. Wczytaj inną scenę z ikony folderu.':
    'La simulación se inicia automáticamente — espacio pausa. Carga otra escena desde el icono de carpeta.',
  'Preset widmowy (informacyjnie)': 'Preset espectral (informativo)',
  'Ustaw λ = pik tego presetu': 'Fijar λ = pico del preset',
  'Światło wielobarwne (K przebiegów)': 'Luz multicolor (K ejecuciones)',
  'liczba λ': 'número de λ',
  'Policz sumę λ': 'Calcular suma λ',
  'Trwa pomiar — poczekaj na jego zakończenie.': 'Hay una medición en curso — espera por favor.',
  'Projekt wczytany.': 'Proyecto cargado.',
  'Zaznacz obiekt na scenie (V → klik).': 'Selecciona un objeto en el lienzo (V → clic).',
  'Ustaw scenę i kliknij.': 'Configura la escena y haz clic.',
  'Brak pomiaru. Ustaw scenę i kliknij.': 'Sin medición. Configura la escena y haz clic.',
  'Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF': 'Métodos numéricos: FDTD (Yee), CPML, ADE, TF/SF',
  'Pochodzenie': 'Origen', 'Polaryzacja': 'Polarización',
  'Prędkość': 'Velocidad', 'Czas': 'Tiempo',
};

const RO = {
  'pełne równania Maxwella · Yee FDTD · metamateriały i płaszcze': 'ecuațiile Maxwell complete · Yee FDTD · metamateriale și mantale',
  'Symulator może zawierać błędy.': 'Simulatorul poate conține erori.',
  'O programie': 'Despre',
  'Pomoc (F1)': 'Ajutor (F1)',
  'Szata graficzna': 'Scheme de culori',
  'Języki': 'Limbi',
  'Nowa symulacja — czyści wszystko (N)': 'Simulare nouă — șterge tot (N)',
  'Otwórz scenę — gotowe sceny lub plik (najedź, aby zobaczyć listę)': 'Deschide scenă — preseturi sau fișier (plasează cursorul pentru listă)',
  'Dodaj obiekt (A)': 'Adaugă obiect (A)',
  'Dodaj źródło (S)': 'Adaugă sursă (S)',
  'Detektory — sonda pola (P), ekran obserwacyjny (L)': 'Detectoare — sondă de câmp (P), ecran de observație (L)',
  'Porównanie A/B (płaszcz vs bez)': 'Comparație A/B (mantă vs fără)',
  'Sonda pola': 'Sondă de câmp',
  'Ekran obserwacyjny': 'Ecran de observație',
  'Scena': 'Scenă', 'Źródło': 'Sursă', 'Materiał': 'Material', 'Metryki': 'Metrici', 'Numeryka': 'Numerice',
  'Domena': 'Domeniu', 'wysokość': 'înălțime', 'polaryzacja': 'polarizare', 'Obiekty': 'Obiecte', 'Siatka': 'Grila',
  'komórki': 'celule', 'dx': 'dx', 'komórek/λ (próżnia)': 'celule/λ (vid)', 'komórek/λ (materiał)': 'celule/λ (material)',
  'Brak obiektów.': 'Nu există obiecte.',
  'prędkość': 'viteză', 'krok': 'pas',
  'Zapisz': 'Salvează', 'Wczytaj': 'Încarcă',
  'Zmierz SCS (stan ustalony)': 'Măsoară SCS (stare staționară)',
  'Odśwież wykresy': 'Reîmprospătează graficele',
  'Odśwież profil': 'Reîmprospătează profilul',
  'Nowa symulacja': 'Simulare nouă',
  'Zapisz projekt i wyczyść': 'Salvează proiectul și șterge',
  'Wyczyść bez zapisu': 'Șterge fără salvare',
  'Anuluj': 'Anulează', 'Zamknij': 'Închide',
  'Wyświetlana wielkość': 'Mărime afișată', 'Mapa kolorów': 'Hartă de culori', 'Skala': 'Scală',
  'liniowa': 'liniară', 'dB': 'dB',
  'autor': 'autor', 'kontakt': 'contact', 'strona': 'site',
  'Nowa, pusta symulacja. Dodaj źródło (S) i obiekty (+).': 'Simulare nouă, goală. Adaugă o sursă (S) și obiecte (+).',
  'Symulacja startuje automatycznie — spacja zatrzymuje. Wczytaj inną scenę z ikony folderu.':
    'Simularea pornește automat — spațiu oprește. Încarcă altă scenă din pictograma folder.',
  'Preset widmowy (informacyjnie)': 'Preset spectral (informativ)',
  'Ustaw λ = pik tego presetu': 'Setează λ = vârful presetului',
  'Światło wielobarwne (K przebiegów)': 'Lumină multicolor (K rulări)',
  'liczba λ': 'număr de λ',
  'Policz sumę λ': 'Calculează suma λ',
  'Trwa pomiar — poczekaj na jego zakończenie.': 'Se efectuează o măsurătoare — așteaptă.',
  'Projekt wczytany.': 'Proiect încărcat.',
  'Zaznacz obiekt na scenie (V → klik).': 'Selectează un obiect pe pânză (V → clic).',
  'Ustaw scenę i kliknij.': 'Configurează scena și fă clic.',
  'Brak pomiaru. Ustaw scenę i kliknij.': 'Fără măsurătoare. Configurează scena și fă clic.',
  'Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF': 'Metode numerice: FDTD (Yee), CPML, ADE, TF/SF',
  'Pochodzenie': 'Origine', 'Polaryzacja': 'Polarizare',
  'Prędkość': 'Viteză', 'Czas': 'Timp',
};

const FR = {
  'pełne równania Maxwella · Yee FDTD · metamateriały i płaszcze': 'équations de Maxwell complètes · Yee FDTD · métamatériaux et capes',
  'Symulator może zawierać błędy.': 'Le simulateur peut contenir des erreurs.',
  'O programie': 'À propos',
  'Pomoc (F1)': 'Aide (F1)',
  'Szata graficzna': 'Thème de couleurs',
  'Języki': 'Langues',
  'Nowa symulacja — czyści wszystko (N)': 'Nouvelle simulation — efface tout (N)',
  'Otwórz scenę — gotowe sceny lub plik (najedź, aby zobaczyć listę)': 'Ouvrir une scène — presets ou fichier (survolez pour la liste)',
  'Dodaj obiekt (A)': 'Ajouter un objet (A)',
  'Dodaj źródło (S)': 'Ajouter une source (S)',
  'Detektory — sonda pola (P), ekran obserwacyjny (L)': 'Détecteurs — sonde de champ (P), écran d’observation (L)',
  'Porównanie A/B (płaszcz vs bez)': 'Comparaison A/B (cape vs sans)',
  'Sonda pola': 'Sonde de champ',
  'Ekran obserwacyjny': 'Écran d’observation',
  'Scena': 'Scène', 'Źródło': 'Source', 'Materiał': 'Matériau', 'Metryki': 'Mesures', 'Numeryka': 'Numérique',
  'Domena': 'Domaine', 'wysokość': 'hauteur', 'polaryzacja': 'polarisation', 'Obiekty': 'Objets', 'Siatka': 'Grille',
  'komórki': 'cellules', 'dx': 'dx', 'komórek/λ (próżnia)': 'cellules/λ (vide)', 'komórek/λ (materiał)': 'cellules/λ (matériau)',
  'Brak obiektów.': 'Aucun objet.',
  'prędkość': 'vitesse', 'krok': 'pas',
  'Zapisz': 'Enregistrer', 'Wczytaj': 'Charger',
  'Zmierz SCS (stan ustalony)': 'Mesurer SCS (régime établi)',
  'Odśwież wykresy': 'Actualiser les graphiques',
  'Odśwież profil': 'Actualiser le profil',
  'Nowa symulacja': 'Nouvelle simulation',
  'Zapisz projekt i wyczyść': 'Enregistrer le projet et effacer',
  'Wyczyść bez zapisu': 'Effacer sans enregistrer',
  'Anuluj': 'Annuler', 'Zamknij': 'Fermer',
  'Wyświetlana wielkość': 'Grandeur affichée', 'Mapa kolorów': 'Palette', 'Skala': 'Échelle',
  'liniowa': 'linéaire', 'dB': 'dB',
  'autor': 'auteur', 'kontakt': 'contact', 'strona': 'site',
  'Nowa, pusta symulacja. Dodaj źródło (S) i obiekty (+).': 'Nouvelle simulation vide. Ajoutez une source (S) et des objets (+).',
  'Symulacja startuje automatycznie — spacja zatrzymuje. Wczytaj inną scenę z ikony folderu.':
    'La simulation démarre automatiquement — espace met en pause. Chargez une autre scène via l’icône dossier.',
  'Preset widmowy (informacyjnie)': 'Préréglage spectral (info)',
  'Ustaw λ = pik tego presetu': 'Définir λ = pic du préréglage',
  'Światło wielobarwne (K przebiegów)': 'Lumière multicolore (K exécutions)',
  'liczba λ': 'nombre de λ',
  'Policz sumę λ': 'Calculer la somme λ',
  'Trwa pomiar — poczekaj na jego zakończenie.': 'Une mesure est en cours — patientez.',
  'Projekt wczytany.': 'Projet chargé.',
  'Zaznacz obiekt na scenie (V → klik).': 'Sélectionnez un objet sur le canevas (V → clic).',
  'Ustaw scenę i kliknij.': 'Configurez la scène et cliquez.',
  'Brak pomiaru. Ustaw scenę i kliknij.': 'Aucune mesure. Configurez la scène et cliquez.',
  'Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF': 'Méthodes numériques : FDTD (Yee), CPML, ADE, TF/SF',
  'Pochodzenie': 'Origine', 'Polaryzacja': 'Polarisation',
  'Prędkość': 'Vitesse', 'Czas': 'Temps',
};

const HI = {
  'pełne równania Maxwella · Yee FDTD · metamateriały i płaszcze': 'पूर्ण मैक्सवेल समीकरण · Yee FDTD · मेटामटेरियल और क्लोक',
  'Symulator może zawierać błędy.': 'सिम्युलेटर में त्रुटियाँ हो सकती हैं।',
  'O programie': 'परिचय',
  'Pomoc (F1)': 'सहायता (F1)',
  'Szata graficzna': 'रंग योजना',
  'Języki': 'भाषाएँ',
  'Nowa symulacja — czyści wszystko (N)': 'नई सिमुलेशन — सब कुछ साफ़ करें (N)',
  'Otwórz scenę — gotowe sceny lub plik (najedź, aby zobaczyć listę)': 'दृश्य खोलें — प्रीसेट या फ़ाइल (सूची के लिए होवर करें)',
  'Dodaj obiekt (A)': 'वस्तु जोड़ें (A)',
  'Dodaj źródło (S)': 'स्रोत जोड़ें (S)',
  'Detektory — sonda pola (P), ekran obserwacyjny (L)': 'डिटेक्टर — क्षेत्र प्रोब (P), अवलोकन स्क्रीन (L)',
  'Porównanie A/B (płaszcz vs bez)': 'A/B तुलना (क्लोक बनाम बिना)',
  'Sonda pola': 'क्षेत्र प्रोब',
  'Ekran obserwacyjny': 'अवलोकन स्क्रीन',
  'Scena': 'दृश्य', 'Źródło': 'स्रोत', 'Materiał': 'सामग्री', 'Metryki': 'मापदंड', 'Numeryka': 'संख्यात्मक',
  'Domena': 'डोमेन', 'wysokość': 'ऊँचाई', 'polaryzacja': 'ध्रुवीकरण', 'Obiekty': 'वस्तुएँ', 'Siatka': 'ग्रिड',
  'komórki': 'कोशिकाएँ', 'dx': 'dx', 'komórek/λ (próżnia)': 'कोशिकाएँ/λ (निर्वात)', 'komórek/λ (materiał)': 'कोशिकाएँ/λ (सामग्री)',
  'Brak obiektów.': 'कोई वस्तु नहीं।',
  'prędkość': 'गति', 'krok': 'चरण',
  'Zapisz': 'सहेजें', 'Wczytaj': 'लोड करें',
  'Zmierz SCS (stan ustalony)': 'SCS मापें (स्थिर अवस्था)',
  'Odśwież wykresy': 'चार्ट रीफ़्रेश करें',
  'Odśwież profil': 'प्रोफ़ाइल रीफ़्रेश करें',
  'Nowa symulacja': 'नई सिमुलेशन',
  'Zapisz projekt i wyczyść': 'प्रोजेक्ट सहेजें और साफ़ करें',
  'Wyczyść bez zapisu': 'बिना सहेजे साफ़ करें',
  'Anuluj': 'रद्द करें', 'Zamknij': 'बंद करें',
  'Wyświetlana wielkość': 'दिखाया जाने वाला मान', 'Mapa kolorów': 'रंग मानचित्र', 'Skala': 'पैमाना',
  'liniowa': 'रेखीय', 'dB': 'dB',
  'autor': 'लेखक', 'kontakt': 'संपर्क', 'strona': 'वेबसाइट',
  'Nowa, pusta symulacja. Dodaj źródło (S) i obiekty (+).': 'नई, खाली सिमुलेशन। स्रोत (S) और वस्तुएँ (+) जोड़ें।',
  'Symulacja startuje automatycznie — spacja zatrzymuje. Wczytaj inną scenę z ikony folderu.':
    'सिमुलेशन स्वतः शुरू होती है — स्पेस रोकता है। फ़ोल्डर आइकन से अन्य दृश्य लोड करें।',
  'Preset widmowy (informacyjnie)': 'स्पेक्ट्रम प्रीसेट (जानकारी)',
  'Ustaw λ = pik tego presetu': 'λ = इस प्रीसेट का शिखर सेट करें',
  'Światło wielobarwne (K przebiegów)': 'बहुरंगी प्रकाश (K रन)',
  'liczba λ': 'λ की संख्या',
  'Policz sumę λ': 'λ योग की गणना करें',
  'Trwa pomiar — poczekaj na jego zakończenie.': 'माप चल रहा है — कृपया प्रतीक्षा करें।',
  'Projekt wczytany.': 'प्रोजेक्ट लोड हुआ।',
  'Zaznacz obiekt na scenie (V → klik).': 'कैनवास पर वस्तु चुनें (V → क्लिक)।',
  'Ustaw scenę i kliknij.': 'दृश्य सेट करें और क्लिक करें।',
  'Brak pomiaru. Ustaw scenę i kliknij.': 'कोई माप नहीं। दृश्य सेट करें और क्लिक करें।',
  'Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF': 'संख्यात्मक विधियाँ: FDTD (Yee), CPML, ADE, TF/SF',
  'Pochodzenie': 'उत्पत्ति', 'Polaryzacja': 'ध्रुवीकरण',
  'Prędkość': 'गति', 'Czas': 'समय',
};

const ZH = {
  'pełne równania Maxwella · Yee FDTD · metamateriały i płaszcze': '完整麦克斯韦方程 · Yee FDTD · 超材料与隐身斗篷',
  'Symulator może zawierać błędy.': '模拟器可能包含错误。',
  'O programie': '关于',
  'Pomoc (F1)': '帮助 (F1)',
  'Szata graficzna': '配色方案',
  'Języki': '语言',
  'Nowa symulacja — czyści wszystko (N)': '新建模拟 — 清空一切 (N)',
  'Otwórz scenę — gotowe sceny lub plik (najedź, aby zobaczyć listę)': '打开场景 — 预设或文件（悬停查看列表）',
  'Dodaj obiekt (A)': '添加物体 (A)',
  'Dodaj źródło (S)': '添加光源 (S)',
  'Detektory — sonda pola (P), ekran obserwacyjny (L)': '探测器 — 场探针 (P)、观察屏 (L)',
  'Porównanie A/B (płaszcz vs bez)': 'A/B 对比（有斗篷 vs 无）',
  'Sonda pola': '场探针',
  'Ekran obserwacyjny': '观察屏',
  'Scena': '场景', 'Źródło': '光源', 'Materiał': '材料', 'Metryki': '指标', 'Numeryka': '数值',
  'Domena': '区域', 'wysokość': '高度', 'polaryzacja': '偏振', 'Obiekty': '物体', 'Siatka': '网格',
  'komórki': '网格单元', 'dx': 'dx', 'komórek/λ (próżnia)': '单元/λ（真空）', 'komórek/λ (materiał)': '单元/λ（材料）',
  'Brak obiektów.': '没有物体。',
  'prędkość': '速度', 'krok': '步',
  'Zapisz': '保存', 'Wczytaj': '加载',
  'Zmierz SCS (stan ustalony)': '测量 SCS（稳态）',
  'Odśwież wykresy': '刷新图表',
  'Odśwież profil': '刷新剖面',
  'Nowa symulacja': '新建模拟',
  'Zapisz projekt i wyczyść': '保存项目并清空',
  'Wyczyść bez zapisu': '不保存直接清空',
  'Anuluj': '取消', 'Zamknij': '关闭',
  'Wyświetlana wielkość': '显示量', 'Mapa kolorów': '色图', 'Skala': '刻度',
  'liniowa': '线性', 'dB': 'dB',
  'autor': '作者', 'kontakt': '联系方式', 'strona': '网站',
  'Nowa, pusta symulacja. Dodaj źródło (S) i obiekty (+).': '新的空模拟。请添加光源 (S) 和物体 (+)。',
  'Symulacja startuje automatycznie — spacja zatrzymuje. Wczytaj inną scenę z ikony folderu.':
    '模拟会自动开始 — 空格暂停。可通过文件夹图标加载其他场景。',
  'Preset widmowy (informacyjnie)': '光谱预设（信息）',
  'Ustaw λ = pik tego presetu': '设置 λ = 该预设峰值',
  'Światło wielobarwne (K przebiegów)': '多色光（K 次运行）',
  'liczba λ': 'λ 数量',
  'Policz sumę λ': '计算 λ 总和',
  'Trwa pomiar — poczekaj na jego zakończenie.': '正在测量 — 请稍候。',
  'Projekt wczytany.': '项目已加载。',
  'Zaznacz obiekt na scenie (V → klik).': '在画布上选择物体（V → 单击）。',
  'Ustaw scenę i kliknij.': '设置场景并单击。',
  'Brak pomiaru. Ustaw scenę i kliknij.': '没有测量结果。设置场景并单击。',
  'Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF': '数值方法：FDTD (Yee)、CPML、ADE、TF/SF',
  'Pochodzenie': '来源', 'Polaryzacja': '偏振',
  'Prędkość': '速度', 'Czas': '时间',
};

const EXTRA = {
  en: {
    'Zaznacz / przesuń (V) — przytrzymaj X/Y/Z, aby zablokować oś': 'Select / move (V) — hold X/Y/Z to lock an axis',
    'Przesuń widok (H lub środkowy przycisk)': 'Pan view (H or middle mouse button)',
    'Start/Pauza (spacja)': 'Start/Pause (space)',
    'Krok (.)': 'Step (.)',
    'Do t=0 (R)': 'To t=0 (R)',
    'Otwórz scenę z pliku…': 'Open scene from file…',
    'Zapisz projekt': 'Save project',
    'Wczytaj projekt': 'Load project',
    'Eksport PNG': 'Export PNG',
  },
  es: {
    'Zaznacz / przesuń (V) — przytrzymaj X/Y/Z, aby zablokować oś': 'Seleccionar / mover (V) — mantén X/Y/Z para bloquear un eje',
    'Przesuń widok (H lub środkowy przycisk)': 'Desplazar vista (H o botón central)',
    'Start/Pauza (spacja)': 'Iniciar/Pausar (espacio)',
    'Krok (.)': 'Paso (.)',
    'Do t=0 (R)': 'A t=0 (R)',
    'Otwórz scenę z pliku…': 'Abrir escena desde archivo…',
    'Zapisz projekt': 'Guardar proyecto',
    'Wczytaj projekt': 'Cargar proyecto',
    'Eksport PNG': 'Exportar PNG',
  },
  ro: {
    'Zaznacz / przesuń (V) — przytrzymaj X/Y/Z, aby zablokować oś': 'Selectează / mută (V) — ține X/Y/Z pentru a bloca o axă',
    'Przesuń widok (H lub środkowy przycisk)': 'Deplasează vizualizarea (H sau butonul din mijloc)',
    'Start/Pauza (spacja)': 'Start/Pauză (spațiu)',
    'Krok (.)': 'Pas (.)',
    'Do t=0 (R)': 'La t=0 (R)',
    'Otwórz scenę z pliku…': 'Deschide scenă din fișier…',
    'Zapisz projekt': 'Salvează proiectul',
    'Wczytaj projekt': 'Încarcă proiectul',
    'Eksport PNG': 'Export PNG',
  },
  fr: {
    'Zaznacz / przesuń (V) — przytrzymaj X/Y/Z, aby zablokować oś': 'Sélectionner / déplacer (V) — maintenez X/Y/Z pour verrouiller un axe',
    'Przesuń widok (H lub środkowy przycisk)': 'Déplacer la vue (H ou bouton du milieu)',
    'Start/Pauza (spacja)': 'Démarrer/Pause (espace)',
    'Krok (.)': 'Pas (.)',
    'Do t=0 (R)': 'À t=0 (R)',
    'Otwórz scenę z pliku…': 'Ouvrir une scène depuis un fichier…',
    'Zapisz projekt': 'Enregistrer le projet',
    'Wczytaj projekt': 'Charger le projet',
    'Eksport PNG': 'Exporter PNG',
  },
  hi: {
    'Zaznacz / przesuń (V) — przytrzymaj X/Y/Z, aby zablokować oś': 'चुनें / खिसकाएँ (V) — अक्ष लॉक करने के लिए X/Y/Z दबाए रखें',
    'Przesuń widok (H lub środkowy przycisk)': 'दृश्य खिसकाएँ (H या मध्य माउस बटन)',
    'Start/Pauza (spacja)': 'प्रारंभ/रोकें (स्पेस)',
    'Krok (.)': 'चरण (.)',
    'Do t=0 (R)': 't=0 पर (R)',
    'Otwórz scenę z pliku…': 'फ़ाइल से दृश्य खोलें…',
    'Zapisz projekt': 'प्रोजेक्ट सहेजें',
    'Wczytaj projekt': 'प्रोजेक्ट लोड करें',
    'Eksport PNG': 'PNG निर्यात करें',
  },
  zh: {
    'Zaznacz / przesuń (V) — przytrzymaj X/Y/Z, aby zablokować oś': '选择 / 移动 (V) — 按住 X/Y/Z 锁定轴向',
    'Przesuń widok (H lub środkowy przycisk)': '平移视图（H 或鼠标中键）',
    'Start/Pauza (spacja)': '开始/暂停（空格）',
    'Krok (.)': '步进（.）',
    'Do t=0 (R)': '回到 t=0（R）',
    'Otwórz scenę z pliku…': '从文件打开场景…',
    'Zapisz projekt': '保存项目',
    'Wczytaj projekt': '加载项目',
    'Eksport PNG': '导出 PNG',
  },
};
export const DICT = { en: EN, es: ES, ro: RO, fr: FR, hi: HI, zh: ZH };
for (const id of Object.keys(EXTRA)) Object.assign(DICT[id], EXTRA[id]);

// 2) wzorce tekstów z liczbami (np. "Obiekty (7)")
const PATTERNS = {
  en: [[/^Obiekty \((\d+)\)$/, (m, n) => `Objects (${n})`]],
  es: [[/^Obiekty \((\d+)\)$/, (m, n) => `Objetos (${n})`]],
  ro: [[/^Obiekty \((\d+)\)$/, (m, n) => `Obiecte (${n})`]],
  fr: [[/^Obiekty \((\d+)\)$/, (m, n) => `Objets (${n})`]],
  hi: [[/^Obiekty \((\d+)\)$/, (m, n) => `वस्तुएँ (${n})`]],
  zh: [[/^Obiekty \((\d+)\)$/, (m, n) => `物体 (${n})`]],
};

const STORAGE = 'lls_lang';
let current = 'pl';
const SRC_TEXT = new WeakMap();   // textNode -> polski oryginał
const SRC_ATTR = new WeakMap();   // element -> { attr: polski oryginał }

export function lang() { return current; }
/** Język przeglądarki (navigator.languages), mapowany na wspierane; domyślnie angielski. */
export function detectLang() {
  const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']);
  for (const tag of list) {
    const base = String(tag).toLowerCase().split('-')[0];
    if (LANGS.some((l) => l.id === base)) return base;
  }
  return 'en';
}

/** Wybór użytkownika (localStorage) albo język przeglądarki; domyślnie EN. */
export function savedLang() {
  try {
    const v = localStorage.getItem(STORAGE);
    if (v && LANGS.some((l) => l.id === v)) return v;
  } catch { /* tryb prywatny */ }
  return detectLang();
}

export function tr(text) {
  if (!text || current === 'pl') return text;
  const d = DICT[current];
  if (!d) return text;
  if (d[text]) return d[text];
  // zachowaj białe znaki wokół (np. "krok " + liczba w osobnym węźle)
  const lead = (text.match(/^\s*/) || [''])[0];
  const trail = (text.match(/\s*$/) || [''])[0];
  const core = text.slice(lead.length, text.length - trail.length);
  if (d[core]) return lead + d[core] + trail;
  for (const [re, fn] of (PATTERNS[current] || [])) {
    const m = core.match(re);
    if (m) return lead + fn(m, ...m.slice(1)) + trail;
  }
  return text;
}

function translateTextNode(node) {
  if (!node || node.nodeType !== 3) return;
  const val = node.nodeValue;
  if (!val || !val.trim()) return;
  if (!SRC_TEXT.has(node)) SRC_TEXT.set(node, val);
  const src = SRC_TEXT.get(node);
  const next = tr(src);
  if (next !== val) node.nodeValue = next;
}

function translateAttr(el, name) {
  if (!el || el.nodeType !== 1) return;
  if (name === 'value') return;   // nie ruszamy wartości pól formularzy
  const val = el.getAttribute(name);
  if (val == null) return;
  let map = SRC_ATTR.get(el);
  if (!map) { map = {}; SRC_ATTR.set(el, map); }
  if (!(name in map)) map[name] = val;
  const next = tr(map[name]);
  if (next !== val) el.setAttribute(name, next);
}

const SKIP = new Set(['SCRIPT', 'STYLE', 'CANVAS', 'CODE', 'PRE']);

export function translateTree(root = document.body) {
  if (!root) return;
  if (root.nodeType === 3) { translateTextNode(root); return; }
  if (root.nodeType !== 1 && root.nodeType !== 9) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode(n) {
      if (n.nodeType === 1 && SKIP.has(n.tagName)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let n = walker.currentNode;
  while (n) {
    if (n.nodeType === 3) translateTextNode(n);
    else if (n.nodeType === 1) {
      for (const a of ['title', 'placeholder', 'aria-label']) if (n.hasAttribute(a)) translateAttr(n, a);
    }
    n = walker.nextNode();
  }
}

let observer = null;

/** Start: tłumaczy istniejące DOM i pilnuje nowych węzłów (HUD, panele). */
export function startI18n(root = document.body) {
  translateTree(root);
  if (observer) observer.disconnect();
  observer = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'childList') for (const n of m.addedNodes) translateTree(n);
      else if (m.type === 'attributes' && m.attributeName) translateAttr(m.target, m.attributeName);
    }
  });
  observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['title', 'placeholder', 'aria-label'] });
}

/** Zmiana języka: zapamiętuje wybór i przetłumaczy cały interfejs od nowa. */
export function setLang(id, { persist = true, onChange = null } = {}) {
  current = LANGS.some((l) => l.id === id) ? id : 'pl';
  if (persist) { try { localStorage.setItem(STORAGE, current); } catch { /* prywatny */ } }
  document.documentElement.lang = current;
  translateTree(document.body);
  if (onChange) onChange(current);
  return current;
}
