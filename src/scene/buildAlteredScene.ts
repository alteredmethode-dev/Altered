import * as THREE from 'three';
import type { AlteredSceneHandle } from '../types/app';
import {
  ARTWORK_RELIEF_FRAGMENT,
  ARTWORK_RELIEF_VERTEX,
  LIGHT_RAY_FRAGMENT,
  LIGHT_RAY_VERTEX,
  SKY_DOME_FRAGMENT,
  SKY_DOME_VERTEX,
} from './shaders';
import { createMistTexture, createParticleTexture } from './textures';

const MAIN_ARTWORK_URL = '/assets/aistudio/altered_985c18b9.jpg';

interface BuildAlteredSceneOptions {
  container: HTMLElement;
  onContextLost?: () => void;
  onContextRestored?: () => void;
  onTextureReady?: () => void;
}

function detectSoftwareGl(): boolean {
  const probeCanvas = document.createElement('canvas');
  const gl = probeCanvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

/**
 * Builds a sleek floating curved orbital accent arc framing deep space around the artwork.
 */
function createOrbitalArcGeometry(
  rx: number,
  ry: number,
  zAmp: number,
  startA: number,
  endA: number,
  tubeR: number
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = 40;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const a = THREE.MathUtils.lerp(startA, endA, t);
    pts.push(new THREE.Vector3(Math.cos(a) * rx, Math.sin(a) * ry, Math.sin(t * Math.PI) * zAmp));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, tubeR, 10, false);
}

/**
 * Initializes the interactive ALTERED 3D environment with the main artwork kept
 * strictly flat, rigid, and aspect-accurate (zero warping, stretching, or ripples
 * on faces, moon, or landscape). Depth and motion are carried by gentle zoom,
 * flat parallax, drifting mist veils, volumetric light rays, orbital arcs, and
 * multi-depth luminous particles.
 */
