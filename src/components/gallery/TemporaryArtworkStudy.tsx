import type { TemporaryStudyKey } from '../../types/app';

interface TemporaryArtworkStudyProps {
  studyKey: TemporaryStudyKey;
  title: string;
}

/**
 * Shared human silhouette helper ensuring realistic, natural, unwarped proportions
 * across the 14 temporary atmospheric study visuals (#07–#20).
 */
function StandingSilhouette({
  x,
  y,
  scale = 1,
  fill = '#080918',
  opacity = 0.96,
  facing = 1,
}: {
  x: number;
  y: number;
  scale?: number;
  fill?: string;
  opacity?: number;
  facing?: 1 | -1;
}) {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale * facing}, ${scale})`}
      fill={fill}
      opacity={opacity}
    >
      {/* Head */}
      <ellipse cx="0" cy="-148" rx="13" ry="16" />
      {/* Neck & shoulders / minimalist coat silhouette */}
      <path d="M -5 -134 L 5 -134 L 9 -124 C 24 -120 30 -106 31 -86 L 34 -34 L 24 -32 L 21 -74 L 18 -14 L 18 0 L 6 0 L 3 -58 L -3 -58 L -6 0 L -18 0 L -18 -14 L -21 -74 L -24 -32 L -34 -34 L -31 -86 C -30 -106 -24 -120 -9 -124 Z" />
    </g>
  );
}

function SeatedSilhouette({
  x,
  y,
  scale = 1,
  fill = '#080918',
  facing = 1,
}: {
  x: number;
  y: number;
  scale?: number;
  fill?: string;
  facing?: 1 | -1;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * facing}, ${scale})`} fill={fill}>
      <ellipse cx="4" cy="-118" rx="12" ry="14.5" />
      <path d="M -2 -104 L 8 -104 L 12 -92 C 20 -86 20 -66 18 -54 L 40 -48 L 44 -4 L 32 -4 L 28 -36 L -8 -36 L -12 -82 C -12 -94 -8 -100 -2 -104 Z" />
    </g>
  );
}

/**
 * Bespoke atmospheric study SVG compositions for gallery slots 07–20.
 * Strictly styled in ALTERED's deep indigo, violet, turquoise, and soft-gold
 * palette and clearly labeled as temporary visuals in the gallery UI.
 */
