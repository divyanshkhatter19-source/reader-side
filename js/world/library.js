// The library: a candle-lit aisle between tall shelves. Your books float
// face-out along the aisle, one genre per section, under hanging signs.
import * as THREE from 'three';
import { paletteFor, loadCover, spineTone, paperbackCover, paperbackSpine, paperbackBack } from '../covers.js';
import * as T from './textures.js';

const BW = 0.62, BH = 0.95, BD = 0.12;      // paperback size
const HALF = 2.0, CEIL = 3.7, EYE = 1.55;   // corridor
const SPACING = 2.35, SIGN_GAP = 2.4, VIEW = 2.35;
const START_Z = 4.2;
const SIGN_Y = 2.32, SIGN_SCALE = 1.25; // genre boards hang low enough to sit in view

const smooth = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, t) => a + (b - a) * t;

export function createLibrary({ books, genres, tier, renderer, onOpen }) {
  const gsap = window.gsap;
  const scene = new THREE.Scene();
  const fogColor = new THREE.Color('#efe2cc'); // sunlit haze
  scene.fog = new THREE.FogExp2(fogColor, 0.075);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 70);
  camera.position.set(0, EYE, START_Z);
  // the library fades in out of the page's cream paper (instead of out of the dark)
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({
    color: '#f6efe3', transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false,
  }));
  veil.position.z = -0.1; veil.renderOrder = 999; camera.add(veil); scene.add(camera);
  const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const coverAniso = renderer.capabilities.getMaxAnisotropy(); // covers stay sharp at an angle
  const glow = T.glowTexture();

  // ── room ───────────────────────────────────────────────────
  const fullLen = books.length * SPACING + genres.length * (SIGN_GAP + 1.4) + 20;
  const zFar = -fullLen, zNear = 9;
  const L = zNear - zFar, zMid = (zNear + zFar) / 2;

  const woodMat = new THREE.MeshLambertMaterial({ color: '#b98350' });
  const darkMat = new THREE.MeshLambertMaterial({ color: '#e3d1b4' });

  const floorTex = T.woodFloor(); floorTex.repeat.set(1, L / 2.2); floorTex.anisotropy = maxAniso;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, L), new THREE.MeshLambertMaterial({ map: floorTex }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, zMid); scene.add(floor);

  const rugTex = T.rugTexture(); rugTex.repeat.set(1, L / 1.3); rugTex.anisotropy = maxAniso;
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.3, L), new THREE.MeshLambertMaterial({ map: rugTex }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.005, zMid); scene.add(rug);

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, L), darkMat);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, CEIL, zMid); scene.add(ceil);

  [-1, 1].forEach((s) => {
    const back = new THREE.Mesh(new THREE.PlaneGeometry(L, CEIL), darkMat);
    back.rotation.y = s * -Math.PI / 2; back.position.set(s * HALF, CEIL / 2, zMid); scene.add(back);
  });

  // shelves, uprights and beams (instanced: one draw call each)
  const box = new THREE.BoxGeometry(1, 1, 1);
  const rows = tier === 'high' ? 6 : 5;
  const shelfYs = Array.from({ length: rows }, (_, i) => 0.18 + i * ((CEIL - 0.5) / rows));
  const boards = new THREE.InstancedMesh(box, woodMat, rows * 2);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  let bi = 0;
  [-1, 1].forEach((s) => shelfYs.forEach((y) => {
    m4.compose(v.set(s * (HALF - 0.2), y, zMid), q.identity(), sc.set(0.4, 0.04, L));
    boards.setMatrixAt(bi++, m4);
  }));
  scene.add(boards);

  const upCount = Math.ceil(L / 2.6) * 2;
  const uprights = new THREE.InstancedMesh(box, woodMat, upCount);
  for (let i = 0; i < upCount; i++) {
    const s = i % 2 ? 1 : -1, z = zNear - Math.floor(i / 2) * 2.6;
    m4.compose(v.set(s * (HALF - 0.2), CEIL / 2, z), q.identity(), sc.set(0.42, CEIL, 0.07));
    uprights.setMatrixAt(i, m4);
  }
  scene.add(uprights);

  const beamCount = Math.ceil(L / 2.6);
  const beams = new THREE.InstancedMesh(box, woodMat, beamCount);
  for (let i = 0; i < beamCount; i++) {
    m4.compose(v.set(0, CEIL - 0.08, zNear - i * 2.6), q.identity(), sc.set(HALF * 2, 0.16, 0.14));
    beams.setMatrixAt(i, m4);
  }
  scene.add(beams);

  // decorative spines on the walls
  const widthScale = { high: 1, mid: 1.35, low: 1.75 }[tier];
  const leather = ['#a8513f', '#c9a14a', '#5b86a8', '#8a9a7a', '#c97f6b', '#e5d6b8', '#3e5a7a', '#7a3b32', '#b9ad94', '#d8b36a', '#6f8a62', '#9c7a9a'];
  const spineData = [];
  [-1, 1].forEach((s) => shelfYs.slice(0, rows).forEach((y, ri) => {
    const maxH = ((CEIL - 0.5) / rows) - 0.06;
    let z = zNear;
    while (z > zFar) {
      const w = (0.045 + Math.random() * 0.06) * widthScale;
      if (Math.random() < 0.05) { z -= w * 3; continue; }
      const h = maxH * (0.62 + Math.random() * 0.32);
      const d = 0.22 + Math.random() * 0.08;
      const lean = Math.random() < 0.04 ? (Math.random() - 0.5) * 0.5 : 0;
      spineData.push({ x: s * (HALF - 0.04 - d / 2), y: y + 0.02 + h / 2, z: z - w / 2, w, h, d, lean, c: leather[(Math.random() * leather.length) | 0] });
      z -= w + 0.004;
    }
  }));
  const spines = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ map: T.spineDecorTexture() }), spineData.length);
  const col = new THREE.Color();
  const e = new THREE.Euler();
  spineData.forEach((d, i) => {
    q.setFromEuler(e.set(d.lean, 0, 0));
    m4.compose(v.set(d.x, d.y, d.z), q, sc.set(d.d, d.h, d.w));
    spines.setMatrixAt(i, m4);
    col.set(d.c).multiplyScalar(0.75 + Math.random() * 0.5);
    spines.setColorAt(i, col);
  });
  scene.add(spines);

  // pendant lamps + glow points + floor pools
  const lampZs = [];
  for (let z = zNear - 2; z > zFar; z -= 5.2) lampZs.push(z);
  const shades = new THREE.InstancedMesh(new THREE.ConeGeometry(0.17, 0.16, 16, 1, true), new THREE.MeshLambertMaterial({ color: '#c39a5e', side: THREE.DoubleSide }), lampZs.length);
  const cords = new THREE.InstancedMesh(box, darkMat, lampZs.length);
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: glow, color: '#ffb46a', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }), lampZs.length);
  const glowPos = [];
  lampZs.forEach((z, i) => {
    m4.compose(v.set(0, CEIL - 0.48, z), q.identity(), sc.set(1, 1, 1)); shades.setMatrixAt(i, m4);
    m4.compose(v.set(0, CEIL - 0.2, z), q.identity(), sc.set(0.012, 0.42, 0.012)); cords.setMatrixAt(i, m4);
    q.setFromEuler(e.set(-Math.PI / 2, 0, 0));
    m4.compose(v.set(0, 0.012, z), q, sc.set(2.6, 2.6, 1)); pools.setMatrixAt(i, m4); q.identity();
    glowPos.push(0, CEIL - 0.6, z);
  });
  scene.add(shades, cords, pools);
  const glowGeo = new THREE.BufferGeometry();
  glowGeo.setAttribute('position', new THREE.Float32BufferAttribute(glowPos, 3));
  scene.add(new THREE.Points(glowGeo, new THREE.PointsMaterial({ map: glow, color: '#ffc27a', size: 1.1, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })));

  // doorway
  const door = new THREE.Group();
  [-1, 1].forEach((s) => { const p = new THREE.Mesh(box, woodMat); p.scale.set(0.3, CEIL, 0.3); p.position.set(s * 1.0, CEIL / 2, 0); door.add(p); });
  const lintel = new THREE.Mesh(box, woodMat); lintel.scale.set(2.3, 0.3, 0.32); lintel.position.set(0, CEIL - 0.6, 0); door.add(lintel);
  const fill = new THREE.Mesh(box, darkMat); fill.scale.set(HALF * 2, 0.6, 0.28); fill.position.set(0, CEIL - 0.3, 0); door.add(fill);
  [-1, 1].forEach((s) => { const w = new THREE.Mesh(box, darkMat); w.scale.set(HALF - 1.15, CEIL, 0.28); w.position.set(s * (1.15 + (HALF - 1.15) / 2), CEIL / 2, 0); door.add(w); });
  const ds = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.37), new THREE.MeshBasicMaterial({ map: T.doorSignTexture(), fog: true }));
  ds.position.set(0, CEIL - 0.6, 0.17); door.add(ds);
  door.position.z = 1.6;
  scene.add(door);

  // end wall with a moonlit window
  const endWall = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, CEIL), new THREE.MeshBasicMaterial({ map: T.endWindowTexture(), fog: false, toneMapped: true }));
  endWall.position.set(0, CEIL / 2, -40);
  scene.add(endWall);

  // dust motes floating in the lamp light
  const dustN = { high: 900, mid: 450, low: 220 }[tier];
  const dp = new Float32Array(dustN * 3), dr = new Float32Array(dustN);
  for (let i = 0; i < dustN; i++) { dp[i * 3] = (Math.random() - 0.5) * HALF * 1.8; dp[i * 3 + 1] = Math.random() * CEIL; dp[i * 3 + 2] = Math.random() * 14; dr[i] = Math.random(); }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  dustGeo.setAttribute('aR', new THREE.BufferAttribute(dr, 1));
  const dustMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uCamZ: { value: 0 }, uTime: { value: 0 }, uMap: { value: glow }, uPR: { value: 1 } },
    vertexShader: `uniform float uCamZ, uTime, uPR; attribute float aR; varying float vA;
      void main(){ vec3 p = position;
        float bz = p.z - uTime * 0.05 * aR;
        p.z = uCamZ + 2.0 - mod(uCamZ + 2.0 - bz, 14.0);
        p.x += sin(uTime * 0.3 + aR * 20.0) * 0.15; p.y += sin(uTime * 0.2 + aR * 10.0) * 0.1;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (5.0 + aR * 9.0) * uPR / -mv.z;
        vA = 0.5 * smoothstep(14.0, 4.0, -mv.z) * (0.5 + 0.5 * sin(uTime + aR * 30.0)); }`,
    fragmentShader: `uniform sampler2D uMap; varying float vA;
      void main(){ gl_FragColor = vec4(1.0, 0.8, 0.55, texture2D(uMap, gl_PointCoord).a * vA); }`,
  });
  const dust = new THREE.Points(dustGeo, dustMat); dust.frustumCulled = false; scene.add(dust);

  // lights: a lantern you carry + a reading lamp on the book in focus
  scene.add(new THREE.HemisphereLight('#fff4e2', '#c9a77c', 1.7));
  const sun = new THREE.DirectionalLight('#ffe9c8', 1.1); sun.position.set(-2, 6, 4); scene.add(sun);
  const lantern = new THREE.PointLight('#ffb36b', 7, 9, 1.4); scene.add(lantern);
  const reading = new THREE.PointLight('#ffd29a', 9, 6, 1.5); scene.add(reading);

  // ── books ─────────────────────────────────────────────────
  const coverSize = { high: 1024, mid: 768, low: 512 }[tier]; // cover texture width
  const pagesTex = T.pagesTexture();
  const pagesMat = new THREE.MeshStandardMaterial({ map: pagesTex, roughness: 0.9 });
  const bookGeo = new THREE.BoxGeometry(BW, BH, BD);
  const ribbonMat = new THREE.MeshBasicMaterial({ color: '#b3242b', side: THREE.DoubleSide });
  // 3D "reading status" plaques (one shared texture per status)
  const brassMat = new THREE.MeshStandardMaterial({ color: '#a8783c', metalness: 0.7, roughness: 0.35 });
  const statusMats = {};
  ['read', 'reading', 'to-read'].forEach((s) => {
    const t = T.statusTexture(s); t.anisotropy = maxAniso;
    statusMats[s] = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); // crisp, exact colours
  });
  const TAG_W = 0.66, TAG_H = 0.22, TAG_Y = BH / 2 + 0.24;
  const tagGeo = new THREE.BoxGeometry(TAG_W, TAG_H, 0.03);
  const objects = []; // { book, group, pivot, mesh, ... }
  const pickables = [];

  books.forEach((book) => {
    const p = paletteFor(book);
    // paperback: glossy laminated cover, spine + back in the cover's own colour
    const makeTex = (canvas, spine, aniso = maxAniso) => {
      const t = new THREE.CanvasTexture(canvas);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
      if (spine) { t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; }
      return t;
    };
    const skin = (img) => {
      const tone = spineTone(book, img);
      return {
        cover: makeTex(paperbackCover(book, img, coverSize), false, coverAniso),
        spine: makeTex(paperbackSpine(book, tone, 512), true),
        back: makeTex(paperbackBack(book, tone, 256)),
      };
    };
    const first = skin(null);
    // the cover ignores lights, haze and tone mapping: it always shows its true pixels
    const coverMat = new THREE.MeshBasicMaterial({ map: first.cover, toneMapped: false, fog: false });
    const spineMat = new THREE.MeshStandardMaterial({ map: first.spine, roughness: 0.4 });
    const backMat = new THREE.MeshStandardMaterial({ map: first.back, roughness: 0.45 });
    const mats = [
      pagesMat,            // +x fore-edge
      spineMat,            // -x spine
      pagesMat, pagesMat,  // top / bottom
      coverMat,            // +z front
      backMat,             // -z back
    ];
    loadCover(book).then((img) => {
      if (!img) return;
      const s = skin(img);
      [[coverMat, first.cover, s.cover], [spineMat, first.spine, s.spine], [backMat, first.back, s.back]].forEach(([m, old, t]) => {
        m.map = t; m.needsUpdate = true; old.dispose();
      });
    });
    const mesh = new THREE.Mesh(bookGeo, mats);
    mesh.userData.bookIndex = book.index;
    const pivot = new THREE.Group(); pivot.add(mesh);
    const group = new THREE.Group(); group.add(pivot);

    if (book.status === 'reading') {
      const rib = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.3), ribbonMat);
      rib.position.set(0.14, -BH / 2 - 0.13, -0.02);
      mesh.add(rib); mesh.userData.ribbon = rib;
    }

    const sm = statusMats[book.status] || statusMats.read;
    const tag = new THREE.Mesh(tagGeo, [brassMat, brassMat, brassMat, brassMat, sm, brassMat]);
    tag.position.y = TAG_Y;
    tag.rotation.x = 0.16; // tilt down toward the reader's eye
    tag.userData.bookIndex = book.index;
    group.add(tag);

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glow, color: book.favourite ? '#ffc766' : p.accent, transparent: true,
      opacity: book.favourite ? 0.45 : 0.16, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    halo.scale.setScalar(book.favourite ? 3.0 : 1.7);
    halo.position.z = -0.25;
    group.add(halo);

    const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({
      map: glow, color: book.favourite ? '#ffcf7a' : p.accent, transparent: true, opacity: book.favourite ? 0.5 : 0.2,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    pool.rotation.x = -Math.PI / 2;
    group.add(pool);

    if (book.favourite) group.scale.setScalar(1.3);
    scene.add(group);
    pickables.push(mesh, tag);
    objects.push({
      book, group, pivot, mesh, halo, pool, coverMat, tag,
      rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, py: 0, vy: 0,
      hover: 0, visible: true, slot: null, phase: Math.random() * 6.28,
    });
  });

  // genre signs
  const signs = new Map();
  const chainMat = new THREE.MeshBasicMaterial({ color: '#9a7a52' });
  genres.forEach((g) => {
    const grp = new THREE.Group();
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.43, 0.04), [darkMat, darkMat, darkMat, darkMat,
      new THREE.MeshBasicMaterial({ map: T.signTexture(g.name, g.favourite) }), darkMat]);
    grp.add(plaque);
    const chainLen = (CEIL - SIGN_Y) / SIGN_SCALE; // chains reach up to the ceiling
    [-0.7, 0.7].forEach((x) => { const c = new THREE.Mesh(box, chainMat); c.scale.set(0.012, chainLen, 0.012); c.position.set(x, 0.2 + chainLen / 2, 0); grp.add(c); });
    if (g.favourite) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: '#ffbe5c', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
      s.scale.set(3.4, 1.4, 1); s.position.z = -0.05; grp.add(s); grp.userData.glow = s;
    }
    grp.position.set(0, SIGN_Y, 0);
    grp.scale.setScalar(SIGN_SCALE);
    scene.add(grp);
    signs.set(g.id, { group: grp, visible: true });
  });

  // ── layout & camera path ──────────────────────────────────
  let keys = [];
  let endZ = -40;
  let visibleList = [];

  function layout(match) {
    visibleList = books.filter(match);
    const slots = new Map(), signZ = new Map();
    let z = 0, last = null, side = -1;
    keys = [{ cx: 0, cy: EYE, cz: START_Z, lx: 0, ly: EYE - 0.05, lz: -6, book: null }];
    visibleList.forEach((b) => {
      if (b.genre !== last) {
        z -= last ? SIGN_GAP : 0.6;
        signZ.set(b.genre, z);
        last = b.genre;
        z -= 1.6;
      }
      let s;
      if (b.favourite) {
        z -= 0.6;
        s = { x: 0, y: EYE + 0.02, z, ry: 0, fav: true };
        keys.push({ cx: 0, cy: EYE + 0.05, cz: z + 3.1, lx: 0, ly: s.y, lz: z, book: b, favZ: z });
        z -= 3.0;
      } else {
        side = -side;
        s = { x: side * 0.62, y: 1.4 + Math.sin(b.index * 1.7) * 0.06, z, ry: -side * 0.5 };
        keys.push({ cx: side * 0.24, cy: EYE, cz: z + VIEW, lx: s.x * 0.92, ly: s.y, lz: s.z, book: b });
        z -= SPACING;
      }
      slots.set(b.id, s);
    });
    endZ = z - 3.2;
    keys.push({ cx: 0, cy: EYE, cz: endZ + 3.6, lx: 0, ly: 1.9, lz: endZ, book: null });
    return { slots, signZ };
  }

  function applyLayout(match, animate) {
    const { slots, signZ } = layout(match);
    const dur = animate && gsap ? 1 : 0;
    objects.forEach((o) => {
      const s = slots.get(o.book.id);
      const baseScale = o.book.favourite ? 1.3 : 1;
      if (s) {
        o.slot = s;
        if (!o.visible || !dur) {
          o.group.position.set(s.x, s.y, s.z);
          o.group.rotation.y = s.ry;
          o.group.visible = true;
          if (dur) {
            o.group.scale.setScalar(0.001);
            gsap.to(o.group.scale, { x: baseScale, y: baseScale, z: baseScale, duration: 0.9, delay: 0.25 + Math.random() * 0.3, ease: 'back.out(1.7)' });
            o.wy += (Math.random() < 0.5 ? -1 : 1) * 9;
          } else o.group.scale.setScalar(baseScale);
        } else {
          gsap.to(o.group.position, { x: s.x, y: s.y, z: s.z, duration: dur, ease: 'power3.inOut' });
          gsap.to(o.group.rotation, { y: s.ry, duration: dur, ease: 'power3.inOut' });
          gsap.to(o.group.scale, { x: baseScale, y: baseScale, z: baseScale, duration: 0.5 });
        }
        o.visible = true;
      } else if (o.visible) {
        o.visible = false;
        if (dur) {
          gsap.to(o.group.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.45, ease: 'power2.in', onComplete: () => { if (!o.visible) o.group.visible = false; } });
          o.wy += 14;
        } else o.group.visible = false;
      }
    });
    signs.forEach((sg, id) => {
      const z = signZ.get(id);
      if (z !== undefined) {
        sg.group.visible = true;
        if (!sg.visible || !dur) { sg.group.position.z = z; if (dur) { sg.group.position.y = 4.5; gsap.to(sg.group.position, { y: SIGN_Y, duration: 1, ease: 'bounce.out', delay: 0.2 }); } }
        else gsap.to(sg.group.position, { z, duration: dur, ease: 'power3.inOut' });
        sg.visible = true;
      } else if (sg.visible) {
        sg.visible = false;
        if (dur) gsap.to(sg.group.position, { y: 4.6, duration: 0.5, ease: 'power2.in', onComplete: () => { if (!sg.visible) sg.group.visible = false; } });
        else sg.group.visible = false;
      }
    });
    if (dur) gsap.to(endWall.position, { z: endZ - 0.6, duration: dur, ease: 'power3.inOut' });
    else endWall.position.z = endZ - 0.6;
    return keys.length;
  }

  // camera along the keys, lingering at each book
  const camState = { u: 0 };
  const lookAt = new THREE.Vector3();
  function cameraAt(t, reveal, pointer, time) {
    const n = keys.length - 1;
    const u = Math.min(n, Math.max(0, t * n));
    const i = Math.min(n - 1, Math.floor(u));
    const f = u - i;
    const fe = f + (smooth(f) - f) * 0.75;
    const a = keys[i], b = keys[Math.min(n, i + 1)];
    let cx = lerp(a.cx, b.cx, fe), cy = lerp(a.cy, b.cy, fe), cz = lerp(a.cz, b.cz, fe);
    // step around the favourite book instead of walking through it
    const fk = keys.find((k) => k.favZ !== undefined);
    if (fk) {
      const d = (cz - fk.favZ) / 1.0;
      const nextSide = (keys[keys.indexOf(fk) + 1] || {}).cx || 0.2;
      cx += Math.exp(-d * d) * 0.85 * Math.sign(nextSide || 1);
    }
    // approach through the door while the library is revealed
    cz += (1 - reveal) * 5.5;
    cy += (1 - reveal) * 0.25;
    const sway = Math.sin(time * 0.6) * 0.012;
    camera.position.set(cx + pointer.nx * 0.06 + sway, cy - pointer.ny * 0.04 + Math.sin(time * 0.9) * 0.008, cz);
    lookAt.set(lerp(a.lx, b.lx, fe), lerp(a.ly, b.ly, fe), lerp(a.lz, b.lz, fe) + (1 - reveal) * 5.5);
    camera.lookAt(lookAt);
    camState.u = u;
    lantern.position.set(cx + 0.3, cy + 0.35, cz - 0.6);
    reading.position.set(lookAt.x * 0.5, lookAt.y + 0.9, lookAt.z + 1.1);
    return Math.round(u);
  }

  // ── interaction ───────────────────────────────────────────
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let down = null, hovered = null, size = { w: 1, h: 1 };

  function pick(x, y) {
    ndc.set((x / size.w) * 2 - 1, -(y / size.h) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(pickables.filter((m) => objects[m.userData.bookIndex].visible), false);
    return hits[0] || null;
  }

  function impulse(o, hit) {
    const local = o.mesh.worldToLocal(hit.point.clone());
    const lx = local.x / (BW / 2), ly = local.y / (BH / 2);
    const dir = Math.abs(lx) < 0.15 ? (Math.random() < 0.5 ? -1 : 1) : -Math.sign(lx);
    o.wy += dir * (8 + Math.abs(lx) * 7 + Math.random() * 2);
    o.wx += -ly * 5;
    o.wz += (Math.random() - 0.5) * 3;
    o.vy += 1.4;
  }

  const api = {
    scene, camera,
    pointerDown(e) {
      const hit = pick(e.clientX, e.clientY);
      down = { x: e.clientX, y: e.clientY, t: performance.now(), hit, o: hit ? objects[hit.object.userData.bookIndex] : null, lastX: e.clientX, dragged: false };
    },
    pointerMove(e) {
      if (down && down.o) {
        const dx = e.clientX - down.lastX;
        if (Math.abs(e.clientX - down.x) > 10 && Math.abs(e.clientX - down.x) > Math.abs(e.clientY - down.y)) {
          down.dragged = true;
          down.o.wy += dx * 0.06; // drag to spin
        }
        down.lastX = e.clientX;
      }
      if (e.pointerType === 'mouse') {
        const hit = pick(e.clientX, e.clientY);
        hovered = hit ? objects[hit.object.userData.bookIndex] : null;
        renderer.domElement.style.cursor = hovered ? 'pointer' : '';
      }
    },
    pointerUp(e) {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      const quick = performance.now() - down.t < 450;
      if (down.o && !down.dragged && moved < 12 && quick) {
        const o = down.o;
        impulse(o, down.hit);
        setTimeout(() => onOpen(o.book), 520);
      }
      down = null;
    },
    pointerCancel() { down = null; },
    setFilter(match, animate = true) { return applyLayout(match, animate); },
    resize(w, h) {
      size = { w, h };
      camera.aspect = w / h;
      camera.fov = w / h < 0.8 ? 64 : w / h < 1.2 ? 58 : 52;
      camera.updateProjectionMatrix();
    },
    update(dt, time, t, reveal, pointer, pr) {
      const idx = cameraAt(t, reveal, pointer, time);
      dustMat.uniforms.uCamZ.value = camera.position.z;
      dustMat.uniforms.uTime.value = time;
      dustMat.uniforms.uPR.value = pr;
      scene.fog.density = 0.075 + (1 - reveal) * 0.25;
      veil.material.opacity = 1 - reveal * reveal * (3 - 2 * reveal);
      veil.visible = veil.material.opacity > 0.004;

      const steps = 2, h = Math.min(dt, 1 / 30) / steps;
      objects.forEach((o) => {
        if (!o.group.visible) return;
        for (let s = 0; s < steps; s++) {
          o.wy += (-7 * Math.sin(o.ry) - 1.25 * o.wy) * h;  // spins, then falls into a resting well
          o.ry += o.wy * h;
          o.wx += (-26 * o.rx - 3.2 * o.wx) * h; o.rx += o.wx * h;
          o.wz += (-26 * o.rz - 3.2 * o.wz) * h; o.rz += o.wz * h;
          o.vy += (-30 * o.py - 4 * o.vy) * h; o.py += o.vy * h;
        }
        if (Math.abs(o.ry) > Math.PI * 4) o.ry -= Math.sign(o.ry) * Math.PI * 2;
        const hv = o === hovered ? 1 : 0;
        o.hover += (hv - o.hover) * 0.12;
        o.pivot.position.y = o.py + Math.sin(time * 0.9 + o.phase) * 0.035 + o.hover * 0.05;
        o.pivot.rotation.set(o.rx + Math.sin(time * 0.6 + o.phase) * 0.03, o.ry + o.hover * 0.12, o.rz);
        // the plaque floats just above, swaying a little when the book is spun
        o.tag.position.y = TAG_Y + o.pivot.position.y * 0.8 + Math.sin(time * 1.1 + o.phase + 1) * 0.012;
        o.tag.rotation.set(0.16 + o.rx * 0.25, Math.sin(o.ry) * 0.25 + o.hover * 0.06, o.rz * 0.4);
        if (o.mesh.userData.ribbon) o.mesh.userData.ribbon.rotation.x = Math.sin(time * 1.6 + o.phase) * 0.2;
        if (o.book.favourite) o.halo.material.opacity = 0.4 + Math.sin(time * 1.5) * 0.1;
        o.pool.position.y = -o.group.position.y / o.group.scale.y + 0.015;
      });
      signs.forEach((sg) => {
        if (sg.group.userData.glow) sg.group.userData.glow.material.opacity = 0.45 + Math.sin(time * 1.4) * 0.12;
        // as you walk up to a board it swings a little and grows, so the new genre catches the eye
        const d = camera.position.z - sg.group.position.z;
        const near = Math.exp(-(((d - 3) / 2.2) ** 2));
        sg.group.rotation.x = Math.sin(time * 1.7) * 0.05 * near;
        sg.group.rotation.z = Math.sin(time * 1.3 + 1) * 0.025 * near;
        sg.group.scale.setScalar(SIGN_SCALE * (1 + 0.12 * near));
      });

      const k = keys[Math.min(keys.length - 1, Math.max(0, idx))];
      const near = k && k.book ? k.book : (keys[1] && keys[1].book) || null;
      return { book: near, index: Math.max(0, Math.min(visibleList.length - 1, idx - 1)), total: visibleList.length };
    },
    keysCount: () => keys.length,
  };
  return api;
}
