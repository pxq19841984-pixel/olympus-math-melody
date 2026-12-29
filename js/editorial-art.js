// ============================================================================
// OLYMPUS EDITORIAL ILLUSTRATION — Standard Asset Library (v1.0)
// Locked Visual Standard (Turn 7/8 Master Style Sheet):
//   "现代日韩绘本感 × 编辑式扁平插画 × 生活化数学科普"
//   - Matte flat large color blocks, NO heavy black outlines, local fine line accents only
//   - Relaxed storybook proportions (NOT toddler bobbleheads, NO eyes/mouths on objects)
//   - Locked 8-color harmonious editorial palette:
//       森林绿 #27966D | 晴空蓝 #5996C9 | 暖金黄 #F1BD49 | 珊瑚橙 #E46B4D
//       墨青蓝 #26374E | 麦芽色 #E5B477 | 可可棕 #91613F | 暖奶白 #FAF1DD
//   - Strictly reusable across ALL lessons & overview gallery.html!
// ============================================================================

export const EDITORIAL_PALETTE = {
  forestGreen: '#27966D',
  skyBlue:     '#5996C9',
  warmGold:    '#F1BD49',
  coralOrange: '#E46B4D',
  inkNavy:     '#26374E',
  maltTan:     '#E5B477',
  cocoaBrown:  '#91613F',
  warmCream:   '#FAF1DD',
  softIce:     '#DCEBF5',
  softWater:   '#9EC6E3',
  softPeach:   '#F6C9A5',
  softClay:    '#FAF1DD'
};

/* ----------------------------------------------------------------------------
   1. MOONCAKE (Exact Turn 7 Master Style: Matte honey-gold scalloped pastry,
      delicate cocoa petal line-art, ZERO heavy shadow, ZERO 3D gradient!)
   ---------------------------------------------------------------------------- */
export function buildEditorialScallopPath(cx, cy, rInner = 69, rOuter = 74.5, lobes = 14) {
  const pts = [];
  for (let i = 0; i < lobes; i += 1) {
    const a0 = (i * 2 * Math.PI) / lobes;
    const aMid = ((i + 0.5) * 2 * Math.PI) / lobes;
    const a1 = ((i + 1) * 2 * Math.PI) / lobes;
    const x0 = cx + rInner * Math.cos(a0);
    const y0 = cy + rInner * Math.sin(a0);
    const xc = cx + (rOuter + 3.2) * Math.cos(aMid);
    const yc = cy + (rOuter + 3.2) * Math.sin(aMid);
    const x1 = cx + rInner * Math.cos(a1);
    const y1 = cy + rInner * Math.sin(a1);
    if (i === 0) pts.push(`M ${x0.toFixed(2)} ${y0.toFixed(2)}`);
    pts.push(`Q ${xc.toFixed(2)} ${yc.toFixed(2)} ${x1.toFixed(2)} ${y1.toFixed(2)}`);
  }
  pts.push('Z');
  return pts.join(' ');
}

export function renderEditorialMooncakeSVG({ cutStage = 0, hlQ = false, id = 'ex1-mc-svg' } = {}) {
  const cx = 130, cy = 104;
  const rimPath = buildEditorialScallopPath(cx, cy, 68, 74, 14);
  // Hand-drawn relaxed floral petal motifs matching Turn 7 mooncake
  const outerPetals = Array.from({ length: 8 }, (_, i) => {
    const deg = i * 45 + 15;
    return `
      <g transform="rotate(${deg} ${cx} ${cy})">
        <path d="M ${cx - 11} ${cy - 44} Q ${cx} ${cy - 60} ${cx + 11} ${cy - 44} Q ${cx + 5} ${cy - 28} ${cx} ${cy - 22} Q ${cx - 5} ${cy - 28} ${cx - 11} ${cy - 44} Z"
          fill="none" stroke="#91613F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M ${cx} ${cy - 34} L ${cx} ${cy - 46}" stroke="#91613F" stroke-width="1.5" stroke-linecap="round"/>
      </g>
    `;
  }).join('');

  const centerDots = [
    [0, 0], [8, -2], [-8, 2], [3, 8], [-4, -8], [7, 6], [-7, -5]
  ].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${cy + dy}" r="1.9" fill="#91613F"/>`).join('');

  return `
    <svg class="f2-mooncake-svg" ${id ? `id="${id}"` : ''} viewBox="0 0 260 208" role="img" aria-label="一家四口平均分成4份的现代绘本风格月饼">
      <defs>
        <clipPath id="edMcClip_${id}">
          <path d="${rimPath}"/>
        </clipPath>
      </defs>

      <!-- Subtle soft flat-editorial offset mat under pastry -->
      <path d="${rimPath}" transform="translate(3, 5)" fill="#E5B477" opacity="0.28"/>

      <!-- Pure matte warm honey-gold scalloped pastry (NO heavy outline, NO 3D gloss!) -->
      <path d="${rimPath}" fill="#F1BD49"/>
      <circle cx="${cx}" cy="${cy}" r="60" fill="#F1BD49" opacity="0.52"/>

      <!-- Delicate cocoa-brown hand-drawn floral relief (ZERO grids!) -->
      <circle cx="${cx}" cy="${cy}" r="57" fill="none" stroke="#91613F" stroke-width="1.6" stroke-dasharray="10 4 6 4" stroke-linecap="round" opacity="0.65"/>
      ${outerPetals}
      <circle cx="${cx}" cy="${cy}" r="16" fill="#F1BD49" stroke="#91613F" stroke-width="1.7" stroke-dasharray="6 3" opacity="0.85"/>
      ${centerDots}

      <!-- Top-right 1/4 highlight clipped cleanly to scalloped rim -->
      <g id="ex1-mc-hl" clip-path="url(#edMcClip_${id})" style="opacity:${hlQ ? 1 : 0};transition:opacity 0.35s ease;">
        <rect x="${cx}" y="${cy - 82}" width="84" height="82" fill="rgba(89,150,201,0.72)"/>
        <path d="M ${cx} ${cy} L ${cx} ${cy - 78} A 78 78 0 0 1 ${cx + 78} ${cy} Z" fill="none" stroke="#26374E" stroke-width="2.4" opacity="0.65"/>
      </g>

      <!-- 2 crisp divider lines drawn sequentially -->
      <g clip-path="url(#edMcClip_${id})" stroke="#FAF1DD" stroke-width="3.2" stroke-linecap="round">
        <line id="ex1-cut-v" class="f2-draw-line ${cutStage >= 1 ? 'is-drawn' : ''}" x1="${cx}" y1="${cy - 80}" x2="${cx}" y2="${cy + 80}"/>
        <line id="ex1-cut-h" class="f2-draw-line ${cutStage >= 2 ? 'is-drawn' : ''}" x1="${cx - 80}" y1="${cy}" x2="${cx + 80}" y2="${cy}"/>
      </g>
    </svg>
  `;
}

/* ----------------------------------------------------------------------------
   2. EARTH GLOBE (Exact Turn 7 Master Style: Matte sky-blue ocean circle,
      matte forest-green realistic continents, ZERO 3D sphere shading/gloss!)
   ---------------------------------------------------------------------------- */
export function renderEditorialEarthSVG({ auraOn = false, rotating = true, uid = 'edEarth' } = {}) {
  return `
    <svg class="f2-globe-svg" viewBox="0 0 180 156" role="img" aria-label="现代绘本风格蓝色地球">
      <defs>
        <clipPath id="${uid}Clip">
          <circle cx="90" cy="78" r="64"/>
        </clipPath>
      </defs>

      <!-- Outer golden whole-surface aura during verification -->
      <circle id="pr1-aura" cx="90" cy="78" r="70" fill="none" stroke="#F1BD49" stroke-width="3.2" stroke-dasharray="6 4"
        style="opacity:${auraOn ? 1 : 0};transition:opacity 0.35s ease;"/>

      <!-- Pure flat matte sky-blue ocean (NO stroke, NO 3D gloss, NO white bottom!) -->
      <circle cx="90" cy="78" r="64" fill="#5996C9"/>

      <!-- Crisp flat matte forest-green realistic continents -->
      <g clip-path="url(#${uid}Clip)">
        <g class="${rotating ? 'f2-earth-spin' : ''}">
          ${[0, 260].map((ox) => `
            <g transform="translate(${ox}, 0)" fill="#27966D">
              <!-- North America -->
              <path d="M 16 32 Q 30 25 48 30 Q 57 37 50 47 L 43 52 Q 40 60 33 61 L 26 53 Q 16 45 16 32 Z"/>
              <!-- Greenland -->
              <path d="M 56 21 Q 66 18 72 25 Q 68 32 58 29 Z"/>
              <!-- South America -->
              <path d="M 43 67 Q 55 65 63 76 Q 64 90 54 103 L 47 116 Q 42 114 43 96 Q 38 80 43 67 Z"/>
              <!-- Europe -->
              <path d="M 96 29 Q 112 24 123 32 Q 122 42 110 46 Q 97 46 94 37 Z"/>
              <!-- Africa -->
              <path d="M 94 50 Q 110 48 124 55 Q 130 67 123 82 L 114 102 Q 105 107 101 92 L 98 76 Q 89 64 94 50 Z"/>
              <!-- Madagascar -->
              <path d="M 126 88 Q 130 87 130 95 Q 126 95 126 88 Z"/>
              <!-- Asia -->
              <path d="M 122 27 Q 156 21 192 28 Q 206 37 197 49 L 184 56 Q 177 67 167 66 L 159 58 Q 150 65 144 57 L 131 52 Q 120 42 122 27 Z"/>
              <!-- SE Asia / Japan islands -->
              <path d="M 196 47 Q 202 45 202 53 Q 196 54 196 47 Z"/>
              <path d="M 172 71 Q 185 71 188 76 Q 174 78 172 71 Z"/>
              <!-- Australia -->
              <path d="M 183 88 Q 201 83 214 92 Q 213 105 198 108 Q 183 102 183 88 Z"/>
            </g>
          `).join('')}
        </g>
      </g>
    </svg>
  `;
}

/* ----------------------------------------------------------------------------
   3. INSPECTION ROVER ROBOT (Exact Turn 7 Master Style: Cream chassis,
      ink-navy camera head visor, 4 chunky ink-navy wheels, gold antenna + ticks!)
   ---------------------------------------------------------------------------- */
