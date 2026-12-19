import React from 'react';

const paths = {
  cube: (
    <>
      <path d="M12 2.8 21 7.8 12 12.8 3 7.8Z" />
      <path d="M3 7.8v8.4l9 5v-8.4Z" />
      <path d="m21 7.8-9 5v8.4l9-5Z" />
    </>
  ),
  shader: (
    <>
      <circle cx="12" cy="10.2" r="3.4" />
      <path d="M12 2.5v2.3M12 15.6v1.4M3.5 10.2h2.3M18.2 10.2h2.3M6 4.2l1.6 1.6M16.4 14.6l1.6 1.6M18 4.2l-1.6 1.6M7.6 14.6 6 16.2" />
      <path d="M3 20c3.5-2 6.8 1.2 10.2-.3 2.8-1.3 4.5-1.7 7.8-.9" />
    </>
  ),
  resourcepack: (
    <>
      <path d="M4 5.5c2.8-.8 5.4-.7 8 .8 2.6-1.5 5.2-1.6 8-.8v12c-2.8-.8-5.4-.7-8 .8-2.6-1.5-5.2-1.6-8-.8Z" />
      <path d="M12 6.3v12M7 9.2c1-.1 1.8 0 2.6.3M7 12.5c1-.1 1.8 0 2.6.3M14.4 9.5c.8-.3 1.6-.4 2.6-.3M14.4 12.8c.8-.3 1.6-.4 2.6-.3" />
    </>
  ),
  modpack: (
    <>
      <path d="m3 7 9-4 9 4v10l-9 4-9-4Z" />
      <path d="m3 7 9 4 9-4M12 11v10M7.5 5 16.5 9M7 13.8l2.5 1.1v2.8" />
    </>
  ),
  world: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.3 8.7-2.1 4.5-4.5 2.1 2.1-4.5Z" />
      <path d="M5.5 5.5 7 7M17 17l1.5 1.5" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 5 5" />
    </>
  ),
  close: <path d="m5 5 14 14M19 5 5 19" />,
  arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
  chevron: <path d="m7 9 5 5 5-5" />,
  refresh: (
    <>
      <path d="M20 7v5h-5" />
      <path d="M18.3 16.3A8 8 0 1 1 20 12" />
    </>
  ),
  restore: (
    <>
      <path d="M4 7v5h5" />
      <path d="M5.7 16.3A8 8 0 1 0 4 12" />
    </>
  ),
  activity: (
    <>
      <path d="M3 12h4l2.5-6.5L14 18.5 16.8 12H21" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 7h6M14 7h6M4 17h10M18 17h2M4 12h2M10 12h10" />
      <circle cx="12" cy="7" r="2" />
      <circle cx="8" cy="12" r="2" />
      <circle cx="16" cy="17" r="2" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12M7 10l5 5 5-5M4 19h16" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
    </>
  ),
  check: <path d="m4.5 12.5 5 5 10-11" />,
  trash: (
    <>
      <path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5" />
    </>
  ),
  spark: (
    <>
      <path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z" />
      <path d="m18.5 16 .7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7Z" />
    </>
  ),
  folder: (
    <>
      <path d="M3.5 6.5h6l2 2h9v10h-17Z" />
      <path d="M3.5 10h17" />
    </>
  ),
  external: (
    <>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M18 14v5H4V5h6" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 10.5V17M12 7.2v.3" />
    </>
  ),
  warning: (
    <>
      <path d="M12 3.5 22 20H2Z" />
      <path d="M12 9.5v5M12 17.2v.3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 20 6v5.6c0 4.7-3.2 7.8-8 9.4-4.8-1.6-8-4.7-8-9.4V6Z" />
      <path d="m8.5 12 2.4 2.4 4.6-5" />
    </>
  ),
  map: (
    <>
      <path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2Z" />
      <path d="M9 4v14M15 6v14" />
    </>
  ),
  archive: (
    <>
      <rect x="4" y="4" width="16" height="5" rx="1" />
      <path d="M6 9v10h12V9M10 13h4" />
    </>
  ),
};

