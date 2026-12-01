import { memo } from "react";

interface ClockArtworkProps {
  rotationDeg: number;
  focalAngleDeg: number;
}

const ROMAN_NUMERALS = [
  "XII",
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
] as const;

const DEGREE_TICKS = Array.from({ length: 60 }, (_, index) => index);

/**
 * Generates an SVG path string for a mechanical clockwork gear centered at (cx, cy).
 */
function buildGearPath(
  cx: number,
  cy: number,
  outerRadius: number,
  rootRadius: number,
  teeth: number,
): string {
  const step = (Math.PI * 2) / teeth;
  const segments: string[] = [];

  for (let i = 0; i < teeth; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.82;

    const p0x = cx + rootRadius * Math.cos(a0);
    const p0y = cy + rootRadius * Math.sin(a0);
    const p1x = cx + outerRadius * Math.cos(a1);
    const p1y = cy + outerRadius * Math.sin(a1);
    const p2x = cx + outerRadius * Math.cos(a2);
    const p2y = cy + outerRadius * Math.sin(a2);
    const p3x = cx + outerRadius * Math.cos(a3);
    const p3y = cy + outerRadius * Math.sin(a3);
    const p4x = cx + rootRadius * Math.cos(a4);
    const p4y = cy + rootRadius * Math.sin(a4);

    segments.push(
      `${i === 0 ? "M" : "L"}${p0x.toFixed(1)},${p0y.toFixed(1)}`,
      `L${p1x.toFixed(1)},${p1y.toFixed(1)}`,
      `L${p2x.toFixed(1)},${p2y.toFixed(1)}`,
      `L${p3x.toFixed(1)},${p3y.toFixed(1)}`,
      `L${p4x.toFixed(1)},${p4y.toFixed(1)}`,
    );
  }

  segments.push("Z");
  return segments.join(" ");
}

const OUTER_RING_GEAR = buildGearPath(400, 400, 232, 220, 48);
const UPPER_SUB_GEAR = buildGearPath(0, 0, 78, 67, 18);
const LOWER_SUB_GEAR = buildGearPath(0, 0, 62, 52, 14);
const CENTER_ESC_GEAR = buildGearPath(0, 0, 42, 34, 12);

/**
 * Renders the theme-aware horological astrolabe and mechanical gear assembly.
 * Sized to r=322 inside an 800x800 viewBox so orbital station pips (r~372) sit cleanly
 * outside the brass bezel with zero numeral or tick collisions.
 */
