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

// Unified 3D C4D Champagne-Gold Hexagonal Collector Medals (26 unique motifs)
// 100% motif-matched between Home Map chapter coins and Lesson Victory medallions!
const VALID_MEDAL_KEYS = new Set([
  'tree', 'book', 'scroll', 'compass', 'spark', 'shield',
  'poly', 'triangle', 'rhombus', 'athena_shield',
  'scale', 'card', 'calc', 'swap',
  'drafting_compass', 'ring', 'ruler', 'wave', 'grid',
  'leaf', 'pie', 'bars', 'star', 'sun', 'hourglass', 'crown'
]);

const MEDAL_ASSET_VERSION = '?v=224';

function resolveMedalKey(badgeKey, fallback = 'shield') {
  return VALID_MEDAL_KEYS.has(badgeKey) ? badgeKey : fallback;
}

const _preloadedMedalUrls = new Set();
function preloadMedalAsset(url) {
  if (typeof Image === 'undefined' || _preloadedMedalUrls.has(url)) return;
  _preloadedMedalUrls.add(url);
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
}

// Preload wreath & back face quietly after initial Home paint so they never compete with above-the-fold images
if (typeof window !== 'undefined') {
  setTimeout(() => {
    preloadMedalAsset(`./assets/medals/medal_wreath.webp${MEDAL_ASSET_VERSION}`);
    preloadMedalAsset(`./assets/medals/medal_back.webp${MEDAL_ASSET_VERSION}`);
  }, 1500);
}

export function renderEmbossedCoinSVG(badgeKey = 'shield', isGold = false) {
  const key = resolveMedalKey(badgeKey, 'shield');
  return `<img class="coin-medal-img ${isGold ? 'is-gold' : 'is-stone'}" src="./assets/medals/medal_${key}.webp${MEDAL_ASSET_VERSION}" alt="" width="30" height="30" loading="lazy" decoding="async" draggable="false"/>`;
}

// Auto-arm every newly mounted .victory-medal-stage ONLY after its WebP images finish decoding
// so mobile WebKit / WeChat never displays a frozen, crooked, or half-loaded first frame!
function armVictoryMedalStages() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('.victory-medal-stage:not([data-medal-armed])').forEach((stage) => {
    stage.setAttribute('data-medal-armed', '1');
    const imgs = [...stage.querySelectorAll('img')];
    const trigger = () => {
      if (!stage.isConnected || stage.classList.contains('is-entered')) return;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (stage.isConnected) stage.classList.add('is-entered');
        });
      });
    };
    const decodeAll = Promise.all(
      imgs.map((img) => {
        if (img.complete && img.naturalWidth > 0) {
          return typeof img.decode === 'function' ? img.decode().catch(() => {}) : Promise.resolve();
        }
        return new Promise((resolve) => {
          const done = () => {
            if (typeof img.decode === 'function') img.decode().catch(() => {}).finally(resolve);
            else resolve();
          };
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', resolve, { once: true });
        });
      })
    );
    Promise.race([decodeAll, new Promise((r) => setTimeout(r, 260))]).then(trigger);
  });
}

if (typeof window !== 'undefined' && typeof MutationObserver !== 'undefined') {
  const _medalObs = new MutationObserver(() => armVictoryMedalStages());
  const startObs = () => {
    if (document.body) {
      _medalObs.observe(document.body, { childList: true, subtree: true });
      armVictoryMedalStages();
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startObs, { once: true });
  else startObs();
}

export function preloadLessonVictoryMedal(badgeKey = 'tree') {
  const key = resolveMedalKey(badgeKey, 'tree');
  preloadMedalAsset(`./assets/medals/medal_${key}.webp${MEDAL_ASSET_VERSION}`);
  preloadMedalAsset(`./assets/medals/medal_back.webp${MEDAL_ASSET_VERSION}`);
  preloadMedalAsset(`./assets/medals/medal_wreath.webp${MEDAL_ASSET_VERSION}`);
}

export function renderOrnateVictoryMedalSVG(badgeKey = 'tree') {
  const key = resolveMedalKey(badgeKey, 'tree');
  const frontUrl = `./assets/medals/medal_${key}.webp${MEDAL_ASSET_VERSION}`;
  const backUrl = `./assets/medals/medal_back.webp${MEDAL_ASSET_VERSION}`;
  const wreathUrl = `./assets/medals/medal_wreath.webp${MEDAL_ASSET_VERSION}`;
  preloadLessonVictoryMedal(key);
  return `
    <div class="victory-medal-stage" role="button" tabindex="0" title="点击再转一圈" aria-label="通关荣耀香槟金勋章，点击可再次旋转欣赏" onclick="const s=this;s.classList.add('is-entered');s.classList.remove('is-respin');void s.offsetWidth;s.classList.add('is-respin');">
      <div class="victory-medal-aura" aria-hidden="true"></div>
      <img class="victory-medal-wreath" src="${wreathUrl}" alt="" width="176" height="176" decoding="async" draggable="false" aria-hidden="true"/>
      <div class="victory-medal-3d">
        <div class="victory-medal-face is-front">
          <img class="victory-medal-img" src="${frontUrl}" alt="通关荣耀勋章正面" width="112" height="112" decoding="async" draggable="false"/>
          <div class="victory-medal-glint" aria-hidden="true"></div>
        </div>
        <div class="victory-medal-face is-back">
          <img class="victory-medal-img" src="${backUrl}" alt="通关荣耀勋章背面" width="112" height="112" decoding="async" draggable="false"/>
        </div>
      </div>
    </div>
  `;
}
