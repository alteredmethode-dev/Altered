/**
 * Custom GLSL shaders for the deep indigo atmosphere dome, the undistorted
 * main ALTERED artwork plane (additive light reflections & pulse glow only —
 * zero vertex or UV distortion), and soft volumetric light shafts.
 */

export const SKY_DOME_VERTEX = /* glsl */ `
  varying vec3 vWorldDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const SKY_DOME_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldDir;

  void main() {
    vec3 dir = normalize(vWorldDir);
    float y = dir.y * 0.5 + 0.5;

    vec3 nadir = vec3(0.025, 0.028, 0.09);
    vec3 horizonIndigo = vec3(0.055, 0.062, 0.175);
    vec3 midViolet = vec3(0.125, 0.068, 0.25);
    vec3 zenith = vec3(0.024, 0.026, 0.088);

    vec3 col = mix(nadir, horizonIndigo, smoothstep(0.08, 0.44, y));
    col = mix(col, midViolet, smoothstep(0.42, 0.68, y) * 0.68);
    col = mix(col, zenith, smoothstep(0.62, 0.96, y));

    float breathe = sin(uTime * 0.16) * 0.035;
    vec3 violetCenter = normalize(vec3(-0.3, 0.22 + breathe, -0.9));
    vec3 tealCenter = normalize(vec3(0.42, -0.1 - breathe, -0.88));

    col += vec3(0.26, 0.12, 0.46) * pow(max(0.0, dot(dir, violetCenter)), 3.0) * 0.44;
    col += vec3(0.08, 0.40, 0.46) * pow(max(0.0, dot(dir, tealCenter)), 3.6) * 0.38;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const ARTWORK_RELIEF_VERTEX = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    // Strictly flat, rigid geometry — zero vertex displacement or bending
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ARTWORK_RELIEF_FRAGMENT = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uUvScale;
  uniform vec2 uUvOffset;
  uniform float uTime;
  uniform float uPulse;
  uniform vec2 uPulseOrigin;
  uniform vec2 uCursorUv;
  uniform float uCursorEnergy;
  uniform float uEdgeFeatherY;

  varying vec2 vUv;

  void main() {
    // Exact aspect-preserving cover UV mapping with zero warping or ripple distortion
    vec2 uv = (vUv - 0.5) * uUvScale + 0.5 + uUvOffset;
    vec3 color = texture2D(uTexture, clamp(uv, 0.001, 0.999)).rgb;

    // Pure additive light reflections only (underlying image pixels stay 100% intact)
    float belowWater = smoothstep(0.60, 0.46, uv.y);
    float waterlineBand = exp(-pow((uv.y - 0.565) * 16.0, 2.0));

    // Gentle moving light glint over water without disturbing texture coordinates
    float caustic =
      sin(uv.x * 38.0 + uTime * 1.1 + sin(uv.y * 24.0 - uTime * 0.7)) *
      sin(uv.y * 32.0 - uTime * 0.95 + cos(uv.x * 20.0 + uTime * 0.65));
    caustic = max(0.0, caustic);
    color += vec3(0.032, 0.075, 0.09) * caustic * belowWater * 0.28;

    // Soft moonlight reflection shimmer on the lake line
    float moonSparkle = exp(-pow(length((uv - vec2(0.5, 0.69)) * vec2(3.6, 4.2)), 2.0));
    color += vec3(0.065, 0.048, 0.025) * moonSparkle * (0.55 + 0.45 * sin(uTime * 1.15));
    color += vec3(0.045, 0.08, 0.10) * waterlineBand * (0.45 + 0.55 * sin(uv.x * 24.0 - uTime * 1.6));

    // Soft luminous cursor halo reflection (pure light overlay, zero distortion)
    float cDist = length((vUv - uCursorUv) * vec2(1.33, 1.0));
    float cursorSheen = exp(-cDist * 5.2) * uCursorEnergy;
    color += mix(vec3(0.24, 0.84, 0.82), vec3(0.88, 0.72, 0.98), 0.45) * cursorSheen * 0.12;

    // Expanding luminous ring reflection on click / VSTOUPIT (zero pixel displacement)
    if (uPulse > 0.001) {
      float pDist = length((vUv - uPulseOrigin) * vec2(1.33, 1.0));
      float waveRadius = uPulse * 1.02;
      float ring = exp(-pow((pDist - waveRadius) * 10.5, 2.0)) * (1.0 - smoothstep(0.55, 1.0, uPulse));
      color += mix(vec3(0.92, 0.78, 0.50), vec3(0.24, 0.86, 0.84), 0.42) * ring * 0.34;
    }

    // Subtle cosmic crescent breathing glow
    float crescentGlow = exp(-pow(length((uv - vec2(0.5, 0.87)) * vec2(2.8, 3.8)), 2.0));
    color += vec3(0.065, 0.02, 0.05) * crescentGlow * (0.5 + 0.5 * sin(uTime * 0.6));

    // Clean edge blend (deeper top/bottom feather on portrait phones so full artwork melts into the cosmos)
    float edgeX = smoothstep(0.0, 0.02, vUv.x) * smoothstep(1.0, 0.98, vUv.x);
    float fy = max(0.02, uEdgeFeatherY);
    float edgeY = smoothstep(0.0, fy, vUv.y) * smoothstep(1.0, 1.0 - fy, vUv.y);
    float alpha = edgeX * edgeY;

    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

export const LIGHT_RAY_VERTEX = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const LIGHT_RAY_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;

  void main() {
    float vertical = smoothstep(0.0, 0.52, vUv.y) * smoothstep(1.0, 0.62, vUv.y);
    float horizontal = 1.0 - abs(vUv.x - 0.5) * 2.0;
    horizontal = pow(max(0.0, horizontal), 2.4);

    float shimmer = 0.84 + 0.16 * sin(uTime * 0.34 + uSeed + vUv.y * 2.4);
    float alpha = vertical * horizontal * uOpacity * shimmer;

    gl_FragColor = vec4(uColor, alpha);
  }
`;