export function Icon({ name, size = 20, strokeWidth = 1.65, className = '' }) {
  return (
    <svg
      className={`pcl-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name] ?? paths.cube}
    </svg>
  );
}

export function KindIcon({ kind, size = 20 }) {
  const name = kind === 'mod' ? 'cube' : kind === 'shader' ? 'shader' : kind === 'resourcepack' ? 'resourcepack' : kind === 'modpack' ? 'modpack' : 'world';
  return <Icon name={name} size={size} />;
}

export function BrandMark({ size = 22 }) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/gu, '');
  const gTop = `bwTop-${uid}`;
  const gLeft = `bwLeft-${uid}`;
  const gRight = `bwRight-${uid}`;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" shapeRendering="geometricPrecision" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gTop} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9ad07a" />
          <stop offset="1" stopColor="#609652" />
        </linearGradient>
        <linearGradient id={gLeft} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b48155" />
          <stop offset="1" stopColor="#93643e" />
        </linearGradient>
        <linearGradient id={gRight} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8b5b3c" />
          <stop offset="1" stopColor="#6c452d" />
        </linearGradient>
      </defs>
      <polygon points="18,4 30,10 18,16 6,10" fill={`url(#${gTop})`} />
      <polygon points="6,10 18,16 18,30 6,24" fill={`url(#${gLeft})`} />
      <polygon points="30,10 18,16 18,30 30,24" fill={`url(#${gRight})`} />
      <polygon points="6,10 18,16 18,19.4 15,17.9 15,19.5 12,18 12,16.4 9,14.9 9,16.5 6,15" fill="#639a54" />
      <polygon points="18,16 30,10 30,14.8 27,16.3 27,14.9 24,16.4 24,18.2 21,19.7 21,17.9 18,19.4" fill="#4b7b44" />
      <polygon points="9.2,10 18,5.6 21,7.1 12.2,11.5" fill="#d3ebba" opacity=".55" />
      <polygon points="9,18.8 11.8,20.2 11.8,22.8 9,21.4" fill="#7c5234" opacity=".62" />
      <polygon points="21.5,21.2 24.4,19.7 24.4,22.2 21.5,23.7" fill="#593723" opacity=".62" />
    </svg>
  );
}

/** A decorative isometric block scene used on the instance card. */
export function BlockScene() {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/gu, '');
  const skyId = `pclSceneSky-${uid}`;
  const grassId = `pclGrass-${uid}`;
  const dirtLId = `pclDirtL-${uid}`;
  const dirtRId = `pclDirtR-${uid}`;
  return (
    <svg className="pcl-blockScene" viewBox="0 0 220 180" shapeRendering="geometricPrecision" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1c780" stopOpacity="0.24" />
          <stop offset="1" stopColor="#5e9e72" stopOpacity="0.04" />
        </linearGradient>
        <linearGradient id={grassId} x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#9cd17c" />
          <stop offset="1" stopColor="#5b8e52" />
        </linearGradient>
        <linearGradient id={dirtLId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b07e53" />
          <stop offset="1" stopColor="#8d603c" />
        </linearGradient>
        <linearGradient id={dirtRId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#86583b" />
          <stop offset="1" stopColor="#65402a" />
        </linearGradient>
      </defs>
      <circle cx="154" cy="80" r="76" fill={`url(#${skyId})`} />
      <path d="M28 146c26-16 47-10 69-20 22-10 40-23 69-19 11 2 21 8 27 16l-4 29H24Z" fill="#497553" opacity="0.2" />
      <g stroke="#253b2c" strokeOpacity="0.18" strokeWidth="1.2">
        <path d="M20 121h180M32 137h162M66 105h115" strokeDasharray="2 7" />
        <path d="M47 95v60M92 88v70M139 82v80M176 96v62" strokeDasharray="2 8" />
      </g>
      {/* Mathematically exact 2:1 isometric grass block (104x110) */}
      <g transform="translate(76 34)">
        <ellipse cx="52" cy="112" rx="52" ry="11" fill="#0d1912" opacity=".28" />
        <polygon points="52,0 104,26 52,52 0,26" fill={`url(#${grassId})`} />
        <polygon points="0,26 52,52 52,108 0,82" fill={`url(#${dirtLId})`} />
        <polygon points="104,26 52,52 52,108 104,82" fill={`url(#${dirtRId})`} />
        {/* Crisp pixel-stepped grass overhang strictly aligned to cube edges */}
        <polygon points="0,26 52,52 52,66 39,59.5 39,67 26,60.5 26,53 13,46.5 13,54 0,47.5" fill="#689e58" />
        <polygon points="52,52 104,26 104,46 91,52.5 91,47 78,53.5 78,61 65,67.5 65,59.5 52,66" fill="#4f7e46" />
        {/* Top bevel highlight */}
        <polygon points="16,24 52,6 64,12 28,30" fill="#d5ebb9" opacity=".52" />
        <polyline points="0,26 52,52 104,26" fill="none" stroke="#c7e5ab" strokeOpacity=".38" strokeWidth="1" />
        {/* Isometric dirt pixel speckles */}
        <polygon points="12,59 24,65 24,75 12,69" fill="#7c5234" opacity=".68" />
        <polygon points="32,74 42,79 42,89 32,84" fill="#734a2e" opacity=".6" />
        <polygon points="64,72 78,65 78,75 64,82" fill="#5c3925" opacity=".65" />
        <polygon points="84,58 95,52.5 95,62 84,67.5" fill="#533320" opacity=".54" />
      </g>
      {/* Floating isometric mini-block accent */}
      <g transform="translate(30 78)" opacity=".75">
        <polygon points="14,0 28,7 14,14 0,7" fill="#89bc70" opacity=".7" />
        <polygon points="0,7 14,14 14,27 0,20" fill="#a8794f" opacity=".6" />
        <polygon points="28,7 14,14 14,27 28,20" fill="#7e5338" opacity=".6" />
      </g>
      <g transform="translate(161 39)" fill="none" stroke="#e9c680" strokeWidth="1.4" strokeLinecap="round" opacity=".58">
        <circle cx="0" cy="0" r="7.5" />
        <path d="M0-12.5V-9.5M0 9.5v3M-12.5 0h3M9.5 0h3M-8.8-8.8l2.2 2.2M6.6 6.6l2.2 2.2M8.8-8.8 6.6-6.6M-6.6 6.6-8.8 8.8" />
      </g>
    </svg>
  );
}

/** A tiny pixel-like motif used in empty and loading states. */
export function EmptyBlocks({ label = '' }) {
  return (
    <svg className="pcl-emptyBlocks" viewBox="0 0 160 110" shapeRendering="geometricPrecision" role="img" aria-label={label}>
      {/* Ground isometric shadow */}
      <polygon points="22,84 74,58 134,88 82,108" fill="currentColor" opacity=".06" />
      {/* Back small isometric cube (44x46, exact 2:1 slope) */}
      <g transform="translate(90 24)">
        <polygon points="22,0 44,11 22,22 0,11" fill="#6f9b60" opacity=".55" />
        <polygon points="0,11 22,22 22,42 0,31" fill="currentColor" opacity=".12" />
        <polygon points="44,11 22,22 22,42 44,31" fill="currentColor" opacity=".2" />
        <path d="M22 0 44 11 22 22 0 11ZM0 11v20l22 11V22M44 11v20L22 42V22" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" opacity=".42" />
      </g>
      {/* Front main isometric cube (56x58, exact 2:1 slope) */}
      <g transform="translate(26 42)">
        <polygon points="28,0 56,14 28,28 0,14" fill="#77a765" opacity=".68" />
        <polygon points="0,14 28,28 28,54 0,40" fill="currentColor" opacity=".1" />
        <polygon points="56,14 28,28 28,54 56,40" fill="currentColor" opacity=".18" />
        <polygon points="6,26 18,32 18,41 6,35" fill="currentColor" opacity=".14" />
        <polygon points="36,34 48,28 48,37 36,43" fill="currentColor" opacity=".16" />
        <path d="M28 0 56 14 28 28 0 14ZM0 14v26l28 14V28M56 14v26L28 54V28" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" opacity=".45" />
      </g>
    </svg>
  );
}
