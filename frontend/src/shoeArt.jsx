/* Original studio-style vector shoe illustrations — one clearly distinct
   design per category, reused across the hero, category strip, and product
   cards. Layered gradients + highlight/shadow strokes approximate a studio
   product-photo look without using any external images or brand IP. */

import { useId } from 'react';

export function ShoeArt({ type = 'sport', className = '', style = {} }) {
  const uid = useId().replace(/:/g, '');
  const common = { viewBox: '0 0 240 150', className, style, xmlns: 'http://www.w3.org/2000/svg' };
  const g = (name) => `${name}-${uid}`;

  if (type === 'sport') {
    return (
      <svg {...common}>
        <defs>
          <linearGradient id={g('body')} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0%" stopColor="#4a4136" />
            <stop offset="45%" stopColor="#2a2419" />
            <stop offset="100%" stopColor="#141109" />
          </linearGradient>
          <linearGradient id={g('sole')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a1712" />
            <stop offset="100%" stopColor="#050403" />
          </linearGradient>
          <radialGradient id={g('shadow')} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="122" cy="132" rx="102" ry="10" fill={`url(#${g('shadow')})`} />

        {/* Sole unit */}
        <path d="M18 108h196c8 0 13 6 12 14l-1 4c-2 10-11 17-21 17H37c-11 0-20-7-22-17l-1-5c-1-7 4-13 4-13z"
              fill={`url(#${g('sole')})`} stroke="#e6b95c" strokeWidth="2.5" />
        <path d="M20 116h190" stroke="#e6b95c" strokeWidth="1" opacity="0.35" />
        {/* Sole tread lines */}
        <path d="M34 121v10M52 122v11M70 123v11M88 123v11M106 123v11M124 123v11M142 122v11M160 121v10M178 120v9"
              stroke="#3a3226" strokeWidth="2" strokeLinecap="round" />

        {/* Upper body: rounded toe (left) sweeping to tall heel (right) */}
        <path d="M22 108c1-11 8-22 20-30 5-4 8-9 11-14 9-12 22-21 38-25 16-4 32-3 45 5 13 8 21 20 24 34 2 8 3 17 3 24v6z"
              fill={`url(#${g('body')})`} stroke="#e6b95c" strokeWidth="2.5" />

        {/* Highlight sweep across the upper */}
        <path d="M28 104c3-9 10-18 20-25 6-4 9-9 12-14 8-11 19-19 32-24"
              fill="none" stroke="#e6b95c" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
        <path d="M100 40c11-2 22 0 31 6" fill="none" stroke="#c9963c" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />

        {/* Toe cap panel */}
        <path d="M22 108c1-11 8-22 20-30 5-4 8-9 11-14 4-5 8-10 13-14 3 6 5 13 5 20 0 12-5 24-14 33-6 6-13 5-21 5H22z"
              fill="#000" opacity="0.22" />

        {/* Heel counter seam */}
        <path d="M158 34c14 8 22 20 25 35" fill="none" stroke="#8a6f38" strokeWidth="1.5" strokeLinecap="round" />

        {/* Laces */}
        <path d="M82 96l6-17M100 91l7-19M118 87l7-20M135 84l6-20M151 82l5-20"
              stroke="#e6b95c" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M76 82l14 4M94 77l14 5M112 73l14 5M129 70l14 4"
              stroke="#a9863f" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
        <circle cx="85" cy="80" r="2.3" fill="#e6b95c" />
        <circle cx="103" cy="75" r="2.3" fill="#e6b95c" />
        <circle cx="121" cy="71" r="2.3" fill="#e6b95c" />
        <circle cx="138" cy="68" r="2.3" fill="#e6b95c" />

        {/* Ankle collar */}
        <path d="M168 32c9 3 16 9 20 18" fill="none" stroke="#e6b95c" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }

  if (type === 'klassik') {
    return (
      <svg {...common}>
        <defs>
          <linearGradient id={g('body')} x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#5a4327" />
            <stop offset="50%" stopColor="#332412" />
            <stop offset="100%" stopColor="#170f08" />
          </linearGradient>
          <linearGradient id={g('sole')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#221a10" />
            <stop offset="100%" stopColor="#0a0704" />
          </linearGradient>
          <radialGradient id={g('shadow')} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="118" cy="128" rx="96" ry="9" fill={`url(#${g('shadow')})`} />

        {/* Sleek low-profile upper: pointed toe to modest heel */}
        <path d="M24 104c0-8 3-14 9-19 8-6 14-15 19-24 8-15 22-27 40-33 16-5 32-4 44 5 10 8 15 19 16 32 1 7 1 15 0 22z"
              fill={`url(#${g('body')})`} stroke="#e6b95c" strokeWidth="2.2" />

        {/* Vamp / toe seam */}
        <path d="M78 74c11-3 20-11 29-20 5-5 9-11 12-17" fill="none" stroke="#e6b95c" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
        {/* Brogue perforation detail */}
        <path d="M100 62l5 12M114 55l5 13M128 51l4 14" stroke="#e6b95c" strokeWidth="2" strokeLinecap="round" />
        <circle cx="103" cy="58" r="1.4" fill="#e6b95c" opacity="0.8" />
        <circle cx="117" cy="51" r="1.4" fill="#e6b95c" opacity="0.8" />
        <circle cx="131" cy="47" r="1.4" fill="#e6b95c" opacity="0.8" />

        {/* Shine highlight */}
        <path d="M30 98c1-6 4-11 9-16 6-5 10-12 14-19" fill="none" stroke="#f0cf8e" strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />

        {/* Sole */}
        <path d="M26 104h146c8 0 13 5 13 12v3c0 8-7 15-15 15H40c-8 0-13-3-12-6z" fill={`url(#${g('sole')})`} stroke="#e6b95c" strokeWidth="2.2" />
        <path d="M26 111h146" stroke="#e6b95c" strokeWidth="1" opacity="0.3" />
      </svg>
    );
  }

  if (type === 'ishchi') {
    return (
      <svg {...common}>
        <defs>
          <linearGradient id={g('body')} x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#4a3b22" />
            <stop offset="50%" stopColor="#2a2013" />
            <stop offset="100%" stopColor="#14100a" />
          </linearGradient>
          <linearGradient id={g('sole')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f1a10" />
            <stop offset="100%" stopColor="#080604" />
          </linearGradient>
          <radialGradient id={g('shadow')} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="122" cy="132" rx="100" ry="10" fill={`url(#${g('shadow')})`} />

        {/* Tall ankle shaft */}
        <path d="M64 16h58v42c16 3 32 12 42 26 6 9 9 18 9 26v6z" fill={`url(#${g('body')})`} stroke="#e6b95c" strokeWidth="2.2" />
        {/* Main boot body */}
        <path d="M64 16v42c-4 5-8 9-16 15-15 11-24 26-24 42 0 7 5 12 13 12h136c7 0 12-5 12-12v-6c0-8-3-17-9-26-10-14-26-23-42-26V16z"
              fill={`url(#${g('body')})`} stroke="#e6b95c" strokeWidth="2.2" />

        {/* Shaft top rim */}
        <path d="M64 16h58" stroke="#e6b95c" strokeWidth="2.8" strokeLinecap="round" />
        {/* Cuff highlight */}
        <path d="M70 20h20" stroke="#f0cf8e" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />

        {/* Laces + eyelets */}
        <path d="M70 34h44M70 46h44" stroke="#a9863f" strokeWidth="2" strokeLinecap="round" />
        <circle cx="76" cy="34" r="2.6" fill="#e6b95c" /><circle cx="116" cy="34" r="2.6" fill="#e6b95c" />
        <circle cx="76" cy="46" r="2.6" fill="#e6b95c" /><circle cx="116" cy="46" r="2.6" fill="#e6b95c" />
        <path d="M78 34l38 12M78 46l38-12" stroke="#e6b95c" strokeWidth="1.3" opacity="0.5" />

        {/* Toe cap reinforcement */}
        <path d="M28 90c8-5 16-6 24-3 6 2 10 7 11 13 1 5-2 10-8 11-9 2-19-1-25-8-4-4-4-9-2-13z" fill="#000" opacity="0.28" />
        <path d="M30 88c7-4 15-5 22-2" fill="none" stroke="#e6b95c" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />

        {/* Rugged sole */}
        <path d="M22 112h188c8 0 14 6 14 14v6c0 10-8 18-18 18H38c-9 0-14-5-12-10z" fill={`url(#${g('sole')})`} stroke="#e6b95c" strokeWidth="2.5" />
        <path d="M32 124v10M50 125v11M68 126v11M86 126v11M104 126v11M122 126v11M140 125v11M158 124v10M176 122v9M194 120v8"
              stroke="#3a3226" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  /* sandal */
  return (
    <svg {...common}>
      <defs>
        <linearGradient id={g('body')} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#4a3b22" />
          <stop offset="50%" stopColor="#2a2013" />
          <stop offset="100%" stopColor="#14100a" />
        </linearGradient>
        <linearGradient id={g('strap')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e6b95c" />
          <stop offset="100%" stopColor="#c9963c" />
        </linearGradient>
        <radialGradient id={g('shadow')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="120" cy="122" rx="98" ry="9" fill={`url(#${g('shadow')})`} />

      {/* Contoured footbed */}
      <path d="M30 96c0-10 8-18 20-20 8-1 14 2 20 6 10 6 22 8 34 6 14-2 26 2 38 8 10 5 18 4 26-1 8-5 16-4 22 2 5 5 6 12 3 18-3 7-11 11-20 11H48c-11 0-18-8-18-18z"
            fill={`url(#${g('body')})`} stroke="#e6b95c" strokeWidth="2.2" />
      <path d="M36 92c6-6 14-9 22-8" fill="none" stroke="#f0cf8e" strokeWidth="1.4" strokeLinecap="round" opacity="0.4" />

      {/* Footbed contour lines */}
      <path d="M34 100c50-10 120-10 172 4" stroke="#3a3226" strokeWidth="1.4" fill="none" opacity="0.7" />

      {/* Straps */}
      <path d="M78 96V52c0-7 6-12 13-12h9c7 0 12 5 12 12v44" fill="none" stroke={`url(#${g('strap')})`} strokeWidth="9" strokeLinecap="round" />
      <path d="M78 96V52c0-7 6-12 13-12h9c7 0 12 5 12 12v44" fill="none" stroke="#000" strokeWidth="9" strokeLinecap="round" opacity="0.12" strokeDasharray="1 7" />
      <path d="M142 96V58c0-6 5-11 11-11h7c6 0 11 5 11 11v38" fill="none" stroke={`url(#${g('strap')})`} strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="97" cy="46" rx="4" ry="3" fill="#8a6f38" opacity="0.6" />
      <ellipse cx="153" cy="52" rx="3.5" ry="2.6" fill="#8a6f38" opacity="0.6" />

      {/* Sole edge */}
      <path d="M30 104h172" stroke="#e6b95c" strokeWidth="1.2" opacity="0.4" />
    </svg>
  );
}

export const CAT_SHOE_TYPE = {
  sport: 'sport',
  kundalik: 'sport',
  klassik: 'klassik',
  ishchi: 'ishchi',
  sandal: 'sandal',
};
