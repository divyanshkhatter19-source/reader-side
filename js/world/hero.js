// "The Reader Side of Divyansh" — text made of particles that
// gather from ash on load and disintegrate into embers on scroll.
import * as THREE from 'three';

const vert = /* glsl */ `
  uniform float uTime, uProgress, uSize, uPR, uFade;
  uniform vec2 uRes, uPointer;
  uniform float uPointer_on;
  attribute vec4 aRand;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    // dissolve sweeps left→right, bottom→top, with grain
    float sweep = clamp((p.x / uRes.x + 0.5) * 0.45 + (p.y / uRes.y + 0.5) * 0.2 + aRand.x * 0.35, 0.0, 1.0);
    float t = smoothstep(sweep * 0.55, sweep * 0.55 + 0.45, uProgress);
    float t2 = t * t;
    vec2 dir = normalize(vec2(aRand.y - 0.5, aRand.z - 0.15) + 1e-4);
    float sw = sin(uTime * 0.9 + aRand.w * 6.2831 + p.y * 0.015);
    p.x += dir.x * t2 * uRes.x * 0.5 + sw * t * 60.0;
    p.y += (dir.y * 0.5 + 0.9) * t2 * uRes.y * 0.55 * (0.3 + aRand.z) + t * 30.0;
    p.z += t * 300.0 * (aRand.w - 0.5);
    // idle shimmer
    p.x += sin(uTime * 1.3 + aRand.w * 40.0) * 0.5;
    p.y += cos(uTime * 1.1 + aRand.y * 40.0) * 0.5;
    // pointer / finger pushes the ink around
    vec2 d = p.xy - uPointer;
    float f = uPointer_on * smoothstep(120.0, 0.0, length(d)) * (1.0 - t);
    p.xy += normalize(d + 1e-4) * f * 42.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * uPR * (1.0 - t * 0.55) * (0.8 + aRand.w * 0.45);
    vec3 ember = mix(vec3(0.66, 0.32, 0.25), vec3(0.79, 0.56, 0.3), aRand.y);
    vColor = mix(aColor, ember, smoothstep(0.02, 0.35, t));
    vAlpha = uFade * (1.0 - smoothstep(0.45, 1.0, t)) * (0.85 + 0.15 * sin(uTime * 3.0 + aRand.x * 30.0) * t * 4.0);
  }`;

