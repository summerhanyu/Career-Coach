/* printify: turn a small photo into a printed line illustration (flat colour plate, coloured engraved lines, stippled highlights) */
const PRINT = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const toHsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; };
  const toRgb = ([h, s, l]) => { if (!s) return [l, l, l].map(v => Math.round(v * 255)); const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = t => { t = (t + 1) % 1; return t < 1/6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2/3 ? p + (q - p) * (2/3 - t) * 6 : p; }; return [f(h + 1/3), f(h), f(h - 1/3)].map(v => Math.round(v * 255)); };
  const css = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  const kmeans = (pts, k) => { let cs = []; for (let i = 0; i < k; i++) cs.push(pts[Math.floor((i + .5) / k * pts.length)].slice());
    for (let it = 0; it < 9; it++) { const sum = cs.map(() => [0, 0, 0, 0]);
      for (const p of pts) { let bi = 0, bd = 1e9; cs.forEach((c, i) => { const d = (c[0]-p[0])**2 + (c[1]-p[1])**2 + (c[2]-p[2])**2; if (d < bd) { bd = d; bi = i; } }); const s = sum[bi]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; }
      cs = cs.map((c, i) => sum[i][3] ? [sum[i][0] / sum[i][3], sum[i][1] / sum[i][3], sum[i][2] / sum[i][3]] : c); }
    return cs; };
  const blur = (a, w, h, passes) => { let s = a, t = new Float32Array(a.length);
    for (let p = 0; p < passes; p++) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; t[i] = (s[i] * 2 + s[y * w + Math.max(0, x - 1)] + s[y * w + Math.min(w - 1, x + 1)]) / 4; }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; s[i] = (t[i] * 2 + t[Math.max(0, y - 1) * w + x] + t[Math.min(h - 1, y + 1) * w + x]) / 4; } }
    return s; };
  /* returns false if the photo cannot be read (e.g. blocked), so the caller can fall back */
  function draw(cv, img, opt = {}) {
    const W = opt.w || innerWidth, H = opt.h || innerHeight, dpr = Math.min(1.5, devicePixelRatio || 1);
    const GW = Math.round(clamp(W / 5, 220, 300)), GH = Math.max(70, Math.round(GW * H / W));
    const sc = document.createElement("canvas"); sc.width = GW; sc.height = GH; const sg = sc.getContext("2d", {willReadFrequently: true});
    /* cover-crop; with a focus point, zoom in a little and move the photo's subject to where the page leaves room for it */
    const k = Math.max(GW / img.naturalWidth, GH / img.naturalHeight) * (opt.zoom || 1), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    const ox = opt.focusX != null ? clamp(opt.placeX * GW - opt.focusX * dw, GW - dw, 0) : (GW - dw) * (opt.anchorX ?? .5);
    const oy = opt.focusY != null ? clamp(opt.placeY * GH - opt.focusY * dh, GH - dh, 0) : (GH - dh) * (opt.anchorY ?? .5);
    sg.drawImage(img, ox, oy, dw, dh);
    let px; try { px = sg.getImageData(0, 0, GW, GH).data; } catch (e) { return false; }
    const n = GW * GH, L = new Float32Array(n), pts = [];
    for (let i = 0; i < n; i++) { const r = px[i*4], g = px[i*4+1], b = px[i*4+2]; L[i] = (.2126*r + .7152*g + .0722*b) / 255; if (i % 3 === 0) pts.push([r, g, b]); }
    const sorted = Float32Array.from(L).sort(), lo = sorted[Math.floor(n * .03)], hi = sorted[Math.floor(n * .97)];
    for (let i = 0; i < n; i++) L[i] = clamp((L[i] - lo) / Math.max(.05, hi - lo), 0, 1);
    const Ls = blur(Float32Array.from(L), GW, GH, 2);              /* smoothed tone drives the line geometry: clean contours, no jitter */
    /* six printing inks from the photo's own colours */
    const cents = kmeans(pts, 6);
    const inks = cents.map(c => { const h = toHsl(c); return toRgb([h[0], clamp(h[1] * 1.2, 0, .8), clamp(h[2] * .9, .16, .78)]); });
    const tints = cents.map(c => { const h = toHsl(c); return toRgb([h[0], clamp(h[1] * 1.1, 0, .7), clamp(.55 + h[2] * .42, .6, .97)]); });
    const idx = new Uint8Array(n);
    for (let i = 0; i < n; i++) { let bi = 0, bd = 1e9; const r = px[i*4], g = px[i*4+1], b = px[i*4+2];
      cents.forEach((c, j) => { const d = (c[0]-r)**2 + (c[1]-g)**2 + (c[2]-b)**2; if (d < bd) { bd = d; bi = j; } }); idx[i] = bi; }
    const light = cents.map(c => toHsl(c)).sort((a, b) => b[2] - a[2])[0];
    let paperC = toRgb([light[0], Math.min(light[1], .2), .955]);
    const at = (x, y) => { const gx = clamp(x / W * (GW - 1), 0, GW - 1.001), gy = clamp(y / H * (GH - 1), 0, GH - 1.001), x0 = gx | 0, y0 = gy | 0, fx = gx - x0, fy = gy - y0, i = y0 * GW + x0;
      return [Ls[i] * (1-fx) * (1-fy) + Ls[i+1] * fx * (1-fy) + Ls[i+GW] * (1-fx) * fy + Ls[i+GW+1] * fx * fy, idx[Math.round(gy) * GW + Math.round(gx)]]; };
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = css(paperC); g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "multiply";
    /* 1. flat colour plate: posterised photo in pale tints, a little off register */
    const m = sg.createImageData(GW, GH);
    for (let i = 0; i < n; i++) { const c = tints[idx[i]]; m.data[i*4] = c[0]; m.data[i*4+1] = c[1]; m.data[i*4+2] = c[2]; m.data[i*4+3] = 255; }
    sg.putImageData(m, 0, 0); g.save(); g.globalAlpha = .7; if ("filter" in g) g.filter = `blur(${Math.max(3, W / GW * 1.3).toFixed(1)}px)`; g.imageSmoothingEnabled = true; g.drawImage(sc, 4, 3, W, H); g.restore();
    /* 2. engraved line plate: each line takes the ink of the photo beneath it; width follows the tone */
    const gap = opt.gap || clamp(W / 300, 4.2, 5.6), sx = 3, seed = (opt.seed || 1) * .37;
    for (let y0 = -14; y0 < H + 14; y0 += gap) {
      let run = -1, top = [], bot = [];
      const flush = () => { if (run < 0 || top.length < 4) return; g.fillStyle = css(inks[run]); g.beginPath(); g.moveTo(top[0], top[1]); for (let i = 2; i < top.length; i += 2) g.lineTo(top[i], top[i+1]); for (let i = bot.length - 2; i >= 0; i -= 2) g.lineTo(bot[i], bot[i+1]); g.closePath(); g.fill(); };
      for (let x = -sx; x <= W + sx; x += sx) {
        const [t0] = at(x, y0); const y = y0 + 3 * Math.sin(x * .0048 + y0 * .017 + seed) + 1.2 * Math.sin(x * .013 + y0 * .05) + (t0 - .5) * 6;
        const [t, ci] = at(x, y), d = 1 - t, w = t > .88 ? 0 : .22 + 2.4 * Math.pow(d, 1.4);
        if (ci !== run) { if (run >= 0) { top.push(x, y - w / 2); bot.push(x, y + w / 2); } flush(); run = ci; top = []; bot = []; }
        top.push(x, y - w / 2); bot.push(x, y + w / 2);
      }
      flush();
    }
    /* 3. stippled highlights, like a sky printed with a fine dot screen */
    let rs = (opt.seed || 7) * 9973 % 2147483647 || 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
    const dots = Math.round(W * H / 90);                           /* dots only in the pale mid tones (cloud edges, haze), never on bare paper */
    for (let i = 0; i < dots; i++) { const x = rnd() * W, y = rnd() * H, [t, ci] = at(x, y), p = 1 - Math.abs(t - .74) / .15; if (p <= 0 || rnd() > p) continue;
      g.fillStyle = css(inks[ci]); g.globalAlpha = .35 + rnd() * .4; g.beginPath(); g.arc(x, y, .55 + rnd() * 1, 0, 6.283); g.fill(); }
    g.globalAlpha = 1;
    /* 4. night: the same print under a deep blue wash */
    if (opt.dark) { const nt = [62, 70, 98]; g.fillStyle = css(nt); g.fillRect(0, 0, W, H); paperC = paperC.map((v, i) => Math.round(v * nt[i] / 255)); }
    g.globalCompositeOperation = "source-over";
    /* 5. paper showing through at the top, so the header and the big character stay readable */
    const pr = `rgba(${paperC.join(",")},`, fade = g.createLinearGradient(0, 0, 0, H * .3);
    fade.addColorStop(0, pr + "1)"); fade.addColorStop(.5, pr + ".6)"); fade.addColorStop(1, pr + "0)");
    g.fillStyle = fade; g.fillRect(0, 0, W, H * .3);
    /* the big serif word sits bottom-right: dark ink on a light print, paper colour on a dark one */
    let sum = 0, cnt = 0; for (let y = Math.round(GH * .78); y < GH; y++) for (let x = Math.round(GW * .5); x < GW; x++) { sum += Ls[y * GW + x]; cnt++; }
    const darkest = cents.map((c, i) => [toHsl(c)[2], i]).sort((a, b) => a[0] - b[0])[0][1];
    const word = opt.dark ? "" : sum / cnt < .42 ? css(paperC) : css(inks[darkest]);
    return {paper: css(paperC), word, inks: inks.map(css)};
  }
  return {draw};
})();