export function TemporaryArtworkStudy({ studyKey, title }: TemporaryArtworkStudyProps) {
  return (
    <svg
      viewBox="0 0 800 600"
      role="img"
      aria-label={title}
      className="h-full w-full block"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="bg-indigo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090a20" />
          <stop offset="55%" stopColor="#16143a" />
          <stop offset="100%" stopColor="#0a1226" />
        </linearGradient>
        <radialGradient id="glow-teal" cx="50%" cy="48%" r="55%">
          <stop offset="0%" stopColor="#35cbc6" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#1c6882" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#090a20" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glow-violet" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#a05ee0" stopOpacity="0.42" />
          <stop offset="55%" stopColor="#4c287d" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#090a20" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glow-gold" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor="#ecd092" stopOpacity="0.52" />
          <stop offset="48%" stopColor="#9e7438" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#090a20" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="beam-down" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f2dcb0" stopOpacity="0.56" />
          <stop offset="55%" stopColor="#62d7d2" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#121434" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="800" height="600" fill="url(#bg-indigo)" />

      {studyKey === 'backs-turned' && (
        <g>
          <ellipse cx="260" cy="270" rx="260" ry="260" fill="url(#glow-violet)" />
          <ellipse cx="560" cy="270" rx="260" ry="260" fill="url(#glow-teal)" />
          <rect x="0" y="472" width="800" height="128" fill="#090b1d" />
          <line x1="0" y1="472" x2="800" y2="472" stroke="#e5c685" strokeOpacity="0.18" />
          <StandingSilhouette x={346} y={482} scale={1.55} fill="#0c0a1f" facing={-1} />
          <StandingSilhouette x={454} y={482} scale={1.55} fill="#091124" facing={1} />
          <line x1="400" y1="150" x2="400" y2="480" stroke="#e5c685" strokeOpacity="0.22" strokeDasharray="3 8" />
        </g>
      )}

      {studyKey === 'cliff-edge' && (
        <g>
          <ellipse cx="520" cy="210" rx="340" ry="260" fill="url(#glow-teal)" />
          <ellipse cx="240" cy="180" rx="300" ry="240" fill="url(#glow-violet)" />
          <circle cx="585" cy="155" r="44" fill="#efe4c8" fillOpacity="0.72" />
          <circle cx="585" cy="155" r="88" fill="url(#glow-gold)" />
          {/* Distant horizon ridges */}
          <path d="M 0 365 Q 190 320 380 355 T 800 335 L 800 600 L 0 600 Z" fill="#111634" opacity="0.7" />
          <path d="M 0 410 Q 220 380 460 415 T 800 390 L 800 600 L 0 600 Z" fill="#0d1129" opacity="0.85" />
          {/* Foreground cliff edge */}
          <path d="M 0 330 L 265 348 L 320 402 L 302 600 L 0 600 Z" fill="#070816" />
          <path d="M 0 330 L 265 348 L 320 402" fill="none" stroke="#e5c685" strokeOpacity="0.28" strokeWidth="1.5" />
          <StandingSilhouette x={252} y={352} scale={0.72} fill="#060714" />
        </g>
      )}

      {studyKey === 'long-table' && (
        <g>
          <ellipse cx="400" cy="240" rx="360" ry="260" fill="url(#glow-violet)" />
          <ellipse cx="400" cy="190" rx="220" ry="180" fill="url(#glow-gold)" />
          {/* Tall dark hall columns */}
          <rect x="65" y="0" width="44" height="600" fill="#080a1c" opacity="0.65" />
          <rect x="690" y="0" width="44" height="600" fill="#080a1c" opacity="0.65" />
          {/* Hanging lamps */}
          <line x1="400" y1="0" x2="400" y2="165" stroke="#dfc184" strokeOpacity="0.45" />
          <ellipse cx="400" cy="168" rx="18" ry="8" fill="#f3ddb0" opacity="0.8" />
          {/* Perspective long table */}
          <polygon points="355,342 445,342 665,565 135,565" fill="#12122e" stroke="#e5c685" strokeOpacity="0.22" />
          <polygon points="135,565 665,565 665,582 135,582" fill="#070816" />
          {/* Solitary seated figure at far head of table */}
          <SeatedSilhouette x={392} y={348} scale={0.62} fill="#060715" />
        </g>
      )}

      {studyKey === 'glass-wall' && (
        <g>
          <ellipse cx="220" cy="300" rx="280" ry="280" fill="url(#glow-gold)" opacity="0.7" />
          <ellipse cx="590" cy="300" rx="280" ry="280" fill="url(#glow-teal)" />
          <rect x="0" y="485" width="800" height="115" fill="#080a1c" />
          <StandingSilhouette x={290} y={488} scale={1.48} fill="#090a1d" facing={1} />
          <StandingSilhouette x={515} y={488} scale={1.48} fill="#0a1629" facing={-1} />
          {/* Vertical translucent glass barrier between them */}
          <rect x="394" y="30" width="12" height="570" fill="#82e3df" fillOpacity="0.16" />
          <line x1="395" y1="0" x2="395" y2="600" stroke="#94eae6" strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="406" y1="0" x2="406" y2="600" stroke="#e5c685" strokeOpacity="0.32" strokeWidth="1" />
        </g>
      )}

      {studyKey === 'closed-door' && (
        <g>
          <ellipse cx="400" cy="300" rx="340" ry="300" fill="url(#glow-violet)" />
          {/* Subtle golden seam light leaking beneath closed door */}
          <ellipse cx="400" cy="492" rx="180" ry="36" fill="url(#glow-gold)" opacity="0.9" />
          <rect x="0" y="490" width="800" height="110" fill="#090a1c" />
          {/* Monumental tall closed door */}
          <rect x="305" y="96" width="190" height="394" fill="#10112c" stroke="#e5c685" strokeOpacity="0.34" strokeWidth="2" />
          <rect x="322" y="114" width="156" height="376" fill="none" stroke="#dfc184" strokeOpacity="0.14" />
          <circle cx="458" cy="306" r="5" fill="#e5c685" opacity="0.78" />
          <line x1="305" y1="490" x2="495" y2="490" stroke="#f5dfa6" strokeWidth="3" strokeOpacity="0.78" />
          <StandingSilhouette x={392} y={512} scale={1.18} fill="#060714" />
        </g>
      )}

      {studyKey === 'dark-forest' && (
        <g>
          <ellipse cx="400" cy="240" rx="300" ry="260" fill="url(#glow-teal)" />
          <ellipse cx="400" cy="180" rx="220" ry="180" fill="url(#glow-violet)" />
          {/* Layered ancient tree trunks fading into misty distance */}
          {[
            { x: 58, w: 34, op: 0.92 },
            { x: 142, w: 22, op: 0.65 },
            { x: 222, w: 16, op: 0.45 },
            { x: 298, w: 12, op: 0.34 },
            { x: 492, w: 13, op: 0.36 },
            { x: 564, w: 18, op: 0.48 },
            { x: 642, w: 26, op: 0.68 },
            { x: 724, w: 38, op: 0.94 },
          ].map((t) => (
            <rect key={t.x} x={t.x} y="0" width={t.w} height="600" fill="#060816" opacity={t.op} />
          ))}
          <ellipse cx="400" cy="495" rx="320" ry="90" fill="#182246" opacity="0.35" />
          <StandingSilhouette x={400} y={488} scale={0.9} fill="#050612" />
        </g>
      )}

      {studyKey === 'empty-stairs' && (
        <g>
          <ellipse cx="520" cy="160" rx="320" ry="250" fill="url(#glow-gold)" opacity="0.65" />
          <ellipse cx="260" cy="300" rx="300" ry="280" fill="url(#glow-violet)" />
          {/* Tall arched window glow casting diagonal light across stairs */}
          <path d="M 520 70 Q 590 40 650 110 L 650 320 L 520 320 Z" fill="#2c6f82" fillOpacity="0.36" />
          <polygon points="520,120 650,120 420,560 190,560" fill="url(#beam-down)" opacity="0.3" />
          {/* Stepped empty architectural staircase */}
          {Array.from({ length: 8 }).map((_, i) => (
            <g key={i}>
              <rect
                x={0}
                y={220 + i * 48}
                width={260 + i * 74}
                height="48"
                fill={i % 2 === 0 ? '#0d0f28' : '#111433'}
              />
              <line
                x1={0}
                y1={220 + i * 48}
                x2={260 + i * 74}
                y2={220 + i * 48}
                stroke="#e5c685"
                strokeOpacity="0.14"
              />
            </g>
          ))}
          <SeatedSilhouette x={342} y={418} scale={1.12} fill="#060715" />
        </g>
      )}

      {studyKey === 'against-crowd' && (
        <g>
          <ellipse cx="400" cy="280" rx="360" ry="260" fill="url(#glow-violet)" />
          <ellipse cx="400" cy="310" rx="220" ry="200" fill="url(#glow-gold)" opacity="0.55" />
          <rect x="0" y="485" width="800" height="115" fill="#080a1c" />
          {/* Soft motion-veiled background crowd moving right */}
          {[110, 175, 240, 310, 495, 560, 625, 690].map((cx, i) => (
            <StandingSilhouette
              key={cx}
              x={cx}
              y={476 + (i % 2) * 8}
              scale={1.08 + (i % 3) * 0.08}
              fill="#23244a"
              opacity={0.38}
              facing={1}
            />
          ))}
          {/* Sharp solitary figure illuminated subtly walking left/forward */}
          <StandingSilhouette x={400} y={506} scale={1.36} fill="#070816" facing={-1} />
          <line x1="382" y1="312" x2="418" y2="312" stroke="#f0d79e" strokeOpacity="0.3" />
        </g>
      )}

      {studyKey === 'hands-touch' && (
        <g>
          <ellipse cx="400" cy="300" rx="340" ry="280" fill="url(#glow-violet)" />
          <ellipse cx="400" cy="300" rx="150" ry="150" fill="url(#glow-gold)" opacity="0.95" />
          <ellipse cx="400" cy="300" rx="60" ry="60" fill="#5ce0da" fillOpacity="0.28" />
          {/* Left outstretched arm and hand */}
          <path
            d="M 0 326 L 235 304 C 266 299 294 290 320 286 L 348 286 C 354 286 355 294 349 296 L 330 301 L 368 296 C 374 296 376 304 370 307 L 336 315 L 372 315 C 378 316 378 324 371 326 L 332 330 L 354 335 C 360 338 357 345 350 345 L 296 346 L 0 398 Z"
            fill="#0b0c22"
            stroke="#f0d598"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          {/* Right outstretched arm and hand pausing millimetres away */}
          <path
            d="M 800 326 L 565 304 C 534 299 506 290 480 286 L 452 286 C 446 286 445 294 451 296 L 470 301 L 432 296 C 426 296 424 304 430 307 L 464 315 L 428 315 C 422 316 422 324 429 326 L 468 330 L 446 335 C 440 338 443 345 450 345 L 504 346 L 800 398 Z"
            fill="#0a1228"
            stroke="#6be2dd"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <circle cx="400" cy="306" r="4" fill="#fff0c8" opacity="0.85" />
        </g>
      )}

      {studyKey === 'crossroads' && (
        <g>
          <ellipse cx="400" cy="240" rx="380" ry="260" fill="url(#glow-teal)" />
          <ellipse cx="400" cy="180" rx="300" ry="220" fill="url(#glow-violet)" />
          <rect x="0" y="340" width="800" height="260" fill="#0b0e24" />
          {/* Converging branching paths into horizon mist */}
          <polygon points="392,340 408,340 530,600 270,600" fill="#1b1f48" />
          <polygon points="400,340 422,340 800,455 800,535" fill="#172442" opacity="0.85" />
          <polygon points="400,340 378,340 0,455 0,535" fill="#211842" opacity="0.85" />
          <line x1="400" y1="340" x2="400" y2="600" stroke="#e5c685" strokeOpacity="0.18" strokeDasharray="5 10" />
          <StandingSilhouette x={400} y={448} scale={0.78} fill="#060714" />
        </g>
      )}

      {studyKey === 'water-reflection' && (
        <g>
          <ellipse cx="400" cy="180" rx="340" ry="220" fill="url(#glow-violet)" />
          <ellipse cx="400" cy="340" rx="360" ry="220" fill="url(#glow-teal)" />
          <circle cx="400" cy="128" r="32" fill="#f3e9cc" opacity="0.72" />
          <rect x="0" y="328" width="800" height="272" fill="#09132b" />
          <line x1="0" y1="328" x2="800" y2="328" stroke="#85e0dc" strokeOpacity="0.4" />
          {/* Standing silhouette above water */}
          <StandingSilhouette x={400} y={326} scale={0.96} fill="#060714" />
          {/* Inverted soft reflection in dark lake */}
          <g transform="translate(0, 658) scale(1, -1)" opacity="0.34">
            <StandingSilhouette x={400} y={328} scale={0.96} fill="#66dcd7" />
          </g>
        </g>
      )}

      {studyKey === 'light-beam' && (
        <g>
          <ellipse cx="400" cy="300" rx="340" ry="300" fill="url(#glow-violet)" opacity="0.4" />
          <polygon points="315,0 485,0 600,600 200,600" fill="url(#beam-down)" />
          <ellipse cx="400" cy="512" rx="185" ry="34" fill="url(#glow-gold)" opacity="0.82" />
          <rect x="0" y="512" width="800" height="88" fill="#070816" fillOpacity="0.65" />
          <StandingSilhouette x={400} y={506} scale={1.18} fill="#060715" />
        </g>
      )}

      {studyKey === 'long-corridor' && (
        <g>
          <ellipse cx="400" cy="300" rx="220" ry="220" fill="url(#glow-gold)" opacity="0.75" />
          <ellipse cx="400" cy="300" rx="340" ry="280" fill="url(#glow-teal)" opacity="0.4" />
          {/* Perspective architectural corridor ribs */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const padX = i * 54;
            const padY = i * 38;
            return (
              <rect
                key={i}
                x={padX}
                y={padY}
                width={800 - padX * 2}
                height={600 - padY * 2}
                fill="none"
                stroke="#dfc184"
                strokeOpacity={0.08 + i * 0.04}
                strokeWidth="1.5"
              />
            );
          })}
          {/* Distant doorway rectangle */}
          <rect x="348" y="232" width="104" height="148" fill="#e9cf96" fillOpacity="0.32" />
          <StandingSilhouette x={400} y={392} scale={0.58} fill="#080a1c" />
        </g>
      )}

      {studyKey === 'open-gate' && (
        <g>
          <ellipse cx="400" cy="285" rx="300" ry="270" fill="url(#glow-violet)" />
          <ellipse cx="400" cy="295" rx="185" ry="225" fill="url(#glow-teal)" />
          <ellipse cx="400" cy="305" rx="120" ry="175" fill="url(#glow-gold)" opacity="0.75" />
          {/* Monumental arched open stone portal frame */}
          <path
            d="M 240 500 L 240 270 A 160 160 0 0 1 560 270 L 560 500 L 516 500 L 516 270 A 116 116 0 0 0 284 270 L 284 500 Z"
            fill="#0d0e26"
            stroke="#e5c685"
            strokeOpacity="0.38"
            strokeWidth="2"
          />
          <rect x="0" y="500" width="800" height="100" fill="#08091a" />
          <line x1="0" y1="500" x2="800" y2="500" stroke="#e5c685" strokeOpacity="0.2" />
          <StandingSilhouette x={400} y={504} scale={0.96} fill="#050612" />
        </g>
      )}
    </svg>
  );
}
