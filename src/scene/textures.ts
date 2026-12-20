import * as THREE from 'three';

/**
 * Generates a soft feathered mist cloud texture for layered atmospheric depth planes.
 */
export function createMistTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    // Layer overlapping offset soft radial puffs for an organic painterly fog veil
    const lobes = [
      { x: 0.5, y: 0.5, r: 0.48, a: 0.45 },
      { x: 0.34, y: 0.46, r: 0.34, a: 0.32 },
      { x: 0.66, y: 0.54, r: 0.36, a: 0.30 },
      { x: 0.48, y: 0.36, r: 0.3, a: 0.22 },
      { x: 0.54, y: 0.64, r: 0.28, a: 0.2 },
    ];

    for (const lobe of lobes) {
      const cx = lobe.x * size;
      const cy = lobe.y * size;
      const rad = lobe.r * size;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grad.addColorStop(0, `rgba(255, 255, 255, ${lobe.a})`);
      grad.addColorStop(0.45, `rgba(255, 255, 255, ${lobe.a * 0.45})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a delicate luminous bokeh mote sprite for drifting suspended particles.
 */
export function createParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.22, 'rgba(255, 250, 238, 0.78)');
    grad.addColorStop(0.55, 'rgba(210, 224, 255, 0.22)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a subtle radial brushed-metal roughness variation map for the gilded portal rings.
 */
export function createBrushedMetalRoughnessTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = 'rgb(72, 72, 72)';
    ctx.fillRect(0, 0, size, size);

    // Subtle horizontal micro-grain lines representing brushed gallery brass
    for (let y = 0; y < size; y += 1) {
      const n = Math.sin(y * 12.9898) * 43758.5453;
      const frac = n - Math.floor(n);
      const val = Math.floor(46 + frac * 48);
      ctx.fillStyle = `rgb(${val}, ${val}, ${val})`;
      ctx.fillRect(0, y, size, 1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 2);
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  // Roughness maps remain in linear color space
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a soft translucent radial glow pool placed beneath the floating sculpture
 * so the gallery floor anchors the piece with delicate reflected color.
 */
export function createFloorGlowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    ctx.clearRect(0, 0, size, size);

    const grad = ctx.createRadialGradient(cx, cx, 10, cx, cx, cx);
    grad.addColorStop(0, 'rgba(223, 193, 132, 0.34)');
    grad.addColorStop(0.24, 'rgba(42, 191, 185, 0.24)');
    grad.addColorStop(0.54, 'rgba(106, 70, 184, 0.16)');
    grad.addColorStop(0.82, 'rgba(15, 16, 46, 0.04)');
    grad.addColorStop(1, 'rgba(11, 12, 34, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a delicate concentric floor ripple alpha map so the horizon plane
 * dissolves seamlessly into the deep indigo fog.
 */
export function createFloorRippleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    ctx.fillStyle = '#0c0d24';
    ctx.fillRect(0, 0, size, size);

    const baseGrad = ctx.createRadialGradient(cx, cx, 8, cx, cx, cx * 0.96);
    baseGrad.addColorStop(0, '#22214e');
    baseGrad.addColorStop(0.35, '#131636');
    baseGrad.addColorStop(0.75, '#0d0f28');
    baseGrad.addColorStop(1, '#0b0c22');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle concentric engraved gallery rings suggesting ripples on still water
    for (let i = 1; i <= 7; i += 1) {
      const r = i * 32;
      ctx.beginPath();
      ctx.arc(cx, cx, r, 0, Math.PI * 2);
      ctx.strokeStyle =
        i % 3 === 0
          ? 'rgba(223, 193, 132, 0.14)'
          : 'rgba(84, 198, 200, 0.09)';
      ctx.lineWidth = i % 3 === 0 ? 1.4 : 0.9;
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;
  return texture;
}