export function renderEditorialRoverGroup({ x = 0, y = 0, scale = 1, id = '', clickable = false, cls = '' } = {}) {
  return `
    <g ${id ? `id="${id}"` : ''} class="${cls}" transform="translate(${x}, ${y}) scale(${scale})" ${clickable ? 'style="cursor:pointer;"' : ''}>
      <!-- Antenna with warm gold orb + 3 ink-navy spark ticks -->
      <line x1="20" y1="-22" x2="20" y2="-35" stroke="#26374E" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="20" cy="-38" r="4.2" fill="#F1BD49"/>
      <line x1="27" y1="-44" x2="30" y2="-47" stroke="#26374E" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="30" y1="-39" x2="34" y2="-39" stroke="#26374E" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="27" y1="-34" x2="30" y2="-32" stroke="#26374E" stroke-width="1.8" stroke-linecap="round"/>

      <!-- Main rounded cream body + sky-blue top accent -->
      <path d="M -22 -14 Q -18 -24 2 -24 L 22 -24 Q 28 -24 28 -14 L 28 -4 L -24 -4 Z" fill="#FAF1DD"/>
      <path d="M -6 -24 L 20 -24 Q 26 -24 27 -18 L -8 -18 Z" fill="#5996C9"/>
      <!-- Front sloped visor accent -->
      <polygon points="-16,-14 -4,-14 -8,-8 -18,-8" fill="#5996C9"/>
      <!-- 3 angled side vent slots -->
      <line x1="12" y1="-14" x2="10" y2="-9" stroke="#26374E" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="17" y1="-14" x2="15" y2="-9" stroke="#26374E" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="22" y1="-14" x2="20" y2="-9" stroke="#26374E" stroke-width="1.8" stroke-linecap="round"/>

      <!-- Neck + angled camera head (ink-navy visor + crisp white lens ring) -->
      <rect x="-12" y="-31" width="7" height="9" rx="2" fill="#26374E"/>
      <path d="M -25 -42 Q -25 -47 -18 -47 L 0 -46 Q 6 -46 6 -40 L 5 -31 Q 5 -27 -1 -27 L -20 -28 Q -25 -28 -25 -34 Z" fill="#FAF1DD"/>
      <rect x="-22" y="-44" width="21" height="13" rx="4" fill="#26374E"/>
      <circle cx="-13" cy="-37.5" r="4.3" fill="none" stroke="#FAF1DD" stroke-width="1.8"/>
      <circle cx="-13" cy="-37.5" r="1.5" fill="#5996C9"/>
      <circle cx="-5.5" cy="-39.5" r="1.3" fill="#FAF1DD"/>

      <!-- Lower ink-navy chassis bar -->
      <rect x="-26" y="-6" width="54" height="7" rx="3" fill="#26374E"/>

      <!-- Chunky wheels (cream hub + ink-navy tire) -->
      <circle cx="-18" cy="1" r="9.5" fill="#26374E"/>
      <circle cx="-18" cy="1" r="4.2" fill="#FAF1DD"/>
      <circle cx="-18" cy="1" r="1.8" fill="#26374E"/>
      <circle cx="0" cy="2" r="9.5" fill="#26374E"/>
      <circle cx="0" cy="2" r="4.2" fill="#FAF1DD"/>
      <circle cx="0" cy="2" r="1.8" fill="#26374E"/>
      <circle cx="21" cy="1" r="9.5" fill="#26374E"/>
      <circle cx="21" cy="1" r="4.2" fill="#FAF1DD"/>
      <circle cx="21" cy="1" r="1.8" fill="#26374E"/>
    </g>
  `;
}

/* ----------------------------------------------------------------------------
   4. WOODEN FENCE (Exact Turn 7 Master Style: Organic hand-cut wheat planks,
      warm honey horizontal rails, light woodgrain ticks, cocoa nail dots!)
   ---------------------------------------------------------------------------- */
export function renderEditorialFenceSVG({ width = 220, height = 110 } = {}) {
  const planks = [
    { x: 18, top: 14, w: 26, tilt: -1.5 },
    { x: 54, top: 20, w: 26, tilt: 0.8 },
    { x: 92, top: 11, w: 27, tilt: -0.6 },
    { x: 130, top: 22, w: 25, tilt: 1.2 },
    { x: 166, top: 14, w: 26, tilt: -0.8 }
  ];
  return `
    <svg viewBox="0 0 212 110" width="${width}" height="${height}" role="img" aria-label="手绘风格木质围栏">
      <!-- Two warm honey-ochre horizontal rails behind planks -->
      <rect x="6" y="42" width="200" height="12" rx="4" fill="#F1BD49"/>
      <rect x="6" y="76" width="200" height="12" rx="4" fill="#F1BD49"/>
      <!-- 5 organic wheat-cream pointed planks -->
      ${planks.map((p) => {
        const cx = p.x + p.w / 2;
        return `
          <g transform="rotate(${p.tilt} ${cx} 65)">
            <path d="M ${p.x + 2} 102 L ${p.x} ${p.top + 14} L ${cx} ${p.top} L ${p.x + p.w} ${p.top + 13} L ${p.x + p.w - 1} 102 Q ${cx} 104 ${p.x + 2} 102 Z" fill="#E5B477"/>
            <line x1="${cx - 3}" y1="${p.top + 12}" x2="${cx - 4}" y2="${p.top + 28}" stroke="#E5B477" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>
            <line x1="${cx + 4}" y1="${p.top + 18}" x2="${cx + 3}" y2="${p.top + 32}" stroke="#E5B477" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>
            <circle cx="${cx}" cy="48" r="2.1" fill="#91613F"/>
            <circle cx="${cx}" cy="82" r="2.1" fill="#91613F"/>
          </g>
        `;
      }).join('')}
    </svg>
  `;
}

/* ----------------------------------------------------------------------------
   5. PLASTIC BOTTLE & SODA CAN (Exact Turn 7 Master Style — NO outlines,
      matte editorial blocks, NO brand logos!)
   ---------------------------------------------------------------------------- */
export function renderEditorialBottleSVG({ variant = 'blue', size = 58, cls = '', id = '' } = {}) {
  // variant: 'blue' (蓝色塑料瓶) | 'green' (绿色塑料瓶) | 'clear' (透明塑料瓶)
  const capFill = variant === 'blue' ? '#5996C9' : (variant === 'green' ? '#27966D' : '#7E9DB8');
  const bodyTop = variant === 'blue' ? '#D6EAF8' : (variant === 'green' ? '#D3EFE4' : '#EEF3F7');
  const liquid  = variant === 'blue' ? '#5996C9' : (variant === 'green' ? '#27966D' : '#D5E2EB');
  const ribCol  = variant === 'blue' ? '#5996C9' : (variant === 'green' ? '#1E7A58' : '#A9BCCC');
  const labelZh = variant === 'blue' ? '蓝色塑料瓶' : (variant === 'green' ? '绿色塑料瓶' : '透明塑料瓶');
  const h = Math.round(size * 1.38);
  return `
    <svg ${id ? `id="${id}"` : ''} class="${cls}" viewBox="0 0 64 88" width="${size}" height="${h}" role="img" aria-label="${labelZh}">
      <!-- Ridged cap -->
      <rect x="21" y="4" width="22" height="10" rx="3" fill="${capFill}"/>
      <g stroke="#FAF1DD" stroke-width="1.1" opacity="0.48">
        <line x1="25" y1="6" x2="25" y2="12"/>
        <line x1="29" y1="6" x2="29" y2="12"/>
        <line x1="33" y1="6" x2="33" y2="12"/>
        <line x1="37" y1="6" x2="37" y2="12"/>
      </g>
      <!-- Neck collar -->
      <rect x="23" y="14" width="18" height="4" rx="1.5" fill="${bodyTop}"/>
      <!-- Bottle silhouette (matte flat editorial, scalloped feet at bottom) -->
      <path d="M 23 18 C 16 23, 12 29, 12 37 L 12 76 C 12 81, 16 84, 21 84 C 24 84, 26 82, 32 82 C 38 82, 40 84, 43 84 C 48 84, 52 81, 52 76 L 52 37 C 52 29, 48 23, 41 18 Z" fill="${bodyTop}"/>
      <!-- Filled liquid body -->
      <path d="M 12 37 Q 32 33 52 37 L 52 76 C 52 81, 48 84, 43 84 C 40 84, 38 82, 32 82 C 26 82, 24 84, 21 84 C 16 84, 12 81, 12 76 Z" fill="${liquid}"/>
      <!-- Subtle horizontal bottle ribs -->
      <path d="M 14 48 Q 32 51 50 48" fill="none" stroke="${ribCol}" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
      <path d="M 14 58 Q 32 61 50 58" fill="none" stroke="${ribCol}" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
      <path d="M 14 68 Q 32 71 50 68" fill="none" stroke="${ribCol}" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
      <!-- Soft vertical reflection highlight -->
      <rect x="17" y="34" width="4.5" height="36" rx="2.2" fill="#FFFFFF" opacity="0.34"/>
    </svg>
  `;
}

export function renderEditorialCanSVG({ size = 54, cls = '', id = '' } = {}) {
  const h = Math.round(size * 1.24);
  return `
    <svg ${id ? `id="${id}"` : ''} class="${cls}" viewBox="0 0 64 80" width="${size}" height="${h}" role="img" aria-label="金属易拉罐">
      <!-- Bottom metallic rim -->
      <path d="M 16 68 L 48 68 L 44 74 Q 32 76 20 74 Z" fill="#B5BDC3"/>
      <!-- Coral-red can cylinder (exact Turn 7 master palette!) -->
      <path d="M 14 17 Q 14 12 20 11 L 44 11 Q 50 12 50 17 L 50 65 Q 50 70 44 71 L 20 71 Q 14 70 14 65 Z" fill="#E46B4D"/>
      <!-- Sweeping cream decorative wave ribbon (NO brand logo) -->
      <path d="M 14 49 Q 28 45 50 31 L 50 42 Q 30 55 14 58 Z" fill="#FAF1DD" opacity="0.92"/>
      <!-- Top metallic rim & pull-tab hint -->
      <ellipse cx="32" cy="11.5" rx="16.5" ry="3.8" fill="#C7CFD4"/>
      <ellipse cx="32" cy="11.5" rx="11.5" ry="2.1" fill="#9DA7AE"/>
      <rect x="29" y="10.2" width="6.5" height="2.4" rx="1.2" fill="#E6ECEF"/>
      <!-- Matte reflection -->
      <rect x="18" y="19" width="4" height="42" rx="2" fill="#FFFFFF" opacity="0.22"/>
    </svg>
  `;
}

/* ----------------------------------------------------------------------------
   6. FACETED EDITORIAL GEMS (Lesson 3 EX2 & KN — matte editorial facets in
      Sky Blue #5996C9 & Warm Gold #F1BD49, clearly varying sizes!)
   ---------------------------------------------------------------------------- */
export function renderEditorialGemSVG({ color = 'blue', scale = 1, size = 54, id = '', cls = '' } = {}) {
  const isBlue = color === 'blue';
  const baseCol  = isBlue ? '#5996C9' : '#F1BD49';
  const shadeCol = isBlue ? '#26374E' : '#91613F';
  const w = Math.round(size * scale);
  const h = Math.round(size * 0.92 * scale);
  return `
    <svg ${id ? `id="${id}"` : ''} class="${cls}" viewBox="0 0 64 58" width="${w}" height="${h}" role="img" aria-label="${isBlue ? '蓝色宝石' : '金色宝石'}">
      <!-- Pure locked base color silhouette -->
      <polygon points="16,10 48,10 58,24 32,53 6,24" fill="${baseCol}"/>
      <!-- Crown & pavilion facets derived purely via #FAF1DD & shade overlays -->
      <polygon points="16,10 48,10 58,24 6,24" fill="#FAF1DD" opacity="0.28"/>
      <polygon points="22,10 42,10 38,24 26,24" fill="#FAF1DD" opacity="0.34"/>
      <polygon points="48,10 58,24 38,24" fill="${shadeCol}" opacity="0.16"/>
      <polygon points="26,24 38,24 32,53" fill="${shadeCol}" opacity="0.14"/>
      <polygon points="38,24 58,24 32,53" fill="${shadeCol}" opacity="0.28"/>
      <!-- Crisp minimal inner facet glint -->
      <polygon points="19,12 26,12 22,19" fill="#FAF1DD" opacity="0.6"/>
    </svg>
  `;
}

