// "Welcome to Divyansh's Library" — text on a plane, pushed around by a
// displacement shader that reacts to touch/mouse and scroll velocity.
import * as THREE from 'three';

const noise = /* glsl */ `
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec2 mod289(vec2 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec3 permute(vec3 x){return mod289(((x*34.0)+1.0)*x);}
  float snoise(vec2 v){
    const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);
    vec2 i=floor(v+dot(v,C.yy)); vec2 x0=v-i+dot(i,C.xx);
    vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);
    vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod289(i);
    vec3 p=permute(permute(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));
    vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0); m=m*m; m=m*m;
    vec3 x=2.0*fract(p*C.www)-1.0; vec3 h=abs(x)-0.5; vec3 ox=floor(x+0.5); vec3 a0=x-ox;
    m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);
    vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw;
    return 130.0*dot(m,g);
  }`;

const frag = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uTime, uVisible, uVel, uMelt, uAspect, uRipple;
  uniform vec2 uPointer;
  varying vec2 vUv;
  ${noise}
  void main() {
    vec2 uv = vUv;
    float n1 = snoise(uv * vec2(2.6, 1.8) + vec2(0.0, uTime * 0.12));
    float n2 = snoise(uv * vec2(6.0, 4.0) - uTime * 0.25);
    vec2 disp = vec2(n1, n2) * (0.0025 + min(abs(uVel), 1.5) * 0.006);
    // ripple rings from the finger / cursor
    vec2 dp = uv - uPointer; dp.x *= uAspect;
    float d = length(dp);
    float ring = sin(d * 46.0 - uTime * 7.0) * exp(-d * 8.0) * uRipple;
    disp += normalize(dp + 1e-5) * ring * 0.01;
    disp += normalize(dp + 1e-5) * exp(-d * 14.0) * uRipple * -0.012;
    // appear: ink seeps in with noise; leave: it melts and drips
    disp.y += uMelt * uMelt * (0.08 + 0.18 * (n1 * 0.5 + 0.5)) ;
    disp.x += uMelt * n2 * 0.03;
    float ca = length(disp) * 0.6 + 0.001;
    vec4 cr = texture2D(uTex, uv + disp + vec2(ca, 0.0));
    vec4 cg = texture2D(uTex, uv + disp);
    vec4 cb = texture2D(uTex, uv + disp - vec2(ca, 0.0));
    float a = max(max(cr.a, cg.a), cb.a);
    vec3 col = vec3(cr.r, cg.g, cb.b);
    float seep = smoothstep(0.0, 0.25, uVisible * 1.25 - (n1 * 0.5 + 0.5) * 0.25);
    float fade = 1.0 - smoothstep(0.2, 1.0, uMelt);
    gl_FragColor = vec4(col, a * seep * fade);
  }`;

const vert = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

export function createLiquid({ scene }) {
  const canvas = document.createElement('canvas');
  const tex = new THREE.CanvasTexture(canvas);
  // raw sRGB in, raw sRGB out: the shader writes canvas colours as-is
  tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  const mat = new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag,
    transparent: true, depthWrite: false, depthTest: false,
    uniforms: {
      uTex: { value: tex }, uTime: { value: 0 }, uVisible: { value: 0 }, uVel: { value: 0 },
      uMelt: { value: 0 }, uAspect: { value: 1 }, uRipple: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    },
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.renderOrder = 3; mesh.frustumCulled = false;
  scene.add(mesh);
  let ripple = 0, lastPx = 0, lastPy = 0;
  const target = new THREE.Vector2();

  function draw(w, h, pr) {
    const s = Math.min(pr, 2);
    canvas.width = Math.round(w * s); canvas.height = Math.round(h * s);
    const ctx = canvas.getContext('2d');
    ctx.scale(s, s);
    ctx.clearRect(0, 0, w, h);
    const narrow = w < 700;
    const big = narrow ? ["Divyansh's", 'Library'] : ["Divyansh's Library"];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `600 100px "Cormorant Garamond", Georgia, serif`;
    const mw = Math.max(...big.map((t) => ctx.measureText(t).width));
    const size = Math.min((w * (narrow ? 0.86 : 0.78)) / mw * 100, h * 0.17);
    const small = size * 0.36;
    const total = small * 1.6 + big.length * size * 0.96;
    let y = h * 0.47 - total / 2 + small / 2;
    ctx.font = `italic 500 ${small}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillStyle = '#a8513f';
    ctx.fillText('— Welcome to —', w / 2, y);
    y += small * 1.1 + size * 0.5;
    ctx.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`;
    ctx.shadowColor = 'rgba(168,81,63,0.15)'; ctx.shadowBlur = size * 0.25;
    ctx.fillStyle = '#3a2a20';
    big.forEach((t, i) => ctx.fillText(t, w / 2, y + i * size * 0.96));
    tex.needsUpdate = true;
  }

  return {
    resize(w, h, pr) { draw(w, h, pr); mesh.scale.set(w, h, 1); mat.uniforms.uAspect.value = w / h; },
    update(dt, time, visible, melt, vel, pointer, w, h) {
      const u = mat.uniforms;
      mesh.visible = visible > 0.001 && melt < 0.999;
      if (!mesh.visible) return;
      u.uTime.value = time;
      u.uVisible.value = visible;
      u.uMelt.value = melt;
      u.uVel.value += (vel - u.uVel.value) * 0.1;
      ripple *= Math.exp(-dt * 1.4);
      if (pointer.x > -1000) {
        const px = pointer.x / w, py = 1 - pointer.y / h;
        const speed = Math.hypot(px - lastPx, py - lastPy) / Math.max(dt, 1e-3);
        lastPx = px; lastPy = py;
        ripple = Math.max(ripple, Math.min(0.8, speed * 0.12), pointer.tap * 0.9);
        u.uPointer.value.lerp(target.set(px, py), 0.2);
      }
      u.uRipple.value = ripple;
    },
  };
}
