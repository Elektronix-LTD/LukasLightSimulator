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
  { id: 'ru', label: 'Русский', code: 'RU' },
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

// --- nazwy obiektów i presetów (dane scen), tłumaczone przy wyświetlaniu ---
const NAMES = {
  en: {
    'kroków/s': 'steps/s', 'Kroki/s i FPS': 'Steps/s and FPS',
    'ekran obserwacyjny': 'observation screen', 'ekran PEC': 'PEC screen',
    'ściana komory (idealny absorber)': 'chamber wall (perfect absorber)',
    'pryzmat BK7': 'BK7 prism', 'rdzeń falowodu': 'waveguide core',
    'metamateriał n<0': 'metamaterial n<0', 'obiekt ukryty (PEC)': 'hidden object (PEC)',
    'cień': 'shadow', 'wybrzuszenie PEC': 'PEC bump', 'absorber 4λ': '4λ absorber',
    'ściana PEC': 'PEC wall', 'cylinder PEC': 'PEC cylinder', 'płytka BK7': 'BK7 slab',
    'Doświadczenie Younga (2 szczeliny)': "Young's double slit",
    'Siatka dyfrakcyjna (8 szczelin)': 'Diffraction grating (8 slits)',
    'Pryzmat (dyspersja, BK7)': 'Prism (dispersion, BK7)',
    'Falowód warstwowy (SiO₂)': 'Slab waveguide (SiO₂)',
    'Kryształ fotoniczny (pręty Si)': 'Photonic crystal (Si rods)',
    'Ujemne załamanie (ε<0, μ<0)': 'Negative refraction (ε<0, μ<0)',
    'Płaszcz Pendry’ego (cylindryczny)': 'Pendry cloak (cylindrical)',
    'Płaszcz dywanowy (carpet cloak)': 'Carpet cloak',
    'Ekran pochłaniający (anechoiczny)': 'Absorbing screen (anechoic)',
    'Rozpraszanie Mie (cylinder PEC)': 'Mie scattering (PEC cylinder)',
    'Płytka dielektryczna (Fresnel)': 'Dielectric slab (Fresnel)',
    'Pusta domena (fala płaska)': 'Empty domain (plane wave)',
  },
  es: {
    'kroków/s': 'pasos/s', 'Kroki/s i FPS': 'Pasos/s y FPS',
    'ekran obserwacyjny': 'pantalla de observación', 'ekran PEC': 'pantalla PEC',
    'ściana komory (idealny absorber)': 'pared de la cámara (absorbedor perfecto)',
    'pryzmat BK7': 'prisma BK7', 'rdzeń falowodu': 'núcleo de la guía',
    'metamateriał n<0': 'metamaterial n<0', 'obiekt ukryty (PEC)': 'objeto oculto (PEC)',
    'cień': 'sombra', 'wybrzuszenie PEC': 'protuberancia PEC', 'absorber 4λ': 'absorbedor 4λ',
    'ściana PEC': 'pared PEC', 'cylinder PEC': 'cilindro PEC', 'płytka BK7': 'lámina BK7',
    'Doświadczenie Younga (2 szczeliny)': 'Doble rendija de Young',
    'Siatka dyfrakcyjna (8 szczelin)': 'Red de difracción (8 rendijas)',
    'Pryzmat (dyspersja, BK7)': 'Prisma (dispersión, BK7)',
    'Falowód warstwowy (SiO₂)': 'Guía de onda planar (SiO₂)',
    'Kryształ fotoniczny (pręty Si)': 'Cristal fotónico (barras de Si)',
    'Ujemne załamanie (ε<0, μ<0)': 'Refracción negativa (ε<0, μ<0)',
    'Płaszcz Pendry’ego (cylindryczny)': 'Capa de Pendry (cilíndrica)',
    'Płaszcz dywanowy (carpet cloak)': 'Capa alfombra',
    'Ekran pochłaniający (anechoiczny)': 'Pantalla absorbente (anecoica)',
    'Rozpraszanie Mie (cylinder PEC)': 'Dispersión de Mie (cilindro PEC)',
    'Płytka dielektryczna (Fresnel)': 'Lámina dieléctrica (Fresnel)',
    'Pusta domena (fala płaska)': 'Dominio vacío (onda plana)',
  },
  ro: {
    'kroków/s': 'pași/s', 'Kroki/s i FPS': 'Pași/s și FPS',
    'ekran obserwacyjny': 'ecran de observație', 'ekran PEC': 'ecran PEC',
    'ściana komory (idealny absorber)': 'peretele camerei (absorber perfect)',
    'pryzmat BK7': 'prismă BK7', 'rdzeń falowodu': 'nucleul ghidului',
    'metamateriał n<0': 'metamaterial n<0', 'obiekt ukryty (PEC)': 'obiect ascuns (PEC)',
    'cień': 'umbră', 'wybrzuszenie PEC': 'proeminență PEC', 'absorber 4λ': 'absorber 4λ',
    'ściana PEC': 'perete PEC', 'cylinder PEC': 'cilindru PEC', 'płytka BK7': 'placă BK7',
    'Doświadczenie Younga (2 szczeliny)': 'Dubla fantă Young',
    'Siatka dyfrakcyjna (8 szczelin)': 'Rețea de difracție (8 fante)',
    'Pryzmat (dyspersja, BK7)': 'Prismă (dispersie, BK7)',
    'Falowód warstwowy (SiO₂)': 'Ghid planar (SiO₂)',
    'Kryształ fotoniczny (pręty Si)': 'Cristal fotonic (tije Si)',
    'Ujemne załamanie (ε<0, μ<0)': 'Refracție negativă (ε<0, μ<0)',
    'Płaszcz Pendry’ego (cylindryczny)': 'Mantă Pendry (cilindrică)',
    'Płaszcz dywanowy (carpet cloak)': 'Mantă covor',
    'Ekran pochłaniający (anechoiczny)': 'Ecran absorbant (anecoic)',
    'Rozpraszanie Mie (cylinder PEC)': 'Împrăștiere Mie (cilindru PEC)',
    'Płytka dielektryczna (Fresnel)': 'Placă dielectrică (Fresnel)',
    'Pusta domena (fala płaska)': 'Domeniu gol (undă plană)',
  },
  fr: {
    'kroków/s': 'pas/s', 'Kroki/s i FPS': 'Pas/s et FPS',
    'ekran obserwacyjny': 'écran d’observation', 'ekran PEC': 'écran PEC',
    'ściana komory (idealny absorber)': 'paroi de la chambre (absorbeur parfait)',
    'pryzmat BK7': 'prisme BK7', 'rdzeń falowodu': 'cœur du guide',
    'metamateriał n<0': 'métamatériau n<0', 'obiekt ukryty (PEC)': 'objet caché (PEC)',
    'cień': 'ombre', 'wybrzuszenie PEC': 'bosse PEC', 'absorber 4λ': 'absorbeur 4λ',
    'ściana PEC': 'paroi PEC', 'cylinder PEC': 'cylindre PEC', 'płytka BK7': 'lame BK7',
    'Doświadczenie Younga (2 szczeliny)': 'Double fente de Young',
    'Siatka dyfrakcyjna (8 szczelin)': 'Réseau de diffraction (8 fentes)',
    'Pryzmat (dyspersja, BK7)': 'Prisme (dispersion, BK7)',
    'Falowód warstwowy (SiO₂)': 'Guide planaire (SiO₂)',
    'Kryształ fotoniczny (pręty Si)': 'Cristal photonique (tiges Si)',
    'Ujemne załamanie (ε<0, μ<0)': 'Réfraction négative (ε<0, μ<0)',
    'Płaszcz Pendry’ego (cylindryczny)': 'Cape de Pendry (cylindrique)',
    'Płaszcz dywanowy (carpet cloak)': 'Cape tapis',
    'Ekran pochłaniający (anechoiczny)': 'Écran absorbant (anéchoïque)',
    'Rozpraszanie Mie (cylinder PEC)': 'Diffusion de Mie (cylindre PEC)',
    'Płytka dielektryczna (Fresnel)': 'Lame diélectrique (Fresnel)',
    'Pusta domena (fala płaska)': 'Domaine vide (onde plane)',
  },
  hi: {
    'kroków/s': 'कदम/सेकंड', 'Kroki/s i FPS': 'कदम/सेकंड और FPS',
    'ekran obserwacyjny': 'अवलोकन स्क्रीन', 'ekran PEC': 'PEC स्क्रीन',
    'ściana komory (idealny absorber)': 'कक्ष भित्ति (पूर्ण अवशोषक)',
    'pryzmat BK7': 'BK7 प्रिज़्म', 'rdzeń falowodu': 'वेवगाइड कोर',
    'metamateriał n<0': 'मेटामटेरियल n<0', 'obiekt ukryty (PEC)': 'छिपी वस्तु (PEC)',
    'cień': 'छाया', 'wybrzuszenie PEC': 'PEC उभार', 'absorber 4λ': 'अवशोषक 4λ',
    'ściana PEC': 'PEC भित्ति', 'cylinder PEC': 'PEC सिलेंडर', 'płytka BK7': 'BK7 प्लेट',
    'Doświadczenie Younga (2 szczeliny)': 'यंग की दोहरी झिरी',
    'Siatka dyfrakcyjna (8 szczelin)': 'विवर्तन जालक (8 झिरियाँ)',
    'Pryzmat (dyspersja, BK7)': 'प्रिज़्म (विक्षेपण, BK7)',
    'Falowód warstwowy (SiO₂)': 'स्तरित वेवगाइड (SiO₂)',
    'Kryształ fotoniczny (pręty Si)': 'फ़ोटोनिक क्रिस्टल (Si छड़ें)',
    'Ujemne załamanie (ε<0, μ<0)': 'ऋणात्मक अपवर्तन (ε<0, μ<0)',
    'Płaszcz Pendry’ego (cylindryczny)': 'पेंड्री क्लोक (बेलनाकार)',
    'Płaszcz dywanowy (carpet cloak)': 'कालीन क्लोक',
    'Ekran pochłaniający (anechoiczny)': 'अवशोषी स्क्रीन (एनेकोइक)',
    'Rozpraszanie Mie (cylinder PEC)': 'Mie प्रकीर्णन (PEC सिलेंडर)',
    'Płytka dielektryczna (Fresnel)': 'ढांकता प्लेट (Fresnel)',
    'Pusta domena (fala płaska)': 'खाली डोमेन (समतल तरंग)',
  },
  zh: {
    'kroków/s': '步/秒', 'Kroki/s i FPS': '步/秒 与 FPS',
    'ekran obserwacyjny': '观察屏', 'ekran PEC': 'PEC 屏',
    'ściana komory (idealny absorber)': '腔壁（完美吸收体）',
    'pryzmat BK7': 'BK7 棱镜', 'rdzeń falowodu': '波导芯',
    'metamateriał n<0': '超材料 n<0', 'obiekt ukryty (PEC)': '隐藏物体 (PEC)',
    'cień': '阴影', 'wybrzuszenie PEC': 'PEC 凸起', 'absorber 4λ': '4λ 吸收体',
    'ściana PEC': 'PEC 壁', 'cylinder PEC': 'PEC 圆柱', 'płytka BK7': 'BK7 平板',
    'Doświadczenie Younga (2 szczeliny)': '杨氏双缝',
    'Siatka dyfrakcyjna (8 szczelin)': '衍射光栅（8 缝）',
    'Pryzmat (dyspersja, BK7)': '棱镜（色散，BK7）',
    'Falowód warstwowy (SiO₂)': '平板波导（SiO₂）',
    'Kryształ fotoniczny (pręty Si)': '光子晶体（Si 柱）',
    'Ujemne załamanie (ε<0, μ<0)': '负折射（ε<0, μ<0）',
    'Płaszcz Pendry’ego (cylindryczny)': 'Pendry 斗篷（圆柱形）',
    'Płaszcz dywanowy (carpet cloak)': '地毯斗篷',
    'Ekran pochłaniający (anechoiczny)': '吸收屏（消声）',
    'Rozpraszanie Mie (cylinder PEC)': 'Mie 散射（PEC 圆柱）',
    'Płytka dielektryczna (Fresnel)': '介质平板（Fresnel）',
    'Pusta domena (fala płaska)': '空区域（平面波）',
  },
};
for (const id of Object.keys(NAMES)) Object.assign(DICT[id], NAMES[id]);

// teksty z liczbami / nazwy z numerem
PATTERNS.en.push([/^przesłona (\d+)$/, (m, n) => `barrier ${n}`], [/^sonda (\d+)$/, (m, n) => `probe ${n}`], [/^pręt (\d+),(\d+)$/, (m, a, b) => `rod ${a},${b}`], [/^Symulacja: (\d+)% \(krok (\d+)\/(\d+), ([\d.]+) s\)$/, (m, p, a, b, t) => `Simulation: ${p}% (step ${a}/${b}, ${t} s)`]);
PATTERNS.es.push([/^przesłona (\d+)$/, (m, n) => `barrera ${n}`], [/^sonda (\d+)$/, (m, n) => `sonda ${n}`], [/^pręt (\d+),(\d+)$/, (m, a, b) => `varilla ${a},${b}`], [/^Symulacja: (\d+)% \(krok (\d+)\/(\d+), ([\d.]+) s\)$/, (m, p, a, b, t) => `Simulación: ${p}% (paso ${a}/${b}, ${t} s)`]);
PATTERNS.ro.push([/^przesłona (\d+)$/, (m, n) => `barieră ${n}`], [/^sonda (\d+)$/, (m, n) => `sondă ${n}`], [/^pręt (\d+),(\d+)$/, (m, a, b) => `tijă ${a},${b}`], [/^Symulacja: (\d+)% \(krok (\d+)\/(\d+), ([\d.]+) s\)$/, (m, p, a, b, t) => `Simulare: ${p}% (pas ${a}/${b}, ${t} s)`]);
PATTERNS.fr.push([/^przesłona (\d+)$/, (m, n) => `barrière ${n}`], [/^sonda (\d+)$/, (m, n) => `sonde ${n}`], [/^pręt (\d+),(\d+)$/, (m, a, b) => `tige ${a},${b}`], [/^Symulacja: (\d+)% \(krok (\d+)\/(\d+), ([\d.]+) s\)$/, (m, p, a, b, t) => `Simulation : ${p}% (pas ${a}/${b}, ${t} s)`]);
PATTERNS.hi.push([/^przesłona (\d+)$/, (m, n) => `अवरोध ${n}`], [/^sonda (\d+)$/, (m, n) => `प्रोब ${n}`], [/^pręt (\d+),(\d+)$/, (m, a, b) => `छड़ ${a},${b}`], [/^Symulacja: (\d+)% \(krok (\d+)\/(\d+), ([\d.]+) s\)$/, (m, p, a, b, t) => `सिमुलेशन: ${p}% (चरण ${a}/${b}, ${t} s)`]);
PATTERNS.zh.push([/^przesłona (\d+)$/, (m, n) => `挡板 ${n}`], [/^sonda (\d+)$/, (m, n) => `探针 ${n}`], [/^pręt (\d+),(\d+)$/, (m, a, b) => `杆 ${a},${b}`], [/^Symulacja: (\d+)% \(krok (\d+)\/(\d+), ([\d.]+) s\)$/, (m, p, a, b, t) => `模拟：${p}% (步 ${a}/${b}, ${t} s)`]);


