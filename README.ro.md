# Lukas Light Simulator

**Simulator 2D de unde electromagnetice - ecuațiile Maxwell complete, FDTD (grilă Yee).**
Versiune: vezi antetul aplicației (crește la fiecare commit).

Autor: **Łukasz Wyporek** · contact: [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com) · site: [lukashp.pl](https://lukashp.pl)

Repository: [github.com/Elektronix-LTD/LukasLightSimulator](https://github.com/Elektronix-LTD/LukasLightSimulator)

Nu este ray tracing și nici o animație curcubeu. Ecuațiile Maxwell sunt rezolvate în domeniul timpului:
propagare, reflexie, refracție, difracție, interferență, rezonanțe, dispersie de material și optică
transformativă (mantale). Culoarea de pe ecran este câmpul E/M real.

> Simulatorul poate conține erori (și conține). Repozitoriul este public - PullRequest-urile și
> corecturile sunt foarte binevenite. Am depus efort să prind cât mai multe (sute), dar sunt un
> pasionat de fizică, nu un analist numeric profesionist.

---

## Cuprins

1. [Ce face](#ce-face)
2. [Start rapid](#start-rapid)
3. [Interfață](#interfață)
4. [Scurtături de tastatură](#scurtături-de-tastatură)
5. [Moduri de afișare](#moduri-de-afișare)
6. [De ce |E| și |E|² pâlpâie](#de-ce-e-și-e2-pâlpâie)
7. [Materiale](#materiale)
8. [Mantale și optică transformativă](#mantale-și-optică-transformativă)
9. [Lumină multicoloră](#lumină-multicoloră)
10. [Schimbarea geometriei în timpul simulării](#schimbarea-geometriei-în-timpul-simulării)
11. [Metrici și detectoare](#metrici-și-detectoare)
12. [Cum verifici că simulatorul nu minte](#cum-verifici-că-simulatorul-nu-minte)
13. [Validare - numere măsurate](#validare---numere-măsurate)
14. [Performanță](#performanță)
15. [Structura proiectului](#structura-proiectului)
16. [În afara domeniului](#în-afara-domeniului)
17. [Autor și contact](#autor-și-contact)
18. [Licență](#licență)

---

## Ce face

- **FDTD 2D în timp real** (Web Worker, CPU): polarizare **TMz** (E ∥ z) și **TEz** (H ∥ z).
- **Grilă Yee** cu mediere subpixel a frontierelor - fără ea, scarile dau dispersie falsă.
- **CPML** - atenuarea reflexiilor măsurată: **-96 dB**.
- **TF/SF** - undă plană injectată analitic cu viteza de fază numerică; scurgere **7·10⁻⁸**.
- **Dispersie ADE**: Drude, Drude-Lorentz, Lorentz, Debye (aur, argint, aluminiu, apă, plasmă).
- **Materiale tensoriale 2×2 + zz** - anizotropie, birefringență, ε/μ negative, ENZ, PEC/PMC.
- **Funcții de material** - expresii ε(x,y), μ(x,y) cu parser propriu.
- **Optică transformativă**: mantă cilindrică Pendry și mantă covor.
- **Lumină multicoloră** (până la 10 λ) ca K rulări independente și suma incoerentă a intensităților.
- **Metrici de împrăștiere** (NTFF, SCS), comparație **A/B** a mantalei, sonde de câmp, ecran de observație, încălzirea absorberului.
- **Editare live**: mută și redimensionează obiecte în timpul simulării, fără resetarea câmpurilor.

---

## Start rapid

1. Pornește un server în directorul proiectului (modulele ES nu funcționează din `file://`):

```
python -m http.server 8123
```

2. Deschide `http://127.0.0.1:8123/index.html`.
3. **Simularea pornește automat** - vezi imediat o undă în mișcare (scena implicită: dubla fantă Young, 1 pas pe cadru). Spațiu sau butonul Start oprește/pornește.
4. Încarcă altă scenă: **pictograma folder** din bara stângă (ține cursorul) → de ex. *Prismă* sau *Mantă Pendry*.
5. Adaugă obiecte cu **`+`** (scurtătură **A**); cursorul de viteză accelerează rularea.

---

## Interfață

- **Bara stângă**: simulare nouă, folder de scene, `+` (adaugă obiect), sursă, **Detectoare** (sondă + ecran), **A/B**, informații.
- **Pictograma paletă** (dreapta sus) = 4 teme de interfață (alegerea este memorată, inclusiv vie "Dziecięca").
- **Pictograma glob** = limba interfeței: poloneză, engleză, spaniolă, română, franceză, hindi, chineză. Alegerea este memorată; `tests/debug-i18n.js` impune ca fiecare cheie să existe în toate limbile.
- **Click pe pictograma aplicației** (unde → prismă, stânga sus) = **Simulare nouă**. Dacă există modificări nesalvate, ești întrebat dacă *salvezi proiectul și ștergi*, *ștergi fără salvare* sau *anulezi*.
- **Pânză**: culoarea = mărimea de câmp aleasă; deasupra: obiecte, dimensiuni, sonde, ecran.
- **Panoul dreapta**: file *Scenă*, *Sursă*, *Material*, *Metrici*, *Numerice*.
- **Bara de jos**: Start/Pauză, pas, reset, viteză, citiri (pas, t, Δt, λ/celulă), export PNG, salvare/încărcare proiect.

Click pe eticheta unei dimensiuni de pe pânză (**660 nm · 1.20λ**) deschide un editor inline - poți scrie `350`, `350 nm`, `1.2λ` etc.

Când mai multe obiecte se suprapun, clickul arată meniul **"Ce obiect selectezi?"**, ordonat de sus în jos.

---

## Scurtături de tastatură

| tastă | acțiune |
|---|---|
| V | selectare / mutare |
| H | deplasare vedere (sau butonul din mijloc) |
| X / Y | la tragere: blochează o axă |
| spațiu | start / pauză |
| . | un pas |
| R | reset la t = 0 |
| F | potrivește vederea |
| A | meniu adaugă obiect |
| N | simulare nouă, goală |
| P / L | sondă de câmp / ecran de observație |
| Ctrl+D | duplică obiectul |
| Del | șterge obiectul |
| F1 | ajutor (acest fișier) |
| Esc | închide meniul |

---

## Moduri de afișare

| mod | arată |
|---|---|
| Ez / Hy / Hx | câmp instantaneu (cu semn) |
| câmp împrăștiat | total - incident (ce a făcut obiectul) |
| \|E\| | modulul câmpului (pierde semnul) |
| \|E\|² intensitate (medie pe perioadă) | ⟨\|E\|²⟩ - luminozitate stabilă, pentru umbre și interferență |
| \|E\|² instantaneu | E² brut, pâlpâie la 2ω (fizică, nu eroare) |
| \|S\| | modul Poynting (aproximare) |
| densitate de energie | u = ½(εE² + μH²) |
| ε_r / μ_r | harta materialului |
| \|E\| (DFT) | amplitudinea fazorului în regim staționar (fără pâlpâire) |
| fază (DFT) | harta fazei (relativă, panta exactă) |
| suma λ | rezultatul multicolor (K rulări) |

Scală: **liniară** sau **dB** (0 dB = maxim, -20 dB = de 10× mai slab). Folosește dB pentru a evalua o mantă.

---

## De ce |E| și |E|² pâlpâie

O undă monocromatică este `E(t) = A·cos(ωt)`; modulul și pătratul pierd semnul:

| mărime | formulă | comportament |
|---|---|---|
| Ez | A·cos(ωt) | cu semn - arată ca o undă, calm |
| \|E\| | A·\|cos(ωt)\| | zero **de 2× pe perioadă**, luminozitatea pulsează 0 → A |
| \|E\|² | A²·cos²(ωt) = (A²/2)(1 + cos 2ωt) | pulsează la **2ω**, 0 → A² |

Într-o undă călătoare nodurile se mișcă, deci **tot câmpul pâlpâie la 2ω** - inclusiv acolo unde unda doar
trece. Este o identitate trigonometrică, nu reflexie și nu eroare a solverului.

Trei căi pentru o imagine stabilă: **\|E\|² intensitate (medie pe perioadă)** (2.4% ondulație),
**\|E\| (DFT)** (amplitudinea fazorului) sau **pauză** la o fază aleasă.

---

## Materiale

Bibliotecă (`js/materials/library.js`): vid, aer, apă (optică și Debye), BK7, SiO₂, PMMA, Al₂O₃,
Si₃N₄, Si, GaAs, InP, Au, Ag, Al, Cu (Rakic 1998), ITO, ENZ, μ<0, PEC, PMC și un **absorber perfect**
(fizic nerealizabil, vezi mai jos).

- ε și μ sunt **tensori 2×2 + zz** - anizotropie și birefringență posibile.
- **Funcții de material**: expresii arbitrare, variabile `x, y, z, w, h, d, lambda, f, t`.
- **Dispersie ADE** (Drude/Lorentz/Debye): exactă în timp, dar cere pas mai mic (`dt·ω_p ≲ 0.4`); HUD-ul semnalează când `dt` a fost redus.
- **PEC/PMC**: ε = -10⁸, μ = 10⁸ (PEC) - limita conductorului ideal.
- **Absorber perfect**: σ_e = σ_m (Z = 1) cu rampă σ - nu reflectă și descrește exponențial.
  Nu există în realitate (necesită conductivitate magnetică); numeric acționează ca un PML într-o celulă.

---

## Mantale și optică transformativă

- **Mantă cilindrică (Pendry 2006)** - mapare `r' = R1 + r(R2-R1)/R2`:
  ε_r = μ_r = (r-R1)/r, ε_φ = μ_φ = r/(r-R1), ε_z = μ_z = (R2/(R2-R1))²(r-R1)/r.
- **Mantă covor** - tensor din iacobianul mapării `ε = μ = J Jᵀ / det J`.

Fizica pe care nu o ascundem:

- mantaua ideală este **singulară** la `r = R1` (ε_r → 0, ε_φ → ∞); fără regularizare schema
  explodează, deci codul limitează intervalul (ε_r ≥ 0.2, ε_φ ≤ 6) - asta strică potrivirea,
- o mantă pasivă este **de bandă îngustă** (cauzalitate, Kramers-Kronig),
- rezultatul măsurat pe acest solver este **-1.0 dB** reducere a împrăștierii (nu "invizibilitate"),
  un rezultat negativ onest, documentat în `docs/VALIDATION.md`.

---

## Lumină multicoloră

**Mod K rulări** (până la 10 λ): fiecare lungime de undă este simulată **separat** (grilă proprie
`dx = λ/N`, regim staționar propriu, hartă de amplitudine DFT proprie), apoi combinate **incoerent**:

```
⟨I⟩ = Σ w_k ⟨|E_k|²⟩,   Σ w_k = 1
```

- ponderile vin din **presetul spectral** (soare, lampă fluorescentă, LED, lasere),
- avantaj: corect și pentru materiale dependente de λ (aur, mantale tensoriale),
- cost: **K× timp** (2 λ pe Young ≈ 68 s; 10 λ ≈ 6 min), cu progres și buton Stop,
- rezultatul este o **hartă statică** (vederea "suma λ"), invalidată de orice reconstrucție a grilei.

Ce **nu** facem: acumularea a K frecvențe într-o singură rulare cu sursă monotonală - măsurat:
bins-urile DFT vecine citesc 38% din amplitudinea tonului (-8.4 dB), adică scurgere de fereastră DFT, nu fizică.

---

## Schimbarea geometriei în timpul simulării

Mutarea și redimensionarea obiectelor funcționează **fără resetarea câmpurilor**:

- harta completă de material 520×320 costă ~3 s, deci se recalculează doar **dreptunghiul** care acoperă
  conturul vechi și nou (`buildMaterialPatch`), iar solverul schimbă ε/μ în acele celule,
- schimbarea ajunge la solver **o dată, la sfârșitul tragerii**; în timpul tragerii conturul este
  punctat ("fantomă"), pentru că materialul nu este încă schimbat,
- celulele care sunt sau au devenit **conductoare** au câmpurile zero (în PEC câmpurile "îngheață" și
  s-ar elibera ca undă de grilă când metalul pleacă - măsurat ×97 fără această protecție),
- schimbările dielectrice conservă `D` (`E_new = E_old·ε_old/ε_new`), fără salt de câmp,
- obiectele cu ADE și tablourile de meta-atomi cer reconstrucție completă - câmpurile pornesc de la zero și HUD-ul spune asta.

---

## Metrici și detectoare

- **Sondă de câmp**: punct de măsură, traseu în timp + FFT (panoul Metrici).
- **Ecran de observație**: o linie (material = vid), profil |E|², vizibilitatea franjelor, previzualizare.
- **SCS / NTFF**: secțiune eficace de împrăștiere dintr-un contur de câmp îndepărtat; consistența NTFF arată calitatea.
- **Comparație A/B**: două măsurători cu **același contur** → reducere în dB și procent de "invizibilitate".
- **Încălzire**: P̄ = Σ J·E, energie absorbită `E_abs`, creștere de temperatură `C_A = ρ·c_p·t`.

---

## Cum verifici că simulatorul nu minte

- **Fresnel**: pune o placă și măsoară |r|, |t| - compară cu (1-n)/(1+n).
- **Mie**: scenariul "cilindru PEC" - compară SCS cu seria Mie (panoul Metrici).
- **PML**: puls + sondă - fără ecou întors (teste: -96 dB).
- **Dispersie**: aur/argint cu ADE - verifică schimbarea semnului ε(λ) la plasmon.
- **TF/SF**: în afara cutiei câmpul trebuie să fie pur împrăștiat (scurgere ~10⁻⁷).

Teste: `node tests/run.js` → **17/17**.

---

## Validare - numere măsurate

| test | rezultat | așteptat |
|---|---|---|
| Fresnel (n = 1.5) | \|r\| = 0.2, \|t\| = 0.8 | 0.2 / 0.8 |
| CPML (reflexie) | -96 dB | < -60 dB |
| TF/SF (scurgere) | 7·10⁻⁸ | ~0 |
| energie (cavitate PEC) | derivă < 0.1% | fără pierderi |
| Drude (ε = -1.38 + 0.24i) | \|r\| = 0.919 | 0.919 |
| Mie PEC (x = 0.47) | potrivit | seria Mie |
| dielectric n = 2 | 1.0-2.5× Mie | convergență scară |
| mantă A/B | 12.2 λ → 9.6 λ = -1.0 dB | negativ, consistent |
| absorber 1.2λ | \|r\| = 0.163, \|t\| = 0.083 | -15.8 / -21.7 dB |
| "intensitate" medie | 2.4% ondulație | stabil |

Descrieri complete: `docs/VALIDATION.md`; arhitectură: `docs/ARCHITECTURE.md`.

---

## Performanță

| configurație | ms/pas | celule/s |
|---|---|---|
| 520×320 (166 k) | 7.7 | 21 M |
| fără PML | 4.7 | 35 M |
| fără PML/DFT/surse | 4.3 | 39 M |

CPU JS (`Float32Array`, un nucleu, Web Worker). WebGPU ar fi 10-50× mai rapid, dar nu este verificat
în acest mediu - deci nu este implicit și nu este anunțat ca funcțional.

Note: mai puține celule/λ = mai rapid dar mai rău; cu aur `dt` scade (plasmă); prisma BK7 crește
rezoluția (material transparent), deci rulează mai lent.

---

## Structura proiectului

```
index.html              aplicația
css/app.css             stiluri (tokenuri de temă)
js/core/                constante, spectru, parser de expresii, versiune, i18n
js/physics/             solver FDTD, CPML, surse, materiale→grilă, NTFF, optică transformativă
js/materials/           biblioteca de materiale și modele ε(λ)
js/render/              hărți de culoare, grafice, randarea câmpului
js/ui/                  interfață, scene, ajutor contextual, teme, README în ajutor
js/worker/              solver în Web Worker (protocol de mesaje)
tests/                  teste (npm test) + diagnostice
docs/                   ARCHITECTURE.md, VALIDATION.md
assets/icon.svg         pictograma aplicației (unde → prismă → trei componente)
```

---

## În afara domeniului

- **Efecte cuantice** (fotoni individuali, entanglement, which-path), RG, emisie termică, fluctuații de vid.
- **3D** - solverul este 2D (TMz/TEz); polarizarea completă (Jones/Stokes/Poincaré) este analitică.
- **Lumină parțial coerentă** - aproximată printr-un puls de bandă largă sau suma incoerentă a K λ.
- **Neliniaritate** - doar un efect Kerr simplu; materialele sunt în general liniare.
- **WebGPU** - proiectat, neverificat, nefolosit.

Toate limitările sunt și în `docs/ARCHITECTURE.md` și `docs/VALIDATION.md`.
Nu promit "invizibilitate perfectă" sau "fizică completă" - simulatorul arată ce poate calcula
și spune ce nu poate.

---

## Autor și contact

- **Autor:** Łukasz Wyporek
- **E-mail:** [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com)
- **Site:** [lukashp.pl](https://lukashp.pl)
- **Erori și corecturi:** foarte binevenite - scrie la adresa de mai sus sau deschide un PullRequest.
- **Precizare:** proiect de hobby; codul este oferit cu bună-credință, fără garanție de corectitudine fizică sau numerică.

---

## Licență

GNU Affero General Public License v3.0 - vezi [LICENSE](LICENSE).
Poți folosi, modifica și redistribui codul conform AGPL; fără garanție de corectitudine.
Dacă găsești o eroare - scrie la [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com) sau deschide un PullRequest.