const frag = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float a = smoothstep(0.5, 0.15, r);
    gl_FragColor = vec4(vColor, a * vAlpha);
  }`;

function lineSets(w) {
  const narrow = w < 700;
  const P = '#3a2a20', A = '#a8513f';
  return narrow
    ? [[{ t: 'The Reader', c: P }], [{ t: 'Side of', c: P }], [{ t: 'Divyansh', c: A, i: true }]]
    : [[{ t: 'The Reader Side', c: P }], [{ t: 'of ', c: P }, { t: 'Divyansh', c: A, i: true }]];
}

export function createHero({ scene, tier }) {
  const target = { low: 4500, mid: 8000, high: 16000 }[tier];
  const mat = new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag,
    transparent: true, depthWrite: false, depthTest: false,
    uniforms: {
      uTime: { value: 0 }, uProgress: { value: 1 }, uSize: { value: 3 }, uPR: { value: 1 }, uFade: { value: 1 },
      uRes: { value: new THREE.Vector2(1, 1) }, uPointer: { value: new THREE.Vector2(-9999, -9999) },
      uPointer_on: { value: 0 },
    },
  });
  let points = null;
  let builtW = 0;
  // crisp copy of the same text (device-pixel canvas), shown while the title is at rest
  const sharpCanvas = document.createElement('canvas');
  const sharpTex = new THREE.CanvasTexture(sharpCanvas);
  sharpTex.colorSpace = THREE.SRGBColorSpace;
  sharpTex.minFilter = THREE.LinearFilter; sharpTex.generateMipmaps = false;
  const sharp = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: sharpTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0,
  }));
  sharp.renderOrder = 3; sharp.frustumCulled = false; scene.add(sharp);

  function build(w, h, pr) {
    builtW = w;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const lines = lineSets(w);
    // fit size to width/height
    const fontFor = (seg, size) => `${seg.i ? 'italic ' : ''}600 ${size}px "Cormorant Garamond", Georgia, serif`;
    const widthAt = (line, size) => line.reduce((s, seg) => { ctx.font = fontFor(seg, size); return s + ctx.measureText(seg.t).width; }, 0);
    let size = 100;
    const maxW = Math.max(...lines.map((l) => widthAt(l, 100)));
    size = Math.min((w * (w < 700 ? 0.86 : 0.8)) / maxW * 100, (h * 0.52) / (lines.length * 0.98));
    const lh = size * 0.98;
    const y0 = h * 0.47 - ((lines.length - 1) * lh) / 2;
    ctx.textBaseline = 'middle';
    const paint = (c, k) => {
      c.textBaseline = 'middle';
      lines.forEach((line, li) => {
        let x = w / 2 - widthAt(line, size) / 2;
        line.forEach((seg) => {
          ctx.font = fontFor(seg, size);
          const segW = ctx.measureText(seg.t).width;
          c.font = fontFor(seg, size * k); c.fillStyle = seg.c;
          c.fillText(seg.t, x * k, (y0 + li * lh) * k);
          x += segW;
        });
      });
    };
    paint(ctx, 1);
    const k = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    sharpCanvas.width = Math.round(w * k); sharpCanvas.height = Math.round(h * k);
    const sctx = sharpCanvas.getContext('2d');
    sctx.clearRect(0, 0, sharpCanvas.width, sharpCanvas.height);
    paint(sctx, k);
    sharpTex.needsUpdate = true;
    sharp.scale.set(w, h, 1);
    const data = ctx.getImageData(0, 0, w, h).data;
    let filled = 0;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (data[(y * w + x) * 4 + 3] > 128) filled++;
    filled *= 4;
    const step = Math.max(1.4, Math.sqrt(filled / target));

    const pos = [], col = [], rnd = [];
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const jx = x + (Math.random() - 0.5) * step * 0.8, jy = y + (Math.random() - 0.5) * step * 0.8;
        const ix = Math.min(w - 1, Math.max(0, jx | 0)), iy = Math.min(h - 1, Math.max(0, jy | 0));
        const k = (iy * w + ix) * 4;
        if (data[k + 3] < 128) continue;
        pos.push(jx - w / 2, h / 2 - jy, 0);
        col.push(data[k] / 255, data[k + 1] / 255, data[k + 2] / 255);
        rnd.push(Math.random(), Math.random(), Math.random(), Math.random());
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('aRand', new THREE.Float32BufferAttribute(rnd, 4));
    if (points) { scene.remove(points); points.geometry.dispose(); }
    points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.renderOrder = 2;
    scene.add(points);
    mat.uniforms.uSize.value = step * 1.55;
    mat.uniforms.uRes.value.set(w, h);
    mat.uniforms.uPR.value = pr;
  }

  let intro = 1; // assembles from ash on load
  return {
    resize(w, h, pr) { if (Math.abs(w - builtW) > 1 || !points) build(w, h, pr); else mat.uniforms.uPR.value = pr; mat.uniforms.uRes.value.set(w, h); },
    update(dt, time, progress, pointer) {
      intro = Math.max(0, intro - dt * 0.55);
      const introE = intro * intro * (3 - 2 * intro);
      const u = mat.uniforms;
      u.uTime.value = time;
      u.uProgress.value = Math.min(1, Math.max(progress, introE * 0.85));
      u.uPointer.value.set(pointer.ox, pointer.oy);
      u.uPointer_on.value += ((pointer.active ? 1 : 0) - u.uPointer_on.value) * 0.12;
      // at rest: crisp text; once it starts to crumble (intro or scroll), the particles take over
      const rest = 1 - Math.min(1, u.uProgress.value / 0.03);
      sharp.material.opacity = rest;
      sharp.visible = rest > 0.001;
      u.uFade.value = 1 - rest;
      if (points) points.visible = u.uProgress.value < 0.999 && rest < 0.999;
    },
  };
}