// --- nazwy materiałów (biblioteka) ---
const MATERIAL_NAMES = {
  en: {
    'Próżnia': 'Vacuum', 'Powietrze (1 atm)': 'Air (1 atm)', 'Woda (optyka)': 'Water (optical)',
    'Woda (Debye, mikrofale)': 'Water (Debye, microwaves)', 'Szkło BK7': 'BK7 glass',
    'Krzemionka (SiO₂)': 'Silica (SiO₂)', 'PMMA (plexi)': 'PMMA (plexiglass)',
    'Al₂O₃ (szafir)': 'Al₂O₃ (sapphire)', 'Si₃N₄': 'Si₃N₄', 'Krzem (Si)': 'Silicon (Si)',
    'Złoto (Au)': 'Gold (Au)', 'Srebro (Ag)': 'Silver (Ag)', 'Aluminium (Al)': 'Aluminium (Al)',
    'Miedź (Cu)': 'Copper (Cu)',
    'Ekran całkowicie pochłaniający (nieistniejący w rzeczywistości)': 'Perfect absorber (physically unrealizable)',
    'Ekran pochłaniający (czarny)': 'Absorbing screen (black)',
    'Absorber stratny (Dallenbach, ε′+iε″)': 'Lossy absorber (Dallenbach, ε′+iε″)',
    'Absorber miękki (n≈1, małe straty)': 'Soft absorber (n≈1, low loss)',
    'ITO (transparentny przewodnik)': 'ITO (transparent conductor)',
    'Metamateriał ENZ (ε≈0.05)': 'ENZ metamaterial (ε≈0.05)',
    'Metamateriał μ<0 (efekt.)': 'μ<0 metamaterial (eff.)',
    'PEC (przewodnik idealny)': 'PEC (ideal conductor)',
    'PMC (magnetyczny idealny)': 'PMC (ideal magnetic conductor)',
  },
  es: {
    'Próżnia': 'Vacío', 'Powietrze (1 atm)': 'Aire (1 atm)', 'Woda (optyka)': 'Agua (óptica)',
    'Woda (Debye, mikrofale)': 'Agua (Debye, microondas)', 'Szkło BK7': 'Vidrio BK7',
    'Krzemionka (SiO₂)': 'Sílice (SiO₂)', 'PMMA (plexi)': 'PMMA (plexiglás)',
    'Al₂O₃ (szafir)': 'Al₂O₃ (zafiro)', 'Si₃N₄': 'Si₃N₄', 'Krzem (Si)': 'Silicio (Si)',
    'Złoto (Au)': 'Oro (Au)', 'Srebro (Ag)': 'Plata (Ag)', 'Aluminium (Al)': 'Aluminio (Al)',
    'Miedź (Cu)': 'Cobre (Cu)',
    'Ekran całkowicie pochłaniający (nieistniejący w rzeczywistości)': 'Absorbedor perfecto (físicamente irrealizable)',
    'Ekran pochłaniający (czarny)': 'Pantalla absorbente (negra)',
    'Absorber stratny (Dallenbach, ε′+iε″)': 'Absorbedor con pérdidas (Dallenbach, ε′+iε″)',
    'Absorber miękki (n≈1, małe straty)': 'Absorbedor blando (n≈1, bajas pérdidas)',
    'ITO (transparentny przewodnik)': 'ITO (conductor transparente)',
    'Metamateriał ENZ (ε≈0.05)': 'Metamaterial ENZ (ε≈0.05)',
    'Metamateriał μ<0 (efekt.)': 'Metamaterial μ<0 (efectivo)',
    'PEC (przewodnik idealny)': 'PEC (conductor ideal)',
    'PMC (magnetyczny idealny)': 'PMC (conductor magnético ideal)',
  },
  ro: {
    'Próżnia': 'Vid', 'Powietrze (1 atm)': 'Aer (1 atm)', 'Woda (optyka)': 'Apă (optică)',
    'Woda (Debye, mikrofale)': 'Apă (Debye, microunde)', 'Szkło BK7': 'Sticlă BK7',
    'Krzemionka (SiO₂)': 'Silice (SiO₂)', 'PMMA (plexi)': 'PMMA (plexiglas)',
    'Al₂O₃ (szafir)': 'Al₂O₃ (safir)', 'Si₃N₄': 'Si₃N₄', 'Krzem (Si)': 'Siliciu (Si)',
    'Złoto (Au)': 'Aur (Au)', 'Srebro (Ag)': 'Argint (Ag)', 'Aluminium (Al)': 'Aluminiu (Al)',
    'Miedź (Cu)': 'Cupru (Cu)',
    'Ekran całkowicie pochłaniający (nieistniejący w rzeczywistości)': 'Absorber perfect (fizic nerealizabil)',
    'Ekran pochłaniający (czarny)': 'Ecran absorbant (negru)',
    'Absorber stratny (Dallenbach, ε′+iε″)': 'Absorber cu pierderi (Dallenbach, ε′+iε″)',
    'Absorber miękki (n≈1, małe straty)': 'Absorber moale (n≈1, pierderi mici)',
    'ITO (transparentny przewodnik)': 'ITO (conductor transparent)',
    'Metamateriał ENZ (ε≈0.05)': 'Metamaterial ENZ (ε≈0.05)',
    'Metamateriał μ<0 (efekt.)': 'Metamaterial μ<0 (efectiv)',
    'PEC (przewodnik idealny)': 'PEC (conductor ideal)',
    'PMC (magnetyczny idealny)': 'PMC (conductor magnetic ideal)',
  },
  fr: {
    'Próżnia': 'Vide', 'Powietrze (1 atm)': 'Air (1 atm)', 'Woda (optyka)': 'Eau (optique)',
    'Woda (Debye, mikrofale)': 'Eau (Debye, micro-ondes)', 'Szkło BK7': 'Verre BK7',
    'Krzemionka (SiO₂)': 'Silice (SiO₂)', 'PMMA (plexi)': 'PMMA (plexiglas)',
    'Al₂O₃ (szafir)': 'Al₂O₃ (saphir)', 'Si₃N₄': 'Si₃N₄', 'Krzem (Si)': 'Silicium (Si)',
    'Złoto (Au)': 'Or (Au)', 'Srebro (Ag)': 'Argent (Ag)', 'Aluminium (Al)': 'Aluminium (Al)',
    'Miedź (Cu)': 'Cuivre (Cu)',
    'Ekran całkowicie pochłaniający (nieistniejący w rzeczywistości)': 'Absorbeur parfait (physiquement irréalisable)',
    'Ekran pochłaniający (czarny)': 'Écran absorbant (noir)',
    'Absorber stratny (Dallenbach, ε′+iε″)': 'Absorbeur à pertes (Dallenbach, ε′+iε″)',
    'Absorber miękki (n≈1, małe straty)': 'Absorbeur doux (n≈1, faibles pertes)',
    'ITO (transparentny przewodnik)': 'ITO (conducteur transparent)',
    'Metamateriał ENZ (ε≈0.05)': 'Métamatériau ENZ (ε≈0.05)',
    'Metamateriał μ<0 (efekt.)': 'Métamatériau μ<0 (effectif)',
    'PEC (przewodnik idealny)': 'PEC (conducteur idéal)',
    'PMC (magnetyczny idealny)': 'PMC (conducteur magnétique idéal)',
  },
  hi: {
    'Próżnia': 'निर्वात', 'Powietrze (1 atm)': 'वायु (1 atm)', 'Woda (optyka)': 'पानी (प्रकाशिक)',
    'Woda (Debye, mikrofale)': 'पानी (Debye, माइक्रोवेव)', 'Szkło BK7': 'BK7 काँच',
    'Krzemionka (SiO₂)': 'सिलिका (SiO₂)', 'PMMA (plexi)': 'PMMA (प्लेक्सी)',
    'Al₂O₃ (szafir)': 'Al₂O₃ (नीलम)', 'Si₃N₄': 'Si₃N₄', 'Krzem (Si)': 'सिलिकॉन (Si)',
    'Złoto (Au)': 'सोना (Au)', 'Srebro (Ag)': 'चाँदी (Ag)', 'Aluminium (Al)': 'एल्युमिनियम (Al)',
    'Miedź (Cu)': 'ताँबा (Cu)',
    'Ekran całkowicie pochłaniający (nieistniejący w rzeczywistości)': 'पूर्ण अवशोषक (भौतिक रूप से असंभव)',
    'Ekran pochłaniający (czarny)': 'अवशोषी स्क्रीन (काली)',
    'Absorber stratny (Dallenbach, ε′+iε″)': 'हानि अवशोषक (Dallenbach, ε′+iε″)',
    'Absorber miękki (n≈1, małe straty)': 'कोमल अवशोषक (n≈1, कम हानि)',
    'ITO (transparentny przewodnik)': 'ITO (पारदर्शी चालक)',
    'Metamateriał ENZ (ε≈0.05)': 'ENZ मेटामटेरियल (ε≈0.05)',
    'Metamateriał μ<0 (efekt.)': 'μ<0 मेटामटेरियल (प्रभावी)',
    'PEC (przewodnik idealny)': 'PEC (आदर्श चालक)',
    'PMC (magnetyczny idealny)': 'PMC (आदर्श चुंबकीय चालक)',
  },
  zh: {
    'Próżnia': '真空', 'Powietrze (1 atm)': '空气（1 atm）', 'Woda (optyka)': '水（光学）',
    'Woda (Debye, mikrofale)': '水（Debye，微波）', 'Szkło BK7': 'BK7 玻璃',
    'Krzemionka (SiO₂)': '二氧化硅（SiO₂）', 'PMMA (plexi)': 'PMMA（有机玻璃）',
    'Al₂O₃ (szafir)': 'Al₂O₃（蓝宝石）', 'Si₃N₄': 'Si₃N₄', 'Krzem (Si)': '硅（Si）',
    'Złoto (Au)': '金（Au）', 'Srebro (Ag)': '银（Ag）', 'Aluminium (Al)': '铝（Al）',
    'Miedź (Cu)': '铜（Cu）',
    'Ekran całkowicie pochłaniający (nieistniejący w rzeczywistości)': '完美吸收体（物理上不可实现）',
    'Ekran pochłaniający (czarny)': '吸收屏（黑色）',
    'Absorber stratny (Dallenbach, ε′+iε″)': '有损吸收体（Dallenbach，ε′+iε″）',
    'Absorber miękki (n≈1, małe straty)': '软吸收体（n≈1，低损耗）',
    'ITO (transparentny przewodnik)': 'ITO（透明导体）',
    'Metamateriał ENZ (ε≈0.05)': 'ENZ 超材料（ε≈0.05）',
    'Metamateriał μ<0 (efekt.)': 'μ<0 超材料（等效）',
    'PEC (przewodnik idealny)': 'PEC（理想导体）',
    'PMC (magnetyczny idealny)': 'PMC（理想磁导体）',
  },
};
for (const id of Object.keys(MATERIAL_NAMES)) Object.assign(DICT[id], MATERIAL_NAMES[id]);


