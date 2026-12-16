/**
 * fieldview.js — wyświetlanie mapy pola: WebGL2 (tekstura float + LUT) z fallbackiem Canvas2D.
 * WebGL2 ścieżka: tekstura R32F (bez filtrowania w core — używamy NEAREST), LUT RGBA8,
 * shader robi skalowanie (liniowe / log / dB), opcjonalnie kontury ε.
 */

import { buildLUT } from './colormaps.js';

export class FieldView {
  constructor(canvas, fallbackCanvas) {
    this.canvas = canvas;
    this.fallback = fallbackCanvas || null;
    this.gl = null;
    this.nx = 0; this.ny = 0;
    this.lut = buildLUT('viridis');
    this.useGL = false;
    this.initGL();
  }

  initGL() {
    const gl = this.canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, alpha: false });
    if (!gl) { this.useGL = false; this.gl = null; return; }
    this.gl = gl;
    const vs = `#version 300 es
    in vec2 p; out vec2 uv;
    void main(){ uv = vec2(p.x*0.5+0.5, p.y*0.5+0.5); gl_Position = vec4(p,0.0,1.0); }`;
    const fs = `#version 300 es
    precision highp float;
    in vec2 uv; out vec4 outColor;
    uniform sampler2D field;
    uniform sampler2D lut;
    uniform sampler2D img;
    uniform vec2 res;
    uniform float vmin, vmax;
    uniform int mode;      // 0 liniowo, 1 log10, 2 dB, 3 RGB
    uniform float gamma;
    uniform vec3 bg;
    void main(){
      if (mode == 3) { outColor = vec4(texture(img, uv).rgb, 1.0); return; }
      ivec2 ij = ivec2(uv * res);
      ij = clamp(ij, ivec2(0), ivec2(res) - 1);
      float v = texelFetch(field, ij, 0).r;
      float t;
      if (mode == 2) {
        float ref = max(abs(vmax), 1e-30);
        float dbv = 10.0 * log(max(abs(v), 1e-30) / ref) / log(10.0);
        t = (dbv - vmin) / max(1e-6, vmax - vmin);
      } else if (mode == 1) {
        float lo = max(abs(vmin), 1e-30), hi = max(abs(vmax), 1e-30);
        t = (log(max(abs(v),1e-30))/log(10.0) - log(lo)/log(10.0)) / max(1e-6, log(hi)/log(10.0) - log(lo)/log(10.0));
      } else {
        t = (v - vmin) / max(1e-9, vmax - vmin);
      }
      t = pow(clamp(t, 0.0, 1.0), gamma);
      vec3 c = texture(lut, vec2(t, 0.5)).rgb;
      outColor = vec4(c, 1.0);
    }`;
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    try {
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      this.prog = prog;
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      this.u = {
        field: gl.getUniformLocation(prog, 'field'), lut: gl.getUniformLocation(prog, 'lut'),
        img: gl.getUniformLocation(prog, 'img'),
        res: gl.getUniformLocation(prog, 'res'), vmin: gl.getUniformLocation(prog, 'vmin'),
        vmax: gl.getUniformLocation(prog, 'vmax'), mode: gl.getUniformLocation(prog, 'mode'),
        gamma: gl.getUniformLocation(prog, 'gamma'), bg: gl.getUniformLocation(prog, 'bg'),
      };
      this.tex = gl.createTexture();
      this.imgTex = gl.createTexture();
      this.lutTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.lutTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.lut);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      gl.bindTexture(gl.TEXTURE_2D, this.imgTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      this.useGL = true;
    } catch (e) { console.warn('WebGL2 init failed:', e); this.useGL = false; }
  }

  setColormap(name) {
    this.lut = buildLUT(name);
    if (!this.useGL || !this.gl) return;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.lutTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.lut);
  }

  resize(w, h) {
    this.canvas.width = w; this.canvas.height = h;
    if (this.fallback) { this.fallback.width = w; this.fallback.height = h; }
    if (this.useGL && this.gl) this.gl.viewport(0, 0, w, h);
  }

  upload(data, nx, ny) {
    this.data = data; this.nx = nx; this.ny = ny;
    if (!this.useGL || !this.gl) return;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    if (this._texNx !== nx || this._texNy !== ny) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, nx, ny, 0, gl.RED, gl.FLOAT, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this._texNx = nx; this._texNy = ny;
    } else {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, nx, ny, gl.RED, gl.FLOAT, data);
    }
  }

  render({ vmin = 0, vmax = 1, mode = 0, gamma = 1 } = {}) {
    if (this.useGL && this.gl && this.data) {
      const gl = this.gl;
      gl.useProgram(this.prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.uniform1i(this.u.field, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.lutTex);
      gl.uniform1i(this.u.lut, 1);
      gl.uniform2f(this.u.res, this.nx, this.ny);
      gl.uniform1f(this.u.vmin, vmin);
      gl.uniform1f(this.u.vmax, vmax);
      gl.uniform1i(this.u.mode, mode);
      gl.uniform1f(this.u.gamma, gamma);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return;
    }
    this.renderCPU({ vmin, vmax, mode, gamma });
  }

  /** Gotowy obraz RGBA (Uint8, nx*ny*4) — tryb koloru widmowego. */
  renderRGB(bytes, nx, ny) {
    this.canvas.width = nx; this.canvas.height = ny;
    if (this.useGL && this.gl && this.imgTex) {
      const gl = this.gl;
      gl.viewport(0, 0, nx, ny);
      gl.useProgram(this.prog);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.imgTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, nx, ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
      gl.uniform1i(this.u.img, 2);
      gl.uniform1i(this.u.mode, 3);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return;
    }
    if (this.fallback) {
      const fctx = this.fallback.getContext('2d');
      const img = fctx.createImageData(nx, ny);
      img.data.set(bytes);
      fctx.putImageData(img, 0, 0);
      const g = this.canvas.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, nx, ny);
      g.drawImage(this.fallback, 0, 0, nx, ny);
    }
  }

  /** Fallback: Canvas2D, pętla po pikselach (dla siatek ≤ 512² jest akceptowalna). */
  renderCPU({ vmin, vmax, mode }) {
    if (!this.fallback || !this.data) return;
    const ctx = this.fallback.getContext('2d');
    const w = this.canvas.width, h = this.canvas.height;
    const img = ctx.createImageData(this.nx, this.ny);
    const d = this.data, lut = this.lut;
    const logHi = Math.log10(Math.max(1e-30, Math.abs(vmax)));
    const logLo = Math.log10(Math.max(1e-30, Math.abs(vmin)));
    for (let p = 0; p < d.length; p++) {
      let t;
      if (mode === 2) t = (10 * Math.log10(Math.max(Math.abs(d[p]), 1e-30) / Math.max(1e-30, Math.abs(vmax))) - vmin) / Math.max(1e-6, vmax - vmin);
      else if (mode === 1) t = (Math.log10(Math.max(Math.abs(d[p]), 1e-30)) - logLo) / Math.max(1e-6, logHi - logLo);
      else t = (d[p] - vmin) / Math.max(1e-9, vmax - vmin);
      const i = Math.max(0, Math.min(255, Math.round(t * 255))) * 4;
      img.data[p * 4] = lut[i]; img.data[p * 4 + 1] = lut[i + 1]; img.data[p * 4 + 2] = lut[i + 2]; img.data[p * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    // skopiuj na główny canvas
    const g = this.canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, w, h);
    g.drawImage(this.fallback, 0, 0, w, h);
  }

  /** Zrzut PNG (wysoka rozdzielczość: skaluj canvas przed wywołaniem). */
  toDataURL() { return this.canvas.toDataURL('image/png'); }
}