/* ----------------------------------------------------------------------------
   7. EDITORIAL BUTTERFLIES (Lesson 3 EX3 — matte flat color blocks, zero outline!)
   ---------------------------------------------------------------------------- */
export function renderEditorialButterflySVG({ color = 'blue', size = 48, id = '', cls = '' } = {}) {
  const isBlue = color === 'blue';
  const wingMain = isBlue ? '#5996C9' : '#F1BD49';
  const wingDot  = isBlue ? '#FAF1DD' : '#E46B4D';
  return `
    <svg ${id ? `id="${id}"` : ''} class="${cls}" viewBox="0 0 64 52" width="${size}" height="${Math.round(size * 0.82)}" role="img" aria-label="${isBlue ? '蓝色蝴蝶' : '黄色蝴蝶'}">
      <!-- Upper wings -->
      <path d="M 32 24 C 24 6, 4 6, 7 22 C 9 30, 21 31, 32 27 Z" fill="${wingMain}"/>
      <path d="M 32 24 C 40 6, 60 6, 57 22 C 55 30, 43 31, 32 27 Z" fill="${wingMain}"/>
      <!-- Lower wings (exact base color + subtle warm cream tint) -->
      <path d="M 32 27 C 21 29, 10 37, 15 44 C 20 49, 29 44, 32 34 Z" fill="${wingMain}" opacity="0.8"/>
      <path d="M 32 27 C 43 29, 54 37, 49 44 C 44 49, 35 44, 32 34 Z" fill="${wingMain}" opacity="0.8"/>
      <!-- Soft wing spots -->
      <circle cx="17" cy="19" r="3.4" fill="${wingDot}" opacity="0.78"/>
      <circle cx="47" cy="19" r="3.4" fill="${wingDot}" opacity="0.78"/>
      <!-- Ink-navy body & delicate antennae -->
      <rect x="29.6" y="16" width="4.8" height="23" rx="2.4" fill="#26374E"/>
      <path d="M 31 17 Q 27 9 23 8" fill="none" stroke="#26374E" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M 33 17 Q 37 9 41 8" fill="none" stroke="#26374E" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  `;
}

/* ----------------------------------------------------------------------------
   8. STORYBOOK EXPLORER HIKERS (Lesson 3 PR1 — Exact Turn 7 Master Style!
      Natural storybook proportions, slight 3/4 front-side stance, outdoor jacket,
      clear wide-brim hiking hat when hasHat=true, clear chunky backpack +
      visible shoulder/chest straps when hasPack=true, ZERO hiking poles!)
   ---------------------------------------------------------------------------- */
const EXPLORER_STYLES = [
  { jacket: '#F1BD49', pants: '#26374E', pack: '#27966D', hat: '#E5B477', hair: 'short',   gender: 'm' }, // 1: hat ✓, pack —
  { jacket: '#E46B4D', pants: '#27966D', pack: '#5996C9', hat: '#E5B477', hair: 'braid',   gender: 'f' }, // 2: hat —, pack ✓
  { jacket: '#5996C9', pants: '#26374E', pack: '#E46B4D', hat: '#F1BD49', hair: 'bob',     gender: 'f' }, // 3: hat ✓, pack ✓
  { jacket: '#27966D', pants: '#26374E', pack: '#F1BD49', hat: '#E5B477', hair: 'spiky',   gender: 'm' }, // 4: hat —, pack ✓
  { jacket: '#F1BD49', pants: '#5996C9', pack: '#27966D', hat: '#E5B477', hair: 'ponytail',gender: 'f' }, // 5: hat —, pack ✓
  { jacket: '#E46B4D', pants: '#26374E', pack: '#5996C9', hat: '#E5B477', hair: 'short',   gender: 'm' }, // 6: hat ✓, pack —
  { jacket: '#5996C9', pants: '#91613F', pack: '#27966D', hat: '#E5B477', hair: 'bob',     gender: 'f' }, // 7: hat —, pack —
  { jacket: '#27966D', pants: '#26374E', pack: '#E46B4D', hat: '#E5B477', hair: 'short',   gender: 'm' }  // 8: hat —, pack ✓
];

export function renderEditorialExplorerSVG({
  index = 0,
  hasHat = false,
  hasPack = false,
  hlHat = false,
  hlPack = false,
  size = 76,
  id = ''
} = {}) {
  const st = EXPLORER_STYLES[index % EXPLORER_STYLES.length];
  const h = Math.round(size * 1.32);
  return `
    <svg ${id ? `id="${id}"` : ''} viewBox="0 0 88 116" width="${size}" height="${h}" role="img" aria-label="探险队员${hasHat ? '，戴登山帽' : ''}${hasPack ? '，背登山包' : ''}">
      <!-- Backpack (behind torso on slight 3/4 left-rear side, unmistakable silhouette!) -->
      ${hasPack ? `
        <g class="ed-pack-grp ${hlPack ? 'is-hl' : ''}">
          <!-- Main chunky hiking backpack sticking clearly out on left -->
          <rect x="8" y="42" width="24" height="36" rx="8" fill="${st.pack}" stroke="${hlPack ? '#F1BD49' : 'none'}" stroke-width="${hlPack ? 3 : 0}"/>
          <!-- Rolled sleeping pad on top of backpack -->
          <rect x="10" y="37" width="18" height="7" rx="3.5" fill="#FAF1DD" opacity="0.9"/>
          <!-- Side pocket detail -->
          <rect x="10" y="59" width="12" height="12" rx="3.5" fill="#26374E" opacity="0.22"/>
        </g>
      ` : ''}

      <!-- Back hair (for braid / bob / ponytail) -->
      ${st.hair === 'braid' ? `<path d="M 35 28 Q 28 38 30 50 Q 33 52 36 45 Z" fill="#26374E"/>` : ''}
      ${st.hair === 'bob' ? `<path d="M 33 25 Q 30 37 35 42 L 56 42 Q 61 36 58 25 Z" fill="#26374E"/>` : ''}
      ${st.hair === 'ponytail' ? `<path d="M 34 25 Q 24 27 25 38 Q 29 41 35 33 Z" fill="#26374E"/>` : ''}

      <!-- Legs & hiking boots (natural storybook stride!) -->
      <path d="M 36 74 L 31 99 L 41 100 L 45 77 Z" fill="${st.pants}"/>
      <path d="M 48 74 L 54 99 L 64 98 L 56 74 Z" fill="${st.pants}"/>
      <!-- Outdoor cargo pocket accent -->
      <rect x="34" y="83" width="6.5" height="7" rx="1.5" fill="#FAF1DD" opacity="0.22"/>
      <!-- Hiking boots -->
      <path d="M 28 98 L 42 98 L 44 106 Q 36 108 26 106 Q 25 101 28 98 Z" fill="#91613F"/>
      <rect x="26" y="105" width="18" height="3" rx="1.5" fill="#26374E"/>
      <path d="M 52 98 L 66 98 Q 70 101 69 106 Q 60 108 52 106 Z" fill="#91613F"/>
      <rect x="52" y="105" width="17.5" height="3" rx="1.5" fill="#26374E"/>

      <!-- Rear arm -->
      <path d="M 54 47 Q 65 55 66 69 L 59 71 Q 56 60 51 54 Z" fill="${st.jacket}"/>
      <circle cx="63" cy="72" r="4.2" fill="#F6C9A5"/>

      <!-- Torso: Layered outdoor hiking jacket + cream inner tee -->
      <path d="M 31 44 Q 33 40 46 40 Q 57 40 59 46 L 61 75 Q 46 78 30 75 Z" fill="${st.jacket}"/>
      <!-- Open cream inner shirt collar -->
      <polygon points="43,41 51,41 49,75 43,75" fill="#FAF1DD"/>

      <!-- Visible Backpack Shoulder Straps & Chest Buckle on front of jacket! -->
      ${hasPack ? `
        <g class="ed-pack-straps">
          <path d="M 36 41 L 34 74" stroke="${hlPack ? '#F1BD49' : '#26374E'}" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M 54 41 L 56 74" stroke="${hlPack ? '#F1BD49' : '#26374E'}" stroke-width="4.2" stroke-linecap="round"/>
          <line x1="35" y1="54" x2="55" y2="54" stroke="${hlPack ? '#F1BD49' : '#26374E'}" stroke-width="3" stroke-linecap="round"/>
          <rect x="42.5" y="51.5" width="5" height="5" rx="1.2" fill="#F1BD49"/>
        </g>
      ` : ''}

      <!-- Front arm (relaxed bent posture, NO hiking pole!) -->
      <path d="M 32 47 Q 26 57 32 69 L 39 67 Q 35 58 38 52 Z" fill="${st.jacket}"/>
      <circle cx="36" cy="70" r="4.2" fill="#F6C9A5"/>

      <!-- Neck & friendly storybook head -->
      <rect x="42.5" y="34" width="7" height="8" rx="3" fill="#F6C9A5"/>
      <circle cx="46.5" cy="26" r="12.2" fill="#F6C9A5"/>
      <!-- Soft rosy cheek + minimalist dot eyes + warm smile -->
      <circle cx="44" cy="28.5" r="2.1" fill="#E46B4D" opacity="0.32"/>
      <circle cx="53.5" cy="28.5" r="1.9" fill="#E46B4D" opacity="0.28"/>
      <circle cx="45.5" cy="25" r="1.5" fill="#26374E"/>
      <circle cx="53" cy="25" r="1.5" fill="#26374E"/>
      <path d="M 47.5 30 Q 50 32.2 52.5 30" fill="none" stroke="#91613F" stroke-width="1.4" stroke-linecap="round"/>

      <!-- Front hair -->
      <path d="M 34 25 Q 35 14 47 14 Q 58 14 58.5 23 Q 54 18 46 20 Q 40 19 37 25 Z" fill="#26374E"/>
      ${st.hair === 'spiky' && !hasHat ? `<path d="M 41 14 L 44 9 L 48 13 L 52 9 L 54 15 Z" fill="#26374E"/>` : ''}

      <!-- Wide-brim outdoor hiking hat (unmistakable Turn 7 explorer hat!) -->
      ${hasHat ? `
        <g class="ed-hat-grp ${hlHat ? 'is-hl' : ''}">
          <!-- Wide curved brim -->
          <ellipse cx="47" cy="16.5" rx="22" ry="6.2" transform="rotate(-7 47 16.5)" fill="${st.hat}" stroke="${hlHat ? '#F1BD49' : 'none'}" stroke-width="${hlHat ? 2.8 : 0}"/>
          <!-- Hat crown -->
          <path d="M 35 16 Q 36 5 46.5 5 Q 57 5 58 15 Z" fill="${st.hat}" stroke="${hlHat ? '#F1BD49' : 'none'}" stroke-width="${hlHat ? 2.4 : 0}"/>
          <!-- Hat band ribbon -->
          <path d="M 35.5 14.2 Q 46.5 16.5 57.5 13.5" fill="none" stroke="#91613F" stroke-width="2.6" stroke-linecap="round"/>
        </g>
      ` : ''}
    </svg>
  `;
}