// --- teksty kart panelu: Źródło / Materiał / Metryki / Numeryka ---
const PANEL_TEXTS = {
  "en": {
    "Źródło (pierwsze)": "Source (first)",
    "typ": "type",
    "fala płaska (TF/SF)": "plane wave (TF/SF)",
    "wiążka gaussowska": "Gaussian beam",
    "kąt [°]": "angle [°]",
    "amplituda": "amplitude",
    "przebieg": "waveform",
    "CW (ciągły)": "CW (continuous)",
    "impuls szerokopasmowy": "broadband pulse",
    "szerokość": "width",
    "Preset widmowy (informacyjnie)": "Spectral preset (info)",
    "Ustaw λ = pik tego presetu": "Set λ = preset peak",
    "Światło wielobarwne (K przebiegów)": "Multicolour light (K runs)",
    "Każda λ liczona osobno (K niezależnych symulacji FDTD), potem niespójna suma natężeń Σ w·⟨|E|²⟩. Poprawne także dla materiałów zależnych od λ (złoto, płaszcze tensorowe) — kosztem K× czasu.": "Each λ is simulated separately (K independent FDTD runs), then incoherently summed Σ w·⟨|E|²⟩. Correct also for wavelength-dependent materials (gold, tensor cloaks) — at K× the cost.",
    "liczba λ": "number of λ",
    "Policz sumę λ": "Compute λ sum",
    "przebiegów": "runs",
    "Stop": "Stop",
    "trwa": "running",
    "Ostatnia suma": "Last sum",
    "Polaryzacja (analitycznie)": "Polarization (analytic)",
    "kąt pol. [°]": "pol. angle [°]",
    "eliptyczność": "ellipticity",
    "W 2D solver liczy jedną polaryzację (TMz lub TEz). Pełna polaryzacja kołowa wymaga 3D — tutaj pokazujemy stan analitycznie (Jones/Stokes/Poincaré).": "The 2D solver computes one polarization (TMz or TEz). Full circular polarization requires 3D — here the state is shown analytically (Jones/Stokes/Poincaré).",
    "Obiekt": "Object",
    "nazwa": "name",
    "szer. [nm]": "width [nm]",
    "wys. [nm]": "height [nm]",
    "obrót [°]": "rotation [°]",
    "Materiał": "Material",
    "z biblioteki": "from library",
    "własny (wyrażenia)": "custom (expressions)",
    "n(λ)": "n(λ)",
    "k(λ)": "k(λ)",
    "Dyspersja (Drude/Lorentz/Debye przez ADE): dokładna w czasie, ale wymaga dt < 2/ω₀ i zwiększa koszt.": "Dispersion (Drude/Lorentz/Debye via ADE): exact in time, but requires dt < 2/ω₀ and increases cost.",
    "Funkcje materiałowe (ε, μ, n)": "Material functions (ε, μ, n)",
    "Zmienne: x, y (wewnątrz obiektu), w, h, lambda, f, t. Funkcje: sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…": "Variables: x, y (inside the object), w, h, lambda, f, t. Functions: sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…",
    "ε (skalar, izotropowo)": "ε (scalar, isotropic)",
    "μ (skalar)": "μ (scalar)",
    "ε_xx (tensor)": "ε_xx (tensor)",
    "ε_yy": "ε_yy",
    "ε_xy (anizotropia)": "ε_xy (anisotropy)",
    "μ_xx": "μ_xx",
    "μ_yy": "μ_yy",
    "Zastosuj i przelicz": "Apply and recompute",
    "Przykłady…": "Examples…",
    "Płaszcz": "Cloak",
    "Sprawdź ograniczenia fizyczne": "Check physical limits",
    "składowa": "component",
    "Usuń sondę": "Delete probe",
    "Przebieg czasowy i FFT są w karcie Metryki. Sondę można też przesuwać myszą i usunąć klawiszem Del.": "The time trace and FFT are in the Metrics tab. You can also drag the probe and delete it with Del.",
    "Metryki rozproszenia": "Scattering metrics",
    "σ obiekt": "σ object",
    "σ (dalekie pole)": "σ (far field)",
    "spójność NTFF": "NTFF consistency",
    "redukcja": "reduction",
    "niewidzialność": "invisibility",
    "kontur NTFF (A=B)": "NTFF contour (A=B)",
    "Porównanie A/B uruchamiasz przyciskiem A/B w pasku narzędzi.": "Run the A/B comparison with the A/B button in the toolbar.",
    "Sygnał sondy + FFT": "Probe signal + FFT",
    "Odśwież wykresy": "Refresh charts",
    "Uczciwie o granicach": "Honestly about limits",
    "Pasywny płaszcz nie może działać szerokopasmowo (przyczynowość, Kramers–Kronig, granice Chu/Monticone–Alù). Wynik „−20 dB” w wąskim paśmie jest realny; „−60 dB w całym widzialnym” — nie.": "A passive cloak cannot be broadband (causality, Kramers–Kronig, Chu/Monticone–Alù bounds). “−20 dB” over a narrow band is real; “−60 dB across the visible” is not.",
    "Siatka i rozdzielczość": "Grid and resolution",
    "precyzja": "precision",
    "float32 (szybko)": "float32 (fast)",
    "float64 (referencja)": "float64 (reference)",
    "Zmiany stosują się od razu — siatka przebudowuje się po każdej edycji.": "Changes apply immediately — the grid rebuilds after every edit.",
    "Zasoby": "Resources",
    "pamięć": "memory",
    "Δt": "Δt",
    "CFL": "CFL",
    "dt = 0.99/√2 · dx/c": "dt = 0.99/√2 · dx/c",
    "kroków/okres": "steps/period",
    "Ostrzeżenia": "Warnings",
    "Brak ostrzeżeń.": "No warnings.",
    "Silnik": "Engine",
    "Obliczenia: Web Worker (CPU), Float32Array fast path. WebGPU (compute shaders) jest w planie etapu 3 — wymaga osobnej ścieżki i autoweryfikacji względem CPU:": "Computation: Web Worker (CPU), Float32Array fast path. WebGPU (compute shaders) is planned for stage 3 — it needs a separate path and auto-verification against the CPU:",
    "Brak danych — uruchom symulację z sondą": "No data — run a simulation with a probe"
  },
  "es": {
    "Źródło (pierwsze)": "Fuente (primera)",
    "typ": "tipo",
    "fala płaska (TF/SF)": "onda plana (TF/SF)",
    "wiążka gaussowska": "haz gaussiano",
    "kąt [°]": "ángulo [°]",
    "amplituda": "amplitud",
    "przebieg": "forma de onda",
    "CW (ciągły)": "CW (continuo)",
    "impuls szerokopasmowy": "pulso de banda ancha",
    "szerokość": "anchura",
    "Preset widmowy (informacyjnie)": "Preset espectral (informativo)",
    "Ustaw λ = pik tego presetu": "Fijar λ = pico del preset",
    "Światło wielobarwne (K przebiegów)": "Luz multicolor (K ejecuciones)",
    "Każda λ liczona osobno (K niezależnych symulacji FDTD), potem niespójna suma natężeń Σ w·⟨|E|²⟩. Poprawne także dla materiałów zależnych od λ (złoto, płaszcze tensorowe) — kosztem K× czasu.": "Cada λ se simula por separado (K ejecuciones FDTD independientes) y luego se suman incoherentemente Σ w·⟨|E|²⟩. También correcto para materiales dependientes de λ (oro, capas tensoriales), a costa de K× tiempo.",
    "liczba λ": "número de λ",
    "Policz sumę λ": "Calcular suma λ",
    "przebiegów": "ejecuciones",
    "Stop": "Detener",
    "trwa": "en curso",
    "Ostatnia suma": "Última suma",
    "Polaryzacja (analitycznie)": "Polarización (analítica)",
    "kąt pol. [°]": "ángulo pol. [°]",
    "eliptyczność": "elipticidad",
    "W 2D solver liczy jedną polaryzację (TMz lub TEz). Pełna polaryzacja kołowa wymaga 3D — tutaj pokazujemy stan analitycznie (Jones/Stokes/Poincaré).": "El solver 2D calcula una polarización (TMz o TEz). La polarización circular completa requiere 3D; aquí el estado se muestra analíticamente (Jones/Stokes/Poincaré).",
    "Obiekt": "Objeto",
    "nazwa": "nombre",
    "szer. [nm]": "anchura [nm]",
    "wys. [nm]": "altura [nm]",
    "obrót [°]": "rotación [°]",
    "Materiał": "Material",
    "z biblioteki": "de la biblioteca",
    "własny (wyrażenia)": "personalizado (expresiones)",
    "n(λ)": "n(λ)",
    "k(λ)": "k(λ)",
    "Dyspersja (Drude/Lorentz/Debye przez ADE): dokładna w czasie, ale wymaga dt < 2/ω₀ i zwiększa koszt.": "Dispersión (Drude/Lorentz/Debye vía ADE): exacta en el tiempo, pero requiere dt < 2/ω₀ y aumenta el coste.",
    "Funkcje materiałowe (ε, μ, n)": "Funciones de material (ε, μ, n)",
    "Zmienne: x, y (wewnątrz obiektu), w, h, lambda, f, t. Funkcje: sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…": "Variables: x, y (dentro del objeto), w, h, lambda, f, t. Funciones: sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…",
    "ε (skalar, izotropowo)": "ε (escalar, isótropo)",
    "μ (skalar)": "μ (escalar)",
    "ε_xx (tensor)": "ε_xx (tensor)",
    "ε_yy": "ε_yy",
    "ε_xy (anizotropia)": "ε_xy (anisotropía)",
    "μ_xx": "μ_xx",
    "μ_yy": "μ_yy",
    "Zastosuj i przelicz": "Aplicar y recalcular",
    "Przykłady…": "Ejemplos…",
    "Płaszcz": "Capa",
    "Sprawdź ograniczenia fizyczne": "Ver límites físicos",
    "składowa": "componente",
    "Usuń sondę": "Borrar sonda",
    "Przebieg czasowy i FFT są w karcie Metryki. Sondę można też przesuwać myszą i usunąć klawiszem Del.": "La traza temporal y la FFT están en la pestaña Métricas. También puedes arrastrar la sonda y borrarla con Del.",
    "Metryki rozproszenia": "Métricas de dispersión",
    "σ obiekt": "σ objeto",
    "σ (dalekie pole)": "σ (campo lejano)",
    "spójność NTFF": "consistencia NTFF",
    "redukcja": "reducción",
    "niewidzialność": "invisibilidad",
    "kontur NTFF (A=B)": "contorno NTFF (A=B)",
    "Porównanie A/B uruchamiasz przyciskiem A/B w pasku narzędzi.": "La comparación A/B se ejecuta con el botón A/B de la barra de herramientas.",
    "Sygnał sondy + FFT": "Señal de la sonda + FFT",
    "Odśwież wykresy": "Actualizar gráficos",
    "Uczciwie o granicach": "Honestamente sobre los límites",
    "Pasywny płaszcz nie może działać szerokopasmowo (przyczynowość, Kramers–Kronig, granice Chu/Monticone–Alù). Wynik „−20 dB” w wąskim paśmie jest realny; „−60 dB w całym widzialnym” — nie.": "Una capa pasiva no puede ser de banda ancha (causalidad, Kramers–Kronig, límites de Chu/Monticone–Alù). “−20 dB” en banda estrecha es real; “−60 dB en todo el visible” no.",
    "Siatka i rozdzielczość": "Rejilla y resolución",
    "precyzja": "precisión",
    "float32 (szybko)": "float32 (rápido)",
    "float64 (referencja)": "float64 (referencja)",
    "Zmiany stosują się od razu — siatka przebudowuje się po każdej edycji.": "Los cambios se aplican al instante: la rejilla se reconstruye tras cada edición.",
    "Zasoby": "Recursos",
    "pamięć": "memoria",
    "Δt": "Δt",
    "CFL": "CFL",
    "dt = 0.99/√2 · dx/c": "dt = 0.99/√2 · dx/c",
    "kroków/okres": "pasos/período",
    "Ostrzeżenia": "Avisos",
    "Brak ostrzeżeń.": "Sin avisos.",
    "Silnik": "Motor",
    "Obliczenia: Web Worker (CPU), Float32Array fast path. WebGPU (compute shaders) jest w planie etapu 3 — wymaga osobnej ścieżki i autoweryfikacji względem CPU:": "Cálculo: Web Worker (CPU), ruta rápida Float32Array. WebGPU (compute shaders) está previsto para la etapa 3: requiere una ruta aparte y verificación automática frente a la CPU:",
    "Brak danych — uruchom symulację z sondą": "Sin datos: ejecuta una simulación con sonda"
  },
  "ro": {
    "Źródło (pierwsze)": "Sursă (prima)",
    "typ": "tip",
    "fala płaska (TF/SF)": "undă plană (TF/SF)",
    "wiążka gaussowska": "fascicul gaussian",
    "kąt [°]": "unghi [°]",
    "amplituda": "amplitudine",
    "przebieg": "formă de undă",
    "CW (ciągły)": "CW (continuu)",
    "impuls szerokopasmowy": "impuls de bandă largă",
    "szerokość": "lățime",
    "Preset widmowy (informacyjnie)": "Preset spectral (informativ)",
    "Ustaw λ = pik tego presetu": "Setează λ = vârful presetului",
    "Światło wielobarwne (K przebiegów)": "Lumină multicolor (K rulări)",
    "Każda λ liczona osobno (K niezależnych symulacji FDTD), potem niespójna suma natężeń Σ w·⟨|E|²⟩. Poprawne także dla materiałów zależnych od λ (złoto, płaszcze tensorowe) — kosztem K× czasu.": "Fiecare λ este simulată separat (K rulări FDTD independente), apoi însumare incoerentă Σ w·⟨|E|²⟩. Corect și pentru materiale dependente de λ (aur, mantale tensoriale) — cu cost K×.",
    "liczba λ": "număr de λ",
    "Policz sumę λ": "Calculează suma λ",
    "przebiegów": "rulări",
    "Stop": "Stop",
    "trwa": "în curs",
    "Ostatnia suma": "Ultima sumă",
    "Polaryzacja (analitycznie)": "Polarizare (analitic)",
    "kąt pol. [°]": "unghi pol. [°]",
    "eliptyczność": "elipticitate",
    "W 2D solver liczy jedną polaryzację (TMz lub TEz). Pełna polaryzacja kołowa wymaga 3D — tutaj pokazujemy stan analitycznie (Jones/Stokes/Poincaré).": "Solverul 2D calculează o singură polarizare (TMz sau TEz). Polarizarea circulară completă cere 3D — aici starea este arătată analitic (Jones/Stokes/Poincaré).",
    "Obiekt": "Obiect",
    "nazwa": "nume",
    "szer. [nm]": "lățime [nm]",
    "wys. [nm]": "înălțime [nm]",
    "obrót [°]": "rotire [°]",
    "Materiał": "Material",
    "z biblioteki": "din bibliotecă",
    "własny (wyrażenia)": "propriu (expresii)",
    "n(λ)": "n(λ)",
    "k(λ)": "k(λ)",
    "Dyspersja (Drude/Lorentz/Debye przez ADE): dokładna w czasie, ale wymaga dt < 2/ω₀ i zwiększa koszt.": "Dispersie (Drude/Lorentz/Debye prin ADE): exactă în timp, dar cere dt < 2/ω₀ și crește costul.",
    "Funkcje materiałowe (ε, μ, n)": "Funcții de material (ε, μ, n)",
    "Zmienne: x, y (wewnątrz obiektu), w, h, lambda, f, t. Funkcje: sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…": "Variabile: x, y (în obiect), w, h, lambda, f, t. Funcții: sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…",
    "ε (skalar, izotropowo)": "ε (scalar, izotrop)",
    "μ (skalar)": "μ (scalar)",
    "ε_xx (tensor)": "ε_xx (tensor)",
    "ε_yy": "ε_yy",
    "ε_xy (anizotropia)": "ε_xy (anizotropie)",
    "μ_xx": "μ_xx",
    "μ_yy": "μ_yy",
    "Zastosuj i przelicz": "Aplică și recalculează",
    "Przykłady…": "Exemple…",
    "Płaszcz": "Mantă",
    "Sprawdź ograniczenia fizyczne": "Verifică limitele fizice",
    "składowa": "componentă",
    "Usuń sondę": "Șterge sonda",
    "Przebieg czasowy i FFT są w karcie Metryki. Sondę można też przesuwać myszą i usunąć klawiszem Del.": "Traseul în timp și FFT sunt în fila Metrici. Sonda poate fi mutată cu mouse-ul și ștearsă cu Del.",
    "Metryki rozproszenia": "Metrici de împrăștiere",
    "σ obiekt": "σ obiect",
    "σ (dalekie pole)": "σ (câmp depărtat)",
    "spójność NTFF": "consistență NTFF",
    "redukcja": "reducere",
    "niewidzialność": "invizibilitate",
    "kontur NTFF (A=B)": "contur NTFF (A=B)",
    "Porównanie A/B uruchamiasz przyciskiem A/B w pasku narzędzi.": "Comparația A/B se rulează cu butonul A/B din bara de instrumente.",
    "Sygnał sondy + FFT": "Semnal sondă + FFT",
    "Odśwież wykresy": "Reîmprospătează graficele",
    "Uczciwie o granicach": "Cinstit despre limite",
    "Pasywny płaszcz nie może działać szerokopasmowo (przyczynowość, Kramers–Kronig, granice Chu/Monticone–Alù). Wynik „−20 dB” w wąskim paśmie jest realny; „−60 dB w całym widzialnym” — nie.": "O mantă pasivă nu poate fi de bandă largă (cauzalitate, Kramers–Kronig, limite Chu/Monticone–Alù). „−20 dB” în bandă îngustă este real; „−60 dB în tot vizibilul” nu.",
    "Siatka i rozdzielczość": "Grilă și rezoluție",
    "precyzja": "precizie",
    "float32 (szybko)": "float32 (rapid)",
    "float64 (referencja)": "float64 (referință)",
    "Zmiany stosują się od razu — siatka przebudowuje się po każdej edycji.": "Modificările se aplică imediat — grila se reconstruiește după fiecare editare.",
    "Zasoby": "Resurse",
    "pamięć": "memorie",
    "Δt": "Δt",
    "CFL": "CFL",
    "dt = 0.99/√2 · dx/c": "dt = 0.99/√2 · dx/c",
    "kroków/okres": "pași/perioadă",
    "Ostrzeżenia": "Avertismente",
    "Brak ostrzeżeń.": "Fără avertismente.",
    "Silnik": "Motor",
    "Obliczenia: Web Worker (CPU), Float32Array fast path. WebGPU (compute shaders) jest w planie etapu 3 — wymaga osobnej ścieżki i autoweryfikacji względem CPU:": "Calcul: Web Worker (CPU), cale rapidă Float32Array. WebGPU (compute shaders) este planificat pentru etapa 3 — necesită o cale separată și verificare automată față de CPU:",
    "Brak danych — uruchom symulację z sondą": "Fără date — rulează o simulare cu sondă"
  },
  "fr": {
    "Źródło (pierwsze)": "Source (première)",
    "typ": "type",
    "fala płaska (TF/SF)": "onde plane (TF/SF)",
    "wiążka gaussowska": "faisceau gaussien",
    "kąt [°]": "angle [°]",
    "amplituda": "amplitude",
    "przebieg": "forme d’onde",
    "CW (ciągły)": "CW (continu)",
    "impuls szerokopasmowy": "impulsion large bande",
    "szerokość": "largeur",
    "Preset widmowy (informacyjnie)": "Préréglage spectral (info)",
    "Ustaw λ = pik tego presetu": "Définir λ = pic du préréglage",
    "Światło wielobarwne (K przebiegów)": "Lumière multicolore (K exécutions)",
    "Każda λ liczona osobno (K niezależnych symulacji FDTD), potem niespójna suma natężeń Σ w·⟨|E|²⟩. Poprawne także dla materiałów zależnych od λ (złoto, płaszcze tensorowe) — kosztem K× czasu.": "Chaque λ est simulée séparément (K exécutions FDTD indépendantes), puis somme incohérente Σ w·⟨|E|²⟩. Correct aussi pour les matériaux dépendant de λ (or, capes tensorielles) — au prix de K× le temps.",
    "liczba λ": "nombre de λ",
    "Policz sumę λ": "Calculer la somme λ",
    "przebiegów": "exécutions",
    "Stop": "Arrêter",
    "trwa": "en cours",
    "Ostatnia suma": "Dernière somme",
    "Polaryzacja (analitycznie)": "Polarisation (analytique)",
    "kąt pol. [°]": "angle pol. [°]",
    "eliptyczność": "ellipticité",
    "W 2D solver liczy jedną polaryzację (TMz lub TEz). Pełna polaryzacja kołowa wymaga 3D — tutaj pokazujemy stan analitycznie (Jones/Stokes/Poincaré).": "Le solveur 2D calcule une seule polarisation (TMz ou TEz). La polarisation circulaire complète exige la 3D — ici l’état est montré analytiquement (Jones/Stokes/Poincaré).",
    "Obiekt": "Objet",
    "nazwa": "nom",
    "szer. [nm]": "largeur [nm]",
    "wys. [nm]": "hauteur [nm]",
    "obrót [°]": "rotation [°]",
    "Materiał": "Matériau",
    "z biblioteki": "depuis la bibliothèque",
    "własny (wyrażenia)": "personnalisé (expressions)",
    "n(λ)": "n(λ)",
    "k(λ)": "k(λ)",
    "Dyspersja (Drude/Lorentz/Debye przez ADE): dokładna w czasie, ale wymaga dt < 2/ω₀ i zwiększa koszt.": "Dispersion (Drude/Lorentz/Debye via ADE) : exacte en temps, mais exige dt < 2/ω₀ et augmente le coût.",
    "Funkcje materiałowe (ε, μ, n)": "Fonctions de matériau (ε, μ, n)",
    "Zmienne: x, y (wewnątrz obiektu), w, h, lambda, f, t. Funkcje: sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…": "Variables : x, y (dans l’objet), w, h, lambda, f, t. Fonctions : sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…",
    "ε (skalar, izotropowo)": "ε (scalaire, isotrope)",
    "μ (skalar)": "μ (scalaire)",
    "ε_xx (tensor)": "ε_xx (tenseur)",
    "ε_yy": "ε_yy",
    "ε_xy (anizotropia)": "ε_xy (anisotropie)",
    "μ_xx": "μ_xx",
    "μ_yy": "μ_yy",
    "Zastosuj i przelicz": "Appliquer et recalculer",
    "Przykłady…": "Exemples…",
    "Płaszcz": "Cape",
    "Sprawdź ograniczenia fizyczne": "Vérifier les limites physiques",
    "składowa": "composante",
    "Usuń sondę": "Supprimer la sonde",
    "Przebieg czasowy i FFT są w karcie Metryki. Sondę można też przesuwać myszą i usunąć klawiszem Del.": "La trace temporelle et la FFT sont dans l’onglet Mesures. La sonde peut aussi être déplacée à la souris et supprimée avec Del.",
    "Metryki rozproszenia": "Mesures de diffusion",
    "σ obiekt": "σ objet",
    "σ (dalekie pole)": "σ (champ lointain)",
    "spójność NTFF": "cohérence NTFF",
    "redukcja": "réduction",
    "niewidzialność": "invisibilité",
    "kontur NTFF (A=B)": "contour NTFF (A=B)",
    "Porównanie A/B uruchamiasz przyciskiem A/B w pasku narzędzi.": "La comparaison A/B se lance avec le bouton A/B de la barre d’outils.",
    "Sygnał sondy + FFT": "Signal de sonde + FFT",
    "Odśwież wykresy": "Actualiser les graphiques",
    "Uczciwie o granicach": "Honnêtement sur les limites",
    "Pasywny płaszcz nie może działać szerokopasmowo (przyczynowość, Kramers–Kronig, granice Chu/Monticone–Alù). Wynik „−20 dB” w wąskim paśmie jest realny; „−60 dB w całym widzialnym” — nie.": "Une cape passive ne peut pas être large bande (causalité, Kramers–Kronig, bornes de Chu/Monticone–Alù). « −20 dB » sur une bande étroite est réel ; « −60 dB sur tout le visible » non.",
    "Siatka i rozdzielczość": "Grille et résolution",
    "precyzja": "précision",
    "float32 (szybko)": "float32 (rapide)",
    "float64 (referencja)": "float64 (référence)",
    "Zmiany stosują się od razu — siatka przebudowuje się po każdej edycji.": "Les changements s’appliquent aussitôt — la grille est reconstruite après chaque édition.",
    "Zasoby": "Ressources",
    "pamięć": "mémoire",
    "Δt": "Δt",
    "CFL": "CFL",
    "dt = 0.99/√2 · dx/c": "dt = 0.99/√2 · dx/c",
    "kroków/okres": "pas/période",
    "Ostrzeżenia": "Avertissements",
    "Brak ostrzeżeń.": "Aucun avertissement.",
    "Silnik": "Moteur",
    "Obliczenia: Web Worker (CPU), Float32Array fast path. WebGPU (compute shaders) jest w planie etapu 3 — wymaga osobnej ścieżki i autoweryfikacji względem CPU:": "Calcul : Web Worker (CPU), chemin rapide Float32Array. WebGPU (compute shaders) est prévu pour l’étape 3 — il exige un chemin séparé et une auto-vérification face au CPU :",
    "Brak danych — uruchom symulację z sondą": "Aucune donnée — lancez une simulation avec sonde"
  },
  "hi": {
    "Źródło (pierwsze)": "स्रोत (पहला)",
    "typ": "प्रकार",
    "fala płaska (TF/SF)": "समतल तरंग (TF/SF)",
    "wiążka gaussowska": "गाउसियन बीम",
    "kąt [°]": "कोण [°]",
    "amplituda": "आयाम",
    "przebieg": "तरंग रूप",
    "CW (ciągły)": "CW (सतत)",
    "impuls szerokopasmowy": "चौड़ी बैंड पल्स",
    "szerokość": "चौड़ाई",
    "Preset widmowy (informacyjnie)": "स्पेक्ट्रम प्रीसेट (जानकारी)",
    "Ustaw λ = pik tego presetu": "λ = इस प्रीसेट का शिखर सेट करें",
    "Światło wielobarwne (K przebiegów)": "बहुरंगी प्रकाश (K रन)",
    "Każda λ liczona osobno (K niezależnych symulacji FDTD), potem niespójna suma natężeń Σ w·⟨|E|²⟩. Poprawne także dla materiałów zależnych od λ (złoto, płaszcze tensorowe) — kosztem K× czasu.": "हर λ अलग सिम्युलेट होती है (K स्वतंत्र FDTD रन), फिर असंगत योग Σ w·⟨|E|²⟩। λ-निर्भर सामग्री (सोना, टेंसर क्लोक) के लिए भी सही — K× समय की कीमत पर।",
    "liczba λ": "λ की संख्या",
    "Policz sumę λ": "λ योग की गणना करें",
    "przebiegów": "रन",
    "Stop": "रोकें",
    "trwa": "चल रहा",
    "Ostatnia suma": "अंतिम योग",
    "Polaryzacja (analitycznie)": "ध्रुवीकरण (विश्लेषणात्मक)",
    "kąt pol. [°]": "ध्रुवीकरण कोण [°]",
    "eliptyczność": "दीर्घवृत्तता",
    "W 2D solver liczy jedną polaryzację (TMz lub TEz). Pełna polaryzacja kołowa wymaga 3D — tutaj pokazujemy stan analitycznie (Jones/Stokes/Poincaré).": "2D सॉल्वर एक ध्रुवीकरण (TMz या TEz) गणना करता है। पूर्ण वृत्तीय ध्रुवीकरण के लिए 3D चाहिए — यहाँ स्थिति विश्लेषणात्मक दिखाई जाती है (Jones/Stokes/Poincaré)।",
    "Obiekt": "वस्तु",
    "nazwa": "नाम",
    "szer. [nm]": "चौड़ाई [nm]",
    "wys. [nm]": "ऊँचाई [nm]",
    "obrót [°]": "घूर्णन [°]",
    "Materiał": "सामग्री",
    "z biblioteki": "लाइब्रेरी से",
    "własny (wyrażenia)": "कस्टम (व्यंजक)",
    "n(λ)": "n(λ)",
    "k(λ)": "k(λ)",
    "Dyspersja (Drude/Lorentz/Debye przez ADE): dokładna w czasie, ale wymaga dt < 2/ω₀ i zwiększa koszt.": "विक्षेपण (ADE के माध्यम से Drude/Lorentz/Debye): समय में सटीक, पर dt < 2/ω₀ चाहिए और लागत बढ़ती है।",
    "Funkcje materiałowe (ε, μ, n)": "सामग्री फलन (ε, μ, n)",
    "Zmienne: x, y (wewnątrz obiektu), w, h, lambda, f, t. Funkcje: sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…": "चर: x, y (वस्तु के भीतर), w, h, lambda, f, t। फलन: sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…",
    "ε (skalar, izotropowo)": "ε (स्केलर, समदैशिक)",
    "μ (skalar)": "μ (स्केलर)",
    "ε_xx (tensor)": "ε_xx (टेंसर)",
    "ε_yy": "ε_yy",
    "ε_xy (anizotropia)": "ε_xy (अनैसोट्रॉपी)",
    "μ_xx": "μ_xx",
    "μ_yy": "μ_yy",
    "Zastosuj i przelicz": "लागू करें और पुनर्गणना करें",
    "Przykłady…": "उदाहरण…",
    "Płaszcz": "क्लोक",
    "Sprawdź ograniczenia fizyczne": "भौतिक सीमाएँ जाँचें",
    "składowa": "घटक",
    "Usuń sondę": "प्रोब हटाएँ",
    "Przebieg czasowy i FFT są w karcie Metryki. Sondę można też przesuwać myszą i usunąć klawiszem Del.": "समय-ट्रेस और FFT मेट्रिक्स टैब में हैं। प्रोब को माउस से खिसकाया और Del से हटाया जा सकता है।",
    "Metryki rozproszenia": "प्रकीर्णन मेट्रिक्स",
    "σ obiekt": "σ वस्तु",
    "σ (dalekie pole)": "σ (दूर क्षेत्र)",
    "spójność NTFF": "NTFF संगति",
    "redukcja": "कमी",
    "niewidzialność": "अदृश्यता",
    "kontur NTFF (A=B)": "NTFF कंटूर (A=B)",
    "Porównanie A/B uruchamiasz przyciskiem A/B w pasku narzędzi.": "A/B तुलना टूलबार के A/B बटन से चलाएँ।",
    "Sygnał sondy + FFT": "प्रोब सिग्नल + FFT",
    "Odśwież wykresy": "चार्ट रीफ़्रेश करें",
    "Uczciwie o granicach": "सीमाओं के बारे में ईमानदारी से",
    "Pasywny płaszcz nie może działać szerokopasmowo (przyczynowość, Kramers–Kronig, granice Chu/Monticone–Alù). Wynik „−20 dB” w wąskim paśmie jest realny; „−60 dB w całym widzialnym” — nie.": "निष्क्रिय क्लोक चौड़ी बैंड में काम नहीं कर सकता (कार्य-कारण, Kramers–Kronig, Chu/Monticone–Alù सीमाएँ)। संकीर्ण बैंड में “−20 dB” वास्तविक है; “पूरे दृश्य में −60 dB” नहीं।",
    "Siatka i rozdzielczość": "ग्रिड और संकल्प",
    "precyzja": "परिशुद्धता",
    "float32 (szybko)": "float32 (तेज़)",
    "float64 (referencja)": "float64 (संदर्भ)",
    "Zmiany stosują się od razu — siatka przebudowuje się po każdej edycji.": "बदलाव तुरंत लागू होते हैं — हर संपादन के बाद ग्रिड फिर बनती है।",
    "Zasoby": "संसाधन",
    "pamięć": "मेमोरी",
    "Δt": "Δt",
    "CFL": "CFL",
    "dt = 0.99/√2 · dx/c": "dt = 0.99/√2 · dx/c",
    "kroków/okres": "कदम/आवर्त",
    "Ostrzeżenia": "चेतावनियाँ",
    "Brak ostrzeżeń.": "कोई चेतावनी नहीं।",
    "Silnik": "इंजन",
    "Obliczenia: Web Worker (CPU), Float32Array fast path. WebGPU (compute shaders) jest w planie etapu 3 — wymaga osobnej ścieżki i autoweryfikacji względem CPU:": "गणना: Web Worker (CPU), Float32Array तेज़ पथ। WebGPU (compute shaders) चरण 3 में नियोजित है — अलग पथ और CPU के विरुद्ध स्वतः सत्यापन चाहिए:",
    "Brak danych — uruchom symulację z sondą": "डेटा नहीं — प्रोब के साथ सिमुलेशन चलाएँ"
  },
  "zh": {
    "Źródło (pierwsze)": "光源（第一个）",
    "typ": "类型",
    "fala płaska (TF/SF)": "平面波（TF/SF）",
    "wiążka gaussowska": "高斯光束",
    "kąt [°]": "角度 [°]",
    "amplituda": "振幅",
    "przebieg": "波形",
    "CW (ciągły)": "CW（连续）",
    "impuls szerokopasmowy": "宽带脉冲",
    "szerokość": "宽度",
    "Preset widmowy (informacyjnie)": "光谱预设（信息）",
    "Ustaw λ = pik tego presetu": "设置 λ = 该预设峰值",
    "Światło wielobarwne (K przebiegów)": "多色光（K 次运行）",
    "Każda λ liczona osobno (K niezależnych symulacji FDTD), potem niespójna suma natężeń Σ w·⟨|E|²⟩. Poprawne także dla materiałów zależnych od λ (złoto, płaszcze tensorowe) — kosztem K× czasu.": "每个 λ 单独模拟（K 次独立 FDTD 运行），然后非相干求和 Σ w·⟨|E|²⟩。对随 λ 变化的材料（金、张量斗篷）同样正确 —— 代价是 K 倍时间。",
    "liczba λ": "λ 数量",
    "Policz sumę λ": "计算 λ 总和",
    "przebiegów": "次运行",
    "Stop": "停止",
    "trwa": "进行中",
    "Ostatnia suma": "上次总和",
    "Polaryzacja (analitycznie)": "偏振（解析）",
    "kąt pol. [°]": "偏振角 [°]",
    "eliptyczność": "椭圆率",
    "W 2D solver liczy jedną polaryzację (TMz lub TEz). Pełna polaryzacja kołowa wymaga 3D — tutaj pokazujemy stan analitycznie (Jones/Stokes/Poincaré).": "2D 求解器只计算一种偏振（TMz 或 TEz）。完整圆偏振需要 3D —— 这里仅解析展示（Jones/Stokes/Poincaré）。",
    "Obiekt": "物体",
    "nazwa": "名称",
    "szer. [nm]": "宽度 [nm]",
    "wys. [nm]": "高度 [nm]",
    "obrót [°]": "旋转 [°]",
    "Materiał": "材料",
    "z biblioteki": "来自材料库",
    "własny (wyrażenia)": "自定义（表达式）",
    "n(λ)": "n(λ)",
    "k(λ)": "k(λ)",
    "Dyspersja (Drude/Lorentz/Debye przez ADE): dokładna w czasie, ale wymaga dt < 2/ω₀ i zwiększa koszt.": "色散（通过 ADE 的 Drude/Lorentz/Debye）：时间上精确，但需要 dt < 2/ω₀，并增加开销。",
    "Funkcje materiałowe (ε, μ, n)": "材料函数（ε, μ, n）",
    "Zmienne: x, y (wewnątrz obiektu), w, h, lambda, f, t. Funkcje: sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…": "变量：x, y（物体内部）、w, h, lambda, f, t。函数：sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…",
    "ε (skalar, izotropowo)": "ε（标量，各向同性）",
    "μ (skalar)": "μ（标量）",
    "ε_xx (tensor)": "ε_xx（张量）",
    "ε_yy": "ε_yy",
    "ε_xy (anizotropia)": "ε_xy（各向异性）",
    "μ_xx": "μ_xx",
    "μ_yy": "μ_yy",
    "Zastosuj i przelicz": "应用并重新计算",
    "Przykłady…": "示例…",
    "Płaszcz": "斗篷",
    "Sprawdź ograniczenia fizyczne": "检查物理限制",
    "składowa": "分量",
    "Usuń sondę": "删除探针",
    "Przebieg czasowy i FFT są w karcie Metryki. Sondę można też przesuwać myszą i usunąć klawiszem Del.": "时间轨迹与 FFT 在“指标”标签页中。探针也可用鼠标拖动，按 Del 删除。",
    "Metryki rozproszenia": "散射指标",
    "σ obiekt": "σ 物体",
    "σ (dalekie pole)": "σ（远场）",
    "spójność NTFF": "NTFF 一致度",
    "redukcja": "降低",
    "niewidzialność": "隐身度",
    "kontur NTFF (A=B)": "NTFF 围线（A=B）",
    "Porównanie A/B uruchamiasz przyciskiem A/B w pasku narzędzi.": "用工具栏中的 A/B 按钮运行 A/B 对比。",
    "Sygnał sondy + FFT": "探针信号 + FFT",
    "Odśwież wykresy": "刷新图表",
    "Uczciwie o granicach": "关于极限的实话",
    "Pasywny płaszcz nie może działać szerokopasmowo (przyczynowość, Kramers–Kronig, granice Chu/Monticone–Alù). Wynik „−20 dB” w wąskim paśmie jest realny; „−60 dB w całym widzialnym” — nie.": "被动斗篷不可能宽带工作（因果性、Kramers–Kronig、Chu/Monticone–Alù 极限）。窄带内“−20 dB”是真实的；“整个可见光 −60 dB”不是。",
    "Siatka i rozdzielczość": "网格与分辨率",
    "precyzja": "精度",
    "float32 (szybko)": "float32（快速）",
    "float64 (referencja)": "float64（参考）",
    "Zmiany stosują się od razu — siatka przebudowuje się po każdej edycji.": "修改立即生效 —— 每次编辑后网格都会重建。",
    "Zasoby": "资源",
    "pamięć": "内存",
    "Δt": "Δt",
    "CFL": "CFL",
    "dt = 0.99/√2 · dx/c": "dt = 0.99/√2 · dx/c",
    "kroków/okres": "步/周期",
    "Ostrzeżenia": "警告",
    "Brak ostrzeżeń.": "没有警告。",
    "Silnik": "引擎",
    "Obliczenia: Web Worker (CPU), Float32Array fast path. WebGPU (compute shaders) jest w planie etapu 3 — wymaga osobnej ścieżki i autoweryfikacji względem CPU:": "计算：Web Worker（CPU），Float32Array 快速路径。WebGPU（compute shaders）计划在第 3 阶段 —— 需要单独路径并与 CPU 自动校验：",
    "Brak danych — uruchom symulację z sondą": "没有数据 —— 用探针运行模拟"
  }
};
for (const id of Object.keys(PANEL_TEXTS)) Object.assign(DICT[id], PANEL_TEXTS[id]);


