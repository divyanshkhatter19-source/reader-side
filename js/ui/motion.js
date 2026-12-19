// Phone tilt (device orientation), shared by the book card and the 3D aisle.
// iOS only hands it out after a tap, so enableMotion() must run inside one.
export const motion = { on: false, beta: 0, gamma: 0 };
let asked = false;

function onOrient(e) {
  if (e.gamma == null || e.beta == null) return;
  motion.beta = e.beta; motion.gamma = e.gamma; motion.on = true;
}

export function enableMotion() {
  if (asked) return;
  if (!matchMedia('(pointer: coarse)').matches) return;
  const D = window.DeviceOrientationEvent;
  if (!D) return;
  asked = true;
  if (typeof D.requestPermission === 'function') {
    D.requestPermission().then((s) => { if (s === 'granted') addEventListener('deviceorientation', onOrient); }).catch(() => { asked = false; });
  } else addEventListener('deviceorientation', onOrient);
}