/* ----------------------------------------------------------------------------
   9. 3D PRINTER & ROBOT PARTS (Lesson 3 PR3 — Exact Turn 7 Master Style!)
   ---------------------------------------------------------------------------- */
export function renderEditorial3DPrinterSVG({ printingLayer = 0, nozzleX = 110, id = 'pr3-printer' } = {}) {
  // printingLayer: 0=idle(no part inside per spec!), 1..4=animated layer-by-layer printing during verify!
  const partH = printingLayer > 0 ? Math.min(34, printingLayer * 8.5) : 0;
  return `
    <svg id="${id}" viewBox="0 0 220 162" class="f3-printer-svg" role="img" aria-label="现代绘本风格桌面3D打印机">
      <!-- Top filament spool & feed guide (clearly reads as 3D printer, NOT a briefcase handle!) -->
      <rect x="148" y="13" width="6" height="16" rx="2.5" fill="#26374E"/>
      <circle cx="151" cy="14" r="11" fill="#26374E"/>
      <circle cx="151" cy="14" r="8" fill="#5996C9"/>
      <circle cx="151" cy="14" r="3.4" fill="#FAF1DD"/>
      <!-- Filament guide tube curving smoothly from spool into top extruder feed -->
      <path d="M 141 11 Q 116 6 110 26" fill="none" stroke="#5996C9" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="103" y="21" width="14" height="6" rx="2.5" fill="#26374E"/>

      <!-- Printer feet -->
      <rect x="44" y="151" width="22" height="7" rx="3.5" fill="#26374E"/>
      <rect x="154" y="151" width="22" height="7" rx="3.5" fill="#26374E"/>

      <!-- High-contrast matte warm-malt outer chassis (unmistakably visible on cream paper!) -->
      <rect x="26" y="25" width="168" height="128" rx="16" fill="#E5B477"/>
      <!-- Subtle top header bevel & lower plinth band in pure flat cocoa/navy accents -->
      <rect x="34" y="33" width="152" height="90" rx="12" fill="#91613F" opacity="0.22"/>

      <!-- Deep ink-navy print chamber cavity -->
      <rect x="40" y="36" width="140" height="84" rx="10" fill="#26374E"/>

      <!-- Side chamber rails & build plate -->
      <rect x="50" y="42" width="5" height="72" rx="2" fill="#5996C9" opacity="0.42"/>
      <rect x="165" y="42" width="5" height="72" rx="2" fill="#5996C9" opacity="0.42"/>
      <rect x="54" y="110" width="112" height="6" rx="2.5" fill="#FAF1DD"/>

      <!-- Horizontal gantry rod -->
      <rect x="46" y="58" width="128" height="5" rx="2" fill="#FAF1DD"/>

      <!-- Coral-orange print head + golden nozzle (moves smoothly during layer printing!) -->
      <g id="pr3-nozzle" style="transform:translateX(${nozzleX - 110}px);transition:transform 0.35s ease;">
        <rect x="96" y="49" width="28" height="22" rx="4" fill="#E46B4D"/>
        <rect x="101" y="54" width="18" height="5" rx="2" fill="#FAF1DD" opacity="0.45"/>
        <polygon points="105,71 115,71 110,79" fill="#F1BD49"/>
      </g>

      <!-- Layer-by-layer animated robot part (ONLY visible during verification animation!) -->
      <g id="pr3-print-part" style="opacity:${partH > 0 ? 1 : 0};transition:opacity 0.25s ease;">
        <rect id="pr3-print-rect" x="88" y="${110 - partH}" width="44" height="${partH}" rx="3" fill="#5996C9"/>
        ${partH >= 16 ? `<rect x="102" y="${110 - partH + 8}" width="16" height="8" rx="2" fill="#26374E" opacity="0.45"/>` : ''}
      </g>

      <!-- Bottom control panel: 4 cooling vents + ink-navy LCD readout + warm gold knob -->
      <g stroke="#91613F" stroke-width="2.2" stroke-linecap="round">
        <line x1="46" y1="131" x2="46" y2="142"/>
        <line x1="52" y1="131" x2="52" y2="142"/>
        <line x1="58" y1="131" x2="58" y2="142"/>
        <line x1="64" y1="131" x2="64" y2="142"/>
      </g>
      <rect x="114" y="129" width="36" height="15" rx="3.5" fill="#26374E"/>
      <rect x="119" y="134" width="12" height="5" rx="1.5" fill="#27966D"/>
      <rect x="134" y="135" width="11" height="3" rx="1.2" fill="#FAF1DD" opacity="0.72"/>
      <circle cx="166" cy="136.5" r="7.5" fill="#F1BD49"/>
      <circle cx="166" cy="136.5" r="2.2" fill="#91613F"/>
    </svg>
  `;
}

export function renderEditorialRobotPartSVG({ size = 46, isNew = false, cls = '', id = '' } = {}) {
  const mainCol = isNew ? '#27966D' : '#5996C9';
  const topCol  = isNew ? '#27966D' : '#85B8E0';
  return `
    <svg ${id ? `id="${id}"` : ''} class="${cls}" viewBox="0 0 56 44" width="${size}" height="${Math.round(size * 0.78)}" role="img" aria-label="3D打印机器人零件">
      <!-- Stepped editorial mechanical block (exact Turn 7 printed part silhouette!) -->
      <path d="M 6 38 L 6 22 L 20 22 L 20 10 L 38 10 L 38 22 L 50 22 L 50 38 Z" fill="${mainCol}"/>
      <!-- Top clean flat face accent -->
      <rect x="20" y="10" width="18" height="5" rx="1.5" fill="${topCol}"/>
      <rect x="6" y="22" width="14" height="4" rx="1" fill="${topCol}"/>
      <rect x="38" y="22" width="12" height="4" rx="1" fill="${topCol}"/>
      <!-- Center mounting notch & screw dots -->
      <rect x="24" y="29" width="8" height="9" rx="2" fill="#26374E"/>
      <circle cx="13" cy="31" r="2.2" fill="#FAF1DD" opacity="0.8"/>
      <circle cx="44" cy="31" r="2.2" fill="#FAF1DD" opacity="0.8"/>
    </svg>
  `;
}

/* ----------------------------------------------------------------------------
   10. EDITORIAL APPLE & TREES & TOOLS (For unifying U1, U2, U3, U5 & Outro!)
   ---------------------------------------------------------------------------- */
export function renderEditorialAppleSVG({ size = 34, color = '#E46B4D' } = {}) {
  return `
    <svg viewBox="0 0 40 40" width="${size}" height="${size}" role="img" aria-label="苹果">
      <path d="M 20 12 Q 21 5 25 4" fill="none" stroke="#91613F" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M 21 10 Q 29 5 31 11 Q 26 15 21 10 Z" fill="#27966D"/>
      <path d="M 20 13 C 12 10, 6 17, 7 25 C 8 33, 15 37, 20 35 C 25 37, 32 33, 33 25 C 34 17, 28 10, 20 13 Z" fill="${color}"/>
      <ellipse cx="14" cy="21" rx="2.6" ry="4.5" transform="rotate(-18 14 21)" fill="#FAF1DD" opacity="0.34"/>
    </svg>
  `;
}

export function renderEditorialWatermelonSVG({ size = 54 } = {}) {
  const uid = 'edWm_' + Math.floor(Math.random() * 1e6);
  return `
    <svg viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="正圆西瓜">
      <defs>
        <clipPath id="${uid}"><circle cx="32" cy="35" r="23"/></clipPath>
      </defs>
      <!-- Cute curly vine stem on top -->
      <path d="M 32 13 Q 31 6 37 6 Q 41 6 40 10" fill="none" stroke="#91613F" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Perfect round matte forest-green watermelon -->
      <circle cx="32" cy="35" r="23" fill="#27966D"/>
      <!-- Authentic wavy dark-green watermelon stripes (clipped cleanly inside the perfect circle!) -->
      <g clip-path="url(#${uid})" fill="none" stroke="#185C43" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.62">
        <path d="M 16 14 L 19 20 L 14 27 L 19 35 L 14 43 L 19 50 L 16 56"/>
        <path d="M 26 12 L 29 19 L 25 27 L 29 35 L 25 43 L 29 51 L 26 58"/>
        <path d="M 38 12 L 35 19 L 39 27 L 35 35 L 39 43 L 35 51 L 38 58"/>
        <path d="M 48 14 L 45 20 L 50 27 L 45 35 L 50 43 L 45 50 L 48 56"/>
      </g>
      <!-- Subtle soft matte highlight -->
      <ellipse cx="22" cy="24" rx="4.2" ry="2.4" transform="rotate(-32 22 24)" fill="#FAF1DD" opacity="0.28"/>
    </svg>
  `;
}

export function renderEditorialOrangeSVG({ size = 40 } = {}) {
  return `
    <svg viewBox="0 0 44 44" width="${size}" height="${size}" role="img" aria-label="橙黄色橘子">
      <!-- Short cocoa stem + matte forest-green leaf -->
      <path d="M 22 10 Q 22 6 24.5 5" fill="none" stroke="#91613F" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M 23 9.5 Q 31 5 33 10.5 Q 28 14 23 9.5 Z" fill="#27966D"/>
      <!-- Warm tangerine-orange round body (橙黄色) -->
      <circle cx="22" cy="25" r="14.5" fill="#F29538"/>
      <!-- Subtle matte dimple highlight -->
      <circle cx="16.5" cy="19.5" r="2.6" fill="#FAF1DD" opacity="0.34"/>
      <circle cx="27.5" cy="29.5" r="1.1" fill="#91613F" opacity="0.24"/>
      <circle cx="24" cy="32.5" r="1.1" fill="#91613F" opacity="0.24"/>
    </svg>
  `;
}