// --- drobne teksty paneli (polaryzacja, silnik, ekran) ---
const PANEL_EXTRA = {
  "en": {
    "komórek·krok/s (zmierzone)": "cells·steps/s (measured)",
    "komórek·krok/s": "cells·steps/s",
    "gpu (szac.)": "gpu (est.)",
    "Brak danych — uruchom symulację (albo kliknij „Odśwież profil”).": "No data — run a simulation (or click “Refresh profile”).",
    "liniowa 0°": "linear 0°",
    "liniowa 45°": "linear 45°",
    "liniowa 90°": "linear 90°",
    "kołowa prawoskrętna": "right circular",
    "kołowa lewoskrętna": "left circular",
    "eliptyczna 30°/20°": "elliptical 30°/20°",
    "niespolaryzowana": "unpolarized"
  },
  "es": {
    "komórek·krok/s (zmierzone)": "celdas·pasos/s (medido)",
    "komórek·krok/s": "celdas·pasos/s",
    "gpu (szac.)": "gpu (est.)",
    "Brak danych — uruchom symulację (albo kliknij „Odśwież profil”).": "Sin datos: ejecuta una simulación (o pulsa «Actualizar perfil»).",
    "liniowa 0°": "lineal 0°",
    "liniowa 45°": "lineal 45°",
    "liniowa 90°": "lineal 90°",
    "kołowa prawoskrętna": "circular derecha",
    "kołowa lewoskrętna": "circular izquierda",
    "eliptyczna 30°/20°": "elíptica 30°/20°",
    "niespolaryzowana": "no polarizada"
  },
  "ro": {
    "komórek·krok/s (zmierzone)": "celule·pași/s (măsurat)",
    "komórek·krok/s": "celule·pași/s",
    "gpu (szac.)": "gpu (est.)",
    "Brak danych — uruchom symulację (albo kliknij „Odśwież profil”).": "Fără date — rulează o simulare (sau apasă „Reîmprospătează profilul”).",
    "liniowa 0°": "liniară 0°",
    "liniowa 45°": "liniară 45°",
    "liniowa 90°": "liniară 90°",
    "kołowa prawoskrętna": "circulară dreapta",
    "kołowa lewoskrętna": "circulară stânga",
    "eliptyczna 30°/20°": "eliptică 30°/20°",
    "niespolaryzowana": "nepolarizată"
  },
  "fr": {
    "komórek·krok/s (zmierzone)": "cellules·pas/s (mesuré)",
    "komórek·krok/s": "cellules·pas/s",
    "gpu (szac.)": "gpu (est.)",
    "Brak danych — uruchom symulację (albo kliknij „Odśwież profil”).": "Pas de données — lancez une simulation (ou cliquez « Actualiser le profil »).",
    "liniowa 0°": "linéaire 0°",
    "liniowa 45°": "linéaire 45°",
    "liniowa 90°": "linéaire 90°",
    "kołowa prawoskrętna": "circulaire droite",
    "kołowa lewoskrętna": "circulaire gauche",
    "eliptyczna 30°/20°": "elliptique 30°/20°",
    "niespolaryzowana": "non polarisée"
  },
  "hi": {
    "komórek·krok/s (zmierzone)": "कोशिकाएँ·कदम/सेकंड (मापा)",
    "komórek·krok/s": "कोशिकाएँ·कदम/सेकंड",
    "gpu (szac.)": "gpu (अनु.)",
    "Brak danych — uruchom symulację (albo kliknij „Odśwież profil”).": "डेटा नहीं — सिमुलेशन चलाएँ (या “प्रोफ़ाइल रीफ़्रेश करें”)।",
    "liniowa 0°": "रेखीय 0°",
    "liniowa 45°": "रेखीय 45°",
    "liniowa 90°": "रेखीय 90°",
    "kołowa prawoskrętna": "दक्षिण वृत्तीय",
    "kołowa lewoskrętna": "वाम वृत्तीय",
    "eliptyczna 30°/20°": "दीर्घवृत्तीय 30°/20°",
    "niespolaryzowana": "अध्रुवित"
  },
  "zh": {
    "komórek·krok/s (zmierzone)": "单元·步/秒（实测）",
    "komórek·krok/s": "单元·步/秒",
    "gpu (szac.)": "gpu（估计）",
    "Brak danych — uruchom symulację (albo kliknij „Odśwież profil”).": "没有数据 —— 运行模拟（或点击“刷新剖面”）。",
    "liniowa 0°": "线偏振 0°",
    "liniowa 45°": "线偏振 45°",
    "liniowa 90°": "线偏振 90°",
    "kołowa prawoskrętna": "右旋圆偏振",
    "kołowa lewoskrętna": "左旋圆偏振",
    "eliptyczna 30°/20°": "椭圆偏振 30°/20°",
    "niespolaryzowana": "非偏振"
  }
};
for (const id of Object.keys(PANEL_EXTRA)) Object.assign(DICT[id], PANEL_EXTRA[id]);


