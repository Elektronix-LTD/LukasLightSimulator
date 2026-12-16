/**
 * themes.js — szaty graficzne GUI. Jedno miejsce na kolory:
 *  - css: wartości zmiennych CSS (--bg, --panel, --accent, ...),
 *  - canvas: kolory rysowane na płótnie (obiekty, sondy, ekran, siatka).
 *
 * Zmiana szaty ustawia zmienne na <html> (inline), więc CSS od razu się przemalowuje,
 * a rysowanie na canvasie korzysta z gotowych, stałych kolorów (bez color-mix).
 */

export const THEMES = {
  graphite: {
    label: 'Ciepły grafit (domyślny)',
    hint: 'grafit + pomarańcz, niebieskie elementy informacyjne',
    swatch: ['#141414', '#ff5a1a', '#65a5d1'],
    css: {
      '--bg': '#141414', '--panel': '#1c1c1c', '--panel2': '#242424', '--panelDeep': '#1d1d1d',
      '--topbar1': '#1f1f1f', '--input': '#1a1a1a',
      '--border': '#353535', '--border2': '#4a4a4a', '--hover': '#333333',
      '--logoBorder': '#303030', '--logoHover': '#2a1a12',
      '--stage': '#161616', '--stageDark': '#0f0f0f', '--grid': '#2e2e2e',
      '--text': '#f2eae5', '--dim': '#a89c95', '--dim2': '#93867f',
      '--accent': '#ff5a1a', '--accent2': '#ff9000', '--accentSoft': '#ffc9a8',
      '--accentLight': '#ffb27a', '--accentPale': '#ffd9bd',
      '--warnText': '#ffc273', '--warnBg': '#2a2013', '--warnBorder': '#5a3d14', '--warnBorder2': '#5a3a1a',
      '--danger': '#ff3500', '--dangerText': '#ff9e8f', '--dangerBg': '#2a1410', '--errBorder': '#5c1a14',
      '--ok': '#36d88e', '--okBorder': '#14523a',
      '--info': '#65a5d1', '--infoText': '#9ccbe6', '--infoBg': '#14202a',
      '--infoBorder': '#2f4a5f', '--infoHover': '#1b2c39',
      '--btnBg': '#3a231a', '--btnBorder': '#8a3d1c', '--btnHover': '#4a2a1c',
      '--playBg': '#3a2115', '--selBg': '#2f2118',
      '--tagBg': '#3a2d1d', '--tagText': '#ffd0b0',
      '--pulse': '#e64848', '--pulseDark': '#3a1912',
      '--mdText': '#d8cfc9', '--mdText2': '#d0c4ba', '--mdText3': '#d9d0ca', '--mdTitle': '#f7efe9',
      '--mdDim': '#c9bdb5', '--mdExample': '#f4c58f', '--mdHint': '#857870', '--mdMore': '#c0b2a9',
      '--mdCode': '#f0d7c8', '--mdLinkHover': '#ffb99b', '--mdTocDim': '#9e8f86',
    },
    canvas: {
      accent: '#ff5a1a', accent2: '#ff9000', accentSoft: '#ffc9a8', accentLight: '#ffb27a',
      text: '#f2eae5', dim: '#a89c95', dim2: '#8d7f76', info: '#65a5d1', infoText: '#9ccbe6',
      ok: '#36d88e', danger: '#ff3500', grid: '#2e2e2e', border: '#353535', border2: '#4a4a4a',
      stage: '#161616',
    },
  },

  classic: {
    label: 'Klasyczny (cyan / granat)',
    hint: 'pierwotna szata: granat + cyan, złote akcenty',
    swatch: ['#0a0e16', '#4cc9f0', '#f7b32b'],
    css: {
      '--bg': '#0a0e16', '--panel': '#0f1521', '--panel2': '#131b2a', '--panelDeep': '#101a27',
      '--topbar1': '#101726', '--input': '#0b111c',
      '--border': '#1e2a3d', '--border2': '#2a3a52', '--hover': '#182236',
      '--logoBorder': '#2a3f58', '--logoHover': '#17334a',
      '--stage': '#080d15', '--stageDark': '#05080d', '--grid': '#1d2c40',
      '--text': '#dbe6f5', '--dim': '#8296b0', '--dim2': '#6f87a3',
      '--accent': '#4cc9f0', '--accent2': '#f7b32b', '--accentSoft': '#9fe8ff',
      '--accentLight': '#6fd0f0', '--accentPale': '#bfefff',
      '--warnText': '#ffd479', '--warnBg': '#1a1206', '--warnBorder': '#4a3d1d', '--warnBorder2': '#5c3a1f',
      '--danger': '#ff5d73', '--dangerText': '#ff9aab', '--dangerBg': '#1c0b10', '--errBorder': '#5c1f2c',
      '--ok': '#3ddc97', '--okBorder': '#1d4a3a',
      '--info': '#4cc9f0', '--infoText': '#9dc4e6', '--infoBg': '#0b1622',
      '--infoBorder': '#1e3348', '--infoHover': '#17334a',
      '--btnBg': '#13263a', '--btnBorder': '#274b6b', '--btnHover': '#17334a',
      '--playBg': '#12303f', '--selBg': '#10202e',
      '--tagBg': '#1b2a3e', '--tagText': '#9dc4e6',
      '--pulse': '#e64848', '--pulseDark': '#3a1620',
      '--mdText': '#dbe6f5', '--mdText2': '#c4d3e6', '--mdText3': '#dbe6f5', '--mdTitle': '#9fe8ff',
      '--mdDim': '#c4d3e6', '--mdExample': '#f7d08a', '--mdHint': '#5f7793', '--mdMore': '#b9cbe0',
      '--mdCode': '#dbe6f5', '--mdLinkHover': '#bfefff', '--mdTocDim': '#6f87a3',
    },
    canvas: {
      accent: '#4cc9f0', accent2: '#f7b32b', accentSoft: '#9fe8ff', accentLight: '#6fd0f0',
      text: '#dbe6f5', dim: '#8296b0', dim2: '#6f87a3', info: '#4cc9f0', infoText: '#9dc4e6',
      ok: '#3ddc97', danger: '#ff5d73', grid: '#1d2c40', border: '#1e2a3d', border2: '#2a3a52',
      stage: '#080d15',
    },
  },

  palette: {
    label: 'Paleta CSD3 (pomarańcz / stal)',
    hint: 'tylko kolory z palety: FF4500, FF9000, 0A64A4, 00B060',
    swatch: ['#03406a', '#ff4500', '#ffc273'],
    // powierzchnie: ciemne odcienie barw z palety (color-mix), akcenty 1:1
    css: {
      '--bg': 'color-mix(in srgb, #03406A 30%, #000)',
      '--panel': 'color-mix(in srgb, #24577B 32%, #000)',
      '--panel2': 'color-mix(in srgb, #0A64A4 34%, #000)',
      '--panelDeep': 'color-mix(in srgb, #24577B 40%, #000)',
      '--topbar1': 'color-mix(in srgb, #24577B 42%, #000)',
      '--input': 'color-mix(in srgb, #03406A 45%, #000)',
      '--border': 'color-mix(in srgb, #24577B 70%, #000)', '--border2': '#24577B',
      '--hover': 'color-mix(in srgb, #3E94D1 32%, #000)',
      '--logoBorder': '#24577B', '--logoHover': 'color-mix(in srgb, #A62D00 55%, #000)',
      '--stage': 'color-mix(in srgb, #03406A 22%, #000)',
      '--stageDark': 'color-mix(in srgb, #03406A 14%, #000)',
      '--grid': 'color-mix(in srgb, #24577B 50%, #000)',
      '--text': '#FFC273', '--dim': '#65A5D1', '--dim2': '#BF8130',
      '--accent': '#FF4500', '--accent2': '#FF9000', '--accentSoft': '#FF9973',
      '--accentLight': '#FF7340', '--accentPale': '#FFAC40',
      '--warnText': '#FFC273', '--warnBg': 'color-mix(in srgb, #A65E00 32%, #000)',
      '--warnBorder': '#A65E00', '--warnBorder2': '#BF8130',
      '--danger': '#FF4500', '--dangerText': '#FF9973',
      '--dangerBg': 'color-mix(in srgb, #A62D00 28%, #000)', '--errBorder': '#A62D00',
      '--ok': '#36D88E', '--okBorder': '#00733E',
      '--info': '#3E94D1', '--infoText': '#65A5D1',
      '--infoBg': 'color-mix(in srgb, #03406A 55%, #000)',
      '--infoBorder': '#24577B', '--infoHover': 'color-mix(in srgb, #0A64A4 48%, #000)',
      '--btnBg': 'color-mix(in srgb, #A62D00 35%, #000)', '--btnBorder': '#A62D00',
      '--btnHover': 'color-mix(in srgb, #A62D00 55%, #000)',
      '--playBg': 'color-mix(in srgb, #A62D00 30%, #000)',
      '--selBg': 'color-mix(in srgb, #A62D00 25%, #000)',
      '--tagBg': 'color-mix(in srgb, #A65E00 30%, #000)', '--tagText': '#FFC273',
      '--pulse': '#FF4500', '--pulseDark': 'color-mix(in srgb, #A62D00 45%, #000)',
      '--mdText': '#FFC273', '--mdText2': '#FFAC40', '--mdText3': '#FFC273', '--mdTitle': '#FFAC40',
      '--mdDim': '#FFC273', '--mdExample': '#FFAC40', '--mdHint': '#BF8130', '--mdMore': '#FFC273',
      '--mdCode': '#FFAC40', '--mdLinkHover': '#FF9973', '--mdTocDim': '#A65E00',
    },
    canvas: {
      accent: '#ff4500', accent2: '#ff9000', accentSoft: '#ff9973', accentLight: '#ff7340',
      text: '#ffc273', dim: '#65a5d1', dim2: '#bf8130', info: '#3e94d1', infoText: '#65a5d1',
      ok: '#36d88e', danger: '#ff4500', grid: '#24577b', border: '#24577b', border2: '#3e94d1',
      stage: '#04283f',
    },
  },

  kids: {
    label: 'Dziecięca',
    hint: 'żywe kolory tła i tekstu (paleta CSD3)',
    swatch: ['#FFC273', '#61D8A2', '#65A5D1'],
    // jasne, kolorowe tła + ciemny tekst dla kontrastu; akcenty wprost z palety
    css: {
      '--bg': '#FFC273', '--panel': '#FFAC40', '--panel2': '#FFC273', '--panelDeep': '#FF9973',
      '--topbar1': '#FF7340', '--input': 'color-mix(in srgb, #FFC273 78%, #fff)',
      '--border': '#A65E00', '--border2': '#BF8130', '--hover': '#FF9973',
      '--logoBorder': '#A65E00', '--logoHover': 'color-mix(in srgb, #FF9973 72%, #fff)',
      '--stage': '#FFC273', '--stageDark': '#FFAC40', '--grid': '#BF8130',
      '--text': '#03406A', '--dim': '#24577B', '--dim2': '#A65E00',
      '--accent': '#A62D00', '--accent2': '#FF4500', '--accentSoft': '#FF9973',
      '--accentLight': '#BF5730', '--accentPale': '#FFC273',
      '--warnText': '#03406A', '--warnBg': '#FFAC40', '--warnBorder': '#A65E00', '--warnBorder2': '#BF8130',
      '--danger': '#A62D00', '--dangerText': '#A62D00', '--dangerBg': '#FF9973', '--errBorder': '#FF4500',
      '--ok': '#00733E', '--okBorder': '#218457',
      '--info': '#0A64A4', '--infoText': '#03406A', '--infoBg': '#65A5D1',
      '--infoBorder': '#24577B', '--infoHover': '#3E94D1',
      '--btnBg': '#61D8A2', '--btnBorder': '#00733E', '--btnHover': '#36D88E',
      '--playBg': '#61D8A2', '--selBg': '#61D8A2',
      '--tagBg': '#FF9973', '--tagText': '#A62D00',
      '--pulse': '#FF4500', '--pulseDark': '#FF9973',
      '--mdText': '#03406A', '--mdText2': '#24577B', '--mdText3': '#03406A', '--mdTitle': '#A62D00',
      '--mdDim': '#24577B', '--mdExample': '#A62D00', '--mdHint': '#24577B', '--mdMore': '#03406A',
      '--mdCode': '#A62D00', '--mdLinkHover': '#A62D00', '--mdTocDim': '#24577B',
    },
    canvas: {
      accent: '#A62D00', accent2: '#FF4500', accentSoft: '#FF9973', accentLight: '#BF5730',
      text: '#03406A', dim: '#24577B', dim2: '#A65E00', info: '#0A64A4', infoText: '#24577B',
      ok: '#00733E', danger: '#A62D00', grid: '#BF8130', border: '#A65E00', border2: '#BF8130',
      stage: '#FFC273',
    },
  },
};

export const THEME_ORDER = ['graphite', 'classic', 'palette', 'kids'];

/** Kolory do rysowania na płótnie — aktualizowane przy zmianie szaty. */
export let SKIN = THEMES.graphite.canvas;

const STORAGE_KEY = 'lls_theme';

/** Ustawia szatę (domyślnie graphite) i zapamiętuje wybór. */
export function applyTheme(key, root = document.documentElement) {
  const t = THEMES[key] || THEMES.graphite;
  for (const [k, v] of Object.entries(t.css)) root.style.setProperty(k, v);
  SKIN = t.canvas;
  root.dataset.theme = THEMES[key] ? key : 'graphite';
  try { localStorage.setItem(STORAGE_KEY, root.dataset.theme); } catch { /* tryb prywatny */ }
  return root.dataset.theme;
}

export function savedTheme() {
  try { return localStorage.getItem(STORAGE_KEY) || 'graphite'; } catch { return 'graphite'; }
}