export function buildAlteredScene({
  container,
  onContextLost,
  onContextRestored,
  onTextureReady,
}: BuildAlteredSceneOptions): AlteredSceneHandle {
  const isSoftwareGl = detectSoftwareGl();
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = false;
  container.appendChild(renderer.domElement);

  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    onContextLost?.();
  };
  const handleContextRestored = () => {
    onContextRestored?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090a1c);
  scene.fog = new THREE.FogExp2(0x090a1c, 0.024);

  const fovDeg = 42;
  const baseCameraZ = 7.4;
  const camera = new THREE.PerspectiveCamera(fovDeg, width / height, 0.1, 120);
  camera.position.set(0, 0, baseCameraZ);

  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const mistTex = createMistTexture();
  const particleTex = createParticleTexture();

  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
    disposableGeometries.push(geo);
    return geo;
  };
  const trackMat = <T extends THREE.Material>(mat: T): T => {
    disposableMaterials.push(mat);
    return mat;
  };

  // --- 1. Deep Atmospheric Indigo / Violet Sky Dome ---
  const skyUniforms = { uTime: { value: 0 } };
  const skyGeo = trackGeo(new THREE.SphereGeometry(54, 40, 28));
  const skyMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      vertexShader: SKY_DOME_VERTEX,
      fragmentShader: SKY_DOME_FRAGMENT,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    })
  );
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // --- 2. Strictly Flat, Undistorted Main Artwork Plane ---
  const artworkGroup = new THREE.Group();
  scene.add(artworkGroup);

  let artworkAspect = 4 / 3;
  let artworkLoaded = false;

  const artworkUniforms = {
    uTexture: { value: new THREE.Texture() },
    uUvScale: { value: new THREE.Vector2(1, 1) },
    uUvOffset: { value: new THREE.Vector2(0, 0) },
    uTime: { value: 0 },
    uPulse: { value: 0 },
    uPulseOrigin: { value: new THREE.Vector2(0.5, 0.56) },
    uCursorUv: { value: new THREE.Vector2(0.5, 0.5) },
    uCursorEnergy: { value: 0 },
    uEdgeFeatherY: { value: 0.02 },
  };

  // Single flat rigid quad guarantees zero geometry deformation
  const artworkGeo = trackGeo(new THREE.PlaneGeometry(1, 1, 1, 1));
  const artworkMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: artworkUniforms,
      vertexShader: ARTWORK_RELIEF_VERTEX,
      fragmentShader: ARTWORK_RELIEF_FRAGMENT,
      transparent: true,
      depthWrite: false,
      fog: false,
    })
  );
  const artworkMesh = new THREE.Mesh(artworkGeo, artworkMat);
  artworkMesh.position.set(0, 0, -1.15);
  artworkMesh.visible = false;
  artworkGroup.add(artworkMesh);

  // Overscan keeps the flat plane seamlessly covering the viewport during slow zoom & flat parallax
  let baseFrustumW = 1;
  let baseFrustumH = 1;
  let basePlaneW = 1;
  let basePlaneH = 1;
  let basePlaneY = 0;
  let isPortraitFit = false;
  const overscan = 1.09;

  const updateArtworkLayout = (viewportW: number, viewportH: number) => {
    const viewAspect = Math.max(viewportW / Math.max(viewportH, 1), 0.3);
    const dist = baseCameraZ - artworkMesh.position.z;
    baseFrustumH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(fovDeg * 0.5));
    baseFrustumW = baseFrustumH * viewAspect;

    if (viewAspect < artworkAspect * 0.96) {
      // Portrait / narrow mobile: fit full artwork WIDTH so BOTH faces, moon, and crescent stay 100% visible
      isPortraitFit = true;
      basePlaneW = baseFrustumW * 1.02;
      basePlaneH = basePlaneW / artworkAspect;
      // Lift slightly into the upper sanctuary above the lower text & button
      basePlaneY = Math.min(baseFrustumH * 0.14, (baseFrustumH - basePlaneH) * 0.42);
      artworkUniforms.uUvScale.value.set(1, 1);
      artworkUniforms.uUvOffset.value.set(0, 0);
      artworkUniforms.uEdgeFeatherY.value = 0.12;
    } else {
      // Landscape / desktop: aspect-accurate cover framing centered so both faces sit cleanly above text
      isPortraitFit = false;
      basePlaneW = baseFrustumW * overscan;
      basePlaneH = baseFrustumH * overscan;
      basePlaneY = 0;
      artworkUniforms.uEdgeFeatherY.value = 0.02;

      if (viewAspect > artworkAspect) {
        const scaleY = artworkAspect / viewAspect;
        artworkUniforms.uUvScale.value.set(1, scaleY);
        artworkUniforms.uUvOffset.value.set(0, -0.02);
      } else {
        const scaleX = viewAspect / artworkAspect;
        artworkUniforms.uUvScale.value.set(scaleX, 1);
        artworkUniforms.uUvOffset.value.set(0, 0);
      }
    }

    artworkMesh.position.y = basePlaneY;
    artworkMesh.scale.set(basePlaneW, basePlaneH, 1);
  };
  updateArtworkLayout(width, height);

  const textureLoader = new THREE.TextureLoader();
  let disposed = false;
  const loadedTextureRef: { current: THREE.Texture | null } = { current: null };

  const artworkTexture = textureLoader.load(
    MAIN_ARTWORK_URL,
    (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(maxAnisotropy, 8);
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;

      const img = tex.image as HTMLImageElement | ImageBitmap | undefined;
      if (img && 'width' in img && 'height' in img && img.width && img.height) {
        artworkAspect = img.width / img.height;
      }

      artworkUniforms.uTexture.value = tex;
      artworkLoaded = true;
      artworkMesh.visible = true;
      updateArtworkLayout(
        container.clientWidth || window.innerWidth,
        container.clientHeight || window.innerHeight
      );
      onTextureReady?.();
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    },
    undefined,
    () => {
      if (!disposed) {
        onContextLost?.();
      }
    }
  );
  loadedTextureRef.current = artworkTexture;

  // --- 3. Delicate Moving 3D Orbital Halo Arcs (framing edges without touching faces) ---
  const orbitGroup = new THREE.Group();
  orbitGroup.position.set(0, 0.08, 0.65);
  scene.add(orbitGroup);

  const goldArcMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xe6c786,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const tealArcMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x3fd6d0,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const violetArcMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x9b6df0,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  const outerGoldArc = new THREE.Mesh(
    trackGeo(createOrbitalArcGeometry(5.15, 3.05, 0.85, -0.55, 0.95, 0.014)),
    goldArcMat
  );
  outerGoldArc.rotation.set(0.16, -0.1, 0.08);
  orbitGroup.add(outerGoldArc);

  const innerTealArc = new THREE.Mesh(
    trackGeo(createOrbitalArcGeometry(4.8, 2.95, -0.75, 2.15, 3.75, 0.018)),
    tealArcMat
  );
  innerTealArc.rotation.set(-0.14, 0.14, -0.06);
  orbitGroup.add(innerTealArc);

  const upperVioletArc = new THREE.Mesh(
    trackGeo(createOrbitalArcGeometry(4.35, 2.65, 0.55, 0.85, 2.25, 0.012)),
    violetArcMat
  );
  upperVioletArc.rotation.set(0.24, 0.04, 0.04);
  orbitGroup.add(upperVioletArc);

  // --- 4. Foreground Volumetric Light Shafts ---
  const rayUniformsList: Array<{ uTime: { value: number } }> = [];
  const raySpecs = [
    {
      pos: new THREE.Vector3(-4.4, 2.2, 0.35),
      rotZ: -0.45,
      w: 5.4,
      h: 12.2,
      color: 0xdab8ff,
      opacity: 0.065,
      seed: 0.4,
    },
    {
      pos: new THREE.Vector3(4.2, 2.0, 0.25),
      rotZ: 0.44,
      w: 5.8,
      h: 12.6,
      color: 0x45d6d0,
      opacity: 0.065,
      seed: 2.1,
    },
    {
      pos: new THREE.Vector3(0.0, 3.1, 0.05),
      rotZ: 0.02,
      w: 6.4,
      h: 11.8,
      color: 0xf1d49c,
      opacity: 0.055,
      seed: 4.3,
    },
  ];

  const rayPlaneGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
  for (const spec of raySpecs) {
    const uniforms = {
      uColor: { value: new THREE.Color(spec.color) },
      uOpacity: { value: spec.opacity },
      uTime: { value: 0 },
      uSeed: { value: spec.seed },
    };
    rayUniformsList.push(uniforms);
    const rayMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: LIGHT_RAY_VERTEX,
        fragmentShader: LIGHT_RAY_FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const mesh = new THREE.Mesh(rayPlaneGeo, rayMat);
    mesh.position.copy(spec.pos);
    mesh.rotation.z = spec.rotZ;
    mesh.scale.set(spec.w, spec.h, 1);
    mesh.renderOrder = 2;
    scene.add(mesh);
  }

  // --- 5. Layered Drifting Mist Veils for Deep Atmospheric Volume ---
  interface MistVeil {
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    speed: number;
    phase: number;
    ampX: number;
    depthFactor: number;
  }
  const mistVeils: MistVeil[] = [];
  const mistPlaneGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
  const mistSpecs = [
    { x: -4.4, y: -2.0, z: 0.65, sx: 8.8, sy: 4.4, color: 0x6740bc, op: 0.14, sp: 0.2, ph: 0.2, df: 0.48 },
    { x: 4.6, y: -2.1, z: 0.55, sx: 9.2, sy: 4.6, color: 0x1ea8a8, op: 0.13, sp: 0.17, ph: 1.7, df: 0.42 },
    { x: 0.0, y: -2.7, z: 0.9, sx: 13.5, sy: 3.8, color: 0x1a1746, op: 0.22, sp: 0.13, ph: 4.1, df: 0.56 },
    { x: -3.2, y: 2.35, z: 0.45, sx: 8.4, sy: 3.9, color: 0x803e84, op: 0.09, sp: 0.15, ph: 2.5, df: 0.34 },
    { x: 3.5, y: 2.1, z: 0.5, sx: 8.2, sy: 3.6, color: 0x267f9a, op: 0.085, sp: 0.18, ph: 5.0, df: 0.38 },
  ];

  for (const s of mistSpecs) {
    const mat = trackMat(
      new THREE.MeshBasicMaterial({
        map: mistTex,
        color: s.color,
        transparent: true,
        opacity: s.op,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const mesh = new THREE.Mesh(mistPlaneGeo, mat);
    mesh.position.set(s.x, s.y, s.z);
    mesh.scale.set(s.sx, s.sy, 1);
    mesh.renderOrder = 3;
    scene.add(mesh);
    mistVeils.push({
      mesh,
      baseX: s.x,
      baseY: s.y,
      speed: s.sp,
      phase: s.ph,
      ampX: 0.65,
      depthFactor: s.df,
    });
  }

  // --- 6. Multi-Depth Moving Luminous Particles (Drifting Softly in 3D Space) ---
  const createParticleLayer = (
    count: number,
    size: number,
    zMin: number,
    zMax: number,
    opacity: number
  ) => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0xf4dc9f), // warm gold
      new THREE.Color(0x5ee5de), // luminous turquoise
      new THREE.Color(0xc69df8), // lotus violet
      new THREE.Color(0xf6f2fc), // moonlight ivory
    ];

    for (let i = 0; i < count; i += 1) {
      const seedBase = i * 19.31 + size * 100;
      const r1 = (Math.sin(seedBase + 1.2) * 43758.5453) % 1;
      const r2 = (Math.sin(seedBase + 3.7) * 43758.5453) % 1;
      const r3 = (Math.sin(seedBase + 7.1) * 43758.5453) % 1;
      const u1 = r1 < 0 ? r1 + 1 : r1;
      const u2 = r2 < 0 ? r2 + 1 : r2;
      const u3 = r3 < 0 ? r3 + 1 : r3;

      positions[i * 3] = (u1 - 0.5) * 15.0;
      positions[i * 3 + 1] = (u2 - 0.5) * 9.0;
      positions[i * 3 + 2] = zMin + u3 * (zMax - zMin);

      velocities[i * 3] = (u2 - 0.5) * 0.16;
      velocities[i * 3 + 1] = 0.08 + u3 * 0.22;
      velocities[i * 3 + 2] = (u1 - 0.5) * 0.18;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = trackGeo(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = trackMat(
      new THREE.PointsMaterial({
        size,
        map: particleTex,
        vertexColors: true,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      })
    );
    const points = new THREE.Points(geo, mat);
    points.renderOrder = 4;
    scene.add(points);
    return { points, positions, velocities, count, zMin, zMax };
  };

  const midParticles = createParticleLayer(170, 0.11, 0.3, 2.4, 0.72);
  const nearParticles = createParticleLayer(85, 0.22, 2.5, 4.7, 0.48);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // --- 7. Smooth Undistorted Parallax, Drag, Light Reflection Halo & Click Pulse ---
  let targetPointerX = 0;
  let targetPointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let isDragging = false;
  let lastDragX = 0;
  let lastDragY = 0;

  let cursorUvX = 0.5;
  let cursorUvY = 0.5;
  let smoothCursorX = 0.5;
  let smoothCursorY = 0.5;
  let targetCursorEnergy = 0;
  let smoothCursorEnergy = 0;

  let pulseProgress = 0;
  let pulseActive = false;

  const triggerWaveAt = (uvX: number, uvY: number) => {
    artworkUniforms.uPulseOrigin.value.set(
      THREE.MathUtils.clamp(uvX, 0.05, 0.95),
      THREE.MathUtils.clamp(uvY, 0.05, 0.95)
    );
    pulseProgress = 0.01;
    pulseActive = true;
    if (prefersReducedMotion && artworkLoaded) {
      artworkUniforms.uPulse.value = 0.38;
      renderer.render(scene, camera);
      window.setTimeout(() => {
        if (!disposed) {
          artworkUniforms.uPulse.value = 0;
          renderer.render(scene, camera);
        }
      }, 420);
    }
  };

  const updatePointerCoords = (clientX: number, clientY: number) => {
    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    const nx = (clientX / w) * 2 - 1;
    const ny = (clientY / h) * 2 - 1;
    targetPointerX = THREE.MathUtils.clamp(nx, -1, 1);
    targetPointerY = THREE.MathUtils.clamp(ny, -1, 1);
    cursorUvX = THREE.MathUtils.clamp(clientX / w, 0, 1);
    cursorUvY = THREE.MathUtils.clamp(1 - clientY / h, 0, 1);
    targetCursorEnergy = 1.0;
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (isDragging) {
      const dx = (e.clientX - lastDragX) / Math.max(window.innerWidth, 1);
      const dy = (e.clientY - lastDragY) / Math.max(window.innerHeight, 1);
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      dragOffsetX = THREE.MathUtils.clamp(dragOffsetX + dx * 2.0, -0.85, 0.85);
      dragOffsetY = THREE.MathUtils.clamp(dragOffsetY + dy * 1.6, -0.7, 0.7);
    }
    updatePointerCoords(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: PointerEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a')) return;

    isDragging = true;
    lastDragX = e.clientX;
    lastDragY = e.clientY;
    updatePointerCoords(e.clientX, e.clientY);
    triggerWaveAt(cursorUvX, cursorUvY);
  };

  const handlePointerUp = () => {
    isDragging = false;
  };

  const handlePointerLeave = () => {
    isDragging = false;
    targetPointerX = 0;
    targetPointerY = 0;
    targetCursorEnergy = 0;
  };

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerdown', handlePointerDown, { passive: true });
  window.addEventListener('pointerup', handlePointerUp, { passive: true });
  document.addEventListener('pointerleave', handlePointerLeave);

  const handleResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    updateArtworkLayout(w, h);
    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    }
  };
  window.addEventListener('resize', handleResize);

  let frameId = 0;
  let lastNow = performance.now();
  let elapsed = 0;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 90);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 6);
  }

  const updateParticleLayer = (
    layer: ReturnType<typeof createParticleLayer>,
    dt: number,
    swayScale: number
  ) => {
    const pos = layer.positions;
    const vel = layer.velocities;
    for (let i = 0; i < layer.count; i += 1) {
      const idx = i * 3;
      pos[idx] += vel[idx] * dt;
      pos[idx + 1] += vel[idx + 1] * dt;
      pos[idx + 2] += vel[idx + 2] * dt;

      if (pos[idx + 1] > 4.6) pos[idx + 1] = -4.6;
      if (pos[idx] > 7.6) pos[idx] = -7.6;
      if (pos[idx] < -7.6) pos[idx] = 7.6;
      if (pos[idx + 2] > layer.zMax) pos[idx + 2] = layer.zMin;
      if (pos[idx + 2] < layer.zMin) pos[idx + 2] = layer.zMax;
    }
    const attr = layer.points.geometry.getAttribute('position') as THREE.BufferAttribute;
    attr.needsUpdate = true;

    layer.points.position.x = -smoothPointerX * swayScale;
    layer.points.position.y = smoothPointerY * swayScale * 0.55;
  };

  const updateScene = (dt: number) => {
    elapsed += dt;

    skyUniforms.uTime.value = elapsed;
    artworkUniforms.uTime.value = elapsed;

    if (!isDragging) {
      dragOffsetX = THREE.MathUtils.damp(dragOffsetX, 0, 1.35, dt);
      dragOffsetY = THREE.MathUtils.damp(dragOffsetY, 0, 1.35, dt);
      targetCursorEnergy = Math.max(0, targetCursorEnergy - dt * 0.85);
    }

    const combinedX = THREE.MathUtils.clamp(targetPointerX + dragOffsetX, -1.0, 1.0);
    const combinedY = THREE.MathUtils.clamp(targetPointerY + dragOffsetY, -1.0, 1.0);

    smoothPointerX = THREE.MathUtils.damp(smoothPointerX, combinedX, 3.0, dt);
    smoothPointerY = THREE.MathUtils.damp(smoothPointerY, combinedY, 3.0, dt);

    smoothCursorX = THREE.MathUtils.damp(smoothCursorX, cursorUvX, 6.2, dt);
    smoothCursorY = THREE.MathUtils.damp(smoothCursorY, cursorUvY, 6.2, dt);
    smoothCursorEnergy = THREE.MathUtils.damp(smoothCursorEnergy, targetCursorEnergy, 3.2, dt);

    artworkUniforms.uCursorUv.value.set(smoothCursorX, smoothCursorY);
    artworkUniforms.uCursorEnergy.value = smoothCursorEnergy;

    if (pulseActive) {
      pulseProgress += dt * 0.62;
      if (pulseProgress >= 1.0) {
        pulseProgress = 0;
        pulseActive = false;
      }
      artworkUniforms.uPulse.value = pulseProgress;
    } else {
      artworkUniforms.uPulse.value = 0;
    }

    for (const u of rayUniformsList) {
      u.uTime.value = elapsed;
    }

    // Keep artwork plane strictly parallel to camera (ZERO rotation/skew/perspective distortion!)
    // Use only uniform slow breathing zoom + clamped flat translation parallax
    const slowZoom = isPortraitFit
      ? 1.0 + Math.sin(elapsed * 0.14) * 0.015 + 0.015
      : 1.0 + Math.sin(elapsed * 0.14) * 0.022 + 0.022;
    artworkMesh.scale.set(basePlaneW * slowZoom, basePlaneH * slowZoom, 1);
    artworkMesh.position.y = basePlaneY;

    const maxPanX = isPortraitFit ? 0.06 : baseFrustumW * (overscan * slowZoom - 1) * 0.42;
    const maxPanY = isPortraitFit ? 0.08 : baseFrustumH * (overscan * slowZoom - 1) * 0.42;
    artworkGroup.position.x = THREE.MathUtils.clamp(-smoothPointerX * 0.22, -maxPanX, maxPanX);
    artworkGroup.position.y = THREE.MathUtils.clamp(smoothPointerY * 0.15, -maxPanY, maxPanY);
    artworkGroup.rotation.set(0, 0, 0);

    // Rich 3D motion & parallax live on the atmospheric layers surrounding the image
    orbitGroup.rotation.y = smoothPointerX * 0.24 + Math.sin(elapsed * 0.2) * 0.14;
    orbitGroup.rotation.x = smoothPointerY * 0.14 + Math.cos(elapsed * 0.22) * 0.08;
    outerGoldArc.rotation.z = 0.08 + Math.sin(elapsed * 0.18) * 0.12;
    innerTealArc.rotation.z = -0.06 - Math.cos(elapsed * 0.16) * 0.14;
    upperVioletArc.rotation.z = 0.04 + Math.sin(elapsed * 0.23) * 0.1;

    for (const v of mistVeils) {
      v.mesh.position.x =
        v.baseX + Math.sin(elapsed * v.speed + v.phase) * v.ampX - smoothPointerX * v.depthFactor;
      v.mesh.position.y =
        v.baseY +
        Math.cos(elapsed * v.speed * 0.7 + v.phase) * 0.2 +
        smoothPointerY * v.depthFactor * 0.5;
    }

    updateParticleLayer(midParticles, dt, 0.52);
    updateParticleLayer(nearParticles, dt, 0.96);

    // Keep camera strictly front-facing (zero perspective tilt onto the artwork plane)
    camera.position.set(0, 0, baseCameraZ);
    camera.rotation.set(0, 0, 0);
  };

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min((now - lastNow) * 0.001, 0.05);
    lastNow = now;

    updateScene(dt);
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  updateScene(0.016);
  renderer.render(scene, camera);

  if (!prefersReducedMotion) {
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  return {
    triggerPulse() {
      triggerWaveAt(0.5, 0.54);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      for (const geo of disposableGeometries) geo.dispose();
      for (const mat of disposableMaterials) mat.dispose();
      loadedTextureRef.current?.dispose();
      mistTex.dispose();
      particleTex.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