// --- presety widmowe i drobne etykiety (karta Źródło) ---
const PRESET_TEXTS = {
  "en": {
    "Słońce (5778 K, AM1.5 ~)": "Sun (5778 K, AM1.5 ~)",
    "Żarówka (2700 K)": "Incandescent (2700 K)",
    "Halogen (3200 K)": "Halogen (3200 K)",
    "Świetlówka (Hg + luminofor)": "Fluorescent (Hg + phosphor)",
    "LED zimna (450 nm + luminofor)": "Cool LED (450 nm + phosphor)",
    "LED ciepła (450 nm + luminofor)": "Warm LED (450 nm + phosphor)",
    "Laser 405 nm": "405 nm laser",
    "Laser 532 nm (SHG Nd:YAG)": "532 nm laser (Nd:YAG SHG)",
    "Laser HeNe 633 nm": "HeNe 633 nm laser",
    "Laser Nd:YAG 1064 nm": "Nd:YAG 1064 nm laser",
    "UV-A (365 nm)": "UV-A (365 nm)",
    "UV-B (311 nm, NB-UVB)": "UV-B (311 nm, NB-UVB)",
    "Mikrofale 2.45 GHz": "Microwaves 2.45 GHz",
    "WiFi 5.8 GHz": "WiFi 5.8 GHz",
    "FM 100 MHz": "FM 100 MHz",
    "AM 1 MHz": "AM 1 MHz",
    "Fale długie 198 kHz (R4)": "Long wave 198 kHz (R4)",
    "wiązka gaussowska": "Gaussian beam",
    "komórek/λ": "cells/λ",
    "kolor postrzegany": "perceived colour",
    "λ_pik": "λ_peak",
    "L_spójności": "coherence L"
  },
  "es": {
    "Słońce (5778 K, AM1.5 ~)": "Sol (5778 K, AM1.5 ~)",
    "Żarówka (2700 K)": "Incandescente (2700 K)",
    "Halogen (3200 K)": "Halógeno (3200 K)",
    "Świetlówka (Hg + luminofor)": "Fluorescente (Hg + fósforo)",
    "LED zimna (450 nm + luminofor)": "LED fría (450 nm + fósforo)",
    "LED ciepła (450 nm + luminofor)": "LED cálida (450 nm + fósforo)",
    "Laser 405 nm": "Láser 405 nm",
    "Laser 532 nm (SHG Nd:YAG)": "Láser 532 nm (SHG Nd:YAG)",
    "Laser HeNe 633 nm": "Láser HeNe 633 nm",
    "Laser Nd:YAG 1064 nm": "Láser Nd:YAG 1064 nm",
    "Mikrofale 2.45 GHz": "Microondas 2.45 GHz",
    "Fale długie 198 kHz (R4)": "Onda larga 198 kHz (R4)",
    "wiązka gaussowska": "haz gaussiano",
    "komórek/λ": "celdas/λ",
    "kolor postrzegany": "color percibido",
    "λ_pik": "λ_pico",
    "L_spójności": "L_coherencia"
  },
  "ro": {
    "Słońce (5778 K, AM1.5 ~)": "Soare (5778 K, AM1.5 ~)",
    "Żarówka (2700 K)": "Incandescentă (2700 K)",
    "Halogen (3200 K)": "Halogen (3200 K)",
    "Świetlówka (Hg + luminofor)": "Fluorescentă (Hg + fosfor)",
    "LED zimna (450 nm + luminofor)": "LED rece (450 nm + fosfor)",
    "LED ciepła (450 nm + luminofor)": "LED cald (450 nm + fosfor)",
    "Laser 405 nm": "Laser 405 nm",
    "Laser 532 nm (SHG Nd:YAG)": "Laser 532 nm (SHG Nd:YAG)",
    "Laser HeNe 633 nm": "Laser HeNe 633 nm",
    "Laser Nd:YAG 1064 nm": "Laser Nd:YAG 1064 nm",
    "Mikrofale 2.45 GHz": "Microunde 2.45 GHz",
    "Fale długie 198 kHz (R4)": "Undă lungă 198 kHz (R4)",
    "wiązka gaussowska": "fascicul gaussian",
    "komórek/λ": "celule/λ",
    "kolor postrzegany": "culoare percepută",
    "λ_pik": "λ_vârf",
    "L_spójności": "L_coerență"
  },
  "fr": {
    "Słońce (5778 K, AM1.5 ~)": "Soleil (5778 K, AM1.5 ~)",
    "Żarówka (2700 K)": "Incandescente (2700 K)",
    "Halogen (3200 K)": "Halogène (3200 K)",
    "Świetlówka (Hg + luminofor)": "Fluorescente (Hg + luminophore)",
    "LED zimna (450 nm + luminofor)": "LED froide (450 nm + luminophore)",
    "LED ciepła (450 nm + luminofor)": "LED chaude (450 nm + luminophore)",
    "Laser 405 nm": "Laser 405 nm",
    "Laser 532 nm (SHG Nd:YAG)": "Laser 532 nm (SHG Nd:YAG)",
    "Laser HeNe 633 nm": "Laser HeNe 633 nm",
    "Laser Nd:YAG 1064 nm": "Laser Nd:YAG 1064 nm",
    "Mikrofale 2.45 GHz": "Micro-ondes 2.45 GHz",
    "Fale długie 198 kHz (R4)": "Grandes ondes 198 kHz (R4)",
    "wiązka gaussowska": "faisceau gaussien",
    "komórek/λ": "cellules/λ",
    "kolor postrzegany": "couleur perçue",
    "λ_pik": "λ_pic",
    "L_spójności": "L_coherence"
  },
  "hi": {
    "Słońce (5778 K, AM1.5 ~)": "सूर्य (5778 K, AM1.5 ~)",
    "Żarówka (2700 K)": "तापदीप्त (2700 K)",
    "Halogen (3200 K)": "हैलोजन (3200 K)",
    "Świetlówka (Hg + luminofor)": "फ़्लोरोसेंट (Hg + फ़ॉस्फ़ोर)",
    "LED zimna (450 nm + luminofor)": "ठंडा LED (450 nm + फ़ॉस्फ़ोर)",
    "LED ciepła (450 nm + luminofor)": "गर्म LED (450 nm + फ़ॉस्फ़ोर)",
    "Laser 405 nm": "लेज़र 405 nm",
    "Laser 532 nm (SHG Nd:YAG)": "लेज़र 532 nm (SHG Nd:YAG)",
    "Laser HeNe 633 nm": "HeNe लेज़र 633 nm",
    "Laser Nd:YAG 1064 nm": "Nd:YAG लेज़र 1064 nm",
    "Mikrofale 2.45 GHz": "माइक्रोवेव 2.45 GHz",
    "Fale długie 198 kHz (R4)": "लंबी तरंग 198 kHz (R4)",
    "wiązka gaussowska": "गाउसियन बीम",
    "komórek/λ": "कोशिकाएँ/λ",
    "kolor postrzegany": "अनुभूत रंग",
    "λ_pik": "λ_शिखर",
    "L_spójności": "L_संगति"
  },
  "zh": {
    "Słońce (5778 K, AM1.5 ~)": "太阳（5778 K，AM1.5 ~）",
    "Żarówka (2700 K)": "白炽灯（2700 K）",
    "Halogen (3200 K)": "卤素灯（3200 K）",
    "Świetlówka (Hg + luminofor)": "荧光灯（Hg + 荧光粉）",
    "LED zimna (450 nm + luminofor)": "冷白 LED（450 nm + 荧光粉）",
    "LED ciepła (450 nm + luminofor)": "暖白 LED（450 nm + 荧光粉）",
    "Laser 405 nm": "405 nm 激光",
    "Laser 532 nm (SHG Nd:YAG)": "532 nm 激光（Nd:YAG 倍频）",
    "Laser HeNe 633 nm": "HeNe 633 nm 激光",
    "Laser Nd:YAG 1064 nm": "Nd:YAG 1064 nm 激光",
    "Mikrofale 2.45 GHz": "微波 2.45 GHz",
    "Fale długie 198 kHz (R4)": "长波 198 kHz（R4）",
    "wiązka gaussowska": "高斯光束",
    "komórek/λ": "单元/λ",
    "kolor postrzegany": "感知颜色",
    "λ_pik": "λ_峰值",
    "L_spójności": "L_相干"
  }
};
for (const id of Object.keys(PRESET_TEXTS)) Object.assign(DICT[id], PRESET_TEXTS[id]);

PATTERNS.en.push([/^λ_pik=([\d.]+) nm · szerokość=([\d.]+) nm · L_spójności=([\d.]+) µm$/, (m,a,b,c) => `λ_peak=${a} nm · width=${b} nm · coherence L=${c} µm`]);
PATTERNS.es.push([/^λ_pik=([\d.]+) nm · szerokość=([\d.]+) nm · L_spójności=([\d.]+) µm$/, (m,a,b,c) => `λ_pico=${a} nm · anchura=${b} nm · L_coherencia=${c} µm`]);
PATTERNS.ro.push([/^λ_pik=([\d.]+) nm · szerokość=([\d.]+) nm · L_spójności=([\d.]+) µm$/, (m,a,b,c) => `λ_vârf=${a} nm · lățime=${b} nm · L_coerență=${c} µm`]);
PATTERNS.fr.push([/^λ_pik=([\d.]+) nm · szerokość=([\d.]+) nm · L_spójności=([\d.]+) µm$/, (m,a,b,c) => `λ_pic=${a} nm · largeur=${b} nm · L_coherence=${c} µm`]);
PATTERNS.hi.push([/^λ_pik=([\d.]+) nm · szerokość=([\d.]+) nm · L_spójności=([\d.]+) µm$/, (m,a,b,c) => `λ_शिखर=${a} nm · चौड़ाई=${b} nm · L_संगति=${c} µm`]);
PATTERNS.zh.push([/^λ_pik=([\d.]+) nm · szerokość=([\d.]+) nm · L_spójności=([\d.]+) µm$/, (m,a,b,c) => `λ_峰值=${a} nm · 宽度=${b} nm · L_相干=${c} µm`]);

for (const id of ['es','ro','fr','hi','zh']) {
  for (const k of ['UV-A (365 nm)','UV-B (311 nm, NB-UVB)','WiFi 5.8 GHz','FM 100 MHz','AM 1 MHz']) {
    if (!DICT[id][k]) DICT[id][k] = k;
  }
}

// --- okno "O programie" ---
const ABOUT_TEXTS = {
  "en": {
    "Symulator może zawierać błędy (i je zawiera). Bardzo zachęcam do poprawek jeśli ktoś ma czas - repozytorium na GitHub jest publiczne i bardzo chętnie przyjmuje PullRequesty. Symulator został zvibecodowany na moje własne potrzeby, ale zdecydowałem się go upublicznić (abyście nie musieli przepalać tylu milionów tokenów które na niego przepaliłem). Dołożyłem wszelkich starań aby wyłapać błędy (wyłapałem kilkaset), jednak moja wiedza jest ograniczona ponieważ jestem tylko amatorem-pasjonatą fizyki.": "The simulator may contain bugs (and it does). I strongly encourage fixes if anyone has the time - the GitHub repository is public and pull requests are very welcome. The simulator was vibe-coded for my own needs, but I decided to make it public (so you don't have to burn the millions of tokens I burned on it). I did my best to catch bugs (I caught several hundred), but my knowledge is limited because I am only an amateur physics enthusiast.",
    "Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF · weryfikacja: tests/ + docs/VALIDATION.md": "Numerical methods: FDTD (Yee), CPML, ADE, TF/SF · verification: tests/ + docs/VALIDATION.md"
  },
  "es": {
    "Symulator może zawierać błędy (i je zawiera). Bardzo zachęcam do poprawek jeśli ktoś ma czas - repozytorium na GitHub jest publiczne i bardzo chętnie przyjmuje PullRequesty. Symulator został zvibecodowany na moje własne potrzeby, ale zdecydowałem się go upublicznić (abyście nie musieli przepalać tylu milionów tokenów które na niego przepaliłem). Dołożyłem wszelkich starań aby wyłapać błędy (wyłapałem kilkaset), jednak moja wiedza jest ograniczona ponieważ jestem tylko amatorem-pasjonatą fizyki.": "El simulador puede contener errores (y los contiene). Animo mucho a corregirlos si alguien tiene tiempo: el repositorio de GitHub es público y las PullRequests son muy bienvenidas. El simulador fue vibe-codeado para mis propias necesidades, pero decidí publicarlo (para que no tengáis que quemar los millones de tokens que quemé en él). Me esforcé al máximo por detectar errores (detecté varios cientos), pero mi conocimiento es limitado porque solo soy un aficionado apasionado de la física.",
    "Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF · weryfikacja: tests/ + docs/VALIDATION.md": "Métodos numéricos: FDTD (Yee), CPML, ADE, TF/SF · verificación: tests/ + docs/VALIDATION.md"
  },
  "ro": {
    "Symulator może zawierać błędy (i je zawiera). Bardzo zachęcam do poprawek jeśli ktoś ma czas - repozytorium na GitHub jest publiczne i bardzo chętnie przyjmuje PullRequesty. Symulator został zvibecodowany na moje własne potrzeby, ale zdecydowałem się go upublicznić (abyście nie musieli przepalać tylu milionów tokenów które na niego przepaliłem). Dołożyłem wszelkich starań aby wyłapać błędy (wyłapałem kilkaset), jednak moja wiedza jest ograniczona ponieważ jestem tylko amatorem-pasjonatą fizyki.": "Simulatorul poate conține erori (și conține). Încurajez corecturile dacă cineva are timp - repository-ul GitHub este public și PullRequest-urile sunt foarte binevenite. Simulatorul a fost vibe-codat pentru nevoile mele, dar am decis să îl fac public (ca să nu ardeți milioanele de tokenuri pe care le-am ars eu pe el). Am depus efort să prind erori (am prins câteva sute), dar cunoștințele mele sunt limitate pentru că sunt doar un amator pasionat de fizică.",
    "Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF · weryfikacja: tests/ + docs/VALIDATION.md": "Metode numerice: FDTD (Yee), CPML, ADE, TF/SF · verificare: tests/ + docs/VALIDATION.md"
  },
  "fr": {
    "Symulator może zawierać błędy (i je zawiera). Bardzo zachęcam do poprawek jeśli ktoś ma czas - repozytorium na GitHub jest publiczne i bardzo chętnie przyjmuje PullRequesty. Symulator został zvibecodowany na moje własne potrzeby, ale zdecydowałem się go upublicznić (abyście nie musieli przepalać tylu milionów tokenów które na niego przepaliłem). Dołożyłem wszelkich starań aby wyłapać błędy (wyłapałem kilkaset), jednak moja wiedza jest ograniczona ponieważ jestem tylko amatorem-pasjonatą fizyki.": "Le simulateur peut contenir des erreurs (et il en contient). J'encourage vivement les corrections si quelqu'un a le temps - le dépôt GitHub est public et les PullRequests sont très bienvenus. Le simulateur a été vibe-codé pour mes propres besoins, mais j'ai décidé de le rendre public (pour que vous n'ayez pas à brûler les millions de tokens que j'y ai brûlés). J'ai fait de mon mieux pour traquer les bugs (j'en ai trouvé plusieurs centaines), mais mes connaissances sont limitées car je ne suis qu'un amateur passionné de physique.",
    "Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF · weryfikacja: tests/ + docs/VALIDATION.md": "Méthodes numériques : FDTD (Yee), CPML, ADE, TF/SF · vérification : tests/ + docs/VALIDATION.md"
  },
  "hi": {
    "Symulator może zawierać błędy (i je zawiera). Bardzo zachęcam do poprawek jeśli ktoś ma czas - repozytorium na GitHub jest publiczne i bardzo chętnie przyjmuje PullRequesty. Symulator został zvibecodowany na moje własne potrzeby, ale zdecydowałem się go upublicznić (abyście nie musieli przepalać tylu milionów tokenów które na niego przepaliłem). Dołożyłem wszelkich starań aby wyłapać błędy (wyłapałem kilkaset), jednak moja wiedza jest ograniczona ponieważ jestem tylko amatorem-pasjonatą fizyki.": "सिम्युलेटर में त्रुटियाँ हो सकती हैं (और हैं)। यदि किसी के पास समय हो तो सुधारों का स्वागत है - GitHub रिपॉज़िटरी सार्वजनिक है और PullRequest बहुत स्वागत योग्य हैं। यह सिम्युलेटर मेरी अपनी ज़रूरतों के लिए वाइब-कोड किया गया था, पर मैंने इसे सार्वजनिक करने का फैसला किया (ताकि आपको उतने मिलियन टोकन न जलाने पड़ें जितने मैंने जलाए)। मैंने त्रुटियाँ पकड़ने की पूरी कोशिश की (कुछ सौ पकड़ीं), पर मेरा ज्ञान सीमित है क्योंकि मैं केवल भौतिकी का शौक़ीन हूँ।",
    "Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF · weryfikacja: tests/ + docs/VALIDATION.md": "संख्यात्मक विधियाँ: FDTD (Yee), CPML, ADE, TF/SF · सत्यापन: tests/ + docs/VALIDATION.md"
  },
  "zh": {
    "Symulator może zawierać błędy (i je zawiera). Bardzo zachęcam do poprawek jeśli ktoś ma czas - repozytorium na GitHub jest publiczne i bardzo chętnie przyjmuje PullRequesty. Symulator został zvibecodowany na moje własne potrzeby, ale zdecydowałem się go upublicznić (abyście nie musieli przepalać tylu milionów tokenów które na niego przepaliłem). Dołożyłem wszelkich starań aby wyłapać błędy (wyłapałem kilkaset), jednak moja wiedza jest ograniczona ponieważ jestem tylko amatorem-pasjonatą fizyki.": "模拟器可能包含错误（确实有）。如果有人有时间，非常欢迎修正 - GitHub 仓库是公开的，也很欢迎 PullRequest。这个模拟器是为我自己的需求\"氛围编程\"出来的，但我决定公开它（这样你们就不必烧掉我为它烧掉的那几百万 token）。我尽力找出错误（找出了几百个），但我的知识有限，因为我只是一个物理爱好者。",
    "Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF · weryfikacja: tests/ + docs/VALIDATION.md": "数值方法：FDTD (Yee)、CPML、ADE、TF/SF · 验证：tests/ + docs/VALIDATION.md"
  }
};
for (const id of Object.keys(ABOUT_TEXTS)) Object.assign(DICT[id], ABOUT_TEXTS[id]);

