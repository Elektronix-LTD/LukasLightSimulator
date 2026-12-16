/**
 * chart.js — minimalne wykresy (canvas 2D), bez zależności.
 * Dlaczego nie Chart.js/uPlot: potrzebujemy ~5 typów wykresów, wbudowanych w panele,
 * z dokładnym stylem i bez ładowania 100-200 kB z CDN. Reszta (fonty, osie, dB) to ~150 linii.
 */

/** Kolory osi/etykiet wykresów — ustawiane przez motyw (jasny/ciepły itd.). */
export const CHART_THEME = { grid: '#2c3f4d', axis: '#5f8299', text: '#9dbdd6' };
export function setChartTheme(t) { Object.assign(CHART_THEME, t || {}); }

export class Chart {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.opts = { padding: 34, ...CHART_THEME, bg: 'transparent', ...opts };
  }
  clear() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (this.opts.bg !== 'transparent') { ctx.fillStyle = this.opts.bg; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  }
  /** series: [{x:[],y:[],color,label,width}] ; opts: {xLabel,yLabel,logY,yMin,yMax,xMin,xMax} */
  plot(series, opts = {}) {
    const { ctx, canvas } = this;
    const P = this.opts.padding;
    const W = canvas.width, H = canvas.height;
    this.clear();
    let xMin = opts.xMin ?? Infinity, xMax = opts.xMax ?? -Infinity;
    let yMin = opts.yMin ?? Infinity, yMax = opts.yMax ?? -Infinity;
    for (const s of series) for (let i = 0; i < s.x.length; i++) {
      if (isFinite(s.x[i])) { xMin = Math.min(xMin, s.x[i]); xMax = Math.max(xMax, s.x[i]); }
      if (isFinite(s.y[i])) { yMin = Math.min(yMin, s.y[i]); yMax = Math.max(yMax, s.y[i]); }
    }
    if (!isFinite(xMin) || xMax === xMin) { xMin = 0; xMax = 1; }
    if (!isFinite(yMin) || yMax === yMin) { yMin = 0; yMax = 1; }
    if (opts.logY) { yMin = Math.max(1e-30, yMin); yMax = Math.max(yMin * 10, yMax); }
    const sx = (x) => P + ((x - xMin) / (xMax - xMin)) * (W - 2 * P);
    const sy = (y) => {
      if (opts.logY) {
        const a = Math.log10(Math.max(1e-30, y)), b0 = Math.log10(yMin), b1 = Math.log10(yMax);
        return H - P - ((a - b0) / Math.max(1e-9, b1 - b0)) * (H - 2 * P);
      }
      return H - P - ((y - yMin) / (yMax - yMin)) * (H - 2 * P);
    };
    // siatka
    ctx.strokeStyle = this.opts.grid; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = P + ((H - 2 * P) * i) / 4;
      ctx.beginPath(); ctx.moveTo(P, y); ctx.lineTo(W - P, y); ctx.stroke();
    }
    // osie
    ctx.strokeStyle = this.opts.axis;
    ctx.beginPath(); ctx.moveTo(P, P); ctx.lineTo(P, H - P); ctx.lineTo(W - P, H - P); ctx.stroke();
    // etykiety
    ctx.fillStyle = this.opts.text; ctx.font = '10px ui-monospace, monospace';
    for (let i = 0; i <= 4; i++) {
      const yy = P + ((H - 2 * P) * i) / 4;
      const v = opts.logY ? Math.pow(10, Math.log10(yMax) - (Math.log10(yMax) - Math.log10(yMin)) * (i / 4)) : yMax - ((yMax - yMin) * i) / 4;
      ctx.fillText(fmt(v), P - 5, yy + 3);
    }
    ctx.textAlign = 'center'; ctx.fillText(opts.xLabel || '', W / 2, H - 6); ctx.textAlign = 'left';
    if (opts.yLabel) { ctx.save(); ctx.translate(10, H / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(opts.yLabel, 0, 0); ctx.restore(); }
    // serie
    for (const s of series) {
      ctx.strokeStyle = s.color || '#65a5d1';
      ctx.lineWidth = s.width || 1.5;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < s.x.length; i++) {
        if (!isFinite(s.y[i])) { started = false; continue; }
        const X = sx(s.x[i]), Y = sy(s.y[i]);
        if (!started) { ctx.moveTo(X, Y); started = true; } else ctx.lineTo(X, Y);
      }
      ctx.stroke();
    }
    // legenda
    let ly = P + 4;
    for (const s of series) {
      if (!s.label) continue;
      ctx.fillStyle = s.color || '#65a5d1'; ctx.fillRect(W - P - 92, ly, 8, 8);
      ctx.fillStyle = this.opts.text; ctx.fillText(s.label, W - P - 80, ly + 8);
      ly += 14;
    }
  }
}

function fmt(v) {
  if (!isFinite(v)) return '—';
  const a = Math.abs(v);
  if (a === 0) return '0';
  if (a < 1e-3 || a >= 1e5) return v.toExponential(1);
  return v.toPrecision(3);
}

/** FFT (radix-2, in-place) — do widma sygnału sondy. Wejście: Float64Array długości 2^k. */
export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k];
        const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + vr; im[i + k] = ui + vi;
        re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
        const ncr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr; cr = ncr;
      }
    }
  }
  return { re, im };
}
