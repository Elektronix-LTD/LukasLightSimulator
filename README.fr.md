# Lukas Light Simulator

**Simulateur d'ondes électromagnétiques 2D - équations de Maxwell complètes, FDTD (grille de Yee).**
Version : voir l'en-tête de l'application (incrémentée à chaque commit).

Auteur : **Łukasz Wyporek** · contact : [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com) · site : [lukashp.pl](https://lukashp.pl)

Dépôt: [github.com/Elektronix-LTD/LukasLightSimulator](https://github.com/Elektronix-LTD/LukasLightSimulator)

Ce n'est pas du ray tracing ni une animation arc-en-ciel. Les équations de Maxwell sont résolues dans
le domaine temporel : propagation, réflexion, réfraction, diffraction, interférence, résonances,
dispersion des matériaux et optique de transformation (capes). La couleur à l'écran est le champ E/M réel.

> Le simulateur peut contenir des erreurs (et il en contient). Le dépôt est public - les PullRequests
> et corrections sont les bienvenus. J'ai fait de mon mieux pour en corriger beaucoup (des centaines),
> mais je suis un passionné de physique, pas un numéricien professionnel.

---

## Sommaire

1. [Ce qu'il fait](#ce-quil-fait)
2. [Démarrage rapide](#démarrage-rapide)
3. [Interface](#interface)
4. [Raccourcis clavier](#raccourcis-clavier)
5. [Modes d'affichage](#modes-daffichage)
6. [Pourquoi |E| et |E|² clignotent](#pourquoi-e-et-e2-clignotent)
7. [Matériaux](#matériaux)
8. [Capes et optique de transformation](#capes-et-optique-de-transformation)
9. [Lumière multicolore](#lumière-multicolore)
10. [Modifier la géométrie pendant la simulation](#modifier-la-géométrie-pendant-la-simulation)
11. [Mesures et détecteurs](#mesures-et-détecteurs)
12. [Vérifier que le simulateur ne ment pas](#vérifier-que-le-simulateur-ne-ment-pas)
13. [Validation - chiffres mesurés](#validation---chiffres-mesurés)
14. [Performances](#performances)
15. [Structure du projet](#structure-du-projet)
16. [Hors périmètre](#hors-périmètre)
17. [Auteur et contact](#auteur-et-contact)
18. [Licence](#licence)

---

## Ce qu'il fait

- **FDTD 2D en temps réel** (Web Worker, CPU) : polarisation **TMz** (E ∥ z) et **TEz** (H ∥ z).
- **Grille de Yee** avec moyennage subpixellique des frontières - sans lui, l'escalier crée une diffusion fausse.
- **CPML** - atténuation des réflexions mesurée : **-96 dB**.
- **TF/SF** - onde plane injectée analytiquement avec la vitesse de phase numérique ; fuite **7·10⁻⁸**.
- **Dispersion ADE** : Drude, Drude-Lorentz, Lorentz, Debye (or, argent, aluminium, eau, plasma).
- **Matériaux tensoriels 2×2 + zz** - anisotropie, biréfringence, ε/μ négatifs, ENZ, PEC/PMC.
- **Fonctions de matériau** - expressions ε(x,y), μ(x,y) avec analyseur maison.
- **Optique de transformation** : cape cylindrique de Pendry et cape tapis.
- **Lumière multicolore** (jusqu'à 10 λ) en K exécutions indépendantes et somme incohérente.
- **Mesures de diffusion** (NTFF, SCS), comparaison **A/B** de capes, sondes de champ, écran d'observation, échauffement de l'absorbeur.
- **Édition en direct** : déplacer et redimensionner des objets pendant la simulation, sans réinitialiser les champs.

---

## Démarrage rapide

1. Lancez un serveur dans le dossier du projet (les modules ES ne marchent pas depuis `file://`) :

```
python -m http.server 8123
```

2. Ouvrez `http://127.0.0.1:8123/index.html`.
3. **La simulation démarre automatiquement** - une onde défile immédiatement (scène par défaut : fentes de Young, 1 pas par image). Espace ou Start met en pause/reprend.
4. Chargez une autre scène : **icône dossier** dans la barre de gauche (survolez) → p. ex. *Prisme* ou *Cape de Pendry*.
5. Ajoutez des objets avec **`+`** (raccourci **A**) ; le curseur de vitesse accélère.

---

## Interface

- **Barre de gauche** : nouvelle simulation, dossier de scènes, `+` (ajouter un objet), source, **Détecteurs** (sonde + écran), **A/B**, informations.
- **Icône palette** (en haut à droite) = 4 thèmes d'interface (choix mémorisé, dont le vif " Dziecięca ").
- **Icône globe** = langue de l'interface : polonais, anglais, espagnol, roumain, français, hindi, chinois. Le choix est mémorisé ; `tests/debug-i18n.js` exige que chaque clé existe dans toutes les langues.
- **Clic sur l'icône de l'app** (ondes → prisme, en haut à gauche) = **Nouvelle simulation**. Si des changements ne sont pas enregistrés, on vous demande d'*enregistrer et effacer*, *effacer sans enregistrer* ou *annuler*.
- **Canvas** : couleur = grandeur de champ choisie ; au-dessus : objets, dimensions, sondes, écran.
- **Panneau droit** : onglets *Scène*, *Source*, *Matériau*, *Mesures*, *Numérique*.
- **Barre du bas** : Start/Pause, pas, reset, vitesse, lectures (pas, t, Δt, λ/cellule), export PNG, enregistrement/chargement de projet.

Cliquer sur une étiquette de dimension (**660 nm · 1.20λ**) ouvre un éditeur en ligne - on peut taper `350`, `350 nm`, `1.2λ`, etc.

Quand plusieurs objets se superposent, le clic affiche un menu **" Quel objet sélectionner ? "**, du plus haut au plus bas.

---

## Raccourcis clavier

| touche | action |
|---|---|
| V | sélectionner / déplacer |
| H | déplacer la vue (ou bouton du milieu) |
| X / Y | en glissant : verrouiller un axe |
| espace | démarrer / pause |
| . | un pas |
| R | retour à t = 0 |
| F | ajuster la vue |
| A | menu d'ajout d'objet |
| N | nouvelle simulation vide |
| P / L | sonde de champ / écran d'observation |
| Ctrl+D | dupliquer l'objet |
| Del | supprimer l'objet |
| F1 | aide (ce fichier) |
| Esc | fermer le menu |

---

## Modes d'affichage

| mode | affiche |
|---|---|
| Ez / Hy / Hx | champ instantané (signé) |
| champ diffusé | total - incident (ce que l'objet a fait) |
| \|E\| | module du champ (perd le signe) |
| \|E\|² intensité (moyenne sur la période) | ⟨\|E\|²⟩ - luminosité stable, pour ombres et interférences |
| \|E\|² instantané | E² brut, clignote à 2ω (physique, pas un bug) |
| \|S\| | module de Poynting (approximation) |
| densité d'énergie | u = ½(εE² + μH²) |
| ε_r / μ_r | carte du matériau |
| \|E\| (DFT) | amplitude du phaseur en régime établi (sans clignotement) |
| phase (DFT) | carte de phase (relative, pente exacte) |
| somme λ | résultat multicolore (K exécutions) |

Échelle : **linéaire** ou **dB** (0 dB = maximum, -20 dB = 10× plus faible). Utilisez dB pour juger une cape.

---

## Pourquoi |E| et |E|² clignotent

Une onde monochromatique est `E(t) = A·cos(ωt)` ; le module et le carré perdent le signe :

| grandeur | formule | comportement |
|---|---|---|
| Ez | A·cos(ωt) | signé - ressemble à une onde, calme |
| \|E\| | A·\|cos(ωt)\| | zéro **2× par période**, luminosité 0 → A |
| \|E\|² | A²·cos²(ωt) = (A²/2)(1 + cos 2ωt) | pulse à **2ω**, 0 → A² |

Dans une onde progressive les nœuds bougent, donc **tout le champ clignote à 2ω** - même là où l'onde
ne fait que passer. C'est une identité trigonométrique, pas une réflexion ni un bug du solveur.

Trois moyens d'obtenir une image stable : **\|E\|² intensité (moyenne)** (2,4 % d'ondulation),
**\|E\| (DFT)** (amplitude du phaseur) ou **pause** sur une phase choisie.

---

## Matériaux

Bibliothèque (`js/materials/library.js`) : vide, air, eau (optique et Debye), BK7, SiO₂, PMMA, Al₂O₃,
Si₃N₄, Si, GaAs, InP, Au, Ag, Al, Cu (Rakic 1998), ITO, ENZ, μ<0, PEC, PMC et un **absorbeur parfait**
(physiquement irréalisable, voir ci-dessous).

- ε et μ sont des **tenseurs 2×2 + zz** - anisotropie et biréfringence possibles.
- **Fonctions de matériau** : expressions arbitraires, variables `x, y, z, w, h, d, lambda, f, t`.
- **Dispersion ADE** (Drude/Lorentz/Debye) : exacte en temps, mais exige un pas plus petit
  (`dt·ω_p ≲ 0,4`) ; le HUD signale la réduction de `dt`.
- **PEC/PMC** : ε = -10⁸, μ = 10⁸ (PEC) - limite du conducteur idéal.
- **Absorbeur parfait** : σ_e = σ_m (Z = 1) avec rampe de σ - ne réfléchit rien et décroît exponentiellement.
  Il n'existe pas en réalité (conductivité magnétique) ; numériquement il agit comme une PML d'une cellule.

---

## Capes et optique de transformation

- **Cape cylindrique (Pendry 2006)** - mapping `r' = R1 + r(R2-R1)/R2` :
  ε_r = μ_r = (r-R1)/r, ε_φ = μ_φ = r/(r-R1), ε_z = μ_z = (R2/(R2-R1))²(r-R1)/r.
- **Cape tapis** - tenseur du jacobien `ε = μ = J Jᵀ / det J`.

Physique que nous ne cachons pas :

- la cape idéale est **singulière** en `r = R1` (ε_r → 0, ε_φ → ∞) ; sans régularisation le schéma
  explose, donc le code borne (ε_r ≥ 0,2, ε_φ ≤ 6) - cela dégrade l'adaptation,
- une cape passive est **à bande étroite** (causalité, Kramers-Kronig),
- le résultat mesuré sur ce solveur est **-1,0 dB** de réduction (pas " d'invisibilité "),
  un résultat négatif honnête documenté dans `docs/VALIDATION.md`.

---

## Lumière multicolore

**Mode K exécutions** (jusqu'à 10 λ) : chaque longueur d'onde est simulée **séparément** (grille propre
`dx = λ/N`, régime établi propre, carte d'amplitude DFT propre), puis combinée **incohéremment** :

```
⟨I⟩ = Σ w_k ⟨|E_k|²⟩,   Σ w_k = 1
```

- les poids viennent du **préréglage spectral** (soleil, fluorescent, LED, lasers),
- avantage : correct aussi pour les matériaux dépendant de λ (or, capes tensorielles),
- coût : **K× le temps** (2 λ sur Young ≈ 68 s ; 10 λ ≈ 6 min), avec progression et bouton Stop,
- le résultat est une **carte statique** (vue " somme λ "), invalidée par toute reconstruction de la grille.

Ce que nous **ne** faisons pas : accumuler K fréquences en une seule exécution avec une source monotone -
mesuré : les bins DFT voisins lisent 38 % de l'amplitude du ton (-8,4 dB), c'est une fuite de fenêtre DFT.

---

## Modifier la géométrie pendant la simulation

Le déplacement et le redimensionnement fonctionnent **sans réinitialiser les champs** :

- la carte complète 520×320 coûte ~3 s, donc seul le **rectangle** couvrant l'ancien et le nouveau
  contour est recalculé (`buildMaterialPatch`), et le solveur échange ε/μ dans ces cellules,
- le changement arrive au solveur **une seule fois, en fin de glissement** ; pendant le glissement le
  contour est pointillé (" fantôme "), car le matériau n'a pas encore changé,
- les cellules **conductrices** ont leurs champs mis à zéro (dans un PEC les champs " gèlent " et se
  libéreraient en onde de grille quand le métal part - mesuré ×97 sans cette protection),
- les changements diélectriques conservent `D` (`E_new = E_old·ε_old/ε_new`), sans saut de champ,
- les objets ADE et les réseaux de méta-atomes exigent une reconstruction complète - les champs repartent de zéro et le HUD le dit.

---

## Mesures et détecteurs

- **Sonde de champ** : point de mesure, trace temporelle + FFT (panneau Mesures).
- **Écran d'observation** : une ligne (matériau = vide), profil |E|², visibilité des franges, aperçu.
- **SCS / NTFF** : section efficace de diffusion depuis un contour de champ lointain ; la cohérence NTFF indique la qualité.
- **Comparaison A/B** : deux mesures avec **le même contour** → réduction en dB et pourcentage d'" invisibilité ".
- **Échauffement** : P̄ = Σ J·E, énergie absorbée `E_abs`, élévation de température `C_A = ρ·c_p·t`.

---

## Vérifier que le simulateur ne ment pas

- **Fresnel** : posez une lame et mesurez |r|, |t| - comparez à (1-n)/(1+n).
- **Mie** : scénario " cylindre PEC " - comparez le SCS à la série de Mie (panneau Mesures).
- **PML** : impulsion + sonde - pas d'écho de retour (tests : -96 dB).
- **Dispersion** : or/argent en ADE - vérifiez que ε(λ) change de signe au plasmon.
- **TF/SF** : hors de la boîte, le champ doit être purement diffusé (fuite ~10⁻⁷).

Tests : `node tests/run.js` → **17/17**.

---

## Validation - chiffres mesurés

| test | résultat | attendu |
|---|---|---|
| Fresnel (n = 1,5) | \|r\| = 0,2, \|t\| = 0,8 | 0,2 / 0,8 |
| CPML (réflexion) | -96 dB | < -60 dB |
| TF/SF (fuite) | 7·10⁻⁸ | ~0 |
| énergie (cavité PEC) | dérive < 0,1 % | sans pertes |
| Drude (ε = -1,38 + 0,24i) | \|r\| = 0,919 | 0,919 |
| Mie PEC (x = 0,47) | conforme | série de Mie |
| diélectrique n = 2 | 1,0-2,5× Mie | convergence en escalier |
| cape A/B | 12,2 λ → 9,6 λ = -1,0 dB | négatif, cohérent |
| absorbeur 1,2λ | \|r\| = 0,163, \|t\| = 0,083 | -15,8 / -21,7 dB |
| " intensité " moyenne | 2,4 % d'ondulation | stable |

Descriptions complètes : `docs/VALIDATION.md` ; architecture : `docs/ARCHITECTURE.md`.

---

## Performances

| configuration | ms/pas | cellules/s |
|---|---|---|
| 520×320 (166 k) | 7,7 | 21 M |
| sans PML | 4,7 | 35 M |
| sans PML/DFT/sources | 4,3 | 39 M |

CPU JS (`Float32Array`, un cœur, Web Worker). WebGPU serait 10-50× plus rapide, mais n'est pas vérifié
dans cet environnement - ce n'est donc ni le défaut ni annoncé comme fonctionnel.

Notes : moins de cellules/λ = plus rapide mais moins bon ; avec l'or `dt` baisse (plasma) ; un prisme BK7
augmente la résolution (matériau transparent), donc il est plus lent.

---

## Structure du projet

```
index.html              application
css/app.css             styles (tokens de thème)
js/core/                constantes, spectre, analyseur d'expressions, version, i18n
js/physics/             solveur FDTD, CPML, sources, matériaux→grille, NTFF, optique de transformation
js/materials/           bibliothèque de matériaux et modèles ε(λ)
js/render/              palettes, graphiques, rendu du champ
js/ui/                  interface, scènes, aide contextuelle, thèmes, README dans l'aide
js/worker/              solveur en Web Worker (protocole de messages)
tests/                  tests (npm test) + diagnostics
docs/                   ARCHITECTURE.md, VALIDATION.md
assets/icon.svg         icône de l'app (ondes → prisme → trois composantes)
```

---

## Hors périmètre

- **Effets quantiques** (photons uniques, intrication, which-path), RG, émission thermique, fluctuations du vide.
- **3D** - le solveur est 2D (TMz/TEz) ; la polarisation complète (Jones/Stokes/Poincaré) est analytique.
- **Lumière partiellement cohérente** - approchée par une impulsion large bande ou une somme incohérente de K λ.
- **Non-linéarité** - seulement un effet Kerr simple ; sinon les matériaux sont linéaires.
- **WebGPU** - conçu, non vérifié, non utilisé.

Toutes les limites sont aussi dans `docs/ARCHITECTURE.md` et `docs/VALIDATION.md`.
Je ne promets pas " l'invisibilité parfaite " ni " toute la physique " - le simulateur montre ce qu'il
peut calculer et dit ce qu'il ne peut pas.

---

## Auteur et contact

- **Auteur :** Łukasz Wyporek
- **E-mail :** [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com)
- **Site :** [lukashp.pl](https://lukashp.pl)
- **Erreurs et corrections :** bienvenues - écrivez à l'adresse ci-dessus ou ouvrez une PullRequest.
- **Avertissement :** projet amateur ; code partagé de bonne foi, sans garantie de justesse physique ou numérique.

---

## Licence

GNU Affero General Public License v3.0 - voir [LICENSE](LICENSE).
Vous pouvez utiliser, modifier et redistribuer le code selon les termes de l'AGPL ; sans garantie de justesse.
Si vous trouvez un bug - écrivez à [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com) ou ouvrez une PullRequest.