const ABOUT_LABELS = {
  en: { 'autor': 'author', 'kontakt': 'contact', 'strona': 'website' },
  es: { 'autor': 'autor', 'kontakt': 'contacto', 'strona': 'sitio web' },
  ro: { 'autor': 'autor', 'kontakt': 'contact', 'strona': 'site' },
  fr: { 'autor': 'auteur', 'kontakt': 'contact', 'strona': 'site' },
  hi: { 'autor': 'लेखक', 'kontakt': 'संपर्क', 'strona': 'वेबसाइट' },
  zh: { 'autor': '作者', 'kontakt': '联系方式', 'strona': '网站' },
};
for (const id of Object.keys(ABOUT_LABELS)) Object.assign(DICT[id], ABOUT_LABELS[id]);


// --- русский (ru) ---
const RU = {
  "pełne równania Maxwella · Yee FDTD · metamateriały i płaszcze": "полные уравнения Максвелла · Yee FDTD · метаматериалы и плащи",
  "Symulator może zawierać błędy.": "Симулятор может содержать ошибки.",
  "O programie": "О программе",
  "Pomoc (F1)": "Справка (F1)",
  "Szata graficzna": "Цветовая схема",
  "Języki": "Языки",
  "Nowa symulacja — czyści wszystko (N)": "Новая симуляция — очищает всё (N)",
  "Otwórz scenę — gotowe sceny lub plik (najedź, aby zobaczyć listę)": "Открыть сцену — готовые сцены или файл (наведите, чтобы увидеть список)",
  "Dodaj obiekt (A)": "Добавить объект (A)",
  "Dodaj źródło (S)": "Добавить источник (S)",
  "Detektory — sonda pola (P), ekran obserwacyjny (L)": "Детекторы — зонд поля (P), экран наблюдения (L)",
  "Porównanie A/B (płaszcz vs bez)": "Сравнение A/B (плащ и без)",
  "Sonda pola": "Зонд поля",
  "Ekran obserwacyjny": "Экран наблюдения",
  "Scena": "Сцена",
  "Źródło": "Источник",
  "Materiał": "Материал",
  "Metryki": "Метрики",
  "Numeryka": "Численные методы",
  "Domena": "Область",
  "wysokość": "высота",
  "polaryzacja": "поляризация",
  "Obiekty": "Объекты",
  "Siatka": "Сетка",
  "komórki": "ячейки",
  "dx": "dx",
  "komórek/λ (próżnia)": "ячеек/λ (вакуум)",
  "komórek/λ (materiał)": "ячеек/λ (материал)",
  "Brak obiektów.": "Нет объектов.",
  "prędkość": "скорость",
  "krok": "шаг",
  "Zapisz": "Сохранить",
  "Wczytaj": "Загрузить",
  "Zmierz SCS (stan ustalony)": "Измерить SCS (установившийся режим)",
  "Odśwież wykresy": "Обновить графики",
  "Odśwież profil": "Обновить профиль",
  "Nowa symulacja": "Новая симуляция",
  "Zapisz projekt i wyczyść": "Сохранить проект и очистить",
  "Wyczyść bez zapisu": "Очистить без сохранения",
  "Anuluj": "Отмена",
  "Zamknij": "Закрыть",
  "Wyświetlana wielkość": "Отображаемая величина",
  "Mapa kolorów": "Цветовая карта",
  "Skala": "Шкала",
  "liniowa": "линейная",
  "dB": "дБ",
  "autor": "автор",
  "kontakt": "контакт",
  "strona": "сайт",
  "Nowa, pusta symulacja. Dodaj źródło (S) i obiekty (+).": "Новая пустая симуляция. Добавьте источник (S) и объекты (+).",
  "Symulacja startuje automatycznie — spacja zatrzymuje. Wczytaj inną scenę z ikony folderu.": "Симуляция запускается автоматически — пробел останавливает. Загрузите другую сцену через значок папки.",
  "Preset widmowy (informacyjnie)": "Спектральный пресет (справочно)",
  "Ustaw λ = pik tego presetu": "Задать λ = пик пресета",
  "Światło wielobarwne (K przebiegów)": "Многоцветный свет (K прогонов)",
  "liczba λ": "число λ",
  "Policz sumę λ": "Вычислить сумму λ",
  "Trwa pomiar — poczekaj na jego zakończenie.": "Идёт измерение — дождитесь завершения.",
  "Projekt wczytany.": "Проект загружен.",
  "Zaznacz obiekt na scenie (V → klik).": "Выберите объект на холсте (V → клик).",
  "Ustaw scenę i kliknij.": "Настройте сцену и нажмите.",
  "Brak pomiaru. Ustaw scenę i kliknij.": "Нет измерения. Настройте сцену и нажмите.",
  "Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF": "Численные методы: FDTD (Yee), CPML, ADE, TF/SF",
  "Pochodzenie": "Происхождение",
  "Polaryzacja": "Поляризация",
  "Prędkość": "Скорость",
  "Czas": "Время",
  "Zaznacz / przesuń (V) — przytrzymaj X/Y/Z, aby zablokować oś": "Выбор / перемещение (V) — удерживайте X/Y/Z, чтобы заблокировать ось",
  "Przesuń widok (H lub środkowy przycisk)": "Перемещение вида (H или средняя кнопка)",
  "Start/Pauza (spacja)": "Старт/Пауза (пробел)",
  "Krok (.)": "Шаг (.)",
  "Do t=0 (R)": "К t=0 (R)",
  "Otwórz scenę z pliku…": "Открыть сцену из файла…",
  "Zapisz projekt": "Сохранить проект",
  "Wczytaj projekt": "Загрузить проект",
  "Eksport PNG": "Экспорт PNG",
  "kroków/s": "шагов/с",
  "Kroki/s i FPS": "Шагов/с и FPS",
  "ekran obserwacyjny": "экран наблюдения",
  "ekran PEC": "PEC-экран",
  "ściana komory (idealny absorber)": "стенка камеры (идеальный поглотитель)",
  "pryzmat BK7": "призма BK7",
  "rdzeń falowodu": "сердцевина волновода",
  "metamateriał n<0": "метаматериал n<0",
  "obiekt ukryty (PEC)": "скрытый объект (PEC)",
  "cień": "тень",
  "wybrzuszenie PEC": "PEC-выступ",
  "absorber 4λ": "поглотитель 4λ",
  "ściana PEC": "PEC-стена",
  "cylinder PEC": "PEC-цилиндр",
  "płytka BK7": "пластина BK7",
  "Doświadczenie Younga (2 szczeliny)": "Опыт Юнга (2 щели)",
  "Siatka dyfrakcyjna (8 szczelin)": "Дифракционная решётка (8 щелей)",
  "Pryzmat (dyspersja, BK7)": "Призма (дисперсия, BK7)",
  "Falowód warstwowy (SiO₂)": "Планарный волновод (SiO₂)",
  "Kryształ fotoniczny (pręty Si)": "Фотонный кристалл (стержни Si)",
  "Ujemne załamanie (ε<0, μ<0)": "Отрицательное преломление (ε<0, μ<0)",
  "Płaszcz Pendry’ego (cylindryczny)": "Плащ Пендри (цилиндрический)",
  "Płaszcz dywanowy (carpet cloak)": "Ковровый плащ",
  "Ekran pochłaniający (anechoiczny)": "Поглощающий экран (безэховый)",
  "Rozpraszanie Mie (cylinder PEC)": "Рассеяние Ми (PEC-цилиндр)",
  "Płytka dielektryczna (Fresnel)": "Диэлектрическая пластина (Френель)",
  "Pusta domena (fala płaska)": "Пустая область (плоская волна)",
  "Próżnia": "Вакуум",
  "Powietrze (1 atm)": "Воздух (1 атм)",
  "Woda (optyka)": "Вода (оптика)",
  "Woda (Debye, mikrofale)": "Вода (Debye, СВЧ)",
  "Szkło BK7": "Стекло BK7",
  "Krzemionka (SiO₂)": "Кремнезём (SiO₂)",
  "PMMA (plexi)": "PMMA (плексиглас)",
  "Al₂O₃ (szafir)": "Al₂O₃ (сапфир)",
  "Si₃N₄": "Si₃N₄",
  "Krzem (Si)": "Кремний (Si)",
  "Złoto (Au)": "Золото (Au)",
  "Srebro (Ag)": "Серебро (Ag)",
  "Aluminium (Al)": "Алюминий (Al)",
  "Miedź (Cu)": "Медь (Cu)",
  "Ekran całkowicie pochłaniający (nieistniejący w rzeczywistości)": "Идеальный поглотитель (физически нереализуемый)",
  "Ekran pochłaniający (czarny)": "Поглощающий экран (чёрный)",
  "Absorber stratny (Dallenbach, ε′+iε″)": "Поглотитель с потерями (Dallenbach, ε′+iε″)",
  "Absorber miękki (n≈1, małe straty)": "Мягкий поглотитель (n≈1, малые потери)",
  "ITO (transparentny przewodnik)": "ITO (прозрачный проводник)",
  "Metamateriał ENZ (ε≈0.05)": "Метаматериал ENZ (ε≈0.05)",
  "Metamateriał μ<0 (efekt.)": "Метаматериал μ<0 (эфф.)",
  "PEC (przewodnik idealny)": "PEC (идеальный проводник)",
  "PMC (magnetyczny idealny)": "PMC (идеальный магнитный проводник)",
  "Źródło (pierwsze)": "Источник (первый)",
  "typ": "тип",
  "fala płaska (TF/SF)": "плоская волна (TF/SF)",
  "wiążka gaussowska": "гауссов пучок",
  "wiązka gaussowska": "гауссов пучок",
  "kąt [°]": "угол [°]",
  "amplituda": "амплитуда",
  "przebieg": "форма волны",
  "CW (ciągły)": "CW (непрерывный)",
  "impuls szerokopasmowy": "широкополосный импульс",
  "szerokość": "ширина",
  "Każda λ liczona osobno (K niezależnych symulacji FDTD), potem niespójna suma natężeń Σ w·⟨|E|²⟩. Poprawne także dla materiałów zależnych od λ (złoto, płaszcze tensorowe) — kosztem K× czasu.": "Каждая λ считается отдельно (K независимых FDTD-прогонов), затем некогерентная сумма Σ w·⟨|E|²⟩. Корректно и для материалов, зависящих от λ (золото, тензорные плащи) — ценой K× времени.",
  "przebiegów": "прогонов",
  "Stop": "Стоп",
  "trwa": "идёт",
  "Ostatnia suma": "Последняя сумма",
  "Polaryzacja (analitycznie)": "Поляризация (аналитически)",
  "kąt pol. [°]": "угол пол. [°]",
  "eliptyczność": "эллиптичность",
  "W 2D solver liczy jedną polaryzację (TMz lub TEz). Pełna polaryzacja kołowa wymaga 3D — tutaj pokazujemy stan analitycznie (Jones/Stokes/Poincaré).": "2D-решатель считает одну поляризацию (TMz или TEz). Полная круговая поляризация требует 3D — здесь состояние показано аналитически (Jones/Stokes/Poincaré).",
  "Obiekt": "Объект",
  "nazwa": "название",
  "szer. [nm]": "шир. [нм]",
  "wys. [nm]": "выс. [нм]",
  "obrót [°]": "поворот [°]",
  "z biblioteki": "из библиотеки",
  "własny (wyrażenia)": "свой (выражения)",
  "n(λ)": "n(λ)",
  "k(λ)": "k(λ)",
  "Dyspersja (Drude/Lorentz/Debye przez ADE): dokładna w czasie, ale wymaga dt < 2/ω₀ i zwiększa koszt.": "Дисперсия (Drude/Lorentz/Debye через ADE): точна во времени, но требует dt < 2/ω₀ и повышает стоимость.",
  "Funkcje materiałowe (ε, μ, n)": "Функции материала (ε, μ, n)",
  "Zmienne: x, y (wewnątrz obiektu), w, h, lambda, f, t. Funkcje: sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…": "Переменные: x, y (внутри объекта), w, h, lambda, f, t. Функции: sin, cos, exp, sqrt, pow, abs, min, max, clamp, step, gauss…",
  "ε (skalar, izotropowo)": "ε (скаляр, изотропно)",
  "μ (skalar)": "μ (скаляр)",
  "ε_xx (tensor)": "ε_xx (тензор)",
  "ε_yy": "ε_yy",
  "ε_xy (anizotropia)": "ε_xy (анизотропия)",
  "μ_xx": "μ_xx",
  "μ_yy": "μ_yy",
  "Zastosuj i przelicz": "Применить и пересчитать",
  "Przykłady…": "Примеры…",
  "Płaszcz": "Плащ",
  "Sprawdź ograniczenia fizyczne": "Проверить физические ограничения",
  "składowa": "компонента",
  "Usuń sondę": "Удалить зонд",
  "Przebieg czasowy i FFT są w karcie Metryki. Sondę można też przesuwać myszą i usunąć klawiszem Del.": "Временной график и FFT — во вкладке «Метрики». Зонд можно также перетаскивать мышью и удалять клавишей Del.",
  "Metryki rozproszenia": "Метрики рассеяния",
  "σ obiekt": "σ объекта",
  "σ (dalekie pole)": "σ (дальнее поле)",
  "spójność NTFF": "согласованность NTFF",
  "redukcja": "снижение",
  "niewidzialność": "невидимость",
  "kontur NTFF (A=B)": "контур NTFF (A=B)",
  "Porównanie A/B uruchamiasz przyciskiem A/B w pasku narzędzi.": "Сравнение A/B запускается кнопкой A/B на панели инструментов.",
  "Sygnał sondy + FFT": "Сигнал зонда + FFT",
  "Uczciwie o granicach": "Честно о пределах",
  "Pasywny płaszcz nie może działać szerokopasmowo (przyczynowość, Kramers–Kronig, granice Chu/Monticone–Alù). Wynik „−20 dB” w wąskim paśmie jest realny; „−60 dB w całym widzialnym” — nie.": "Пассивный плащ не может работать широкополосно (причинность, Крамерс–Крониг, пределы Чу/Монтиконе–Алу). «−20 дБ» в узкой полосе реально; «−60 дБ во всём видимом» — нет.",
  "Siatka i rozdzielczość": "Сетка и разрешение",
  "precyzja": "точность",
  "float32 (szybko)": "float32 (быстро)",
  "float64 (referencja)": "float64 (эталон)",
  "Zmiany stosują się od razu — siatka przebudowuje się po każdej edycji.": "Изменения применяются сразу — сетка пересобирается после каждой правки.",
  "Zasoby": "Ресурсы",
  "pamięć": "память",
  "Δt": "Δt",
  "CFL": "CFL",
  "dt = 0.99/√2 · dx/c": "dt = 0.99/√2 · dx/c",
  "kroków/okres": "шагов/период",
  "Ostrzeżenia": "Предупреждения",
  "Brak ostrzeżeń.": "Нет предупреждений.",
  "Silnik": "Движок",
  "Obliczenia: Web Worker (CPU), Float32Array fast path. WebGPU (compute shaders) jest w planie etapu 3 — wymaga osobnej ścieżki i autoweryfikacji względem CPU:": "Вычисления: Web Worker (CPU), быстрый путь Float32Array. WebGPU (compute shaders) запланирован на этап 3 — нужен отдельный путь и автопроверка относительно CPU:",
  "Brak danych — uruchom symulację z sondą": "Нет данных — запустите симуляцию с зондом",
  "komórek·krok/s (zmierzone)": "ячеек·шагов/с (измерено)",
  "komórek·krok/s": "ячеек·шагов/с",
  "gpu (szac.)": "gpu (оценка)",
  "Brak danych — uruchom symulację (albo kliknij „Odśwież profil”).": "Нет данных — запустите симуляцию (или нажмите «Обновить профиль»).",
  "liniowa 0°": "линейная 0°",
  "liniowa 45°": "линейная 45°",
  "liniowa 90°": "линейная 90°",
  "kołowa prawoskrętna": "правая круговая",
  "kołowa lewoskrętna": "левая круговая",
  "eliptyczna 30°/20°": "эллиптическая 30°/20°",
  "niespolaryzowana": "неполяризованный",
  "Słońce (5778 K, AM1.5 ~)": "Солнце (5778 K, AM1.5 ~)",
  "Żarówka (2700 K)": "Лампа накаливания (2700 K)",
  "Halogen (3200 K)": "Галогенная (3200 K)",
  "Świetlówka (Hg + luminofor)": "Люминесцентная (Hg + люминофор)",
  "LED zimna (450 nm + luminofor)": "Холодный LED (450 нм + люминофор)",
  "LED ciepła (450 nm + luminofor)": "Тёплый LED (450 нм + люминофор)",
  "Laser 405 nm": "Лазер 405 нм",
  "Laser 532 nm (SHG Nd:YAG)": "Лазер 532 нм (SHG Nd:YAG)",
  "Laser HeNe 633 nm": "Лазер HeNe 633 нм",
  "Laser Nd:YAG 1064 nm": "Лазер Nd:YAG 1064 нм",
  "UV-A (365 nm)": "УФ-A (365 нм)",
  "UV-B (311 nm, NB-UVB)": "УФ-B (311 нм, NB-UVB)",
  "Mikrofale 2.45 GHz": "Микроволны 2.45 ГГц",
  "WiFi 5.8 GHz": "WiFi 5.8 ГГц",
  "FM 100 MHz": "FM 100 МГц",
  "AM 1 MHz": "AM 1 МГц",
  "Fale długie 198 kHz (R4)": "Длинные волны 198 кГц (R4)",
  "komórek/λ": "ячеек/λ",
  "kolor postrzegany": "воспринимаемый цвет",
  "λ_pik": "λ_пик",
  "L_spójności": "L_когерентности",
  "Symulator może zawierać błędy (i je zawiera). Bardzo zachęcam do poprawek jeśli ktoś ma czas - repozytorium na GitHub jest publiczne i bardzo chętnie przyjmuje PullRequesty. Symulator został zvibecodowany na moje własne potrzeby, ale zdecydowałem się go upublicznić (abyście nie musieli przepalać tylu milionów tokenów które na niego przepaliłem). Dołożyłem wszelkich starań aby wyłapać błędy (wyłapałem kilkaset), jednak moja wiedza jest ograniczona ponieważ jestem tylko amatorem-pasjonatą fizyki.": "Симулятор может содержать ошибки (и содержит). Очень приветствую исправления, если у кого-то есть время - репозиторий на GitHub публичный и с радостью принимает PullRequest. Симулятор был вайб-кодирован для моих собственных нужд, но я решил сделать его публичным (чтобы вам не пришлось сжигать те миллионы токенов, которые я на него сжёг). Я приложил все усилия, чтобы отловить ошибки (отловил несколько сотен), но мои знания ограничены, потому что я всего лишь любитель-энтузиаст физики.",
  "Metody numeryczne: FDTD (Yee), CPML, ADE, TF/SF · weryfikacja: tests/ + docs/VALIDATION.md": "Численные методы: FDTD (Yee), CPML, ADE, TF/SF · проверка: tests/ + docs/VALIDATION.md"
};
DICT.ru = RU;
// dopełnienie brakujących kluczy (powinno być puste)
for (const k of Object.keys(DICT.en)) if (!(k in DICT.ru)) DICT.ru[k] = DICT.en[k];