export const ClockArtwork = memo(function ClockArtwork({
  rotationDeg,
  focalAngleDeg,
}: ClockArtworkProps) {
  const bezelRotation = rotationDeg * 0.35;
  const upperGearRotation = -rotationDeg * 0.9;
  const lowerGearRotation = rotationDeg * 1.25;
  const centerGearRotation = -rotationDeg * 1.5;
  const selectorHandRotation = focalAngleDeg + 90;
  const sweepHandRotation = rotationDeg + focalAngleDeg + 90;

  return (
    <svg
      className="clock-svg block h-full w-full overflow-visible"
      viewBox="0 0 800 800"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Single focal dial illumination (R-01 / R-13 dose cap) */}
        <radialGradient id="clock-hub-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--dial-glow-core)" />
          <stop offset="56%" stopColor="var(--dial-glow-mid)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>

        {/* Recessed concave dial face gradient for physical depth */}
        <radialGradient id="dial-plate-depth" cx="46%" cy="44%" r="58%">
          <stop offset="0%" stopColor="var(--dial-surface)" />
          <stop offset="72%" stopColor="var(--dial-surface)" />
          <stop offset="100%" stopColor="var(--dial-surface-deep)" />
        </radialGradient>

        <linearGradient id="brass-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--dial-brass-bright)" />
          <stop offset="48%" stopColor="var(--dial-brass)" />
          <stop offset="100%" stopColor="var(--dial-brass-dim)" />
        </linearGradient>

        <linearGradient id="brass-casing" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="var(--dial-brass-bright)" stopOpacity="0.85" />
          <stop offset="50%" stopColor="var(--dial-brass)" stopOpacity="0.45" />
          <stop offset="100%" stopColor="var(--dial-brass-dim)" stopOpacity="0.7" />
        </linearGradient>

        <filter id="hand-depth" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000000" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* Single focal observatory aura behind the instrument */}
      <circle cx="400" cy="400" r="390" fill="url(#clock-hub-glow)" />

      {/* Quiet outer orbital track guiding the algorithm stations */}
      <circle
        cx="400"
        cy="400"
        r="372"
        fill="none"
        stroke="var(--dial-brass-dim)"
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeDasharray="2 7"
      />

      {/* Double-Bezel machined brass casing */}
      <circle
        cx="400"
        cy="400"
        r="328"
        fill="var(--bezel-outer-bg)"
        stroke="url(#brass-casing)"
        strokeWidth="1.5"
      />
      <circle
        cx="400"
        cy="400"
        r="318"
        fill="url(#dial-plate-depth)"
        stroke="url(#brass-stroke)"
        strokeWidth="2.25"
      />
      <circle
        cx="400"
        cy="400"
        r="309"
        fill="none"
        stroke="var(--dial-brass-dim)"
        strokeOpacity="0.45"
        strokeWidth="1"
      />

      {/* Epicyclic mechanical gears recessed behind astrolabe rings */}
      <g
        transform={`translate(306 296) rotate(${upperGearRotation.toFixed(2)})`}
        className="clock-gear-layer"
      >
        <path
          d={UPPER_SUB_GEAR}
          fill="var(--dial-gear-fill)"
          stroke="var(--dial-gear-stroke)"
          strokeWidth="1.25"
        />
        <circle
          cx="0"
          cy="0"
          r="44"
          fill="none"
          stroke="var(--dial-gear-stroke)"
          strokeWidth="1.25"
        />
        <line x1="-44" y1="0" x2="44" y2="0" stroke="var(--dial-gear-stroke)" strokeWidth="1.5" />
        <line x1="0" y1="-44" x2="0" y2="44" stroke="var(--dial-gear-stroke)" strokeWidth="1.5" />
        <circle
          cx="0"
          cy="0"
          r="10"
          fill="var(--dial-surface)"
          stroke="var(--dial-gear-stroke)"
          strokeWidth="1.5"
        />
      </g>

      <g
        transform={`translate(480 492) rotate(${lowerGearRotation.toFixed(2)})`}
        className="clock-gear-layer"
      >
        <path
          d={LOWER_SUB_GEAR}
          fill="var(--dial-gear-fill)"
          stroke="var(--dial-gear-stroke)"
          strokeWidth="1.25"
        />
        <circle
          cx="0"
          cy="0"
          r="32"
          fill="none"
          stroke="var(--dial-gear-stroke)"
          strokeWidth="1.25"
        />
        <line x1="-32" y1="0" x2="32" y2="0" stroke="var(--dial-gear-stroke)" strokeWidth="1.25" />
        <line x1="0" y1="-32" x2="0" y2="32" stroke="var(--dial-gear-stroke)" strokeWidth="1.25" />
      </g>

      {/* Main rotating Roman-numeral chapter ring & toothed inner bezel */}
      <g transform={`rotate(${bezelRotation.toFixed(2)} 400 400)`}>
        <circle
          cx="400"
          cy="400"
          r="242"
          fill="none"
          stroke="url(#brass-stroke)"
          strokeOpacity="0.65"
          strokeWidth="1.25"
        />
        <path
          d={OUTER_RING_GEAR}
          fill="none"
          stroke="var(--dial-brass-dim)"
          strokeOpacity="0.55"
          strokeWidth="1.15"
        />

        {DEGREE_TICKS.map((tick) => {
          const angle = tick * 6;
          const isMajor = tick % 5 === 0;
          const y1 = isMajor ? 92 : 98;
          return (
            <line
              key={tick}
              x1="400"
              y1={y1}
              x2="400"
              y2="108"
              stroke="var(--dial-brass)"
              strokeOpacity={isMajor ? 0.92 : 0.42}
              strokeWidth={isMajor ? 1.75 : 0.95}
              transform={`rotate(${angle} 400 400)`}
            />
          );
        })}

        {ROMAN_NUMERALS.map((numeral, index) => {
          const angle = index * 30;
          return (
            <text
              key={numeral}
              x="400"
              y="134"
              textAnchor="middle"
              dominantBaseline="central"
              className="clock-roman"
              transform={`rotate(${angle} 400 400)`}
            >
              {numeral}
            </text>
          );
        })}
      </g>

      {/* Astrolabe orbital rings & compass rose */}
      <g transform={`rotate(${(rotationDeg * 0.6).toFixed(2)} 400 400)`}>
        <circle
          cx="400"
          cy="400"
          r="182"
          fill="none"
          stroke="var(--dial-brass)"
          strokeOpacity="0.4"
          strokeWidth="1"
          strokeDasharray="8 6"
        />
        <circle
          cx="400"
          cy="384"
          r="132"
          fill="none"
          stroke="var(--dial-brass)"
          strokeOpacity="0.3"
          strokeWidth="1"
        />
        <circle
          cx="400"
          cy="400"
          r="106"
          fill="none"
          stroke="url(#brass-stroke)"
          strokeOpacity="0.65"
          strokeWidth="1.15"
        />

        {/* Compass rose points */}
        <path
          d="M400 288 L411 389 L512 400 L411 411 L400 512 L389 411 L288 400 L389 389 Z"
          fill="var(--dial-gear-fill)"
          stroke="var(--dial-brass)"
          strokeOpacity="0.72"
          strokeWidth="1.1"
        />
        <path
          d="M338 338 L400 388 L462 338 L412 400 L462 462 L400 412 L338 462 L388 400 Z"
          fill="none"
          stroke="var(--dial-brass-dim)"
          strokeOpacity="0.58"
          strokeWidth="0.95"
        />
      </g>

      {/* Center escapement gear */}
      <g transform={`translate(400 400) rotate(${centerGearRotation.toFixed(2)})`}>
        <path
          d={CENTER_ESC_GEAR}
          fill="var(--dial-surface)"
          stroke="url(#brass-stroke)"
          strokeWidth="1.4"
        />
      </g>

      {/* Sweeping mechanical hour hand */}
      <g transform={`rotate(${sweepHandRotation.toFixed(2)} 400 400)`} filter="url(#hand-depth)">
        <path
          d="M400 436 L394 403 L396.5 292 L400 250 L403.5 292 L406 403 Z"
          fill="var(--dial-brass-dim)"
          stroke="var(--dial-brass-bright)"
          strokeWidth="0.9"
        />
        <circle
          cx="400"
          cy="290"
          r="6"
          fill="var(--dial-surface)"
          stroke="var(--dial-brass-bright)"
          strokeWidth="1.4"
        />
      </g>

      {/* Ornate selector hand anchored toward the active focal station */}
      <g transform={`rotate(${selectorHandRotation.toFixed(2)} 400 400)`} filter="url(#hand-depth)">
        <path
          d="M400 454 L394.5 400 L397.2 140 L400 84 L402.8 140 L405.5 400 Z"
          fill="url(#brass-stroke)"
          stroke="var(--dial-ink-contrast)"
          strokeWidth="0.7"
        />
        <circle
          cx="400"
          cy="176"
          r="8"
          fill="var(--dial-surface)"
          stroke="var(--dial-brass-bright)"
          strokeWidth="1.6"
        />
        <circle cx="400" cy="442" r="5" fill="var(--dial-brass)" />
      </g>

      {/* Center jewel / pivot */}
      <circle
        cx="400"
        cy="400"
        r="13"
        fill="var(--dial-surface)"
        stroke="var(--dial-brass-bright)"
        strokeWidth="2.25"
      />
      <circle cx="400" cy="400" r="4.5" fill="var(--dial-brass-bright)" />
    </svg>
  );
});
