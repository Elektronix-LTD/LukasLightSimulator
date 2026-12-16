# Lukas Light Simulator

**Simulador de ondas electromagnéticas en 2D - ecuaciones de Maxwell completas, FDTD (rejilla de Yee).**
Versión: ver la cabecera de la aplicación (se incrementa con cada commit).

Autor: **Łukasz Wyporek** · contacto: [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com) · sitio: [lukashp.pl](https://lukashp.pl)

Repositorio: [github.com/Elektronix-LTD/LukasLightSimulator](https://github.com/Elektronix-LTD/LukasLightSimulator)

No es ray tracing ni una animación de arcoíris. Se resuelven las ecuaciones de Maxwell en el dominio
del tiempo: propagación, reflexión, refracción, difracción, interferencia, resonancias, dispersión de
materiales y óptica de transformación (capas). El color en pantalla es el campo E/M real.

> El simulador puede contener errores (y los contiene). El repositorio es público - las
> PullRequests y correcciones son muy bienvenidas. Me esforcé por encontrar tantos como pude
> (cientos), pero soy un aficionado a la física, no un analista numérico profesional.

---

## Índice

1. [Qué hace](#qué-hace)
2. [Inicio rápido](#inicio-rápido)
3. [Interfaz](#interfaz)
4. [Atajos de teclado](#atajos-de-teclado)
5. [Modos de visualización](#modos-de-visualizacion)
6. [Por qué |E| y |E|² parpadean](#por-qué-e-y-e2-parpadean)
7. [Materiales](#materiales)
8. [Capas y óptica de transformación](#capas-y-optica-de-transformacion)
9. [Luz multicolor](#luz-multicolor)
10. [Cambiar la geometría durante la simulación](#cambiar-la-geometría-durante-la-simulacion)
11. [Métricas y detectores](#métricas-y-detectores)
12. [Cómo comprobar que el simulador no miente](#como-comprobar-que-el-simulador-no-miente)
13. [Validación - números medidos](#validacion---números-medidos)
14. [Rendimiento](#rendimiento)
15. [Estructura del proyecto](#estructura-del-proyecto)
16. [Fuera de alcance](#fuera-de-alcance)
17. [Autor y contacto](#autor-y-contacto)
18. [Licencia](#licencia)

---

## Qué hace

- **FDTD 2D en tiempo real** (Web Worker, CPU): polarización **TMz** (E ∥ z) y **TEz** (H ∥ z).
- **Rejilla de Yee** con promedio subpíxel de fronteras - sin él, el escalonado genera dispersión falsa.
- **CPML** - atenuación de reflexiones medida: **-96 dB**.
- **TF/SF** - onda plana inyectada analíticamente con la velocidad de fase numérica; fuga **7·10⁻⁸**.
- **Dispersión ADE**: Drude, Drude-Lorentz, Lorentz, Debye (oro, plata, aluminio, agua, plasma).
- **Materiales tensoriales 2×2 + zz** - anisotropía, birrefringencia, ε/μ negativos, ENZ, PEC/PMC.
- **Funciones de material** - expresiones ε(x,y), μ(x,y) con analizador propio.
- **Óptica de transformación**: capa cilíndrica de Pendry y capa alfombra.
- **Luz multicolor** (hasta 10 λ) como K ejecuciones independientes y suma incoherente de intensidades.
- **Métricas de dispersión** (NTFF, SCS), comparación **A/B** de capas, sondas de campo, pantalla de observación, calentamiento del absorbedor.
- **Edición en vivo**: mover y redimensionar objetos mientras la simulación corre, sin reiniciar los campos.

---

## Inicio rápido

1. Inicia un servidor en el directorio del proyecto (los módulos ES no funcionan desde `file://`):

```
python -m http.server 8123
```

2. Abre `http://127.0.0.1:8123/index.html`.
3. **La simulación arranca automáticamente** - verás una onda en movimiento (escena por defecto: doble rendija de Young, 1 paso por fotograma). Espacio o el botón Start pausa/reanuda.
4. Carga otra escena: **icono de carpeta** en la barra izquierda (pasa el cursor) → p. ej. *Prisma* o *Capa de Pendry*.
5. Añade objetos con **`+`** (atajo **A**); el deslizador de velocidad acelera la ejecución.

---

## Interfaz

- **Barra izquierda**: nueva simulación, carpeta de escenas, `+` (añadir objeto), fuente, **Detectores** (sonda de campo + pantalla de observación), **A/B**, información.
- **Icono de paleta** (arriba a la derecha) = 4 temas de interfaz (se recuerda la elección, incl. el vivo "Dziecięca").
- **Icono de globo** = idioma de la interfaz: polaco, inglés, español, rumano, francés, hindi, chino. La elección se recuerda; `tests/debug-i18n.js` exige que cada clave exista en todos los idiomas.
- **Clic en el icono de la app** (ondas → prisma, arriba a la izquierda) = **Nueva simulación**. Si hay cambios sin guardar, se pregunta si *guardar el proyecto y borrar*, *borrar sin guardar* o *cancelar*.
- **Lienzo**: color = magnitud de campo seleccionada; encima: objetos, dimensiones, sondas, pantalla.
- **Panel derecho**: pestañas *Escena*, *Fuente*, *Material*, *Métricas*, *Numérico*.
- **Barra inferior**: Start/Pausa, paso, reset, velocidad, lecturas (paso, t, Δt, λ/celda), exportar PNG, guardar/cargar proyecto.

Al hacer clic en una etiqueta de dimensión del lienzo (**660 nm · 1.20λ**) se abre un editor en línea - puedes escribir `350`, `350 nm`, `1.2λ`, etc.

Si varios objetos se superponen, el clic muestra un menú **"¿Qué objeto seleccionar?"** ordenado de arriba a abajo.

---

## Atajos de teclado

| tecla | acción |
|---|---|
| V | seleccionar / mover |
| H | desplazar vista (o botón central) |
| X / Y | al arrastrar: bloquear un eje |
| espacio | iniciar / pausar |
| . | un paso |
| R | reset a t = 0 |
| F | ajustar vista |
| A | menú de añadir objeto |
| N | nueva simulación vacía |
| P / L | sonda de campo / pantalla de observación |
| Ctrl+D | duplicar objeto |
| Del | borrar objeto |
| F1 | ayuda (este archivo) |
| Esc | cerrar menú |

---

## Modos de visualización

| modo | muestra |
|---|---|
| Ez / Hy / Hx | campo instantáneo (con signo) |
| campo dispersado | total - incidente (lo que hizo el objeto) |
| \|E\| | módulo del campo (pierde el signo) |
| \|E\|² intensidad (promedio del período) | ⟨\|E\|²⟩ - brillo estable, para sombras e interferencia |
| \|E\|² instantánea | E² crudo, parpadea a 2ω (física, no un error) |
| \|S\| | módulo de Poynting (aproximación) |
| densidad de energía | u = ½(εE² + μH²) |
| ε_r / μ_r | mapa de material |
| \|E\| (DFT) | amplitud del fasor en régimen estacionario (sin parpadeo) |
| fase (DFT) | mapa de fase (relativo, pendiente exacta) |
| suma λ | resultado multicolor (K ejecuciones) |

Escala: **lineal** o **dB** (0 dB = máximo, -20 dB = 10× más débil). Usa dB para evaluar una capa.

---

## Por qué |E| y |E|² parpadean

Una onda monocromática es `E(t) = A·cos(ωt)`; el módulo y el cuadrado pierden el signo:

| magnitud | fórmula | comportamiento |
|---|---|---|
| Ez | A·cos(ωt) | con signo - parece una onda, tranquilo |
| \|E\| | A·\|cos(ωt)\| | cero **2× por período**, brillo pulsa 0 → A |
| \|E\|² | A²·cos²(ωt) = (A²/2)(1 + cos 2ωt) | pulsa a **2ω**, 0 → A² |

En una onda viajera los nodos se mueven, así que **todo el campo parpadea a 2ω** - también donde la onda
solo pasa. Es una identidad trigonométrica, no reflexión ni un error del solver.

Tres formas de obtener una imagen estable: **\|E\|² intensidad (promedio del período)** (2.4% de rizado),
**\|E\| (DFT)** (amplitud de fasor) o **pausa** en una fase elegida.

---

## Materiales

Biblioteca (`js/materials/library.js`): vacío, aire, agua (óptica y Debye), BK7, SiO₂, PMMA, Al₂O₃,
Si₃N₄, Si, GaAs, InP, Au, Ag, Al, Cu (Rakic 1998), ITO, ENZ, μ<0, PEC, PMC y un **absorbedor perfecto**
(físicamente irrealizable, ver abajo).

- ε y μ son **tensores 2×2 + zz** - posibles anisotropía y birrefringencia.
- **Funciones de material**: expresiones arbitrarias, variables `x, y, z, w, h, d, lambda, f, t`.
- **Dispersión ADE** (Drude/Lorentz/Debye): exacta en el tiempo, requiere paso menor
  (`dt·ω_p ≲ 0.4`); el HUD avisa cuando `dt` se reduce.
- **PEC/PMC**: ε = -10⁸, μ = 10⁸ (PEC) - límite del conductor ideal.
- **Absorbedor perfecto**: σ_e = σ_m (Z = 1) con rampa de σ - no refleja y decae exponencialmente.
  No existe en la realidad (requiere conductividad magnética); numéricamente actúa como una PML en una celda.

---

## Capas y óptica de transformación

- **Capa cilíndrica (Pendry 2006)** - mapeo `r' = R1 + r(R2-R1)/R2`:
  ε_r = μ_r = (r-R1)/r, ε_φ = μ_φ = r/(r-R1), ε_z = μ_z = (R2/(R2-R1))²(r-R1)/r.
- **Capa alfombra** - tensor del jacobiano `ε = μ = J Jᵀ / det J`.

Física que no ocultamos:

- la capa ideal es **singular** en `r = R1` (ε_r → 0, ε_φ → ∞); sin regularización el esquema
  explota, por eso el código limita el rango (ε_r ≥ 0.2, ε_φ ≤ 6) - esto estropea el ajuste,
- una capa pasiva es de **banda estrecha** (causalidad, Kramers-Kronig),
- el resultado medido en este solver es **-1.0 dB** de reducción de dispersión (no "invisibilidad"),
  un resultado negativo honesto documentado en `docs/VALIDATION.md`.

---

## Luz multicolor

**Modo K ejecuciones** (hasta 10 λ): cada longitud de onda se simula **por separado** (rejilla propia
`dx = λ/N`, estado estacionario propio, mapa de amplitud DFT propio) y luego se combina **incoherentemente**:

```
⟨I⟩ = Σ w_k ⟨|E_k|²⟩,   Σ w_k = 1
```

- los pesos vienen del **preset espectral** (sol, lámpara fluorescente, LED, láseres),
- ventaja: correcto también para materiales dependientes de λ (oro, capas tensoriales),
- coste: **K× tiempo** (2 λ en Young ≈ 68 s; 10 λ ≈ 6 min), con progreso y botón Stop,
- el resultado es un **mapa estático** (vista "suma λ"), invalidado por cualquier reconstrucción de la rejilla.

Lo que **no** hacemos: acumular K frecuencias en una sola ejecución con fuente monotono - medido:
los bins DFT vecinos leen 38% de la amplitud del tono (-8.4 dB), es fuga de ventana DFT, no física.

---

## Cambiar la geometría durante la simulación

Mover y redimensionar objetos funciona **sin reiniciar los campos**:

- el mapa de material completo de 520×320 cuesta ~3 s, así que solo se recalcula el **rectángulo**
  que cubre el contorno antiguo y el nuevo (`buildMaterialPatch`), y el solver cambia ε/μ en esas celdas,
- el cambio llega al solver **una vez, al terminar el arrastre**; mientras arrastras el contorno es
  discontinuo ("fantasma"), porque el material aún no cambió,
- las celdas que son o pasaron a ser **conductoras** tienen los campos a cero (en PEC los campos se
  "congelan" y se liberarían como onda de rejilla al irse el metal - medido ×97 sin esta protección),
- los cambios dieléctricos conservan `D` (`E_new = E_old·ε_old/ε_new`), sin salto de campo,
- objetos con ADE y arrays de metaátomos requieren reconstrucción completa - los campos parten de cero y el HUD lo dice.

---

## Métricas y detectores

- **Sonda de campo**: punto de medida, traza temporal + FFT (panel Métricas).
- **Pantalla de observación**: una línea (material = vacío), perfil |E|², visibilidad de franjas, vista previa.
- **SCS / NTFF**: sección eficaz de dispersión desde un contorno de campo lejano; la consistencia NTFF indica la calidad.
- **Comparación A/B**: dos medidas con **el mismo contorno** → reducción en dB y porcentaje de "invisibilidad".
- **Calentamiento**: P̄ = Σ J·E, energía absorbida `E_abs`, aumento de temperatura `C_A = ρ·c_p·t`.

---

## Cómo comprobar que el simulador no miente

- **Fresnel**: coloca una lámina y mide |r|, |t| - compara con (1-n)/(1+n).
- **Mie**: escenario "cilindro PEC" - compara SCS con la serie de Mie (panel Métricas).
- **PML**: pulso + sonda - sin eco de retorno (tests: -96 dB).
- **Dispersión**: oro/plata con ADE - comprueba que ε(λ) cambia de signo en el plasmón.
- **TF/SF**: fuera de la caja el campo debe ser puramente dispersado (fuga ~10⁻⁷).

Tests: `node tests/run.js` → **17/17**.

---

## Validación - números medidos

| prueba | resultado | esperado |
|---|---|---|
| Fresnel (n = 1.5) | \|r\| = 0.2, \|t\| = 0.8 | 0.2 / 0.8 |
| CPML (reflexión) | -96 dB | < -60 dB |
| TF/SF (fuga) | 7·10⁻⁸ | ~0 |
| energía (cavidad PEC) | deriva < 0.1% | sin pérdidas |
| Drude (ε = -1.38 + 0.24i) | \|r\| = 0.919 | 0.919 |
| Mie PEC (x = 0.47) | coincide | serie de Mie |
| dieléctrico n = 2 | 1.0-2.5× Mie | convergencia escalonada |
| capa A/B | 12.2 λ → 9.6 λ = -1.0 dB | negativo, consistente |
| absorbedor 1.2λ | \|r\| = 0.163, \|t\| = 0.083 | -15.8 / -21.7 dB |
| "intensidad" promedio | 2.4% de rizado | estable |

Descripciones completas: `docs/VALIDATION.md`; arquitectura: `docs/ARCHITECTURE.md`.

---

## Rendimiento

| configuración | ms/paso | celdas/s |
|---|---|---|
| 520×320 (166 k) | 7.7 | 21 M |
| sin PML | 4.7 | 35 M |
| sin PML/DFT/fuentes | 4.3 | 39 M |

CPU JS (`Float32Array`, un núcleo, Web Worker). WebGPU sería 10-50× más rápido, pero no está verificado
en este entorno - por eso no es el predeterminado ni se anuncia como funcional.

Notas: menos celdas/λ = más rápido pero peor; con oro `dt` baja (plasma); un prisma BK7 sube la resolución
(material transparente), así que va más lento.

---

## Estructura del proyecto

```
index.html              aplicación
css/app.css             estilos (tokens de tema)
js/core/                constantes, espectro, parser de expresiones, versión, i18n
js/physics/             solver FDTD, CPML, fuentes, materiales→rejilla, NTFF, óptica de transformación
js/materials/           biblioteca de materiales y modelos ε(λ)
js/render/              mapas de color, gráficos, render del campo
js/ui/                  interfaz, escenas, ayuda contextual, temas, README en la ayuda
js/worker/              solver en Web Worker (protocolo de mensajes)
tests/                  tests (npm test) + diagnósticos
docs/                   ARCHITECTURE.md, VALIDATION.md
assets/icon.svg         icono de la app (ondas → prisma → tres componentes)
```

---

## Fuera de alcance

- **Efectos cuánticos** (fotones individuales, entrelazamiento, which-path), RG, emisión térmica, fluctuaciones de vacío.
- **3D** - el solver es 2D (TMz/TEz); la polarización completa (Jones/Stokes/Poincaré) se muestra analíticamente.
- **Luz parcialmente coherente** - aproximada por un pulso de banda ancha o una suma incoherente de K λ.
- **No linealidad** - solo un efecto Kerr simple; en general los materiales son lineales.
- **WebGPU** - diseñado, no verificado, sin usar.

Todas las limitaciones están también en `docs/ARCHITECTURE.md` y `docs/VALIDATION.md`.
No prometo "invisibilidad perfecta" ni "física completa" - el simulador muestra lo que puede calcular
y dice lo que no puede.

---

## Autor y contacto

- **Autor:** Łukasz Wyporek
- **Correo:** [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com)
- **Sitio:** [lukashp.pl](https://lukashp.pl)
- **Errores y correcciones:** muy bienvenidos - escribe al correo o abre una PullRequest en el repositorio público.
- **Aviso:** proyecto de aficionado; código compartido de buena fe, sin garantía de corrección física ni numérica.

---

## Licencia

GNU Affero General Public License v3.0 - ver [LICENSE](LICENSE).
Puedes usar, modificar y redistribuir el código bajo los términos de la AGPL; sin garantía de corrección.
Si encuentras un error - escribe a [lukas.home.page@gmail.com](mailto:lukas.home.page@gmail.com) o abre una PullRequest.