PATTERNS.ru = [
  [/^λ_pik=([\d.]+) nm · szerokość=([\d.]+) nm · L_spójności=([\d.]+) µm$/, (m,a,b,c) => `λ_пик=${a} nm · ширина=${b} nm · L_когерентности=${c} µm`],
  [/^przesłona (\d+)$/, (m, n) => `барьер ${n}`],
  [/^sonda (\d+)$/, (m, n) => `зонд ${n}`],
  [/^pręt (\d+),(\d+)$/, (m, a, b) => `стержень ${a},${b}`],
  [/^Symulacja: (\d+)% \(krok (\d+)\/(\d+), ([\d.]+) s\)$/, (m, p, a, b, t) => `Симуляция: ${p}% (шаг ${a}/${b}, ${t} s)`],
];

const POL_LABELS = {
  "en": {
    "TEz (E w płaszczyźnie)": "TEz (E in-plane)"
  },
  "es": {
    "TEz (E w płaszczyźnie)": "TEz (E en el plano)"
  },
  "ro": {
    "TEz (E w płaszczyźnie)": "TEz (E în plan)"
  },
  "ru": {
    "TEz (E w płaszczyźnie)": "TEz (E в плоскости)"
  },
  "fr": {
    "TEz (E w płaszczyźnie)": "TEz (E dans le plan)"
  },
  "hi": {
    "TEz (E w płaszczyźnie)": "TEz (E समतल में)"
  },
  "zh": {
    "TEz (E w płaszczyźnie)": "TEz (E 面内)"
  }
};
for (const id of Object.keys(POL_LABELS)) Object.assign(DICT[id], POL_LABELS[id]);

const LEGEND_LABELS = {
  "en": {
    "pole rozproszone": "scattered field",
    "|E|² (chwilowe)": "|E|² (instant)",
    "⟨|E|²⟩ (średnia)": "⟨|E|²⟩ (average)",
    "Σ w·⟨|E|²⟩ (suma λ)": "Σ w·⟨|E|²⟩ (λ sum)",
    "ekran": "screen",
    "wiązka": "beam"
  },
  "es": {
    "pole rozproszone": "campo disperso",
    "|E|² (chwilowe)": "|E|² (instantáneo)",
    "⟨|E|²⟩ (średnia)": "⟨|E|²⟩ (media)",
    "Σ w·⟨|E|²⟩ (suma λ)": "Σ w·⟨|E|²⟩ (suma λ)",
    "ekran": "pantalla",
    "wiązka": "haz"
  },
  "ro": {
    "pole rozproszone": "câmp împrăștiat",
    "|E|² (chwilowe)": "|E|² (instantaneu)",
    "⟨|E|²⟩ (średnia)": "⟨|E|²⟩ (medie)",
    "Σ w·⟨|E|²⟩ (suma λ)": "Σ w·⟨|E|²⟩ (suma λ)",
    "ekran": "ecran",
    "wiązka": "fascicul"
  },
  "ru": {
    "pole rozproszone": "рассеянное поле",
    "|E|² (chwilowe)": "|E|² (мгновенное)",
    "⟨|E|²⟩ (średnia)": "⟨|E|²⟩ (среднее)",
    "Σ w·⟨|E|²⟩ (suma λ)": "Σ w·⟨|E|²⟩ (сумма λ)",
    "ekran": "экран",
    "wiązka": "пучок"
  },
  "fr": {
    "pole rozproszone": "champ diffusé",
    "|E|² (chwilowe)": "|E|² (instantané)",
    "⟨|E|²⟩ (średnia)": "⟨|E|²⟩ (moyenne)",
    "Σ w·⟨|E|²⟩ (suma λ)": "Σ w·⟨|E|²⟩ (somme λ)",
    "ekran": "écran",
    "wiązka": "faisceau"
  },
  "hi": {
    "pole rozproszone": "प्रकीर्णित क्षेत्र",
    "|E|² (chwilowe)": "|E|² (तात्कालिक)",
    "⟨|E|²⟩ (średnia)": "⟨|E|²⟩ (औसत)",
    "Σ w·⟨|E|²⟩ (suma λ)": "Σ w·⟨|E|²⟩ (λ योग)",
    "ekran": "स्क्रीन",
    "wiązka": "किरणपुंज"
  },
  "zh": {
    "pole rozproszone": "散射场",
    "|E|² (chwilowe)": "|E|²（瞬时）",
    "⟨|E|²⟩ (średnia)": "⟨|E|²⟩（平均）",
    "Σ w·⟨|E|²⟩ (suma λ)": "Σ w·⟨|E|²⟩（λ 总和）",
    "ekran": "屏幕",
    "wiązka": "光束"
  }
};
for (const id of Object.keys(LEGEND_LABELS)) Object.assign(DICT[id], LEGEND_LABELS[id]);

