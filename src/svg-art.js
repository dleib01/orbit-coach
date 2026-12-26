const SCENES = {
  rhythm_orbit: `<svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Balanced orbital paths">
    <rect width="280" height="140" rx="16" fill="currentColor" fill-opacity="0.04"/>
    <ellipse cx="140" cy="70" rx="92" ry="40" stroke="#C85A32" stroke-opacity="0.35" stroke-width="1.75" stroke-dasharray="5 5"/>
    <ellipse cx="140" cy="70" rx="54" ry="24" stroke="#2F7A5E" stroke-opacity="0.45" stroke-width="1.75"/>
    <circle cx="140" cy="70" r="18" fill="#C85A32" fill-opacity="0.18" stroke="#C85A32" stroke-width="2"/>
    <circle cx="140" cy="70" r="6" fill="#C85A32"/>
    <circle cx="218" cy="52" r="10" fill="#2F7A5E" fill-opacity="0.2" stroke="#2F7A5E" stroke-width="2"/>
    <circle cx="218" cy="52" r="4" fill="#2F7A5E"/>
    <circle cx="72" cy="96" r="6" fill="#C7822B" fill-opacity="0.6"/>
  </svg>`,

  rhythm_calendar: `<svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Full personal calendar">
    <rect width="280" height="140" rx="16" fill="currentColor" fill-opacity="0.04"/>
    <rect x="64" y="24" width="152" height="94" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.18" stroke-width="1.5"/>
    <path d="M64 48H216" stroke="currentColor" stroke-opacity="0.15" stroke-width="1.5"/>
    <circle cx="84" cy="36" r="4" fill="#C85A32"/>
    <circle cx="98" cy="36" r="4" fill="#C7822B"/>
    <circle cx="112" cy="36" r="4" fill="#2F7A5E"/>
    <rect x="78" y="58" width="52" height="20" rx="6" fill="#2F7A5E" fill-opacity="0.22" stroke="#2F7A5E" stroke-width="1.5"/>
    <rect x="138" y="58" width="64" height="20" rx="6" fill="currentColor" fill-opacity="0.08"/>
    <rect x="78" y="86" width="38" height="20" rx="6" fill="currentColor" fill-opacity="0.08"/>
    <rect x="124" y="86" width="78" height="20" rx="6" fill="#C85A32" fill-opacity="0.22" stroke="#C85A32" stroke-width="1.5"/>
  </svg>`,

  rhythm_pause: `<svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Calm breathing wave">
    <rect width="280" height="140" rx="16" fill="currentColor" fill-opacity="0.04"/>
    <path d="M28 84C56 84 62 46 92 46C122 46 128 94 158 94C188 94 194 52 224 52C240 52 248 64 256 72" stroke="#2F7A5E" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M28 98C62 98 72 68 104 68C136 68 144 106 176 106C208 106 218 76 252 76" stroke="#C85A32" stroke-opacity="0.4" stroke-width="1.75" stroke-linecap="round" stroke-dasharray="4 6"/>
    <circle cx="92" cy="46" r="6" fill="#2F7A5E"/>
    <circle cx="224" cy="52" r="6" fill="#C85A32"/>
  </svg>`,

  peak_curve: `<svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Peak-End curve">
    <rect width="280" height="140" rx="16" fill="currentColor" fill-opacity="0.04"/>
    <path d="M36 108H244" stroke="currentColor" stroke-opacity="0.16" stroke-width="1.5"/>
    <path d="M44 102C76 98 92 40 132 38C156 37 166 56 176 62" stroke="#2F7A5E" stroke-width="3" stroke-linecap="round"/>
    <path d="M176 62C196 74 212 102 238 104" stroke="#C85A32" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/>
    <circle cx="132" cy="38" r="7" fill="#2F7A5E"/>
    <circle cx="176" cy="62" r="7" fill="#C85A32" stroke="#FFFFFF" stroke-width="2"/>
    <text x="166" y="28" fill="currentColor" fill-opacity="0.7" font-size="12" font-weight="600">Exit warm</text>
  </svg>`,

  peak_text: `<svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Clean text exit bubbles">
    <rect width="280" height="140" rx="16" fill="currentColor" fill-opacity="0.04"/>
    <rect x="44" y="28" width="124" height="28" rx="14" fill="currentColor" fill-opacity="0.1"/>
    <rect x="60" y="39" width="84" height="6" rx="3" fill="currentColor" fill-opacity="0.28"/>
    <rect x="116" y="66" width="120" height="28" rx="14" fill="#2E7CF6" fill-opacity="0.85"/>
    <rect x="132" y="77" width="86" height="6" rx="3" fill="#FFFFFF" fill-opacity="0.88"/>
    <circle cx="228" cy="108" r="10" fill="#2F7A5E" fill-opacity="0.22" stroke="#2F7A5E" stroke-width="1.75"/>
    <path d="M224 108L227 111L233 105" stroke="#2F7A5E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  peak_door: `<svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Warm goodbye doorway">
    <rect width="280" height="140" rx="16" fill="currentColor" fill-opacity="0.04"/>
    <path d="M104 118V42C104 30 116 22 140 22C164 22 176 30 176 42V118" stroke="#C85A32" stroke-width="2" fill="#C85A32" fill-opacity="0.09"/>
    <circle cx="158" cy="74" r="4" fill="#C85A32"/>
    <path d="M58 118H222" stroke="currentColor" stroke-opacity="0.2" stroke-width="1.5"/>
    <circle cx="198" cy="44" r="14" fill="#C7822B" fill-opacity="0.22"/>
    <circle cx="198" cy="44" r="5" fill="#C7822B"/>
  </svg>`,

  moments_spark: `<svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Distinct memorable moment">
    <rect width="280" height="140" rx="16" fill="currentColor" fill-opacity="0.04"/>
    <circle cx="72" cy="70" r="18" fill="currentColor" fill-opacity="0.08"/>
    <circle cx="208" cy="70" r="18" fill="currentColor" fill-opacity="0.08"/>
    <path d="M140 26L150 56L180 66L150 76L140 106L130 76L100 66L130 56L140 26Z" fill="#C85A32" fill-opacity="0.22" stroke="#C85A32" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="140" cy="66" r="5" fill="#C85A32"/>
  </svg>`,

  moments_banter: `<svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Playful banter exchange">
    <rect width="280" height="140" rx="16" fill="currentColor" fill-opacity="0.04"/>
    <rect x="48" y="34" width="96" height="36" rx="14" fill="#C7822B" fill-opacity="0.2" stroke="#C7822B" stroke-width="1.75"/>
    <rect x="136" y="72" width="96" height="36" rx="14" fill="#2F7A5E" fill-opacity="0.2" stroke="#2F7A5E" stroke-width="1.75"/>
    <path d="M70 52H122" stroke="#C7822B" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M158 90H210" stroke="#2F7A5E" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="176" cy="44" r="5" fill="#C85A32"/>
    <circle cx="102" cy="96" r="4" fill="#C85A32" fill-opacity="0.6"/>
  </svg>`,

  moments_compass: `<svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Micro-adventure compass">
    <rect width="280" height="140" rx="16" fill="currentColor" fill-opacity="0.04"/>
    <circle cx="140" cy="70" r="44" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.75"/>
    <circle cx="140" cy="70" r="34" stroke="#C85A32" stroke-opacity="0.3" stroke-width="1.25" stroke-dasharray="3 4"/>
    <polygon points="140,36 150,70 140,104 130,70" fill="#C85A32" fill-opacity="0.25" stroke="#C85A32" stroke-width="1.75"/>
    <polygon points="140,36 150,70 130,70" fill="#C85A32"/>
    <circle cx="140" cy="70" r="4" fill="#FFFFFF"/>
  </svg>`,

  reciprocity_scale: `<svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Balanced reciprocity">
    <rect width="280" height="140" rx="16" fill="currentColor" fill-opacity="0.04"/>
    <path d="M84 70H196" stroke="currentColor" stroke-opacity="0.35" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M140 44V104" stroke="currentColor" stroke-opacity="0.25" stroke-width="2"/>
    <path d="M116 104H164" stroke="currentColor" stroke-opacity="0.25" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="84" cy="70" r="18" fill="#C85A32" fill-opacity="0.22" stroke="#C85A32" stroke-width="2"/>
    <circle cx="196" cy="70" r="18" fill="#2F7A5E" fill-opacity="0.22" stroke="#2F7A5E" stroke-width="2"/>
  </svg>`,

  reciprocity_signal: `<svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Clear mutual signals">
    <rect width="280" height="140" rx="16" fill="currentColor" fill-opacity="0.04"/>
    <circle cx="96" cy="70" r="12" fill="#C85A32"/>
    <path d="M118 54C126 62 126 78 118 86" stroke="#C85A32" stroke-width="2" stroke-linecap="round"/>
    <path d="M128 44C140 58 140 82 128 96" stroke="#C85A32" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round"/>
    <circle cx="184" cy="70" r="12" fill="#2F7A5E"/>
    <path d="M162 54C154 62 154 78 162 86" stroke="#2F7A5E" stroke-width="2" stroke-linecap="round"/>
    <path d="M152 44C140 58 140 82 152 96" stroke="#2F7A5E" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round"/>
  </svg>`,

  reciprocity_direct: `<svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Direct honest path">
    <rect width="280" height="140" rx="16" fill="currentColor" fill-opacity="0.04"/>
    <path d="M56 70H214" stroke="#2F7A5E" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M202 58L216 70L202 82" stroke="#2F7A5E" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="64" cy="70" r="10" fill="#C85A32" fill-opacity="0.25" stroke="#C85A32" stroke-width="2"/>
    <circle cx="140" cy="70" r="6" fill="#C7822B"/>
  </svg>`
};

export function getSceneSvg(key) {
  return SCENES[key] || SCENES.rhythm_orbit;
}
