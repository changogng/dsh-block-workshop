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
      <circle cx="12" cy="12" r="3.7" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" />
      <path d="M3 19c3.5-2.4 6.8 1.4 10.2-.4 2.8-1.5 4.5-2 7.8-1.1" />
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
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" focusable="false">
      <path d="M18 5.6 30 11.6 18 17.6 6 11.6Z" fill="#78aa62" />
      <path d="M6.8 12.8 17.2 18v13.2L6.8 26.3Z" fill="#a6754c" />
      <path d="M29.2 12.8 18.8 18v13.2l10.4-4.9Z" fill="#805439" />
      <path d="M18 17.6 30 11.6l-1.4-.7-10.8 5.3L7.3 11.1l-1.1.4Z" fill="#527b48" opacity=".55" />
      <path d="M9.3 10.8 17 7l1.6.8-7.7 3.9Z" fill="#b8d59f" opacity=".8" />
      <path d="m11.3 19.3 3 1.4v2.5l-3-1.5Zm4 3.4 1.1.5v2.2l-1.1-.5Z" fill="#7f5838" opacity=".65" />
    </svg>
  );
}

/** A decorative isometric block scene used on the instance card. */
export function BlockScene() {
  return (
    <svg className="pcl-blockScene" viewBox="0 0 220 180" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="pclSceneSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1c780" stopOpacity="0.24" />
          <stop offset="1" stopColor="#5e9e72" stopOpacity="0.04" />
        </linearGradient>
        <linearGradient id="pclGrass" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#8fbd70" />
          <stop offset="1" stopColor="#5c8e52" />
        </linearGradient>
      </defs>
      <circle cx="154" cy="80" r="76" fill="url(#pclSceneSky)" />
      <path d="M28 146c26-16 47-10 69-20 22-10 40-23 69-19 11 2 21 8 27 16l-4 29H24Z" fill="#497553" opacity="0.2" />
      <g stroke="#253b2c" strokeOpacity="0.18" strokeWidth="1.2">
        <path d="M20 121h180M32 137h162M66 105h115" strokeDasharray="2 7" />
        <path d="M47 95v60M92 88v70M139 82v80M176 96v62" strokeDasharray="2 8" />
      </g>
      <g transform="translate(78 33)">
        <path d="M52 0 104 24 52 48 0 24Z" fill="url(#pclGrass)" />
        <path d="M0 24 52 48v62L0 84Z" fill="#a5764c" />
        <path d="M104 24 52 48v62l52-26Z" fill="#805339" />
        <path d="M0 24 52 48 104 24l6 10-58 28L6 35Z" fill="#4f7d47" />
        <path d="M0 24 52 48l-4 12-48-23Z" fill="#6d9d5b" />
        <path d="M52 48 104 24l4 13-56 27Z" fill="#5b884f" />
        <path d="M16 14 48 29l5-2L20 12Z" fill="#c5dfaa" opacity=".75" />
        <path d="M14 14 23 18l2 19-9-4Z" fill="#86b66b" />
        <path d="M40 25 47 29l2 14-9-4Z" fill="#6d9e5a" />
        <path d="m14 58 14 7v9l-14-7Zm20 10 9 4v9l-9-5Z" fill="#8c603f" opacity=".72" />
        <path d="m73 48 18-9v10l-18 9Z" fill="#68442e" opacity=".7" />
      </g>
      <g transform="translate(29 86)" fill="#dbe6d2">
        <path d="M0 15 17 5l2 5L2 20Z" opacity=".42" />
        <path d="m27 0 10 7-7 3-7-5Z" opacity=".32" />
      </g>
      <g transform="translate(161 39)" fill="none" stroke="#e9c680" strokeWidth="1.4" opacity=".55">
        <circle cx="0" cy="0" r="8" />
        <path d="M0-13V-9M0 9v4M-13 0h4M9 0h4M-9-9l3 3M6 6l3 3M9-9 6-6M-6 6-9 9" />
      </g>
    </svg>
  );
}

/** A tiny pixel-like motif used in empty and loading states. */
export function EmptyBlocks({ label = '' }) {
  return (
    <svg className="pcl-emptyBlocks" viewBox="0 0 160 110" role="img" aria-label={label}>
      <path d="M18 83 68 56l54 27-50 29Z" fill="currentColor" opacity=".06" />
      <g fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".38">
        <path d="m25 58 27-14 27 14-27 14Z" />
        <path d="M25 58v22l27 14V72M79 58v22L52 94V72" />
        <path d="m88 36 22-11 24 12-24 12Z" />
        <path d="M88 36v16l22 13V49M134 37v16l-24 12V49" />
      </g>
      <g fill="#6f9b60" opacity=".6">
        <path d="m29 57 23-12 22 11-23 12Z" />
        <path d="m93 36 17-9 20 10-20 10Z" />
      </g>
      <g fill="currentColor" opacity=".18">
        <path d="M25 70 48 57v17L25 88Z" />
        <path d="m55 73 19-10v14L55 88Z" />
        <path d="M92 49l18-10v11L92 61Z" />
      </g>
    </svg>
  );
}