const MISC_LABELS = {
  "en": {
    "fale długie (VLF/LF)": "long waves (VLF/LF)",
    "fale radiowe (MF/HF)": "radio waves (MF/HF)",
    "mikrofale / UHF": "microwaves / UHF",
    "fale milimetrowe (EHF)": "millimetre waves (EHF)",
    "podczerwień daleka (FIR)": "far infrared (FIR)",
    "podczerwień": "infrared",
    "światło widzialne": "visible light",
    "miękki rentgen (EUV/XUV)": "soft X-ray (EUV/XUV)",
    "rentgen / gamma": "X-ray / gamma",
    "niewidzialne": "invisible",
    "Prostopadłościan": "Rectangle",
    "Koło / elipsa": "Circle / ellipse",
    "Trójkąt": "Triangle",
    "Pryzmat (BK7, dyspersja)": "Prism (BK7, dispersion)",
    "Wielokąt": "Polygon",
    "Pierścień": "Ring",
    "Szyk metaatomów": "Metatom array",
    "Kryształ fotoniczny": "Photonic crystal",
    "Płaszcz Pendry'ego": "Pendry cloak",
    "Płaszcz dywanowy": "Carpet cloak",
    "Ez (pole elektryczne)": "Ez (electric field)",
    "pole rozproszone (E − E_padające)": "scattered field (E − E_incident)",
    "|E|² natężenie (średnia po okresie)": "|E|² intensity (period average)",
    "|E|² chwilowe (miga z 2ω)": "|E|² instantaneous (flickers at 2ω)",
    "gęstość energii": "energy density",
    "|E| (DFT, stan ustalony)": "|E| (DFT, steady state)",
    "suma λ (K przebiegów, niespójnie)": "λ sum (K runs, incoherent)",
    "faza (DFT)": "phase (DFT)",
    "Ciepły grafit (domyślny)": "Warm graphite (default)",
    "Klasyczny (cyan / granat)": "Classic (cyan / navy)",
    "Paleta CSD3 (pomarańcz / stal)": "CSD3 palette (orange / steel)",
    "Dziecięca": "Kids",
    "grafit + pomarańcz, niebieskie elementy informacyjne": "graphite + orange, blue info elements",
    "pierwotna szata: granat + cyan, złote akcenty": "original theme: navy + cyan, gold accents",
    "tylko kolory z palety: FF4500, FF9000, 0A64A4, 00B060": "only palette colours: FF4500, FF9000, 0A64A4, 00B060",
    "żywe kolory tła i tekstu (paleta CSD3)": "vivid background and text colours (CSD3 palette)"
  },
  "es": {
    "fale długie (VLF/LF)": "ondas largas (VLF/LF)",
    "fale radiowe (MF/HF)": "ondas de radio (MF/HF)",
    "mikrofale / UHF": "microondas / UHF",
    "fale milimetrowe (EHF)": "ondas milimétricas (EHF)",
    "podczerwień daleka (FIR)": "infrarrojo lejano (FIR)",
    "podczerwień": "infrarrojo",
    "światło widzialne": "luz visible",
    "miękki rentgen (EUV/XUV)": "rayos X blandos (EUV/XUV)",
    "rentgen / gamma": "rayos X / gamma",
    "niewidzialne": "invisible",
    "Prostopadłościan": "Rectángulo",
    "Koło / elipsa": "Círculo / elipse",
    "Trójkąt": "Triángulo",
    "Pryzmat (BK7, dyspersja)": "Prisma (BK7, dispersión)",
    "Wielokąt": "Polígono",
    "Pierścień": "Anillo",
    "Szyk metaatomów": "Matriz de metaátomos",
    "Kryształ fotoniczny": "Cristal fotónico",
    "Płaszcz Pendry'ego": "Capa de Pendry",
    "Płaszcz dywanowy": "Capa alfombra",
    "Ez (pole elektryczne)": "Ez (campo eléctrico)",
    "pole rozproszone (E − E_padające)": "campo disperso (E − E_incidente)",
    "|E|² natężenie (średnia po okresie)": "|E|² intensidad (media por período)",
    "|E|² chwilowe (miga z 2ω)": "|E|² instantáneo (parpadea a 2ω)",
    "gęstość energii": "densidad de energía",
    "|E| (DFT, stan ustalony)": "|E| (DFT, régimen estacionario)",
    "suma λ (K przebiegów, niespójnie)": "suma λ (K ejecuciones, incoherente)",
    "faza (DFT)": "fase (DFT)",
    "Ciepły grafit (domyślny)": "Grafito cálido (predeterminado)",
    "Klasyczny (cyan / granat)": "Clásico (cian / azul marino)",
    "Paleta CSD3 (pomarańcz / stal)": "Paleta CSD3 (naranja / acero)",
    "Dziecięca": "Infantil",
    "grafit + pomarańcz, niebieskie elementy informacyjne": "grafito + naranja, elementos informativos azules",
    "pierwotna szata: granat + cyan, złote akcenty": "tema original: azul marino + cian, acentos dorados",
    "tylko kolory z palety: FF4500, FF9000, 0A64A4, 00B060": "solo colores de la paleta: FF4500, FF9000, 0A64A4, 00B060",
    "żywe kolory tła i tekstu (paleta CSD3)": "colores vivos de fondo y texto (paleta CSD3)"
  },
  "ro": {
    "fale długie (VLF/LF)": "unde lungi (VLF/LF)",
    "fale radiowe (MF/HF)": "unde radio (MF/HF)",
    "mikrofale / UHF": "microunde / UHF",
    "fale milimetrowe (EHF)": "unde milimetrice (EHF)",
    "podczerwień daleka (FIR)": "infraroșu îndepărtat (FIR)",
    "podczerwień": "infraroșu",
    "światło widzialne": "lumină vizibilă",
    "miękki rentgen (EUV/XUV)": "raze X moi (EUV/XUV)",
    "rentgen / gamma": "raze X / gamma",
    "niewidzialne": "invizibil",
    "Prostopadłościan": "Dreptunghi",
    "Koło / elipsa": "Cerc / elipsă",
    "Trójkąt": "Triunghi",
    "Pryzmat (BK7, dyspersja)": "Prismă (BK7, dispersie)",
    "Wielokąt": "Poligon",
    "Pierścień": "Inel",
    "Szyk metaatomów": "Matrice de metaatomi",
    "Kryształ fotoniczny": "Cristal fotonic",
    "Płaszcz Pendry'ego": "Mantă Pendry",
    "Płaszcz dywanowy": "Mantă covor",
    "Ez (pole elektryczne)": "Ez (câmp electric)",
    "pole rozproszone (E − E_padające)": "câmp împrăștiat (E − E_incident)",
    "|E|² natężenie (średnia po okresie)": "|E|² intensitate (medie pe perioadă)",
    "|E|² chwilowe (miga z 2ω)": "|E|² instantaneu (pâlpâie la 2ω)",
    "gęstość energii": "densitate de energie",
    "|E| (DFT, stan ustalony)": "|E| (DFT, regim staționar)",
    "suma λ (K przebiegów, niespójnie)": "suma λ (K rulări, incoerent)",
    "faza (DFT)": "fază (DFT)",
    "Ciepły grafit (domyślny)": "Grafit cald (implicit)",
    "Klasyczny (cyan / granat)": "Clasic (cyan / bleumarin)",
    "Paleta CSD3 (pomarańcz / stal)": "Paleta CSD3 (portocaliu / oțel)",
    "Dziecięca": "Pentru copii",
    "grafit + pomarańcz, niebieskie elementy informacyjne": "grafit + portocaliu, elemente informative albastre",
    "pierwotna szata: granat + cyan, złote akcenty": "tema originală: bleumarin + cyan, accente aurii",
    "tylko kolory z palety: FF4500, FF9000, 0A64A4, 00B060": "doar culori din paletă: FF4500, FF9000, 0A64A4, 00B060",
    "żywe kolory tła i tekstu (paleta CSD3)": "culori vii de fundal și text (paleta CSD3)"
  },
  "ru": {
    "fale długie (VLF/LF)": "длинные волны (VLF/LF)",
    "fale radiowe (MF/HF)": "радиоволны (MF/HF)",
    "mikrofale / UHF": "микроволны / UHF",
    "fale milimetrowe (EHF)": "миллиметровые волны (EHF)",
    "podczerwień daleka (FIR)": "далёкий инфракрасный (FIR)",
    "podczerwień": "инфракрасный",
    "światło widzialne": "видимый свет",
    "miękki rentgen (EUV/XUV)": "мягкий рентген (EUV/XUV)",
    "rentgen / gamma": "рентген / гамма",
    "niewidzialne": "невидимое",
    "Prostopadłościan": "Прямоугольник",
    "Koło / elipsa": "Круг / эллипс",
    "Trójkąt": "Треугольник",
    "Pryzmat (BK7, dyspersja)": "Призма (BK7, дисперсия)",
    "Wielokąt": "Многоугольник",
    "Pierścień": "Кольцо",
    "Szyk metaatomów": "Решётка метаатомов",
    "Kryształ fotoniczny": "Фотонный кристалл",
    "Płaszcz Pendry'ego": "Плащ Пендри",
    "Płaszcz dywanowy": "Ковровый плащ",
    "Ez (pole elektryczne)": "Ez (электрическое поле)",
    "pole rozproszone (E − E_padające)": "рассеянное поле (E − E_падающее)",
    "|E|² natężenie (średnia po okresie)": "|E|² интенсивность (среднее за период)",
    "|E|² chwilowe (miga z 2ω)": "|E|² мгновенное (мерцает с 2ω)",
    "gęstość energii": "плотность энергии",
    "|E| (DFT, stan ustalony)": "|E| (DFT, стационарный режим)",
    "suma λ (K przebiegów, niespójnie)": "сумма λ (K прогонов, некогерентно)",
    "faza (DFT)": "фаза (DFT)",
    "Ciepły grafit (domyślny)": "Тёплый графит (по умолчанию)",
    "Klasyczny (cyan / granat)": "Классика (cyan / тёмно-синий)",
    "Paleta CSD3 (pomarańcz / stal)": "Палитра CSD3 (оранжевый / сталь)",
    "Dziecięca": "Детская",
    "grafit + pomarańcz, niebieskie elementy informacyjne": "графит + оранжевый, синие информационные элементы",
    "pierwotna szata: granat + cyan, złote akcenty": "исходная схема: тёмно-синий + cyan, золотые акценты",
    "tylko kolory z palety: FF4500, FF9000, 0A64A4, 00B060": "только цвета палитры: FF4500, FF9000, 0A64A4, 00B060",
    "żywe kolory tła i tekstu (paleta CSD3)": "яркие цвета фона и текста (палитра CSD3)"
  },
  "fr": {
    "fale długie (VLF/LF)": "ondes longues (VLF/LF)",
    "fale radiowe (MF/HF)": "ondes radio (MF/HF)",
    "mikrofale / UHF": "micro-ondes / UHF",
    "fale milimetrowe (EHF)": "ondes millimétriques (EHF)",
    "podczerwień daleka (FIR)": "infrarouge lointain (FIR)",
    "podczerwień": "infrarouge",
    "światło widzialne": "lumière visible",
    "miękki rentgen (EUV/XUV)": "rayons X mous (EUV/XUV)",
    "rentgen / gamma": "rayons X / gamma",
    "niewidzialne": "invisible",
    "Prostopadłościan": "Rectangle",
    "Koło / elipsa": "Cercle / ellipse",
    "Trójkąt": "Triangle",
    "Pryzmat (BK7, dyspersja)": "Prisme (BK7, dispersion)",
    "Wielokąt": "Polygone",
    "Pierścień": "Anneau",
    "Szyk metaatomów": "Réseau de méta-atomes",
    "Kryształ fotoniczny": "Cristal photonique",
    "Płaszcz Pendry'ego": "Cape de Pendry",
    "Płaszcz dywanowy": "Cape tapis",
    "Ez (pole elektryczne)": "Ez (champ électrique)",
    "pole rozproszone (E − E_padające)": "champ diffusé (E − E_incident)",
    "|E|² natężenie (średnia po okresie)": "|E|² intensité (moyenne sur une période)",
    "|E|² chwilowe (miga z 2ω)": "|E|² instantané (scintille à 2ω)",
    "gęstość energii": "densité d'énergie",
    "|E| (DFT, stan ustalony)": "|E| (DFT, régime établi)",
    "suma λ (K przebiegów, niespójnie)": "somme λ (K exécutions, incohérente)",
    "faza (DFT)": "phase (DFT)",
    "Ciepły grafit (domyślny)": "Grafite chaud (par défaut)",
    "Klasyczny (cyan / granat)": "Classique (cyan / bleu nuit)",
    "Paleta CSD3 (pomarańcz / stal)": "Palette CSD3 (orange / acier)",
    "Dziecięca": "Enfants",
    "grafit + pomarańcz, niebieskie elementy informacyjne": "grafite + orange, éléments informatifs bleus",
    "pierwotna szata: granat + cyan, złote akcenty": "thème d'origine : bleu nuit + cyan, accents dorés",
    "tylko kolory z palety: FF4500, FF9000, 0A64A4, 00B060": "uniquement les couleurs de la palette : FF4500, FF9000, 0A64A4, 00B060",
    "żywe kolory tła i tekstu (paleta CSD3)": "couleurs vives de fond et de texte (palette CSD3)"
  },
  "hi": {
    "fale długie (VLF/LF)": "लंबी तरंगें (VLF/LF)",
    "fale radiowe (MF/HF)": "रेडियो तरंगें (MF/HF)",
    "mikrofale / UHF": "माइक्रोवेव / UHF",
    "fale milimetrowe (EHF)": "मिलीमीटर तरंगें (EHF)",
    "podczerwień daleka (FIR)": "दूर अवरक्त (FIR)",
    "podczerwień": "अवरक्त",
    "światło widzialne": "दृश्य प्रकाश",
    "miękki rentgen (EUV/XUV)": "मृदु एक्स-रे (EUV/XUV)",
    "rentgen / gamma": "एक्स-रे / गामा",
    "niewidzialne": "अदृश्य",
    "Prostopadłościan": "आयत",
    "Koło / elipsa": "वृत्त / दीर्घवृत्त",
    "Trójkąt": "त्रिभुज",
    "Pryzmat (BK7, dyspersja)": "प्रिज़्म (BK7, विक्षेपण)",
    "Wielokąt": "बहुभुज",
    "Pierścień": "वलय",
    "Szyk metaatomów": "मेटा-परमाणु सरणी",
    "Kryształ fotoniczny": "फ़ोटोनिक क्रिस्टल",
    "Płaszcz Pendry'ego": "पेंड्री क्लोक",
    "Płaszcz dywanowy": "कालीन क्लोक",
    "Ez (pole elektryczne)": "Ez (विद्युत क्षेत्र)",
    "pole rozproszone (E − E_padające)": "प्रकीर्णित क्षेत्र (E − E_आपतित)",
    "|E|² natężenie (średnia po okresie)": "|E|² तीव्रता (अवधि औसत)",
    "|E|² chwilowe (miga z 2ω)": "|E|² तात्कालिक (2ω पर झिलमिलाता)",
    "gęstość energii": "ऊर्जा घनत्व",
    "|E| (DFT, stan ustalony)": "|E| (DFT, स्थिर अवस्था)",
    "suma λ (K przebiegów, niespójnie)": "λ योग (K रन, असंगत)",
    "faza (DFT)": "कला (DFT)",
    "Ciepły grafit (domyślny)": "गर्म ग्रेफ़ाइट (डिफ़ॉल्ट)",
    "Klasyczny (cyan / granat)": "क्लासिक (सायन / नेवी)",
    "Paleta CSD3 (pomarańcz / stal)": "CSD3 पैलेट (नारंगी / स्टील)",
    "Dziecięca": "बच्चों के लिए",
    "grafit + pomarańcz, niebieskie elementy informacyjne": "ग्रेफ़ाइट + नारंगी, नीले सूचना तत्व",
    "pierwotna szata: granat + cyan, złote akcenty": "मूल थीम: नेवी + सायन, सुनहरे उच्चारण",
    "tylko kolory z palety: FF4500, FF9000, 0A64A4, 00B060": "केवल पैलेट रंग: FF4500, FF9000, 0A64A4, 00B060",
    "żywe kolory tła i tekstu (paleta CSD3)": "चमकीले पृष्ठभूमि और पाठ रंग (CSD3 पैलेट)"
  },
  "zh": {
    "fale długie (VLF/LF)": "长波（VLF/LF）",
    "fale radiowe (MF/HF)": "无线电波（MF/HF）",
    "mikrofale / UHF": "微波 / UHF",
    "fale milimetrowe (EHF)": "毫米波（EHF）",
    "podczerwień daleka (FIR)": "远红外（FIR）",
    "podczerwień": "红外",
    "światło widzialne": "可见光",
    "miękki rentgen (EUV/XUV)": "软 X 射线（EUV/XUV）",
    "rentgen / gamma": "X 射线 / 伽马",
    "niewidzialne": "不可见",
    "Prostopadłościan": "矩形",
    "Koło / elipsa": "圆 / 椭圆",
    "Trójkąt": "三角形",
    "Pryzmat (BK7, dyspersja)": "棱镜（BK7，色散）",
    "Wielokąt": "多边形",
    "Pierścień": "环",
    "Szyk metaatomów": "超原子阵列",
    "Kryształ fotoniczny": "光子晶体",
    "Płaszcz Pendry'ego": "彭德里斗篷",
    "Płaszcz dywanowy": "地毯斗篷",
    "Ez (pole elektryczne)": "Ez（电场）",
    "pole rozproszone (E − E_padające)": "散射场（E − E_入射）",
    "|E|² natężenie (średnia po okresie)": "|E|² 强度（周期平均）",
    "|E|² chwilowe (miga z 2ω)": "|E|² 瞬时（以 2ω 闪烁）",
    "gęstość energii": "能量密度",
    "|E| (DFT, stan ustalony)": "|E|（DFT，稳态）",
    "suma λ (K przebiegów, niespójnie)": "λ 总和（K 次运行，非相干）",
    "faza (DFT)": "相位（DFT）",
    "Ciepły grafit (domyślny)": "暖石墨（默认）",
    "Klasyczny (cyan / granat)": "经典（青色 / 藏蓝）",
    "Paleta CSD3 (pomarańcz / stal)": "CSD3 调色板（橙色 / 钢色）",
    "Dziecięca": "儿童",
    "grafit + pomarańcz, niebieskie elementy informacyjne": "石墨 + 橙色，蓝色信息元素",
    "pierwotna szata: granat + cyan, złote akcenty": "原始主题：藏蓝 + 青色，金色点缀",
    "tylko kolory z palety: FF4500, FF9000, 0A64A4, 00B060": "仅使用调色板颜色：FF4500、FF9000、0A64A4、00B060",
    "żywe kolory tła i tekstu (paleta CSD3)": "鲜艳的背景和文字颜色（CSD3 调色板）"
  }
};
for (const id of Object.keys(MISC_LABELS)) Object.assign(DICT[id], MISC_LABELS[id]);

const THANKS_TEXTS = {
  "en": {
    "Podziękowania dla Igora, twórcy kanału": "Thanks to Igor, creator of the",
    "na YouTube, za inspirację do eksperymentów z fizyką.": "channel on YouTube, for inspiring physics experiments."
  },
  "es": {
    "Podziękowania dla Igora, twórcy kanału": "Agradecimiento a Igor, creador del canal",
    "na YouTube, za inspirację do eksperymentów z fizyką.": "en YouTube, por la inspiración para experimentar con la física."
  },
  "ro": {
    "Podziękowania dla Igora, twórcy kanału": "Mulțumiri lui Igor, creatorul canalului",
    "na YouTube, za inspirację do eksperymentów z fizyką.": "de YouTube, pentru inspirația în experimentele de fizică."
  },
  "ru": {
    "Podziękowania dla Igora, twórcy kanału": "Благодарность Игорю, создателю канала",
    "na YouTube, za inspirację do eksperymentów z fizyką.": "на YouTube - за вдохновение для физических экспериментов."
  },
  "fr": {
    "Podziękowania dla Igora, twórcy kanału": "Remerciements à Igor, créateur de la chaîne",
    "na YouTube, za inspirację do eksperymentów z fizyką.": "sur YouTube, pour l'inspiration dans les expériences de physique."
  },
  "hi": {
    "Podziękowania dla Igora, twórcy kanału": "इगोर को धन्यवाद -",
    "na YouTube, za inspirację do eksperymentów z fizyką.": "YouTube चैनल के निर्माता, भौतिकी प्रयोगों की प्रेरणा के लिए।"
  },
  "zh": {
    "Podziękowania dla Igora, twórcy kanału": "感谢",
    "na YouTube, za inspirację do eksperymentów z fizyką.": " YouTube 频道的创作者 Igor，为物理实验带来灵感。"
  }
};
for (const id of Object.keys(THANKS_TEXTS)) Object.assign(DICT[id], THANKS_TEXTS[id]);

const ADS_TEXTS = {
  "en": {
    "Strona wyświetla reklamy Google AdSense (pliki cookie i personalizacja reklam).": "This site displays Google AdSense ads (cookies and ad personalisation)."
  },
  "es": {
    "Strona wyświetla reklamy Google AdSense (pliki cookie i personalizacja reklam).": "Este sitio muestra anuncios de Google AdSense (cookies y personalización de anuncios)."
  },
  "ro": {
    "Strona wyświetla reklamy Google AdSense (pliki cookie i personalizacja reklam).": "Acest site afișează reclame Google AdSense (cookie-uri și personalizarea reclamelor)."
  },
  "ru": {
    "Strona wyświetla reklamy Google AdSense (pliki cookie i personalizacja reklam).": "Сайт показывает рекламу Google AdSense (файлы cookie и персонализация рекламы)."
  },
  "fr": {
    "Strona wyświetla reklamy Google AdSense (pliki cookie i personalizacja reklam).": "Ce site affiche des annonces Google AdSense (cookies et personnalisation des annonces)."
  },
  "hi": {
    "Strona wyświetla reklamy Google AdSense (pliki cookie i personalizacja reklam).": "यह साइट Google AdSense विज्ञापन दिखाती है (कुकीज़ और विज्ञापन निजीकरण)।"
  },
  "zh": {
    "Strona wyświetla reklamy Google AdSense (pliki cookie i personalizacja reklam).": "本站展示 Google AdSense 广告（使用 Cookie 和广告个性化）。"
  }
};
for (const id of Object.keys(ADS_TEXTS)) Object.assign(DICT[id], ADS_TEXTS[id]);

const RGBMODE_TEXTS = {
  "en": {
    "kolor (RGB, suma λ) (dodatkowa wizualizacja koloru)": "colour (RGB, λ sum) (additional colour visualisation)",
    "RGB (percepcja)": "RGB (perception)"
  },
  "es": {
    "kolor (RGB, suma λ) (dodatkowa wizualizacja koloru)": "color (RGB, suma λ) (visualización adicional del color)",
    "RGB (percepcja)": "RGB (percepción)"
  },
  "ro": {
    "kolor (RGB, suma λ) (dodatkowa wizualizacja koloru)": "culoare (RGB, suma λ) (vizualizare suplimentară a culorii)",
    "RGB (percepcja)": "RGB (percepție)"
  },
  "ru": {
    "kolor (RGB, suma λ) (dodatkowa wizualizacja koloru)": "цвет (RGB, сумма λ) (дополнительная визуализация цвета)",
    "RGB (percepcja)": "RGB (восприятие)"
  },
  "fr": {
    "kolor (RGB, suma λ) (dodatkowa wizualizacja koloru)": "couleur (RGB, somme λ) (visualisation supplémentaire de la couleur)",
    "RGB (percepcja)": "RGB (perception)"
  },
  "hi": {
    "kolor (RGB, suma λ) (dodatkowa wizualizacja koloru)": "रंग (RGB, λ योग) (रंग की अतिरिक्त दृश्य प्रस्तुति)",
    "RGB (percepcja)": "RGB (अनुभूति)"
  },
  "zh": {
    "kolor (RGB, suma λ) (dodatkowa wizualizacja koloru)": "颜色（RGB，λ 总和）（额外的颜色可视化）",
    "RGB (percepcja)": "RGB（感知）"
  }
};
for (const id of Object.keys(RGBMODE_TEXTS)) Object.assign(DICT[id], RGBMODE_TEXTS[id]);

const RGB_PROGRESS = {
  "en": {
    "Kolor RGB: obliczam λ =": "RGB colour: calculating λ ="
  },
  "es": {
    "Kolor RGB: obliczam λ =": "Color RGB: calculando λ ="
  },
  "ro": {
    "Kolor RGB: obliczam λ =": "Culoare RGB: calculez λ ="
  },
  "ru": {
    "Kolor RGB: obliczam λ =": "Цвет RGB: вычисляю λ ="
  },
  "fr": {
    "Kolor RGB: obliczam λ =": "Couleur RGB : calcul de λ ="
  },
  "hi": {
    "Kolor RGB: obliczam λ =": "RGB रंग: λ की गणना ="
  },
  "zh": {
    "Kolor RGB: obliczam λ =": "RGB 颜色：正在计算 λ ="
  }
};
for (const id of Object.keys(RGB_PROGRESS)) Object.assign(DICT[id], RGB_PROGRESS[id]);

const UPDATE_TEXTS = {
  "en": {
    "Aktualizuj": "Update",
    "Aktualizuję…": "Updating…"
  },
  "es": {
    "Aktualizuj": "Actualizar",
    "Aktualizuję…": "Actualizando…"
  },
  "ro": {
    "Aktualizuj": "Actualizează",
    "Aktualizuję…": "Se actualizează…"
  },
  "ru": {
    "Aktualizuj": "Обновить",
    "Aktualizuję…": "Обновляю…"
  },
  "fr": {
    "Aktualizuj": "Mettre à jour",
    "Aktualizuję…": "Mise à jour…"
  },
  "hi": {
    "Aktualizuj": "अद्यतन करें",
    "Aktualizuję…": "अद्यतन हो रहा है…"
  },
  "zh": {
    "Aktualizuj": "更新",
    "Aktualizuję…": "正在更新…"
  }
};
for (const id of Object.keys(UPDATE_TEXTS)) Object.assign(DICT[id], UPDATE_TEXTS[id]);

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
