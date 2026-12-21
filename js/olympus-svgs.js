// Bespoke Classical Greek Mythology Symbols, Sculptural Temple/Deity SVGs, and Melody Protagonist

export function renderMythSymbolSVG(symbolId, size = 18) {
  const icons = {
    bolt: `<path d="M13 2L5.5 12h5L9 22l9.5-11h-5.2L13 2z" fill="currentColor"/>`,
    prism: `<polygon points="12,3 21,19 3,19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><line x1="12" y1="3" x2="12" y2="19" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="14" r="2" fill="currentColor"/>`,
    caduceus: `<line x1="12" y1="3" x2="12" y2="21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M7 6c2 0 3 2 5 2s3-2 5-2M8 10c4 0 4 4 8 4M16 10c-4 0-4 4-8 4M9 17c1.5 1 4.5 1 6 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
    scale: `<line x1="12" y1="4" x2="12" y2="20" stroke="currentColor" stroke-width="1.8"/><line x1="5" y1="7" x2="19" y2="7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M5 7l-2.5 6h5L5 7zm14 0l-2.5 6h5L19 7z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><line x1="8" y1="20" x2="16" y2="20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
    compass: `<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><polygon points="12,5 14.4,12 12,19 9.6,12" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="#0B1729"/>`,
    grid: `<rect x="4" y="4" width="7" height="7" rx="1" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="13" y="4" width="7" height="7" rx="1" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="4" y="13" width="7" height="7" rx="1" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="13" y="13" width="7" height="7" rx="1" fill="currentColor" opacity="0.85"/>`,
    crescent: `<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.5v8.5l7.4 4.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.5A8.5 8.5 0 0 1 19.4 16.2L12 12z" fill="currentColor" opacity="0.45"/>`,
    trident: `<line x1="12" y1="4" x2="12" y2="21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6 6v4a6 6 0 0 0 12 0V6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M5 7l1-2 1 2M11 5l1-2 1 2M17 7l1-2 1 2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,
    sun: `<circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><line x1="12" y1="2.5" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="21.5"/><line x1="2.5" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="21.5" y2="12"/><line x1="5.3" y1="5.3" x2="7.1" y2="7.1"/><line x1="16.9" y1="16.9" x2="18.7" y2="18.7"/><line x1="18.7" y1="5.3" x2="16.9" y2="7.1"/><line x1="7.1" y1="16.9" x2="5.3" y2="18.7"/></g>`,
    hourglass: `<path d="M6 3h12M6 21h12M7 3v3.5c0 2.5 5 4.5 5 5.5s-5 3-5 5.5V21M17 3v3.5c0 2.5-5 4.5-5 5.5s5 3 5 5.5V21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
    crown: `<path d="M3 17l2-9 5 4 2-6 2 6 5-4 2 9H3z" fill="currentColor"/>`
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${icons[symbolId] || icons.bolt}</svg>`;
}

// Sculptural marble & antique-gold architectural SVG for pending 3D slots (crisp Retina vector!)
export function renderSculpturalTempleSVG(key) {
  if (key === 'urania') {
    // 05 星象几何殿：圆环、天文仪、几何阵列
    return `
      <svg class="temple-svg-art" viewBox="0 0 300 280" aria-label="星象几何殿">
        <defs>
          <linearGradient id="mStone" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F7F1E4"/><stop offset="55%" stop-color="#D7CBB5"/><stop offset="100%" stop-color="#8A7E6B"/>
          </linearGradient>
          <linearGradient id="mCliff" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#A89A82"/><stop offset="100%" stop-color="#4A4338"/>
          </linearGradient>
          <linearGradient id="mGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F9E2A2"/><stop offset="50%" stop-color="#C89B50"/><stop offset="100%" stop-color="#7B5820"/>
          </linearGradient>
        </defs>
        <!-- Rocky floating island base -->
        <polygon points="48,184 150,224 252,184 226,238 150,268 74,238" fill="url(#mCliff)" stroke="#6B5E4B" stroke-width="1.2"/>
        <polygon points="48,184 150,224 150,268 74,238" fill="#635A4B" opacity="0.5"/>
        <!-- Circular geometric terrace -->
        <ellipse cx="150" cy="180" rx="108" ry="38" fill="url(#mStone)" stroke="#B88940" stroke-width="1.6"/>
        <ellipse cx="150" cy="176" rx="88" ry="30" fill="#EAE0CE" stroke="#C89B50" stroke-width="1"/>
        <!-- Geometric array inlay lines -->
        <polygon points="150,152 214,176 150,200 86,176" fill="none" stroke="#B88940" stroke-width="1.2" opacity="0.8"/>
        <!-- Marble rotunda columns -->
        <g fill="url(#mStone)" stroke="#9C8E78" stroke-width="0.9">
          <rect x="86" y="114" width="11" height="58" rx="2"/>
          <rect x="114" y="104" width="11" height="62" rx="2"/>
          <rect x="144.5" y="100" width="11" height="64" rx="2"/>
          <rect x="175" y="104" width="11" height="62" rx="2"/>
          <rect x="203" y="114" width="11" height="58" rx="2"/>
        </g>
        <!-- Observatory upper ring -->
        <ellipse cx="150" cy="108" rx="68" ry="20" fill="none" stroke="url(#mStone)" stroke-width="8"/>
        <ellipse cx="150" cy="108" rx="68" ry="20" fill="none" stroke="url(#mGold)" stroke-width="1.8"/>
        <!-- Giant Golden Armillary Sphere (天文仪) -->
        <g transform="translate(150 74)">
          <circle cx="0" cy="0" r="44" fill="none" stroke="url(#mGold)" stroke-width="3.2"/>
          <ellipse cx="0" cy="0" rx="44" ry="16" transform="rotate(-24)" fill="none" stroke="url(#mGold)" stroke-width="2.4"/>
          <ellipse cx="0" cy="0" rx="44" ry="16" transform="rotate(30)" fill="none" stroke="#F8E2A5" stroke-width="2"/>
          <ellipse cx="0" cy="0" rx="18" ry="44" fill="none" stroke="url(#mGold)" stroke-width="1.8" opacity="0.85"/>
          <circle cx="0" cy="0" r="9" fill="url(#mGold)"/>
          <line x1="-54" y1="22" x2="54" y2="-22" stroke="#FCE7AD" stroke-width="1.8" stroke-linecap="round"/>
        </g>
      </svg>
    `;
  }

  if (key === 'apollo') {
    // 09 四季天象殿：日晷、星盘、太阳轨道
    return `
      <svg class="temple-svg-art" viewBox="0 0 300 280" aria-label="四季天象殿">
        <defs>
          <linearGradient id="aStone" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FAF3E6"/><stop offset="55%" stop-color="#DBD0BC"/><stop offset="100%" stop-color="#8A7D68"/>
          </linearGradient>
          <linearGradient id="aGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFF0BC"/><stop offset="50%" stop-color="#D6A44C"/><stop offset="100%" stop-color="#845B1A"/>
          </linearGradient>
        </defs>
        <polygon points="44,188 150,228 256,188 228,242 150,270 72,242" fill="#6D6150" stroke="#4D4438"/>
        <!-- Octagonal solar court -->
        <ellipse cx="150" cy="182" rx="110" ry="38" fill="url(#aStone)" stroke="url(#aGold)" stroke-width="2"/>
        <!-- Sundial face -->
        <ellipse cx="150" cy="178" rx="76" ry="25" fill="#1B2E4B" stroke="url(#aGold)" stroke-width="2"/>
        <g stroke="#DFBE78" stroke-width="1.2" opacity="0.8">
          <line x1="150" y1="153" x2="150" y2="203"/><line x1="74" y1="178" x2="226" y2="178"/>
          <line x1="96" y1="160" x2="204" y2="196"/><line x1="204" y1="160" x2="96" y2="196"/>
        </g>
        <!-- 4 Seasonal Corner Pillars -->
        <g fill="url(#aStone)" stroke="#9A8C75">
          <rect x="64" y="116" width="14" height="58" rx="2"/>
          <rect x="222" y="116" width="14" height="58" rx="2"/>
          <rect x="106" y="96" width="12" height="54" rx="2"/>
          <rect x="182" y="96" width="12" height="54" rx="2"/>
        </g>
        <!-- Sundial Gnomon -->
        <polygon points="146,178 154,178 178,108" fill="url(#aGold)" stroke="#FFF0BC" stroke-width="1"/>
        <!-- Arching Solar Orbit Ring -->
        <path d="M 52 158 A 104 94 0 0 1 248 158" fill="none" stroke="url(#aGold)" stroke-width="3.5"/>
        <path d="M 70 158 A 86 76 0 0 1 230 158" fill="none" stroke="#F8E2A2" stroke-width="1.4" stroke-dasharray="5 5"/>
        <!-- Radiant Sun at Zenith -->
        <circle cx="150" cy="64" r="18" fill="url(#aGold)"/>
        <circle cx="150" cy="64" r="26" fill="none" stroke="#FCE8AE" stroke-width="1.4" stroke-dasharray="4 4"/>
      </svg>
    `;
  }

  if (key === 'hidden') {
    // 隐藏挑战岛：青铜时间齿轮与沙漏悬空秘岛
    return `
      <svg class="temple-svg-art" viewBox="0 0 260 240" aria-label="隐藏挑战岛">
        <defs>
          <linearGradient id="hGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#A8E6CF"/><stop offset="45%" stop-color="#DFBE78"/><stop offset="100%" stop-color="#8C6223"/>
          </linearGradient>
        </defs>
        <polygon points="52,158 130,192 208,158 184,206 130,226 76,206" fill="#46566E" stroke="#6E829E" stroke-width="1.2"/>
        <ellipse cx="130" cy="154" rx="82" ry="28" fill="#E8DFCE" stroke="#C89B50" stroke-width="2"/>
        <!-- Classical Arch -->
        <path d="M84 150 V94 A46 42 0 0 1 176 94 V150" fill="none" stroke="#EFE6D5" stroke-width="10"/>
        <path d="M84 150 V94 A46 42 0 0 1 176 94 V150" fill="none" stroke="#C89B50" stroke-width="1.8"/>
        <!-- Clockwork Ring -->
        <circle cx="130" cy="108" r="32" fill="none" stroke="url(#hGold)" stroke-width="3" stroke-dasharray="6 4"/>
        <!-- Glowing Hourglass -->
        <path d="M114 82 H146 M114 134 H146 M117 82 C117 98 130 103 130 108 C130 113 117 118 117 134 M143 82 C143 98 130 103 130 108 C130 113 143 118 143 134" fill="rgba(223,190,120,0.22)" stroke="#F7DF9C" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
    `;
  }

  // Summit Pantheon (山顶终极圣坛)
  return `
    <svg class="temple-svg-art" viewBox="0 0 340 280" aria-label="奥林匹斯终极圣坛">
      <defs>
        <linearGradient id="sMarble" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFDF8"/><stop offset="100%" stop-color="#CFC2AA"/>
        </linearGradient>
        <linearGradient id="sGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFF4C8"/><stop offset="50%" stop-color="#DFB158"/><stop offset="100%" stop-color="#9A6B22"/>
        </linearGradient>
      </defs>
      <!-- Cloud-kissed peak plinth -->
      <polygon points="36,204 170,244 304,204 268,256 170,276 72,256" fill="#5D5852" stroke="#C89B50" stroke-width="1.2"/>
      <!-- Stepped grand acropolis -->
      <rect x="54" y="186" width="232" height="18" rx="4" fill="url(#sMarble)" stroke="#C89B50" stroke-width="1.2"/>
      <rect x="70" y="172" width="200" height="14" rx="3" fill="url(#sMarble)" stroke="#C89B50" stroke-width="1"/>
      <!-- Twelve fluted columns -->
      <g fill="url(#sMarble)" stroke="#A69882" stroke-width="0.9">
        <rect x="82" y="106" width="12" height="66"/><rect x="104" y="106" width="12" height="66"/>
        <rect x="126" y="106" width="12" height="66"/><rect x="148" y="106" width="12" height="66"/>
        <rect x="180" y="106" width="12" height="66"/><rect x="202" y="106" width="12" height="66"/>
        <rect x="224" y="106" width="12" height="66"/><rect x="246" y="106" width="12" height="66"/>
      </g>
      <!-- Grand pediment -->
      <polygon points="66,106 170,58 274,106" fill="url(#sMarble)" stroke="url(#sGold)" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="94,100 170,68 246,100" fill="#182B47" stroke="url(#sGold)" stroke-width="1.2"/>
      <!-- Golden Dome behind pediment -->
      <path d="M116 74 A54 44 0 0 1 224 74" fill="url(#sGold)" stroke="#FFF2C2" stroke-width="1.6"/>
      <!-- Eternal Olympic Flame -->
      <path d="M170 12 C180 26 182 38 170 46 C158 38 160 26 170 12 Z" fill="#FFE699"/>
      <circle cx="170" cy="34" r="18" fill="rgba(255,224,130,0.22)"/>
    </svg>
  `;
}

// Sculptural Full-Body Classical Deity SVG for the 3 pending god slots (Themis, Urania, Apollo)
export function renderSculpturalGodSVG(key) {
  const accent = key === 'themis' ? '#E4C178' : key === 'urania' ? '#92C7F0' : '#FFD678';
  const prop = key === 'themis'
    ? `<line x1="78" y1="68" x2="112" y2="68" stroke="#F5D68B" stroke-width="2.4"/><line x1="95" y1="54" x2="95" y2="96" stroke="#F5D68B" stroke-width="2.4"/><path d="M78 68 L71 84 H85 Z M112 68 L105 84 H119 Z" fill="rgba(245,214,139,0.35)" stroke="#F5D68B" stroke-width="1.5"/>`
    : key === 'urania'
      ? `<circle cx="96" cy="70" r="16" fill="none" stroke="#F5D68B" stroke-width="2"/><ellipse cx="96" cy="70" rx="16" ry="6" transform="rotate(-25 96 70)" fill="none" stroke="#9DD2F8" stroke-width="1.6"/><circle cx="96" cy="70" r="3" fill="#FFF3C4"/>`
      : `<circle cx="96" cy="64" r="14" fill="url(#gSun)" stroke="#FFF4C2" stroke-width="1.6"/><g stroke="#FFE294" stroke-width="1.6"><line x1="96" y1="43" x2="96" y2="48"/><line x1="96" y1="80" x2="96" y2="85"/><line x1="75" y1="64" x2="80" y2="64"/><line x1="112" y1="64" x2="117" y2="64"/></g>`;

  return `
    <svg class="god-svg-art" viewBox="0 0 128 190" aria-hidden="true">
      <defs>
        <linearGradient id="gRobe" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FDF9F0"/><stop offset="65%" stop-color="#DFD2BC"/><stop offset="100%" stop-color="#A8987F"/>
        </linearGradient>
        <linearGradient id="gSun" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFF4BE"/><stop offset="100%" stop-color="#C89236"/>
        </linearGradient>
      </defs>
      <!-- Soft divine aura -->
      <circle cx="58" cy="40" r="24" fill="${accent}" opacity="0.18"/>
      <!-- Flowing cape -->
      <path d="M40 58 C20 82 14 128 24 166 L54 156 Z" fill="${accent}" opacity="0.45"/>
      <!-- Classical draped chiton full body -->
      <path d="M44 58 L72 58 L82 162 C70 168 46 168 34 162 Z" fill="url(#gRobe)" stroke="#C89B50" stroke-width="1.4"/>
      <path d="M44 62 Q60 94 74 114 M40 94 Q58 100 76 92" fill="none" stroke="#C89B50" stroke-width="1.5" opacity="0.8"/>
      <!-- Head & golden laurel crown -->
      <circle cx="58" cy="37" r="13" fill="#F4DFC8" stroke="#C6A482" stroke-width="1"/>
      <path d="M45 34 Q58 20 71 34" fill="none" stroke="#E5C06F" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Outstretched arm holding symbol -->
      <path d="M70 66 L90 74" stroke="#F4DFC8" stroke-width="5" stroke-linecap="round"/>
      <!-- Sandaled feet -->
      <ellipse cx="48" cy="172" rx="6" ry="3.5" fill="#C89B50"/>
      <ellipse cx="67" cy="174" rx="6" ry="3.5" fill="#C89B50"/>
      ${prop}
    </svg>
  `;
}

// Melody: Dignified ancient-Greek white-and-gold short-cloak young scholar girl standing at the foot of Mt. Olympus looking UPWARD!
export function renderMelodyStandingSVG() {
  return `
    <svg class="melody-figure-svg" viewBox="0 0 110 156" aria-label="小女学者 Melody 仰望奥林匹斯山">
      <defs>
        <linearGradient id="melCloak" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFDF8"/><stop offset="70%" stop-color="#EDE3D1"/><stop offset="100%" stop-color="#C8B99D"/>
        </linearGradient>
        <linearGradient id="melGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FAE29F"/><stop offset="100%" stop-color="#B9873B"/>
        </linearGradient>
      </defs>
      <!-- Soft golden ground shimmer -->
      <ellipse cx="55" cy="146" rx="28" ry="6" fill="rgba(223,190,120,0.28)"/>
      <!-- Graceful ivory-and-gold tunic -->
      <path d="M42 64 L68 64 L76 124 C64 128 46 128 34 124 Z" fill="url(#melCloak)" stroke="#C89B50" stroke-width="1.3"/>
      <!-- Gold meander trim on hem -->
      <path d="M36 118 Q55 122 74 118" fill="none" stroke="url(#melGold)" stroke-width="2.2"/>
      <!-- Elegant ancient Greek white-and-gold short scholar cloak draped over shoulders -->
      <path d="M38 56 C30 70 26 88 30 100 L56 92 L76 96 C78 82 74 66 68 56 Z" fill="#FFFBF2" stroke="url(#melGold)" stroke-width="1.6"/>
      <circle cx="58" cy="60" r="3.4" fill="url(#melGold)"/>
      <!-- Miniature parchment scroll & brass astrolabe at waist -->
      <rect x="66" y="88" width="12" height="16" rx="3" transform="rotate(-14 72 96)" fill="#F5E4BE" stroke="#B88940" stroke-width="1.2"/>
      <!-- Dark hair & dignified head tilted slightly upward gazing at Mt. Olympus -->
      <path d="M40 34 C38 48 36 58 42 65 L66 64 C72 56 70 42 66 32 Z" fill="#2A2220"/>
      <circle cx="56" cy="39" r="12.5" fill="#F7DFCA" stroke="#CFAF93" stroke-width="0.9"/>
      <!-- Hair crown + delicate golden ribbon -->
      <path d="M43 37 C44 24 66 22 68 35 C61 30 50 30 43 37 Z" fill="#2A2220"/>
      <path d="M44 33 Q56 26 67 33" fill="none" stroke="url(#melGold)" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Subtle upward-gazing profile eye -->
      <circle cx="62" cy="36" r="1.4" fill="#2A2220"/>
      <path d="M62 43 Q65 44 66 42" fill="none" stroke="#B67B66" stroke-width="1.1" stroke-linecap="round"/>
      <!-- Graceful legs & classical sandals -->
      <line x1="48" y1="125" x2="46" y2="142" stroke="#F0D2B8" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="62" y1="125" x2="64" y2="142" stroke="#F0D2B8" stroke-width="4.5" stroke-linecap="round"/>
      <ellipse cx="46" cy="144" rx="5.5" ry="2.8" fill="#B88940"/>
      <ellipse cx="65" cy="144" rx="5.5" ry="2.8" fill="#B88940"/>
    </svg>
  `;
}

export function renderMelodyAvatarSVG() {
  return `
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-label="Melody 头像">
      <rect width="64" height="64" fill="#102038"/>
    </svg>
  `;
}

// Monument Valley Inspired Ethereal Morning Olympus Cloud World Backdrop
// Zero noise, zero grain, zero stars/glitter — pure silky 3D spatial planes in pale blue-grey, mist white, and soft lavender-grey!
export function renderMonumentCloudWorldSVG() {
  return `
    <svg class="monument-cloud-svg" viewBox="0 0 800 3600" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <defs>
        <!-- Soft morning skylight rays pouring diagonally from distant Olympus summit -->
        <linearGradient id="mvSunShaft" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#FFFDF8" stop-opacity="0.46"/>
          <stop offset="45%" stop-color="#F2F6FC" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#E6EEF8" stop-opacity="0"/>
        </linearGradient>

        <!-- Silky Monument Valley two-tone mountain facet gradients (zero noise!) -->
        <linearGradient id="mvPeakLitFar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#D9E2F0" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#B9C6DA" stop-opacity="0.12"/>
        </linearGradient>
        <linearGradient id="mvPeakShadeFar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#9BA8C2" stop-opacity="0.62"/>
          <stop offset="100%" stop-color="#A8B5CC" stop-opacity="0.08"/>
        </linearGradient>

        <linearGradient id="mvPeakLitMid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#CBD6E8" stop-opacity="0.78"/>
          <stop offset="100%" stop-color="#9EB1CB" stop-opacity="0.12"/>
        </linearGradient>
        <linearGradient id="mvPeakShadeMid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8A99B8" stop-opacity="0.66"/>
          <stop offset="100%" stop-color="#99AAC4" stop-opacity="0.1"/>
        </linearGradient>

        <linearGradient id="mvFloatLit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#DCE4F0" stop-opacity="0.52"/>
          <stop offset="100%" stop-color="#B0BED4" stop-opacity="0.05"/>
        </linearGradient>
        <linearGradient id="mvFloatShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8E9BB8" stop-opacity="0.46"/>
          <stop offset="100%" stop-color="#9EB0CA" stop-opacity="0.04"/>
        </linearGradient>

        <!-- Silky mist-white sea of clouds -->
        <linearGradient id="mvMistWhite" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F6F9FD" stop-opacity="0.68"/>
          <stop offset="55%" stop-color="#E7EFF8" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#CBD7E8" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="mvMistLavender" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#EEF1FA" stop-opacity="0.58"/>
          <stop offset="60%" stop-color="#D4DBEC" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#B4C0D6" stop-opacity="0"/>
        </linearGradient>
      </defs>

      <!-- Gentle natural morning sky light shafts descending softly from Olympus summit -->
      <polygon points="360,0 520,0 800,1180 120,1180" fill="url(#mvSunShaft)"/>
      <polygon points="180,0 320,0 540,940 -40,940" fill="url(#mvSunShaft)" opacity="0.55"/>

      <!-- FAR PLANE: Ethereal, misty Olympus Mountain Range silhouettes (Monument Valley clean facets) -->
      <!-- Main distant Olympus summit peak -->
      <polygon points="400,145 140,680 400,720" fill="url(#mvPeakLitFar)"/>
      <polygon points="400,145 670,690 400,720" fill="url(#mvPeakShadeFar)"/>
      <!-- Flanking far lavender ridges -->
      <polygon points="130,360 -40,780 260,810" fill="url(#mvPeakLitFar)" opacity="0.65"/>
      <polygon points="690,340 840,770 540,800" fill="url(#mvPeakShadeFar)" opacity="0.65"/>

      <!-- Faint Floating Distant Mountain Monoliths (若隐若现的悬浮山体) -->
      <g opacity="0.72">
        <!-- Upper-left distant floating spire -->
        <polygon points="96,860 156,920 96,980" fill="url(#mvFloatLit)"/>
        <polygon points="96,860 44,920 96,980" fill="url(#mvFloatShade)"/>
        <!-- Mid-right distant floating cliff -->
        <polygon points="712,1340 778,1420 712,1520" fill="url(#mvFloatShade)"/>
        <polygon points="712,1340 648,1420 712,1520" fill="url(#mvFloatLit)"/>
        <!-- Lower-left faint floating monolith -->
        <polygon points="84,2180 144,2250 84,2350" fill="url(#mvFloatLit)"/>
        <polygon points="84,2180 34,2250 84,2350" fill="url(#mvFloatShade)"/>
        <!-- Lower-right distant floating pinnacle -->
        <polygon points="724,2740 782,2815 724,2905" fill="url(#mvFloatShade)"/>
        <polygon points="724,2740 666,2815 724,2905" fill="url(#mvFloatLit)"/>
      </g>

      <!-- MID PLANE: Soft Layered Valleys & Silky Cloud-Sea Horizons -->
      <!-- Cloud sea 1 (High summit shoulder) -->
      <path d="M-40,710 Q180,650 400,700 T840,685 L840,940 L-40,940 Z" fill="url(#mvMistWhite)"/>

      <!-- Mid-upper soft sculpted mountain valley -->
      <polygon points="0,1040 240,840 460,1120 0,1360" fill="url(#mvPeakLitMid)" opacity="0.62"/>
      <polygon points="240,840 460,1120 330,1260 130,1080" fill="url(#mvPeakShadeMid)" opacity="0.48"/>
      <polygon points="800,1060 570,870 360,1160 800,1400" fill="url(#mvPeakShadeMid)" opacity="0.54"/>

      <!-- Cloud sea 2 (Upper mid valley) -->
      <path d="M-40,1320 Q210,1255 430,1315 T840,1295 L840,1580 L-40,1580 Z" fill="url(#mvMistLavender)"/>

      <!-- Mid-mountain serene ridges -->
      <polygon points="0,1740 220,1540 470,1820 0,2060" fill="url(#mvPeakShadeMid)" opacity="0.46"/>
      <polygon points="800,1700 580,1500 350,1800 800,2080" fill="url(#mvPeakLitMid)" opacity="0.56"/>

      <!-- Cloud sea 3 (Center mist river) -->
      <path d="M-40,1960 Q220,1895 440,1955 T840,1935 L840,2240 L-40,2240 Z" fill="url(#mvMistWhite)"/>

      <!-- Lower-mid airy slopes -->
      <polygon points="0,2420 260,2220 510,2500 0,2780" fill="url(#mvPeakLitMid)" opacity="0.52"/>
      <polygon points="800,2400 560,2210 340,2520 800,2800" fill="url(#mvPeakShadeMid)" opacity="0.5"/>

      <!-- Cloud sea 4 (Foothill mist terrace) -->
      <path d="M-40,2680 Q190,2620 420,2675 T840,2655 L840,2980 L-40,2980 Z" fill="url(#mvMistLavender)"/>

      <!-- Clean serene lower foothill horizon & mist sea -->
      <polygon points="0,3120 210,2960 440,3160 0,3420" fill="url(#mvPeakShadeMid)" opacity="0.42"/>
      <polygon points="800,3100 590,2950 370,3170 800,3420" fill="url(#mvPeakLitMid)" opacity="0.46"/>
      <path d="M-40,3240 Q200,3185 420,3235 T840,3215 L840,3600 L-40,3600 Z" fill="url(#mvMistWhite)"/>
    </svg>
  `;
}

// Exquisite 3D-Embossed Classical Greek Coin Medallion (matching user's sculpted laurel silver/gold badge references!)
export function renderEmbossedCoinSVG(badgeKey = 'shield', isGold = false, uid = 'c') {
  const safeId = String(uid).replace(/[^a-zA-Z0-9_-]/g, '');

  // Relief motifs tailored to each lesson (clean bold sculpted shapes like the user's attached medallions)
  const motifs = {
    tree: `<path d="M18 9 C14 10 12 14 14 17.5 C15.2 18.4 16.5 18.8 17.2 18.8 V24 H18.8 V18.8 C19.5 18.8 20.8 18.4 22 17.5 C24 14 22 10 18 9 Z"/>`,
    book: `<path d="M11 12.5 C13.5 11.5 16.2 11.8 18 13 C19.8 11.8 22.5 11.5 25 12.5 V23.5 C22.5 22.5 19.8 22.8 18 24 C16.2 22.8 13.5 22.5 11 23.5 Z"/>`,
    scroll: `<path d="M12.5 11.5 H23.5 C24.6 11.5 25.2 12.6 24.6 13.8 L22.8 22.8 C22.5 24 21.4 24.5 20.2 24.5 H12.2 C11.2 24.5 10.6 23.4 11 22.2 L12.8 13.2 C13 12.1 12.8 11.5 12.5 11.5 Z"/>`,
    compass: `<polygon points="18,9.5 21,18 18,26.5 15,18"/><circle cx="18" cy="18" r="2.2"/>`,
    spark: `<path d="M18 9.2 L20.2 15.6 L26.6 18 L20.2 20.4 L18 26.8 L15.8 20.4 L9.4 18 L15.8 15.6 Z"/>`,
    shield: `<path d="M18 10 C21.5 11 23.5 11.8 24 12.2 C24 18.2 21.6 22.4 18 25.4 C14.4 22.4 12 18.2 12 12.2 C12.5 11.8 14.5 11 18 10 Z"/>`,
    triangle: `<polygon points="18,10.2 25.6,23.6 10.4,23.6"/>`,
    poly: `<polygon points="18,9.6 24.5,13.4 24.5,22.6 18,26.4 11.5,22.6 11.5,13.4"/>`,
    rhombus: `<polygon points="13.5,11.6 24.4,12.6 22.5,24.4 11.6,23.4"/>`,
    scale: `<path d="M17.2 11 H18.8 V22.5 H22 V24 H14 V22.5 H17.2 V14.2 H12.2 L10.2 19 H14.8 L12.8 14.2 H23.2 L21.2 19 H25.8 L23.8 14.2 H18.8 Z"/>`,
    card: `<rect x="11.5" y="12.5" width="13" height="11" rx="2"/>`,
    calc: `<path d="M12.5 10.5 H23.5 A1.5 1.5 0 0 1 25 12 V24 A1.5 1.5 0 0 1 23.5 25.5 H12.5 A1.5 1.5 0 0 1 11 24 V12 A1.5 1.5 0 0 1 12.5 10.5 Z M14 13.5 V16 H22 V13.5 Z"/>`,
    swap: `<path d="M11 15.2 H21.5 L19.2 12.8 L20.6 11.5 L25.2 16.2 L20.6 20.8 L19.2 19.5 L21.5 17.2 H11 Z M25 20.8 H14.5 L16.8 23.2 L15.4 24.5 L10.8 19.8 L15.4 15.2 L16.8 16.5 L14.5 18.8 H25 Z"/>`,
    ruler: `<path d="M10.5 21.8 L21.8 10.5 L25.5 14.2 L14.2 25.5 Z"/>`,
    ring: `<path d="M18 10.2 A7.8 7.8 0 1 0 18 25.8 A7.8 7.8 0 1 0 18 10.2 Z M18 13.4 A4.6 4.6 0 1 1 18 22.6 A4.6 4.6 0 1 1 18 13.4 Z" fill-rule="evenodd"/>`,
    grid: `<rect x="11.5" y="11.5" width="5.6" height="5.6" rx="0.8"/><rect x="18.9" y="11.5" width="5.6" height="5.6" rx="0.8"/><rect x="11.5" y="18.9" width="5.6" height="5.6" rx="0.8"/><rect x="18.9" y="18.9" width="5.6" height="5.6" rx="0.8"/>`,
    leaf: `<path d="M24 11 C16.5 11.2 11.8 15.6 12 24 C20.4 24.2 24.8 19.5 24 11 Z"/>`,
    pie: `<path d="M18 10.2 A7.8 7.8 0 1 0 25.4 20.5 L18 18 Z M19.6 10.6 L19.6 16.8 L25.5 18.6 A7.6 7.6 0 0 0 19.6 10.6 Z"/>`,
    bars: `<rect x="11.2" y="18.5" width="3.4" height="6.2" rx="0.8"/><rect x="16.3" y="14.2" width="3.4" height="10.5" rx="0.8"/><rect x="21.4" y="11.2" width="3.4" height="13.5" rx="0.8"/>`,
    wave: `<path d="M10.5 19.5 C12.5 15.2 15.5 15.2 18 18.5 C20.5 21.8 23.5 21.8 25.5 17.5 V21.2 C23.5 25 20.5 25 18 22 C15.5 19 12.5 19 10.5 22.8 Z"/>`,
    star: `<polygon points="18,9.8 20.4,15 26,15.6 21.8,19.4 23,25 18,22.1 13,25 14.2,19.4 10,15.6 15.6,15"/>`,
    sun: `<circle cx="18" cy="18" r="5.2"/><circle cx="18" cy="18" r="7.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2.4 2.2"/>`
  };

  const motifPath = motifs[badgeKey] || motifs.shield;

  if (isGold) {
    return `
      <svg class="coin-svg is-gold" viewBox="0 0 36 36" aria-hidden="true">
        <defs>
          <radialGradient id="gRim_${safeId}" cx="28%" cy="22%" r="76%">
            <stop offset="0%" stop-color="#FFF4D2"/>
            <stop offset="32%" stop-color="#DFC07B"/>
            <stop offset="72%" stop-color="#A67E38"/>
            <stop offset="100%" stop-color="#5C4115"/>
          </radialGradient>
          <radialGradient id="gFace_${safeId}" cx="32%" cy="26%" r="72%">
            <stop offset="0%" stop-color="#E7CF94"/>
            <stop offset="52%" stop-color="#B58E44"/>
            <stop offset="100%" stop-color="#6F511D"/>
          </radialGradient>
          <linearGradient id="gSheen_${safeId}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFF9E6" stop-opacity="0.46"/>
            <stop offset="42%" stop-color="#FFF5D6" stop-opacity="0.06"/>
            <stop offset="100%" stop-color="#3B2608" stop-opacity="0.22"/>
          </linearGradient>
          <linearGradient id="gRelief_${safeId}" x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stop-color="#FFF8E2"/>
            <stop offset="42%" stop-color="#E5C881"/>
            <stop offset="100%" stop-color="#8A6525"/>
          </linearGradient>
        </defs>
        <!-- Crisp beveled gold outer rim (no outer neon glow) -->
        <circle cx="18" cy="18" r="16.5" fill="url(#gRim_${safeId})"/>
        <!-- Fine top-left metallic rim catch-light -->
        <path d="M6.4 13.5 A13.2 13.2 0 0 1 22.8 5.2" fill="none" stroke="#FFF8E2" stroke-opacity="0.65" stroke-width="0.9" stroke-linecap="round"/>
        <!-- Recessed coin field -->
        <circle cx="18" cy="18" r="13.8" fill="url(#gFace_${safeId})" stroke="#5D4216" stroke-width="0.9"/>
        <circle cx="18" cy="18" r="13.4" fill="url(#gSheen_${safeId})"/>
        <!-- Embossed beaded inner ring -->
        <circle cx="18" cy="18" r="11.9" fill="none" stroke="#F5E2AC" stroke-opacity="0.58" stroke-width="0.95" stroke-dasharray="1.8 1.9"/>
        <!-- Deep sculpted cast shadow under motif -->
        <g transform="translate(0.75, 0.95)" fill="#3F2A09" opacity="0.62">${motifPath}</g>
        <!-- Crisp top-left specular highlight on motif edge -->
        <g transform="translate(-0.35, -0.35)" fill="#FFF8E4" opacity="0.82">${motifPath}</g>
        <!-- Raised sculpted metallic-gold relief emblem -->
        <g fill="url(#gRelief_${safeId})" color="#F6E5B2" stroke="#FFF6D8" stroke-opacity="0.38" stroke-width="0.35">${motifPath}</g>
      </svg>
    `;
  }

  return `
    <svg class="coin-svg is-stone" viewBox="0 0 36 36" aria-hidden="true">
      <defs>
        <radialGradient id="sRim_${safeId}" cx="32%" cy="26%" r="72%">
          <stop offset="0%" stop-color="#DCE4EE"/>
          <stop offset="48%" stop-color="#99A5B5"/>
          <stop offset="86%" stop-color="#647080"/>
          <stop offset="100%" stop-color="#414B59"/>
        </radialGradient>
        <radialGradient id="sFace_${safeId}" cx="36%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#B9C3D0"/>
          <stop offset="60%" stop-color="#8591A1"/>
          <stop offset="100%" stop-color="#586373"/>
        </radialGradient>
        <linearGradient id="sRelief_${safeId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#EEF3F9"/>
          <stop offset="55%" stop-color="#AEB8C6"/>
          <stop offset="100%" stop-color="#586372"/>
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="16.5" fill="url(#sRim_${safeId})"/>
      <circle cx="18" cy="18" r="14.1" fill="url(#sFace_${safeId})" stroke="#4A5463" stroke-width="0.9"/>
      <!-- Embossed laurel-wreath inner ring -->
      <circle cx="18" cy="18" r="12.2" fill="none" stroke="#DFE6F0" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="2.2 1.9"/>
      <!-- Carved stone shadow -->
      <g transform="translate(0.7, 0.9)" fill="#313946" opacity="0.58">${motifPath}</g>
      <!-- Raised sculpted silver-stone relief emblem -->
      <g fill="url(#sRelief_${safeId})" color="#E4EBF4">${motifPath}</g>
    </svg>
  `;
}

// Opulent Museum-Grade Greek Ceremonial Gold Medallion for Lesson Victory Popup
// 100% matched to each lesson's Home Screen coin motif (e.g. 'tree' for 捐旧还绿) with rich laurel, pearl beading & metallic relief!
export function renderOrnateVictoryMedalSVG(badgeKey = 'tree', uid = 'vm') {
  const safeId = String(uid).replace(/[^a-zA-Z0-9_-]/g, '');

  // 32 individual sculpted gold bead pearls circling the inner rim (r = 49.5)
  const pearls = Array.from({ length: 32 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 32;
    const cx = (90 + Math.cos(a) * 49.5).toFixed(1);
    const cy = (90 + Math.sin(a) * 49.5).toFixed(1);
    return `<circle cx="${cx}" cy="${cy}" r="1.75" fill="url(#vmPearl_${safeId})"/>`;
  }).join('');

  // 24 delicate guilloché engraved sunrays inside the coin face
  const rays = Array.from({ length: 24 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 24;
    const x1 = (90 + Math.cos(a) * 14).toFixed(1);
    const y1 = (90 + Math.sin(a) * 14).toFixed(1);
    const x2 = (90 + Math.cos(a) * 45).toFixed(1);
    const y2 = (90 + Math.sin(a) * 45).toFixed(1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#FFF2C6" stroke-opacity="0.18" stroke-width="0.8"/>`;
  }).join('');

  // Symmetric Greek laurel leaves wrapping left & right sides of the medallion
  const laurelAngles = [114, 132, 150, 168, 186, 204, 222, 238];
  const leftLeaves = laurelAngles.map((deg) => {
    const rad = (deg * Math.PI) / 180;
    const x = (90 + Math.cos(rad) * 69).toFixed(1);
    const y = (90 + Math.sin(rad) * 69).toFixed(1);
    const rot = (deg + 54).toFixed(1);
    return `
      <g transform="translate(${x},${y}) rotate(${rot})">
        <path d="M0 0 C-4 -6 -3.2 -13 0 -17 C3.2 -13 4 -6 0 0 Z" fill="url(#vmLeaf_${safeId})" stroke="#6B4A14" stroke-width="0.6"/>
        <line x1="0" y1="-2" x2="0" y2="-14" stroke="#FFF4CE" stroke-opacity="0.55" stroke-width="0.6"/>
      </g>`;
  }).join('');

  const rightLeaves = laurelAngles.map((deg) => {
    const mDeg = 180 - deg;
    const rad = (mDeg * Math.PI) / 180;
    const x = (90 + Math.cos(rad) * 69).toFixed(1);
    const y = (90 + Math.sin(rad) * 69).toFixed(1);
    const rot = (mDeg - 54 + 180).toFixed(1);
    return `
      <g transform="translate(${x},${y}) rotate(${rot})">
        <path d="M0 0 C-4 -6 -3.2 -13 0 -17 C3.2 -13 4 -6 0 0 Z" fill="url(#vmLeaf_${safeId})" stroke="#6B4A14" stroke-width="0.6"/>
        <line x1="0" y1="-2" x2="0" y2="-14" stroke="#FFF4CE" stroke-opacity="0.55" stroke-width="0.6"/>
      </g>`;
  }).join('');

  // Rich ceremonial central emblem matching the Home Screen coin icon
  const detailedTree = `
    <!-- Sculpted sacred tree matching 捐旧还绿 Home coin, enriched with botanical relief details -->
    <g>
      <!-- Classical ground arc & subtle roots -->
      <path d="M68 119 Q90 113 112 119 Q90 123 68 119 Z" opacity="0.9"/>
      <!-- Sculpted tapered trunk & inner branches -->
      <path d="M86.2 116.5 L87.4 91 L80.5 83.5 L82.8 81.5 L87.8 86.2 L88.2 76 L91.8 76 L92.2 86.2 L97.2 81.5 L99.5 83.5 L92.6 91 L93.8 116.5 Z"/>
      <!-- Layered sculptural canopy matching the Home coin silhouette -->
      <path d="M90 54 C74 56 64 70 70 84.5 C73.5 91.5 80.5 94.5 86 94.8 L94 94.8 C99.5 94.5 106.5 91.5 110 84.5 C116 70 106 56 90 54 Z"/>
    </g>
  `;

  const treeEngraving = `
    <!-- Fine chased leaf clusters & canopy vein highlights -->
    <g fill="none" stroke="#FFF8DE" stroke-linecap="round" opacity="0.65">
      <path d="M90 59 V89" stroke-width="1.4"/>
      <path d="M90 73 L81 66 M90 73 L99 66 M90 83 L77 75 M90 83 L103 75" stroke-width="1.25"/>
      <path d="M74 79 C75 69 81 61 90 58" stroke-width="1.15" opacity="0.72"/>
    </g>
    <g fill="#5B3D0E" opacity="0.34">
      <circle cx="80" cy="72" r="2.2"/><circle cx="100" cy="72" r="2.2"/>
      <circle cx="84" cy="82" r="2.1"/><circle cx="96" cy="82" r="2.1"/>
      <circle cx="90" cy="65" r="2.1"/>
    </g>
  `;

  const detailedBook = `
    <!-- Sculpted ancient Greek scroll-codex matching 图书包装 Home coin -->
    <g>
      <path d="M56 68 C68 62 81 64 90 71 C99 64 112 62 124 68 V115 C112 109 99 111 90 118 C81 111 68 109 56 115 Z"/>
      <path d="M51 74 L56 72 V117 L90 123 L124 117 V72 L129 74 V121 L90 128 L51 121 Z" opacity="0.88"/>
    </g>
  `;

  const bookEngraving = `
    <g fill="none" stroke="#FFF8DE" stroke-linecap="round" opacity="0.7">
      <line x1="90" y1="71" x2="90" y2="117" stroke-width="1.6"/>
      <path d="M64 78 Q75 75 84 79 M64 88 Q75 85 84 89 M64 98 Q75 95 84 99" stroke-width="1.25"/>
      <path d="M96 79 Q105 75 116 78 M96 89 Q105 85 116 88 M96 99 Q105 95 116 98" stroke-width="1.25"/>
    </g>
  `;

  const detailedScroll = `
    <!-- Sculpted ancient Greek parchment scroll matching 读书计划 Home coin -->
    <g>
      <!-- Top rolled rod -->
      <rect x="64" y="57" width="54" height="11" rx="5.5"/>
      <!-- Unfurled parchment body -->
      <path d="M68 65 H114 L106 114 C105 119 101 122 95 122 H60 C64 118 65 114 66 108 Z"/>
      <!-- Bottom curled lip -->
      <rect x="54" y="112" width="50" height="11" rx="5.5"/>
    </g>
  `;

  const scrollEngraving = `
    <g fill="none" stroke="#FFF8DE" stroke-linecap="round" opacity="0.72">
      <path d="M74 78 H103 M72 88 H101 M70 98 H96" stroke-width="1.5"/>
      <line x1="69" y1="62.5" x2="112" y2="62.5" stroke-width="1.1" opacity="0.55"/>
      <line x1="59" y1="117.5" x2="98" y2="117.5" stroke-width="1.1" opacity="0.55"/>
    </g>
  `;

  const detailedCompass = `
    <!-- Sculpted ancient Greek brass compass rose matching 研学旅行 Home coin -->
    <g>
      <path d="M90 56 A34 34 0 1 0 90 124 A34 34 0 1 0 90 56 Z M90 61 A29 29 0 1 1 90 119 A29 29 0 1 1 90 61 Z" fill-rule="evenodd"/>
      <!-- Primary North-South needle -->
      <polygon points="90,48 100,90 90,132 80,90"/>
      <!-- Secondary East-West cross needle -->
      <polygon points="56,90 90,82 124,90 90,98" opacity="0.9"/>
      <circle cx="90" cy="90" r="8"/>
    </g>
  `;

  const compassEngraving = `
    <g fill="none" stroke="#FFF8DE" stroke-linecap="round" opacity="0.72">
      <line x1="90" y1="56" x2="90" y2="82" stroke-width="1.4"/>
      <line x1="90" y1="98" x2="90" y2="124" stroke-width="1.2" opacity="0.55"/>
      <circle cx="90" cy="90" r="4" stroke-width="1.3"/>
      <circle cx="90" cy="90" r="27" stroke-width="0.9" stroke-dasharray="3 4" opacity="0.5"/>
    </g>
  `;

  const detailedSpark = `
    <!-- Sculpted 4-point celestial star spark matching 找规律 Home coin -->
    <g>
      <path d="M90 48 L100 78 L130 90 L100 102 L90 132 L80 102 L50 90 L80 78 Z"/>
      <polygon points="64,64 76,74 72,78 60,68" opacity="0.82"/>
      <polygon points="116,64 104,74 108,78 120,68" opacity="0.82"/>
      <polygon points="64,116 76,106 72,102 60,112" opacity="0.82"/>
      <polygon points="116,116 104,106 108,102 120,112" opacity="0.82"/>
    </g>
  `;

  const sparkEngraving = `
    <g fill="none" stroke="#FFF8DE" stroke-linecap="round" opacity="0.72">
      <line x1="90" y1="56" x2="90" y2="124" stroke-width="1.35"/>
      <line x1="58" y1="90" x2="122" y2="90" stroke-width="1.35"/>
      <circle cx="90" cy="90" r="6" stroke-width="1.3"/>
    </g>
  `;

  const detailedShield = `
    <!-- Sculpted Greek Aegis shield with lightning motif matching 整理与复习 Home coin -->
    <g>
      <path d="M90 50 C106 55 117 59 121 62 C121 94 109 116 90 132 C71 116 59 94 59 62 C63 59 74 55 90 50 Z"/>
    </g>
  `;

  const shieldEngraving = `
    <g fill="none" stroke="#FFF8DE" stroke-linecap="round" stroke-linejoin="round" opacity="0.76">
      <path d="M90 57 C102 61 110 64 114 66 C114 91 104 109 90 123 C76 109 66 91 66 66 C70 64 78 61 90 57 Z" stroke-width="1.25" opacity="0.58"/>
      <!-- Engraved Zeus lightning bolt inside the shield -->
      <path d="M93 68 L82 90 H91 L87 110 L99 86 H90 Z" fill="#FFF8DE" fill-opacity="0.72" stroke="none"/>
    </g>
  `;

  const detailedPoly = `
    <!-- Sculpted classical Greek hexagon prism matching 图形分类 Home coin -->
    <g>
      <polygon points="90,50 124,70 124,110 90,130 56,110 56,70"/>
    </g>
  `;

  const polyEngraving = `
    <g fill="none" stroke="#FFF8DE" stroke-linecap="round" stroke-linejoin="round" opacity="0.72">
      <polygon points="90,58 117,74 117,106 90,122 63,106 63,74" stroke-width="1.25" opacity="0.58"/>
      <line x1="90" y1="58" x2="90" y2="90" stroke-width="1.35"/>
      <line x1="117" y1="106" x2="90" y2="90" stroke-width="1.35"/>
      <line x1="63" y1="106" x2="90" y2="90" stroke-width="1.35"/>
    </g>
  `;

  const detailedTriangle = `
    <!-- Sculpted classical golden equilateral triangle matching 三角形分类 Home coin -->
    <g>
      <polygon points="90,50 128,120 52,120"/>
    </g>
  `;

  const triangleEngraving = `
    <g fill="none" stroke="#FFF8DE" stroke-linecap="round" stroke-linejoin="round" opacity="0.74">
      <polygon points="90,61 118,113 62,113" stroke-width="1.25" opacity="0.62"/>
      <line x1="90" y1="61" x2="90" y2="113" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.65"/>
      <polyline points="90,104 99,104 99,113" stroke-width="1.2" opacity="0.72"/>
    </g>
  `;

  const detailedRhombus = `
    <!-- Sculpted classical golden parallelogram/quadrilateral matching 四边形分类 Home coin -->
    <g>
      <polygon points="64,58 126,64 116,122 54,116"/>
    </g>
  `;

  const rhombusEngraving = `
    <g fill="none" stroke="#FFF8DE" stroke-linecap="round" stroke-linejoin="round" opacity="0.76">
      <polygon points="71,66 118,71 109,114 62,109" stroke-width="1.25" opacity="0.64"/>
      <!-- Parallel-side classical inlaid chevrons -->
      <polyline points="91,65 95,68.5 91,71.5" stroke-width="1.2"/>
      <polyline points="82,108 86,111.5 82,114.5" stroke-width="1.2"/>
      <line x1="71" y1="66" x2="109" y2="114" stroke-width="1.1" stroke-dasharray="3 3" opacity="0.58"/>
    </g>
  `;

  const athenaShieldEngraving = `
    <g fill="none" stroke="#FFF8DE" stroke-linecap="round" stroke-linejoin="round" opacity="0.78">
      <path d="M90 57 C102 61 110 64 114 66 C114 91 104 109 90 123 C76 109 66 91 66 66 C70 64 78 61 90 57 Z" stroke-width="1.25" opacity="0.58"/>
      <!-- Engraved Athena geometric prism (triangle + diamond symmetry) -->
      <polygon points="90,67 107,97 73,97" stroke-width="1.45" fill="#FFF8DE" fill-opacity="0.22"/>
      <polygon points="90,77 99,92 90,107 81,92" stroke-width="1.25" opacity="0.82"/>
    </g>
  `;

  const detailedScale = `
    <!-- Sculpted classical golden balance scale matching 天平中的代换 Home coin -->
    <g>
      <rect x="86.5" y="54" width="7" height="62" rx="3.2"/>
      <path d="M68 118 Q90 112 112 118 L114 125 H66 Z"/>
      <rect x="54" y="64" width="72" height="5.5" rx="2.7"/>
      <circle cx="90" cy="54" r="5"/>
      <!-- Left & Right hanging scale pans -->
      <path d="M58 69 L50 94 H76 L68 69 H64.5 L70 90 H56 L61.5 69 Z"/>
      <path d="M47 94 Q63 106 79 94 Z"/>
      <path d="M112 69 L104 94 H130 L122 69 H118.5 L124 90 H110 L115.5 69 Z"/>
      <path d="M101 94 Q117 106 133 94 Z"/>
    </g>
  `;

  const scaleEngraving = `
    <g fill="none" stroke="#FFF8DE" stroke-linecap="round" stroke-linejoin="round" opacity="0.74">
      <line x1="90" y1="60" x2="90" y2="112" stroke-width="1.25"/>
      <line x1="58" y1="66.8" x2="122" y2="66.8" stroke-width="1.2"/>
      <path d="M52 96 Q63 102 74 96" stroke-width="1.15" opacity="0.72"/>
      <path d="M106 96 Q117 102 128 96" stroke-width="1.15" opacity="0.72"/>
    </g>
  `;

  const detailedCard = `
    <!-- Sculpted twin exchange cards with golden swap motif matching 兑换卡片 Home coin -->
    <g>
      <rect x="54" y="64" width="38" height="52" rx="6" transform="rotate(-11 73 90)" opacity="0.88"/>
      <rect x="82" y="62" width="40" height="54" rx="6" transform="rotate(8 102 89)"/>
    </g>
  `;

  const cardEngraving = `
    <g fill="none" stroke="#FFF8DE" stroke-linecap="round" stroke-linejoin="round" opacity="0.78">
      <rect x="86" y="67" width="32" height="44" rx="4" transform="rotate(8 102 89)" stroke-width="1.25"/>
      <path d="M102 77 L105 84 L112 85 L106.5 90 L108 97 L102 93.5 L96 97 L97.5 90 L92 85 L99 84 Z" fill="#FFF8DE" fill-opacity="0.72" stroke="none" transform="rotate(8 102 89)"/>
      <path d="M62 78 H76 M62 86 H74" stroke-width="1.2" opacity="0.65" transform="rotate(-11 73 90)"/>
    </g>
  `;

  const detailedCalc = `
    <!-- Sculpted 3D bas-relief ancient-modern golden calculator body with recessed LCD & raised keycaps -->
    <g>
      <!-- Outer beveled calculator chassis with carved recessed LCD cutout (evenodd) -->
      <path fill-rule="evenodd" d="
        M67 51 H113 C118.5 51 122 54.5 122 60 V120 C122 125.5 118.5 129 113 129 H67 C61.5 129 58 125.5 58 120 V60 C58 54.5 61.5 51 67 51 Z
        M69 59 C67.3 59 66 60.3 66 62 V74 C66 75.7 67.3 77 69 77 H111 C112.7 77 114 75.7 114 74 V62 C114 60.3 112.7 59 111 59 Z
        M68.5 84 C67.1 84 66 85.1 66 86.5 V92.5 C66 93.9 67.1 95 68.5 95 H75.5 C76.9 95 78 93.9 78 92.5 V86.5 C78 85.1 76.9 84 75.5 84 Z
        M86.5 84 C85.1 84 84 85.1 84 86.5 V92.5 C84 93.9 85.1 95 86.5 95 H93.5 C94.9 95 96 93.9 96 92.5 V86.5 C96 85.1 94.9 84 93.5 84 Z
        M104.5 84 C103.1 84 102 85.1 102 86.5 V92.5 C102 93.9 103.1 95 104.5 95 H111.5 C112.9 95 114 93.9 114 92.5 V86.5 C114 85.1 112.9 84 111.5 84 Z
        M68.5 99 C67.1 99 66 100.1 66 101.5 V107.5 C66 108.9 67.1 110 68.5 110 H75.5 C76.9 110 78 108.9 78 107.5 V101.5 C78 100.1 76.9 99 75.5 99 Z
        M86.5 99 C85.1 99 84 100.1 84 101.5 V107.5 C84 108.9 85.1 110 86.5 110 H93.5 C94.9 110 96 108.9 96 107.5 V101.5 C96 100.1 94.9 99 93.5 99 Z
        M104.5 99 C103.1 99 102 100.1 102 101.5 V119.5 C102 120.9 103.1 122 104.5 122 H111.5 C112.9 122 114 120.9 114 119.5 V101.5 C114 100.1 112.9 99 111.5 99 Z
        M68.5 114 C67.1 114 66 115.1 66 116.5 V119.5 C66 120.9 67.1 122 68.5 122 H93.5 C94.9 122 96 120.9 96 119.5 V116.5 C96 115.1 94.9 114 93.5 114 Z
      "/>
      <!-- Raised sculpted gold keys sitting inside carved wells -->
      <rect x="67.5" y="85.2" width="9" height="8" rx="2"/>
      <rect x="85.5" y="85.2" width="9" height="8" rx="2"/>
      <rect x="103.5" y="85.2" width="9" height="8" rx="2"/>
      <rect x="67.5" y="100.2" width="9" height="8" rx="2"/>
      <rect x="85.5" y="100.2" width="9" height="8" rx="2"/>
      <rect x="103.5" y="100.2" width="9" height="20" rx="2"/>
      <rect x="67.5" y="115.2" width="27" height="5.5" rx="2"/>
    </g>
  `;

  const calcEngraving = `
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <!-- Outer chassis highlight bevel -->
      <rect x="60" y="53" width="60" height="74" rx="7.5" stroke="#FFF9E3" stroke-width="1.15" opacity="0.58"/>
      <!-- Recessed dark-gold LCD display plate with diagonal glass glint & sculpted digit readout -->
      <rect x="66.5" y="59.5" width="47" height="17" rx="3" fill="#5A3F12" fill-opacity="0.62" stroke="#FFF3C8" stroke-opacity="0.45" stroke-width="0.9"/>
      <path d="M72 60.5 L82 60.5 L74 75.5 L67.5 75.5 Z" fill="#FFFBE8" fill-opacity="0.18" stroke="none"/>
      <!-- Embossed '+ =' sparkle & crisp LCD readout bars -->
      <path d="M93 66 H108 M98 71 H108" stroke="#FFF4CE" stroke-width="1.6" opacity="0.82"/>
      <path d="M74 68 H80 M77 65 V71" stroke="#FFF4CE" stroke-width="1.4" opacity="0.72"/>
      <!-- Raised keycap top highlights -->
      <g stroke="#FFFBE8" stroke-width="1" opacity="0.72">
        <line x1="69" y1="86.5" x2="75" y2="86.5"/>
        <line x1="87" y1="86.5" x2="93" y2="86.5"/>
        <line x1="105" y1="86.5" x2="111" y2="86.5"/>
        <line x1="69" y1="101.5" x2="75" y2="101.5"/>
        <line x1="87" y1="101.5" x2="93" y2="101.5"/>
        <line x1="105" y1="101.5" x2="111" y2="101.5"/>
        <line x1="69.5" y1="116.4" x2="92.5" y2="116.4"/>
      </g>
    </g>
  `;

  const fallbackCenter = `
    <g transform="translate(27,27) scale(3.5)">
      <path d="M18 9.2 L20.2 15.6 L26.6 18 L20.2 20.4 L18 26.8 L15.8 20.4 L9.4 18 L15.8 15.6 Z"/>
    </g>
  `;

  const centerShape = badgeKey === 'tree'
    ? detailedTree
    : (badgeKey === 'book'
      ? detailedBook
      : (badgeKey === 'scroll'
        ? detailedScroll
        : (badgeKey === 'compass'
          ? detailedCompass
          : (badgeKey === 'spark'
            ? detailedSpark
            : ((badgeKey === 'shield' || badgeKey === 'athena_shield')
              ? detailedShield
              : (badgeKey === 'poly'
                ? detailedPoly
                : (badgeKey === 'triangle'
                  ? detailedTriangle
                  : (badgeKey === 'rhombus'
                    ? detailedRhombus
                    : (badgeKey === 'scale'
                      ? detailedScale
                      : (badgeKey === 'card'
                        ? detailedCard
                        : (badgeKey === 'calc' ? detailedCalc : fallbackCenter)))))))))));
  const centerEngraving = badgeKey === 'tree'
    ? treeEngraving
    : (badgeKey === 'book'
      ? bookEngraving
      : (badgeKey === 'scroll'
        ? scrollEngraving
        : (badgeKey === 'compass'
          ? compassEngraving
          : (badgeKey === 'spark'
            ? sparkEngraving
            : (badgeKey === 'shield'
              ? shieldEngraving
              : (badgeKey === 'athena_shield'
                ? athenaShieldEngraving
                : (badgeKey === 'poly'
                  ? polyEngraving
                  : (badgeKey === 'triangle'
                    ? triangleEngraving
                    : (badgeKey === 'rhombus'
                      ? rhombusEngraving
                      : (badgeKey === 'scale'
                        ? scaleEngraving
                        : (badgeKey === 'card'
                          ? cardEngraving
                          : (badgeKey === 'calc' ? calcEngraving : ''))))))))))));

  return `
    <svg class="victory-medal-svg" viewBox="0 0 180 180" width="124" height="124" aria-label="通关荣耀金币勋章">
      <defs>
        <radialGradient id="vmOuterRim_${safeId}" cx="30%" cy="22%" r="76%">
          <stop offset="0%" stop-color="#FFF7DC"/>
          <stop offset="28%" stop-color="#E7C87D"/>
          <stop offset="68%" stop-color="#B08434"/>
          <stop offset="100%" stop-color="#5B3F12"/>
        </radialGradient>
        <radialGradient id="vmInnerFace_${safeId}" cx="32%" cy="26%" r="74%">
          <stop offset="0%" stop-color="#F0D896"/>
          <stop offset="48%" stop-color="#C19747"/>
          <stop offset="86%" stop-color="#8A6522"/>
          <stop offset="100%" stop-color="#5E4212"/>
        </radialGradient>
        <linearGradient id="vmRelief_${safeId}" x1="0.12" y1="0" x2="0.88" y2="1">
          <stop offset="0%" stop-color="#FFFBE8"/>
          <stop offset="36%" stop-color="#F1D68D"/>
          <stop offset="76%" stop-color="#C0933F"/>
          <stop offset="100%" stop-color="#765419"/>
        </linearGradient>
        <linearGradient id="vmLeaf_${safeId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFF4CC"/>
          <stop offset="45%" stop-color="#DFB968"/>
          <stop offset="100%" stop-color="#8C6420"/>
        </linearGradient>
        <radialGradient id="vmPearl_${safeId}" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stop-color="#FFFBE8"/>
          <stop offset="55%" stop-color="#D7B263"/>
          <stop offset="100%" stop-color="#6B4A14"/>
        </radialGradient>
        <linearGradient id="vmSheen_${safeId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.48"/>
          <stop offset="38%" stop-color="#FFF6D8" stop-opacity="0.10"/>
          <stop offset="62%" stop-color="#FFFFFF" stop-opacity="0"/>
          <stop offset="100%" stop-color="#2D1B04" stop-opacity="0.28"/>
        </linearGradient>
        <filter id="vmDrop_${safeId}" x="-18%" y="-18%" width="136%" height="136%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#040A16" flood-opacity="0.58"/>
        </filter>
      </defs>

      <g filter="url(#vmDrop_${safeId})">
        <!-- Twin golden Greek laurel wreath branches -->
        <path d="M84 159 C46 156 18 124 19 84 C19.5 64 28 45 43 32" fill="none" stroke="#9F742A" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M96 159 C134 156 162 124 161 84 C160.5 64 152 45 137 32" fill="none" stroke="#9F742A" stroke-width="2.2" stroke-linecap="round"/>
        ${leftLeaves}
        ${rightLeaves}

        <!-- Top crowning classical 4-point star gem -->
        <path d="M90 12 L92.6 19.4 L100 22 L92.6 24.6 L90 32 L87.4 24.6 L80 22 L87.4 19.4 Z" fill="url(#vmLeaf_${safeId})" stroke="#6D4B14" stroke-width="0.7"/>

        <!-- Bottom ceremonial ribbon knot -->
        <path d="M77 156 Q90 150 103 156 L99 164 Q90 159 81 164 Z" fill="url(#vmLeaf_${safeId})" stroke="#6B4A14" stroke-width="0.8"/>
        <circle cx="90" cy="157" r="4.2" fill="url(#vmPearl_${safeId})" stroke="#5D3E10" stroke-width="0.8"/>

        <!-- Outer sculpted coin bezel -->
        <circle cx="90" cy="90" r="60" fill="url(#vmOuterRim_${safeId})" stroke="#4D330C" stroke-width="1"/>
        <!-- Specular rim highlight arc -->
        <path d="M40 62 A57 57 0 0 1 118 39" fill="none" stroke="#FFF9E4" stroke-opacity="0.72" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Recessed milled bronze channel -->
        <circle cx="90" cy="90" r="54.2" fill="none" stroke="#5A3D11" stroke-width="2.2"/>
        <!-- Inner minted coin face -->
        <circle cx="90" cy="90" r="52.6" fill="url(#vmInnerFace_${safeId})"/>
        <!-- Engraved radial guilloché rays -->
        ${rays}
        <!-- 32 sculpted pearl beads -->
        ${pearls}
        <!-- Fine inner border ring -->
        <circle cx="90" cy="90" r="44.5" fill="none" stroke="#F6E2A8" stroke-opacity="0.52" stroke-width="0.9"/>
        <!-- Brushed diagonal metallic sheen -->
        <circle cx="90" cy="90" r="52" fill="url(#vmSheen_${safeId})"/>

        <!-- Deep cast relief shadow under central emblem -->
        <g transform="translate(2.2, 2.8)" fill="#3F2807" opacity="0.58">${centerShape}</g>
        <!-- Razor-sharp top-left specular highlight rim -->
        <g transform="translate(-1.1, -1.1)" fill="#FFF9E6" opacity="0.88">${centerShape}</g>
        <!-- Main high-relief sculpted gold emblem -->
        <g fill="url(#vmRelief_${safeId})" stroke="#FFF6D8" stroke-opacity="0.45" stroke-width="0.75">${centerShape}</g>
        ${centerEngraving}
      </g>
    </svg>
  `;
}