export function renderEditorialTreeSVG({ kind = 'evergreen', size = 64, soft = false } = {}) {
  const sizeAttrs = size ? `width="${size}" height="${Math.round(size * 1.25)}"` : '';
  const canopy = soft ? '#7CB08F' : '#27966D';
  const trunkOp = soft ? ' opacity="0.72"' : '';
  if (kind === 'poplar') {
    return `
      <svg viewBox="0 0 64 80" ${sizeAttrs} role="img" aria-label="白杨树">
        <!-- Relaxed editorial cocoa trunk + delicate inner Y-fork branches -->
        <rect x="29" y="50" width="6.5" height="24" rx="3" fill="#91613F"${trunkOp}/>
        <!-- Organic tall storybook poplar crown (pure flat matte, zero gradient!) -->
        <path d="M 32 7 C 44 9, 51 22, 50 37 C 49 50, 42 57, 32 57 C 22 57, 15 50, 14 37 C 13 22, 20 9, 32 7 Z" fill="${canopy}"/>
        <!-- Minimal local line-art trunk & twigs extending into crown -->
        <path d="M 32 56 L 32 25 M 32 42 L 24 34 M 32 35 L 40 28" fill="none" stroke="#91613F" stroke-width="2.1" stroke-linecap="round" opacity="${soft ? '0.35' : '0.55'}"/>
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 64 80" ${sizeAttrs} role="img" aria-label="常青松树">
      <!-- Cocoa trunk -->
      <rect x="28.5" y="56" width="7" height="18" rx="3" fill="#91613F"${trunkOp}/>
      <!-- Relaxed rounded-scallop storybook evergreen canopy (pure flat matte, zero gradient!) -->
      <path d="M 32 7 Q 42 20 48 31 Q 44 33 41 32 Q 49 43 54 50 Q 49 52 46 51 Q 53 59 56 64 Q 32 67 8 64 Q 11 59 18 51 Q 15 52 10 50 Q 15 43 23 32 Q 20 33 16 31 Q 22 20 32 7 Z" fill="${canopy}"/>
      <!-- Minimal local editorial line accents (matches Turn 7 woodgrain/petal style) -->
      <path d="M 32 21 L 32 56 M 24 38 L 32 43 L 40 38" fill="none" stroke="#FAF1DD" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.34"/>
    </svg>
  `;
}

export function renderEditorialWindowSVG({ installed = 3, width = 180 } = {}) {
  const h = Math.round(width * 0.78);
  return `
    <svg viewBox="0 0 180 140" width="${width}" height="${h}" role="img" aria-label="现代绘本风格四格窗户">
      <!-- Warm honey-amber wooden frame (exact Turn 7 master style!) -->
      <rect x="14" y="10" width="152" height="114" rx="5" fill="#F1BD49"/>
      <!-- 4 equal vertical panes -->
      ${[0, 1, 2, 3].map((i) => {
        const px = 22 + i * 34.5;
        return `<rect x="${px}" y="18" width="30.5" height="98" rx="2" fill="${i < installed ? '#5996C9' : '#FAF1DD'}"/>`;
      }).join('')}
      <!-- Crisp wooden window sill -->
      <rect x="8" y="122" width="164" height="12" rx="4" fill="#E5B477"/>
    </svg>
  `;
}

export function renderEditorialChocolateSVG({ parts = 4, hlOne = true, width = 160 } = {}) {
  const h = Math.round(width * 0.44);
  const segW = 140 / parts;
  return `
    <svg viewBox="0 0 160 70" width="${width}" height="${h}" role="img" aria-label="现代绘本风格巧克力">
      <rect x="10" y="10" width="140" height="50" rx="9" fill="#91613F"/>
      <line x1="20" y1="16" x2="140" y2="16" stroke="#FAF1DD" stroke-width="2.2" stroke-linecap="round" opacity="0.28"/>
      ${hlOne ? `<rect x="10" y="10" width="${segW}" height="50" rx="8" fill="#5996C9" opacity="0.86"/>` : ''}
      ${Array.from({ length: parts - 1 }, (_, i) => `
        <line x1="${10 + (i + 1) * segW}" y1="10" x2="${10 + (i + 1) * segW}" y2="60" stroke="#FAF1DD" stroke-width="2.6"/>
      `).join('')}
    </svg>
  `;
}

export function renderEditorialRulerAndCompassSVG({ width = 200 } = {}) {
  return `
    <svg viewBox="0 0 220 96" width="${width}" height="${Math.round(width * 0.44)}" role="img" aria-label="现代绘本风格直尺与圆规">
      <!-- Flat matte warm-gold ruler -->
      <rect x="10" y="54" width="140" height="28" rx="5" fill="#F1BD49"/>
      ${Array.from({ length: 13 }, (_, i) => {
        const tx = 20 + i * 10;
        const tall = i % 2 === 0;
        return `<line x1="${tx}" y1="54" x2="${tx}" y2="${tall ? 66 : 61}" stroke="#26374E" stroke-width="1.6" stroke-linecap="round"/>`;
      }).join('')}
      <!-- Editorial drafting compass -->
      <g transform="translate(178, 16)">
        <rect x="-4" y="-8" width="8" height="12" rx="3" fill="#26374E"/>
        <circle cx="0" cy="8" r="8" fill="#5996C9"/>
        <circle cx="0" cy="8" r="3" fill="#FAF1DD"/>
        <line x1="-4" y1="14" x2="-22" y2="68" stroke="#26374E" stroke-width="5" stroke-linecap="round"/>
        <line x1="4" y1="14" x2="22" y2="68" stroke="#5996C9" stroke-width="5" stroke-linecap="round"/>
        <polygon points="20,66 25,66 24,74" fill="#E46B4D"/>
      </g>
    </svg>
  `;
}


/* ============================================================================
   11. UNIT 1 EDITORIAL TOYS (Replaces Emojis 🧸 / 🦕 / ✈️!)
   ============================================================================ */
export function renderEditorialBearToySVG({ size = 48 } = {}) {
  return `
    <svg viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="玩具小熊">
      <!-- Ears -->
      <circle cx="19" cy="17" r="7.5" fill="#91613F"/>
      <circle cx="19" cy="17" r="4" fill="#E5B477"/>
      <circle cx="45" cy="17" r="7.5" fill="#91613F"/>
      <circle cx="45" cy="17" r="4" fill="#E5B477"/>
      <!-- Body & limbs -->
      <ellipse cx="32" cy="45" rx="16" ry="14" fill="#91613F"/>
      <ellipse cx="32" cy="46" rx="9.5" ry="9" fill="#E5B477"/>
      <ellipse cx="15" cy="42" rx="5.5" ry="9" transform="rotate(24 15 42)" fill="#91613F"/>
      <ellipse cx="49" cy="42" rx="5.5" ry="9" transform="rotate(-24 49 42)" fill="#91613F"/>
      <ellipse cx="22" cy="56" rx="6.5" ry="5" fill="#91613F"/>
      <ellipse cx="42" cy="56" rx="6.5" ry="5" fill="#91613F"/>
      <!-- Coral scarf ribbon -->
      <rect x="21" y="34" width="22" height="5" rx="2.5" fill="#E46B4D"/>
      <path d="M 38 38 L 43 46 L 36 46 Z" fill="#E46B4D"/>
      <!-- Head & friendly storybook face -->
      <circle cx="32" cy="25" r="14" fill="#91613F"/>
      <ellipse cx="32" cy="28.5" rx="6.5" ry="5" fill="#FAF1DD"/>
      <circle cx="26.5" cy="23.5" r="1.8" fill="#26374E"/>
      <circle cx="37.5" cy="23.5" r="1.8" fill="#26374E"/>
      <ellipse cx="32" cy="26.8" rx="2.5" ry="1.8" fill="#26374E"/>
      <path d="M 29.8 30.2 Q 32 32 34.2 30.2" fill="none" stroke="#91613F" stroke-width="1.4" stroke-linecap="round"/>
    </svg>
  `;
}

export function renderEditorialDinoToySVG({ size = 48 } = {}) {
  return `
    <svg viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="玩具恐龙">
      <!-- Warm gold back plates -->
      <circle cx="24" cy="26" r="4" fill="#F1BD49"/>
      <circle cx="31" cy="30" r="4.2" fill="#F1BD49"/>
      <circle cx="39" cy="33" r="3.8" fill="#F1BD49"/>
      <!-- Tail & plump matte forest-green body -->
      <path d="M 42 44 Q 56 44 58 34 Q 52 38 45 38 Z" fill="#27966D"/>
      <ellipse cx="34" cy="43" rx="15" ry="11" fill="#27966D"/>
      <ellipse cx="31" cy="46" rx="9" ry="6.5" fill="#FAF1DD" opacity="0.72"/>
      <!-- Legs -->
      <rect x="23" y="48" width="7" height="10" rx="3.2" fill="#27966D"/>
      <rect x="37" y="48" width="7" height="10" rx="3.2" fill="#27966D"/>
      <!-- Long neck & friendly head -->
      <path d="M 22 41 C 19 30, 17 20, 20 14 L 28 16 C 26 23, 27 32, 30 39 Z" fill="#27966D"/>
      <ellipse cx="19" cy="15" rx="9.5" ry="6.8" fill="#27966D"/>
      <circle cx="15.5" cy="14" r="1.7" fill="#26374E"/>
      <circle cx="19.5" cy="16.8" r="2" fill="#E46B4D" opacity="0.35"/>
      <path d="M 11 17.5 Q 14.5 19.5 18 18" fill="none" stroke="#FAF1DD" stroke-width="1.3" stroke-linecap="round"/>
    </svg>
  `;
}

export function renderEditorialPlaneToySVG({ size = 48 } = {}) {
  return `
    <svg viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="玩具飞机">
      <!-- Tail fin -->
      <path d="M 10 28 L 16 17 L 23 28 Z" fill="#E46B4D"/>
      <!-- Upper wing behind body -->
      <polygon points="27,26 39,14 44,15 35,28" fill="#E46B4D" opacity="0.88"/>
      <!-- Sky-blue fuselage -->
      <path d="M 11 33 Q 11 26 23 26 L 47 26 Q 56 26 57 33 Q 56 40 47 40 L 20 40 Q 11 39 11 33 Z" fill="#5996C9"/>
      <!-- Warm gold nose & cream cabin windows -->
      <path d="M 49 26.3 Q 56.5 27 57 33 Q 56.5 39 49 39.7 Z" fill="#F1BD49"/>
      <circle cx="29" cy="31.5" r="2.6" fill="#FAF1DD"/>
      <circle cx="37" cy="31.5" r="2.6" fill="#FAF1DD"/>
      <circle cx="44" cy="31.5" r="2.6" fill="#FAF1DD"/>
      <!-- Front coral wing -->
      <polygon points="26,35 38,35 30,50 23,49" fill="#E46B4D"/>
      <!-- Ink-navy landing wheel -->
      <circle cx="44" cy="43" r="3.2" fill="#26374E"/>
      <circle cx="44" cy="43" r="1.2" fill="#FAF1DD"/>
    </svg>
  `;
}

/* ============================================================================
   12. PERMANENT STORYBOOK CHARACTER MASTERS — MELODY & 乐乐 (Matches Turn 7 Explorers!)
   ============================================================================ */
let _avatarClipSeq = 0;

export function renderEditorialMelodyAvatarSVG({ size = 44 } = {}) {
  const clipId = `ed-melody-clip-${++_avatarClipSeq}`;
  return `
    <svg viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="Melody" style="flex-shrink:0;">
      <defs>
        <clipPath id="${clipId}">
          <circle cx="32" cy="32" r="29"/>
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="29" fill="#FAF1DD"/>
      <g clip-path="url(#${clipId})">
        <!-- Warm dark twin buns + coral ribbons (signature Melody look!) -->
        <circle cx="16" cy="23" r="6.8" fill="#26374E"/>
        <circle cx="48" cy="23" r="6.8" fill="#26374E"/>
        <circle cx="18.2" cy="24.8" r="2.6" fill="#E46B4D"/>
        <circle cx="45.8" cy="24.8" r="2.6" fill="#E46B4D"/>
        <!-- Shoulders: coral storybook cardigan + cream inner collar (cleanly clipped inside circle!) -->
        <path d="M 10 64 C 13 47, 22 43, 32 43 C 42 43, 51 47, 54 64 Z" fill="#E46B4D"/>
        <polygon points="27,43 37,43 35,55 29,55" fill="#FAF1DD"/>
        <!-- Neck & friendly storybook face -->
        <rect x="28.5" y="38" width="7" height="7" rx="3" fill="#F6C9A5"/>
        <circle cx="32" cy="30" r="13.2" fill="#F6C9A5"/>
        <!-- Soft bangs (ink-navy #26374E, relaxed curve matching explorer hikers) -->
        <path d="M 18.8 29 C 19.3 17, 25 14, 32 14 C 39 14, 44.7 17, 45.2 29 C 41 22, 36 22, 32 23 C 28 22, 23 22, 18.8 29 Z" fill="#26374E"/>
        <!-- Dot eyes, warm rosy cheeks & gentle smile -->
        <circle cx="27" cy="30.5" r="1.8" fill="#26374E"/>
        <circle cx="37" cy="30.5" r="1.8" fill="#26374E"/>
        <circle cx="23.5" cy="33.5" r="2.2" fill="#E46B4D" opacity="0.32"/>
        <circle cx="40.5" cy="33.5" r="2.2" fill="#E46B4D" opacity="0.32"/>
        <path d="M 29 35.2 Q 32 37.8 35 35.2" fill="none" stroke="#91613F" stroke-width="1.5" stroke-linecap="round"/>
      </g>
      <circle cx="32" cy="32" r="29.5" fill="none" stroke="#E5B477" stroke-width="2.2"/>
    </svg>
  `;
}

export function renderEditorialLeleAvatarSVG({ size = 44 } = {}) {
  const clipId = `ed-lele-clip-${++_avatarClipSeq}`;
  return `
    <svg viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="乐乐" style="flex-shrink:0;">
      <defs>
        <clipPath id="${clipId}">
          <circle cx="32" cy="32" r="29"/>
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="29" fill="#FAF1DD"/>
      <g clip-path="url(#${clipId})">
        <!-- Shoulders: sky-blue outdoor jacket + warm gold collar accent + cream tee (cleanly clipped!) -->
        <path d="M 10 64 C 13 47, 22 43, 32 43 C 42 43, 51 47, 54 64 Z" fill="#5996C9"/>
        <polygon points="27,43 37,43 35,55 29,55" fill="#FAF1DD"/>
        <line x1="25" y1="45" x2="25" y2="57" stroke="#F1BD49" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="39" y1="45" x2="39" y2="57" stroke="#F1BD49" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Neck & friendly storybook face -->
        <rect x="28.5" y="38" width="7" height="7" rx="3" fill="#F6C9A5"/>
        <circle cx="32" cy="30" r="13.2" fill="#F6C9A5"/>
        <!-- Relaxed tousled short hair (exact Turn 7 explorer boy silhouette!) -->
        <path d="M 18.5 30 C 18.5 17, 24 13, 32 13 C 40 13, 45.5 17, 45.5 30 C 43 23, 39 21, 35 23 C 33 20, 29 20, 26 23 C 23 21, 20 24, 18.5 30 Z" fill="#26374E"/>
        <path d="M 28 14 L 31.5 9.8 L 35 14 Z" fill="#26374E"/>
        <!-- Dot eyes, warm rosy cheeks & cheerful smile -->
        <circle cx="27" cy="30.5" r="1.8" fill="#26374E"/>
        <circle cx="37" cy="30.5" r="1.8" fill="#26374E"/>
        <circle cx="23.5" cy="33.5" r="2.2" fill="#E46B4D" opacity="0.28"/>
        <circle cx="40.5" cy="33.5" r="2.2" fill="#E46B4D" opacity="0.28"/>
        <path d="M 28.5 35 Q 32 38 35.5 35" fill="none" stroke="#91613F" stroke-width="1.5" stroke-linecap="round"/>
      </g>
      <circle cx="32" cy="32" r="29.5" fill="none" stroke="#5996C9" stroke-width="2.2"/>
    </svg>
  `;
}

/* ============================================================================
   13. UNIT 3 FLAT EDITORIAL BOOKS & SUPERMARKET PROPS (ZERO 3D borders/shadows!)
   ============================================================================ */
export function renderEditorialNotebookSVG({ width = 112 } = {}) {
  const h = Math.round(width * 0.7);
  return `
    <svg viewBox="0 0 112 78" width="${width}" height="${h}" style="width:100%;height:auto;display:block;" role="img" aria-label="练习本">
      <rect x="26" y="10" width="60" height="58" rx="5" fill="#5996C9"/>
      <rect x="26" y="10" width="11" height="58" rx="4" fill="#26374E"/>
      <rect x="44" y="21" width="34" height="22" rx="3" fill="#FAF1DD"/>
      <line x1="49" y1="29" x2="73" y2="29" stroke="#5996C9" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="49" y1="36" x2="68" y2="36" stroke="#5996C9" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="33" y="64" width="53" height="5" rx="2.5" fill="#FAF1DD"/>
    </svg>
  `;
}

export function renderEditorialDictionarySVG({ width = 112 } = {}) {
  const h = Math.round(width * 0.7);
  return `
    <svg viewBox="0 0 112 78" width="${width}" height="${h}" style="width:100%;height:auto;display:block;" role="img" aria-label="字典">
      <!-- Thick matte coral dictionary -->
      <rect x="29" y="10" width="54" height="58" rx="5" fill="#E46B4D"/>
      <rect x="29" y="10" width="11" height="58" rx="4" fill="#91613F"/>
      <!-- Warm gold band & title -->
      <rect x="45" y="19" width="32" height="10" rx="3" fill="#F1BD49"/>
      <text x="61" y="27" text-anchor="middle" font-size="8.5" font-weight="900" fill="#26374E">字典</text>
      <line x1="46" y1="39" x2="76" y2="39" stroke="#FAF1DD" stroke-width="2" stroke-linecap="round" opacity="0.78"/>
      <line x1="50" y1="46" x2="72" y2="46" stroke="#FAF1DD" stroke-width="2" stroke-linecap="round" opacity="0.58"/>
      <!-- Cream page thickness block -->
      <rect x="37" y="63" width="46" height="6" rx="2" fill="#FAF1DD"/>
    </svg>
  `;
}

export function renderEditorialEncyclopediaSVG({ width = 112 } = {}) {
  const h = Math.round(width * 0.7);
  return `
    <svg viewBox="0 0 112 78" width="${width}" height="${h}" style="width:100%;height:auto;display:block;" role="img" aria-label="百科全书">
      <!-- Thick matte ink-navy encyclopedia with golden bookmark -->
      <rect x="22" y="8" width="68" height="58" rx="6" fill="#26374E"/>
      <rect x="22" y="8" width="13" height="58" rx="5" fill="#91613F"/>
      <!-- Warm gold cover crest -->
      <rect x="41" y="16" width="42" height="36" rx="4" fill="none" stroke="#F1BD49" stroke-width="1.8"/>
      <circle cx="62" cy="30" r="8.5" fill="#F1BD49"/>
      <circle cx="62" cy="30" r="4" fill="#26374E"/>
      <text x="62" y="47" text-anchor="middle" font-size="8" font-weight="900" fill="#FAF1DD">百科全书</text>
      <!-- Gilded thick page block & coral ribbon bookmark -->
      <rect x="32" y="61" width="58" height="8" rx="2.5" fill="#F1BD49"/>
      <polygon points="72,61 79,61 79,75 75.5,72 72,75" fill="#E46B4D"/>
    </svg>
  `;
}

export function renderEditorialMilkTinSVG({ width = 112 } = {}) {
  const h = Math.round(width * 0.7);
  return `
    <svg viewBox="0 0 112 78" width="${width}" height="${h}" style="width:100%;height:auto;display:block;" role="img" aria-label="奶粉">
      <rect x="33" y="18" width="46" height="50" rx="7" fill="#FAF1DD" stroke="#E5B477" stroke-width="1.6"/>
      <rect x="30" y="12" width="52" height="10" rx="4" fill="#F1BD49"/>
      <rect x="33" y="46" width="46" height="14" fill="#5996C9"/>
      <text x="56" y="37" text-anchor="middle" font-size="10.5" font-weight="900" fill="#26374E">奶粉</text>
      <circle cx="56" cy="53" r="3.5" fill="#FAF1DD"/>
    </svg>
  `;
}

export function renderEditorialBiscuitPackSVG({ width = 112 } = {}) {
  const h = Math.round(width * 0.7);
  return `
    <svg viewBox="0 0 112 78" width="${width}" height="${h}" style="width:100%;height:auto;display:block;" role="img" aria-label="饼干">
      <path d="M 30 12 L 82 12 L 79 20 L 79 60 L 82 67 L 30 67 L 33 60 L 33 20 Z" fill="#26374E"/>
      <rect x="33" y="25" width="46" height="27" fill="#E46B4D"/>
      <text x="48" y="39" text-anchor="middle" font-size="8.5" font-weight="900" fill="#FAF1DD">饼干</text>
      <circle cx="65" cy="44" r="10.5" fill="#F1BD49"/>
      <circle cx="62" cy="41" r="1.2" fill="#91613F"/>
      <circle cx="68" cy="42" r="1.2" fill="#91613F"/>
      <circle cx="64" cy="47" r="1.2" fill="#91613F"/>
    </svg>
  `;
}

export function renderEditorialGiftBoxSVG({ width = 112 } = {}) {
  const h = Math.round(width * 0.7);
  return `
    <svg viewBox="0 0 112 78" width="${width}" height="${h}" style="width:100%;height:auto;display:block;" role="img" aria-label="礼盒">
      <!-- Carry bow -->
      <path d="M 46 22 C 40 12, 54 11, 56 22 C 58 11, 72 12, 66 22 Z" fill="#F1BD49"/>
      <!-- Matte coral gift box -->
      <rect x="24" y="26" width="64" height="40" rx="6" fill="#E46B4D"/>
      <rect x="20" y="20" width="72" height="11" rx="4" fill="#E46B4D"/>
      <!-- Warm gold vertical & horizontal ribbons -->
      <rect x="51" y="20" width="10" height="46" fill="#F1BD49"/>
      <rect x="24" y="42" width="64" height="7" fill="#F1BD49" opacity="0.9"/>
    </svg>
  `;
}

export function renderEditorialWeightParcelSVG({ color = 'blue', weightText = '2kg', size = 56 } = {}) {
  const isBlue = color === 'blue';
  const bodyCol = isBlue ? '#5996C9' : '#F1BD49';
  const tapeCol = isBlue ? '#26374E' : '#91613F';
  const h = Math.round(size * 0.94);
  return `
    <svg viewBox="0 0 64 60" width="${size}" height="${h}" role="img" aria-label="${isBlue ? '蓝色' : '黄色'}包裹 ${weightText}">
      <!-- Pure flat matte shipping box (same outer size for both colors!) -->
      <rect x="7" y="10" width="50" height="44" rx="7" fill="${bodyCol}"/>
      <!-- Top flap seam & packing tape -->
      <rect x="7" y="10" width="50" height="10" rx="5" fill="${tapeCol}" opacity="0.22"/>
      <rect x="27" y="10" width="10" height="14" rx="2" fill="#FAF1DD" opacity="0.88"/>
      <!-- Clean cream shipping label showing exact weight -->
      <rect x="14" y="29" width="36" height="17" rx="4" fill="#FAF1DD"/>
      <text x="32" y="41" text-anchor="middle" font-size="11.5" font-weight="900" fill="#26374E" font-family="ui-rounded, sans-serif">${weightText}</text>
    </svg>
  `;
}

export function renderEditorialBanknoteSVG({ currency = 'rmb' } = {}) {
  const isRmb = currency === 'rmb';
  const accent = isRmb ? '#E46B4D' : '#27966D';
  const sym = isRmb ? '¥' : '$';
  const num = isRmb ? '100' : '14';
  const lbl = isRmb ? '人民币' : '美元';
  return `
    <svg viewBox="0 0 92 50" width="82" height="45" role="img" aria-label="${lbl}">
      <rect x="2" y="2" width="88" height="46" rx="6" fill="#FAF1DD" stroke="${accent}" stroke-width="2"/>
      <rect x="7" y="7" width="78" height="36" rx="4" fill="none" stroke="${accent}" stroke-width="1" stroke-dasharray="3 2" opacity="0.55"/>
      <circle cx="24" cy="25" r="11" fill="${accent}" opacity="0.18"/>
      <text x="24" y="29.5" text-anchor="middle" font-size="13" font-weight="900" fill="${accent}">${sym}</text>
      <text x="60" y="27" text-anchor="middle" font-size="16" font-weight="900" fill="#26374E" font-family="ui-rounded, sans-serif">${num}</text>
      <text x="60" y="38.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="${accent}">${lbl}</text>
    </svg>
  `;
}

/* ============================================================================
   14. UNIT 4 WILDLIFE & GARDEN ASSETS (Chameleon, Mosquito, Sprinkler, Flower)
       — Strictly preserve exact mathematical coordinates!
   ============================================================================ */
export function renderEditorialChameleonGroup({ mouthX = 0, mouthY = 0, facing = 'right', scale = 1, tongueLen = 0, label = '' } = {}) {
  const sx = facing === 'left' ? -scale : scale;
  const labelY = mouthY + 31 * scale;
  const bodyCenterOffset = facing === 'left' ? 24 * scale : -24 * scale;
  return `
    <g pointer-events="none">
      ${tongueLen > 0 ? `<line x1="${mouthX}" y1="${mouthY}" x2="${mouthX + (facing === 'left' ? -tongueLen : tongueLen)}" y2="${mouthY}" stroke="#E46B4D" stroke-width="4" stroke-linecap="round"/>` : ''}
      <g transform="translate(${mouthX.toFixed(1)},${mouthY.toFixed(1)}) scale(${sx},${scale})">
        <!-- Curled spiral tail (pure flat matte #27966D) -->
        <path d="M -42 2 C -54 0 -58 14 -49 17 C -43 19 -39 14 -43 10" fill="none" stroke="#27966D" stroke-width="5.4" stroke-linecap="round"/>
        <!-- Body -->
        <ellipse cx="-26" cy="2" rx="19" ry="12.5" fill="#27966D"/>
        <!-- Warm gold editorial dorsal spots -->
        <circle cx="-33" cy="-5" r="2.2" fill="#F1BD49"/>
        <circle cx="-25" cy="-6.5" r="2.4" fill="#F1BD49"/>
        <circle cx="-18" cy="-4.5" r="2" fill="#F1BD49"/>
        <!-- Cream belly accent -->
        <path d="M -38 7 Q -26 13 -14 8" fill="none" stroke="#FAF1DD" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>
        <!-- Legs -->
        <line x1="-34" y1="12" x2="-36" y2="18" stroke="#26374E" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="-18" y1="12" x2="-16" y2="18" stroke="#26374E" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Casque head pointing right to exact mouth tip (0,0) -->
        <path d="M -14 -10 Q -5 -13 -1 -5 L 0 0 L -5 7 Q -11 10 -14 8 Z" fill="#27966D"/>
        <!-- Expressive storybook eye -->
        <circle cx="-8.5" cy="-3.2" r="3.6" fill="#FAF1DD"/>
        <circle cx="-7.5" cy="-3.2" r="1.7" fill="#26374E"/>
      </g>
      ${label ? `<text x="${(mouthX + bodyCenterOffset).toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#26374E">${label}</text>` : ''}
    </g>
  `;
}

export function renderEditorialMosquitoGroup({ x = 0, y = 0, label = '', dx = 18, dy = 4 } = {}) {
  return `
    <g pointer-events="none">
      <!-- Clear editorial mosquito silhouette: wings + slender body + delicate legs! -->
      <ellipse cx="${(x - 6.5).toFixed(1)}" cy="${(y - 10.5).toFixed(1)}" rx="6.8" ry="2.8" transform="rotate(-28 ${(x - 6.5).toFixed(1)} ${(y - 10.5).toFixed(1)})" fill="#5996C9" opacity="0.52"/>
      <ellipse cx="${(x + 6.5).toFixed(1)}" cy="${(y - 10.5).toFixed(1)}" rx="6.8" ry="2.8" transform="rotate(28 ${(x + 6.5).toFixed(1)} ${(y - 10.5).toFixed(1)})" fill="#5996C9" opacity="0.52"/>
      <!-- Thin editorial legs -->
      <g stroke="#26374E" stroke-width="1.05" stroke-linecap="round" fill="none">
        <path d="M ${(x - 2).toFixed(1)} ${(y - 6).toFixed(1)} L ${(x - 8).toFixed(1)} ${(y - 2).toFixed(1)}"/>
        <path d="M ${(x + 2).toFixed(1)} ${(y - 6).toFixed(1)} L ${(x + 8).toFixed(1)} ${(y - 2).toFixed(1)}"/>
        <path d="M ${(x - 1.5).toFixed(1)} ${(y - 4).toFixed(1)} L ${(x - 6.5).toFixed(1)} ${(y + 1.5).toFixed(1)}"/>
        <path d="M ${(x + 1.5).toFixed(1)} ${(y - 4).toFixed(1)} L ${(x + 6.5).toFixed(1)} ${(y + 1.5).toFixed(1)}"/>
      </g>
      <!-- Slender segmented body & proboscis -->
      <ellipse cx="${x.toFixed(1)}" cy="${(y - 6.5).toFixed(1)}" rx="2.4" ry="4.5" fill="#26374E"/>
      <circle cx="${x.toFixed(1)}" cy="${(y - 12).toFixed(1)}" r="2.1" fill="#26374E"/>
      <line x1="${x.toFixed(1)}" y1="${(y - 14).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y - 17.5).toFixed(1)}" stroke="#26374E" stroke-width="1" stroke-linecap="round"/>
      <!-- Exact mathematical target dot at (x, y) -->
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="#E46B4D" stroke="#FAF1DD" stroke-width="1.5"/>
      ${label ? `<text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#26374E">${label}</text>` : ''}
    </g>
  `;
}

export function renderEditorialSprinklerGroup({ x = 0, y = 0 } = {}) {
  return `
    <g pointer-events="none">
      <ellipse cx="${x}" cy="${y + 11}" rx="15" ry="5" fill="#E5B477" opacity="0.45"/>
      <rect x="${x - 5.5}" y="${y + 1}" width="11" height="10" rx="2.5" fill="#26374E"/>
      <rect x="${x - 13}" y="${y - 4.5}" width="21" height="6.5" rx="3.2" fill="#5996C9"/>
      <circle cx="${x}" cy="${y}" r="3.6" fill="#F1BD49" stroke="#FAF1DD" stroke-width="1.3"/>
      <text x="${x}" y="${y + 28}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#26374E">喷头</text>
    </g>
  `;
}

export function renderEditorialFlowerGroup({ x = 0, y = 0, label = '', dx = 16, dy = 3 } = {}) {
  const fy = y - 16;
  return `
    <g pointer-events="none">
      <line x1="${x}" y1="${y}" x2="${x}" y2="${fy + 3}" stroke="#27966D" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="${x - 4.5}" cy="${y - 6}" rx="4.6" ry="2.2" transform="rotate(-28 ${x - 4.5} ${y - 6})" fill="#27966D"/>
      ${[0, 72, 144, 216, 288].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const px = x + 5.6 * Math.cos(rad);
        const py = fy + 5.6 * Math.sin(rad);
        return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.1" fill="#E46B4D"/>`;
      }).join('')}
      <circle cx="${x}" cy="${fy}" r="3.2" fill="#F1BD49"/>
      <circle cx="${x}" cy="${y}" r="3.4" fill="#26374E" stroke="#FAF1DD" stroke-width="1.3"/>
      ${label ? `<text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="800" fill="#26374E">${label}</text>` : ''}
    </g>
  `;
}

/* ============================================================================
   15. UNIT 5 EDITORIAL WOOD STAMPS, PUPPY & SOLAR PANEL CELL
   ============================================================================ */
export function renderEditorialWoodStampGroup({ cx = 0, cy = 0, type = 'circle', label = '甲', active = false, stamped = false } = {}) {
  const isCircle = type === 'circle';
  const padColor = isCircle ? '#E46B4D' : '#5996C9';
  const padW = isCircle ? 56 : 76;
  const x0 = cx - padW / 2;
  return `
    <g class="${active ? 'b2-pill-breathe' : ''}" opacity="${stamped ? 0.78 : 1}">
      <!-- Soft matte offset shadow -->
      <ellipse cx="${cx}" cy="${cy + 14}" rx="${padW / 2}" ry="4.5" fill="#E5B477" opacity="0.28"/>
      <!-- Matte malt-wood knob handle (ZERO dark stroke!) -->
      <path d="M ${cx - 8} ${cy - 4} L ${cx - 5.4} ${cy - 23} A 10.5 10.5 0 1 1 ${cx + 5.4} ${cy - 23} L ${cx + 8} ${cy - 4} Z" fill="#E5B477"/>
      <line x1="${cx - 2}" y1="${cy - 18}" x2="${cx - 2.5}" y2="${cy - 8}" stroke="#91613F" stroke-width="1.3" stroke-linecap="round" opacity="0.45"/>
      <!-- Malt-wood base block -->
      <rect x="${x0}" y="${cy - 6}" width="${padW}" height="11" rx="3.5" fill="#E5B477"/>
      <line x1="${x0 + 6}" y1="${cy - 3}" x2="${x0 + padW - 6}" y2="${cy - 3}" stroke="#FAF1DD" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
      <!-- Exact-width coral / sky-blue matte rubber pad -->
      <rect x="${x0}" y="${cy + 5}" width="${padW}" height="7.5" rx="2.5" fill="${padColor}"/>
      <!-- Crisp ink-navy label on knob -->
      <text x="${cx}" y="${cy - 32}" text-anchor="middle" dominant-baseline="central" font-size="9" font-weight="900" fill="#26374E">${label}</text>
    </g>
  `;
}

export function renderEditorialPuppyGroup({ cx = 0, cy = 0, scale = 1, id = '' } = {}) {
  return `
    <g ${id ? `id="${id}"` : ''} transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) scale(${scale})" pointer-events="none">
      <ellipse cx="0" cy="4.5" rx="10.5" ry="5.5" fill="#26374E" opacity="0.12"/>
      <!-- Wagging malt-tan tail -->
      <path class="dlh-puppy-tail" d="M -9 1 Q -15 -3 -13 -8" fill="none" stroke="#91613F" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Matte malt-tan body -->
      <ellipse cx="-2" cy="1" rx="9" ry="6" fill="#E5B477"/>
      <!-- Cream paws -->
      <circle cx="5" cy="5.5" r="2.2" fill="#FAF1DD"/>
      <circle cx="-7" cy="5.5" r="2.2" fill="#FAF1DD"/>
      <!-- Coral collar -->
      <path d="M 3.2 -3.2 Q 5.2 1 3.2 4.8" fill="none" stroke="#E46B4D" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Round puppy head -->
      <circle cx="7.5" cy="-1.2" r="6.3" fill="#E5B477"/>
      <!-- Cocoa floppy ears -->
      <ellipse cx="4.5" cy="-5.8" rx="3.4" ry="2.2" transform="rotate(-24 4.5 -5.8)" fill="#91613F"/>
      <ellipse cx="10.5" cy="-5.5" rx="3.2" ry="2.1" transform="rotate(24 10.5 -5.5)" fill="#91613F"/>
      <!-- Ink-navy dot eyes & nose -->
      <circle cx="6.2" cy="-2" r="1.15" fill="#26374E"/>
      <circle cx="9.6" cy="-2" r="1.15" fill="#26374E"/>
      <ellipse cx="8.1" cy="0.3" rx="1.4" ry="1" fill="#26374E"/>
      <path d="M 6.9 1.8 Q 8.1 3 9.3 1.8" fill="none" stroke="#91613F" stroke-width="0.95" stroke-linecap="round"/>
    </g>
  `;
}

export function renderEditorialSolarCellGroup({ x = 0, y = 0, u = 26, glint = false } = {}) {
  const pad = 2;
  const w = u - pad * 2;
  const h = u - pad * 2;
  return `
    <g pointer-events="none">
      <rect x="${x + pad}" y="${y + pad}" width="${w}" height="${h}" rx="2.5" fill="#26374E" stroke="#5996C9" stroke-width="1.2"/>
      <line x1="${x + pad + w / 2}" y1="${y + pad}" x2="${x + pad + w / 2}" y2="${y + pad + h}" stroke="#5996C9" stroke-width="0.9" opacity="0.7"/>
      <line x1="${x + pad}" y1="${y + pad + h / 2}" x2="${x + pad + w}" y2="${y + pad + h / 2}" stroke="#5996C9" stroke-width="0.9" opacity="0.7"/>
      ${glint ? `<rect class="mj-solar-glint" x="${x + pad}" y="${y + pad}" width="${w}" height="${h}" rx="2.5" fill="#F1BD49" opacity="0.34"/>` : ''}
    </g>
  `;
}

// 10-Book Bundle (Version 2 Finalized — 10 hardcover books, 3 palette colors, cream pages, malt-gold binding strap, transparent SVG, zero glow/shadow; "10本" label stays outside SVG!)
export function renderEditorialBookBundleSVG({ size = 56, cls = '', id = '' } = {}) {
  const w = Math.round(size * 1.18);
  const h = size;
  const covers = [
    '#5996C9', '#27966D', '#E5B477',
    '#5996C9', '#27966D', '#E5B477',
    '#5996C9', '#27966D', '#E5B477',
    '#5996C9'
  ];
  const booksHtml = [];
  for (let i = 9; i >= 0; i--) {
    const y = 22 + i * 7;
    const col = covers[i];
    const topFace = i === 0
      ? `<path d="M 16 ${y} L 30 ${y - 9} L 106 ${y - 9} L 92 ${y} Z" fill="${col}"/>`
      : '';
    booksHtml.push(`
      <g>
        ${topFace}
        <path d="M 91 ${y} L 106 ${y - 8.5} L 106 ${y - 1.5} L 91 ${y + 7} Z" fill="${col}"/>
        <path d="M 91.5 ${y + 1.3} L 104.5 ${y - 6.3} L 104.5 ${y - 2.3} L 91.5 ${y + 5.3} Z" fill="#FAF1DD"/>
        <line x1="92" y1="${y + 3.3}" x2="104" y2="${y - 4.2}" stroke="#E5B477" stroke-width="0.6" opacity="0.65"/>
        <rect x="14" y="${y}" width="78" height="7" rx="3" fill="${col}"/>
        <rect x="20.5" y="${y + 0.5}" width="3.2" height="6" rx="0.8" fill="#26374E"/>
      </g>
    `);
  }
  return `
    <svg viewBox="0 0 120 100" width="${w}" height="${h}" ${id ? `id="${id}"` : ''} class="${cls}" style="display:block;flex-shrink:0;" role="img" aria-label="一捆10本书">
      ${booksHtml.join('')}
      <!-- Vertical warm-gold binding strap wrapping cleanly around all 10 books -->
      <path d="M 50.5 22 L 63.5 13 L 72 13 L 59 22 Z" fill="#F1BD49"/>
      <rect x="50.5" y="21.5" width="8.5" height="71.5" rx="2.4" fill="#F1BD49"/>
    </svg>
  `;
}

// Flat Matte Kraft Cardboard Box (Approved U1L2 Warehouse & Transport Box — transparent SVG, zero glow/shadow)
export function renderEditorialCardboardBoxSVG({ size = 72, cls = '', id = '' } = {}) {
  const w = Math.round(size * 1.18);
  const h = size;
  return `
    <svg viewBox="0 0 110 92" width="${w}" height="${h}" ${id ? `id="${id}"` : ''} class="${cls}" style="display:block;flex-shrink:0;" role="img" aria-label="装书纸箱">
      <path d="M 22 18 L 88 18 L 98 32 L 12 32 Z" fill="#E5B477"/>
      <rect x="12" y="32" width="86" height="48" rx="3" fill="#CA975B"/>
      <line x1="12" y1="32" x2="98" y2="32" stroke="#91613F" stroke-width="1.4" opacity="0.45"/>
      <path d="M 49 18 L 61 18 L 63 32 L 47 32 Z" fill="#FAF1DD"/>
      <rect x="47" y="32" width="16" height="22" rx="1.5" fill="#FAF1DD" opacity="0.92"/>
      <rect x="70" y="67" width="18" height="4.2" rx="2.1" fill="#91613F"/>
      <line x1="12" y1="80" x2="98" y2="80" stroke="#91613F" stroke-width="1.6" opacity="0.5"/>
    </svg>
  `;
}

// Translucent 4-Slot Packing Box (Shows exact 4-bundle / 40-book capacity — 0..4 real BookBundles inside!)
export function renderEditorialTransparentBoxSVG({
  filled = 0,
  size = 104,
  highlightEmpty = false,
  animateSlot = -1,
  sweepSlots = false,
  cls = '',
  id = ''
} = {}) {
  const count = Math.max(0, Math.min(4, Number(filled) || 0));
  const bundleMini = (bx, by) => {
    const covers = ['#5996C9', '#27966D', '#E5B477', '#5996C9', '#27966D', '#E5B477', '#5996C9', '#27966D', '#E5B477', '#5996C9'];
    let rows = '';
    for (let i = 9; i >= 0; i--) {
      const y = by + 6 + i * 2.55;
      const col = covers[i];
      if (i === 0) rows += `<path d="M ${bx + 2} ${y} L ${bx + 7} ${y - 3.2} L ${bx + 36} ${y - 3.2} L ${bx + 31} ${y} Z" fill="${col}"/>`;
      rows += `<path d="M ${bx + 30.5} ${y} L ${bx + 36} ${y - 3.1} L ${bx + 36} ${y - 0.5} L ${bx + 30.5} ${y + 2.55} Z" fill="${col}"/>`;
      rows += `<path d="M ${bx + 31} ${y + 0.5} L ${bx + 35.3} ${y - 2.1} L ${bx + 35.3} ${y - 0.8} L ${bx + 31} ${y + 1.9} Z" fill="#FAF1DD"/>`;
      rows += `<rect x="${bx + 1.5}" y="${y}" width="29.5" height="2.6" rx="1.1" fill="${col}"/>`;
      rows += `<rect x="${bx + 4}" y="${y + 0.2}" width="1.4" height="2.2" fill="#26374E"/>`;
    }
    rows += `<path d="M ${bx + 14.5} ${by + 6} L ${bx + 19.5} ${by + 2.8} L ${bx + 23} ${by + 2.8} L ${bx + 18} ${by + 6} Z" fill="#F1BD49"/>`;
    rows += `<rect x="${bx + 14.5}" y="${by + 5.8}" width="3.5" height="26" rx="0.9" fill="#F1BD49"/>`;
    return rows;
  };
  const slots = [
    { x: 14, y: 12 }, { x: 64, y: 12 },
    { x: 14, y: 54 }, { x: 64, y: 54 }
  ];
  const emptyStroke = highlightEmpty ? '#E46B4D' : '#C7A97C';
  const emptyFill = highlightEmpty ? 'rgba(228,107,77,0.08)' : 'rgba(250,241,221,0.45)';
  return `
    <svg viewBox="0 0 116 100" width="${Math.round(size * 1.16)}" height="${size}" ${id ? `id="${id}"` : ''} class="${cls}" style="display:block;flex-shrink:0;overflow:visible;" role="img" aria-label="透明装书纸箱（可装4捆共40本）">
      <!-- Clean flat rounded transparent box container -->
      <rect x="6" y="6" width="104" height="88" rx="10" fill="rgba(250,241,221,0.35)" stroke="#B78A52" stroke-width="2.2"/>
      ${slots.map((s, idx) => idx < count
        ? `
          <rect x="${s.x}" y="${s.y}" width="38" height="36" rx="5" fill="rgba(250,241,221,0.55)" stroke="#D9C39F" stroke-width="1"/>
          <g class="${animateSlot === idx ? 'ex4-slot-fly-in' : ''}">
            ${bundleMini(s.x + 0.5, s.y + 1.5)}
          </g>
        `
        : `
          <rect x="${s.x}" y="${s.y}" width="38" height="36" rx="5" fill="${emptyFill}" stroke="${emptyStroke}" stroke-width="1.6" stroke-dasharray="4 3" class="${sweepSlots ? `ex4-slot-sweep is-s${idx}` : ''}"/>
        `
      ).join('')}
    </svg>
  `;
}
