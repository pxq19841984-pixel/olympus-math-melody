// Universal Reusable LongDivision Component (《奥林匹斯数学冒险 · 样式规范 V1.5》)
// Enforces EVERY mandatory vertical-division design rule site-wide:
// 1. Seamless connected division bracket: curved arc flows continuously into the horizontal roof bar (ZERO corner gap!)
// 2. Full-width horizontal subtraction lines: ALWAYS extend flush to the right edge of the ones column!
// 3. Equal-width fixed digit columns (34px): hundreds / tens / ones align vertically with ZERO shift during animations!
// 4. One-digit-per-box inputs: each digit gets its own uniform rounded square box (maxLen=1)
// 5. Generous breathing gap between divisor, curved bracket, and dividend digits.

/**
 * Render a standardized, pixel-aligned LongDivision grid.
 * @param {object} cfg
 * @param {string|number} cfg.divisor        e.g. '40', '60', '20'
 * @param {string}        [cfg.divisorId]    optional DOM id for voice-sync flash
 * @param {Array<{ch:string, id?:string, cls?:string, dropArrow?:boolean}>} cfg.dividend  array of digit cells (length = cols, e.g. 3 for '480')
 * @param {Array<string>} [cfg.placeHeaders] optional ['','十位','个位'] headers above quotient row
 * @param {Array<object>} [cfg.quotient]     array (length = cols) of cells:
 *   null/empty | { ch, id, pill:'blue'|'tan'|'green', cls } | { type:'blank', key, val, cls, stepOrder, disabled } | { type:'cand', val, pickKey, cls, label } | { type:'slot', cls }
 * @param {Array<object>} [cfg.rows]         calculation rows below dividend:
 *   - { type: 'line' } -> FULL-WIDTH horizontal subtraction line spanning col 1..cols flush with roof bar!
 *   - { type: 'digits', cells: Array<null|{ ch, id, cls, pill, color, type:'blank', key, val, stepOrder, disabled }>, note?: string }
 * @param {boolean}       [cfg.compact]      smaller cell width (28px) for side-by-side comparison cards (e.g. KN)
 * @param {boolean}       [cfg.showGuides]   optional green vertical alignment guides (for Design System docs ONLY!)
 */
export function renderLongDivision({
  divisor,
  divisorId = '',
  divisorPill = '',
  divisorEstimate = '',
  divisorEstimateId = '',
  divisorEstimateBlanks = null,
  divisorEstimateVisible = true,
  divisorEstimateFaded = false,
  dividend = [],
  placeHeaders = null,
  quotient = null,
  quotientNote = '',
  quotientNoteId = '',
  quotientNoteColor = '',
  rows = [],
  compact = false,
  showGuides = false
} = {}) {
  const cols = dividend.length || 3;
  const colW = compact ? 24 : 36;
  const arcW = compact ? 11 : 14;
  const divGap = compact ? 4 : 6;
  const fontSize = compact ? 17 : 22;
  const roofH = compact ? 30 : 36;
  const barSpanW = cols * colW;
  const totalBracketW = arcW + barSpanW;

  // Seamless continuous SVG path: starts at bottom-left of arc, curves smoothly up to (arcW, 2),
  // then runs horizontally straight to (arcW + barSpanW, 2) with ZERO seam or corner break!
  const bracketSvg = `
    <svg class="ld-bracket-svg" width="${totalBracketW}" height="${roofH}" viewBox="0 0 ${totalBracketW} ${roofH}" aria-hidden="true">
      <path d="M 2 ${roofH - 2} Q ${arcW - 1} ${Math.round(roofH * 0.56)} ${arcW} 2.5 L ${totalBracketW - 1} 2.5"
            fill="none" stroke="#26374E" stroke-width="${compact ? 2.1 : 2.5}" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  const renderCell = (cell) => {
    if (!cell) return `<div class="ld-cell"></div>`;
    if (cell.type === 'blank') {
      return `
        <div class="ld-cell">
          <button type="button"
            class="ld-digit-blank ${cell.cls || ''}"
            data-blank="${cell.key}"
            ${cell.stepOrder ? `data-step-order="${cell.stepOrder}"` : ''}
            ${cell.disabled ? 'disabled' : ''}>${cell.val !== '' && cell.val !== undefined ? cell.val : '?'}</button>
        </div>
      `;
    }
    if (cell.type === 'cand') {
      return `
        <div class="ld-cell">
          <button type="button"
            class="u1v-vdiv-cand ${cell.cls || ''}"
            data-ex3-pick="${cell.pickKey}">${cell.label || '?'}</button>
        </div>
      `;
    }
    if (cell.type === 'slot') {
      return `
        <div class="ld-cell">
          <span ${cell.id ? `id="${cell.id}"` : ''} class="ld-q-slot ${cell.cls || ''}" aria-hidden="true"></span>
        </div>
      `;
    }
    const pillCls = cell.pill ? `u1v-vdiv-pill is-${cell.pill}` : '';
    const styleStr = cell.color ? `style="color:${cell.color};"` : '';
    return `
      <div class="ld-cell">
        <span ${cell.id ? `id="${cell.id}"` : ''} class="ld-digit u1v-tok ${pillCls} ${cell.cls || ''}" ${styleStr}>${cell.ch ?? ''}</span>
        ${cell.dropArrow ? `<span class="ld-drop-arrow" aria-hidden="true">⇣</span>` : ''}
      </div>
    `;
  };

  const gridStyle = `--ld-col:${colW}px;--ld-cols:${cols};--ld-arc:${arcW}px;--ld-gap:${divGap}px;--ld-fs:${fontSize}px;`;

  const hasDivEstBlanks = Array.isArray(divisorEstimateBlanks) && divisorEstimateBlanks.length > 0;
  const hasDivEst = Boolean(divisorEstimate) || hasDivEstBlanks;
  const divEstHtml = hasDivEstBlanks ? `
    <span class="ld-div-est is-blanks num-font ${divisorEstimateFaded ? 'is-faded' : ''}" style="visibility:${divisorEstimateVisible ? 'visible' : 'hidden'};">
      <span ${divisorEstimateId ? `id="${divisorEstimateId}"` : ''} class="ld-div-est-blanks-row u1v-tok">
        <span class="ld-div-est-lbl">看成</span>
        ${divisorEstimateBlanks.map((b) => `
          <button type="button"
            class="ld-digit-blank is-est-mini ${b.cls || ''}"
            data-blank="${b.key}"
            ${b.stepOrder ? `data-step-order="${b.stepOrder}"` : ''}
            ${b.disabled ? 'disabled' : ''}>${b.val !== '' && b.val !== undefined ? b.val : '?'}</button>
        `).join('')}
      </span>
      <svg class="ld-div-est-arrow" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M6 1.2 L6 9.8 M2.8 6.8 L6 10.2 L9.2 6.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>
  ` : (hasDivEst ? `
    <span class="ld-div-est num-font ${divisorEstimateFaded ? 'is-faded' : ''}" style="visibility:${divisorEstimateVisible ? 'visible' : 'hidden'};">
      <span ${divisorEstimateId ? `id="${divisorEstimateId}"` : ''} class="ld-div-est-pill u1v-tok">${divisorEstimate}</span>
      <svg class="ld-div-est-arrow" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M6 1.2 L6 9.8 M2.8 6.8 L6 10.2 L9.2 6.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>
  ` : '');

  return `
    <div class="ld-wrap num-font ${compact ? 'is-compact' : ''} ${showGuides ? 'is-guides' : ''} ${hasDivEst ? 'has-div-est' : ''} ${hasDivEstBlanks ? 'has-div-est-blanks' : ''}" style="${gridStyle}">
      ${placeHeaders ? `
        <div class="ld-row ld-hdr-row">
          <div class="ld-div-spacer"></div>
          <div class="ld-arc-spacer"></div>
          ${placeHeaders.map((h) => `<div class="ld-cell ld-hdr">${h || ''}</div>`).join('')}
        </div>
      ` : ''}

      ${quotient ? `
        <div class="ld-row ld-q-row">
          <div class="ld-div-spacer"></div>
          <div class="ld-arc-spacer"></div>
          ${quotient.map(renderCell).join('')}
          ${quotientNote ? `<div ${quotientNoteId ? `id="${quotientNoteId}"` : ''} class="ld-row-note u1v-tok" ${quotientNoteColor ? `style="color:${quotientNoteColor};"` : ''}>${quotientNote}</div>` : ''}
        </div>
      ` : ''}

      <!-- Dividend row with SEAMLESS continuous SVG division roof + arc -->
      <div class="ld-row ld-main-row">
        <div class="ld-divisor">
          <span class="ld-div-anchor">
            ${divEstHtml}
            <span ${divisorId ? `id="${divisorId}"` : ''} class="u1v-tok ${divisorPill ? `u1v-vdiv-pill is-${divisorPill}` : ''}">${divisor}</span>
          </span>
        </div>
        <div class="ld-bracket-host" style="width:${totalBracketW}px;height:${roofH}px;">
          ${bracketSvg}
          <div class="ld-dividend-cells">
            ${dividend.map(renderCell).join('')}
          </div>
        </div>
      </div>

      <!-- Calculation rows: full-width subtraction lines flush with right edge of roof bar! -->
      ${rows.map((r) => {
        if (r.type === 'line') {
          return `
            <div class="ld-row ld-line-row">
              <div class="ld-div-spacer"></div>
              <div class="ld-arc-spacer"></div>
              <div class="ld-subline" style="width:${barSpanW}px;"></div>
            </div>
          `;
        }
        let cellsHtml;
        if (r.pillBg) {
          cellsHtml = `<div class="ld-row-pill is-${r.pillBg}" style="width:${barSpanW}px;">${(r.cells || []).map(renderCell).join('')}</div>`;
        } else if (r.pairPill && Array.isArray(r.cells) && r.cells.length >= 2) {
          const pairW = 2 * colW;
          const rest = r.cells.slice(2).map(renderCell).join('');
          cellsHtml = `<div ${r.pairPillId ? `id="${r.pairPillId}"` : ''} class="ld-pair-pill is-${r.pairPill} u1v-tok" style="width:${pairW}px;">${renderCell(r.cells[0])}${renderCell(r.cells[1])}</div>${rest}`;
        } else {
          cellsHtml = (r.cells || []).map(renderCell).join('');
        }
        return `
          <div class="ld-row ld-calc-row ${r.rowCls || ''}" ${r.rowId ? `id="${r.rowId}"` : ''}>
            <div class="ld-div-spacer"></div>
            <div class="ld-arc-spacer"></div>
            ${cellsHtml}
            ${r.note ? `<div ${r.noteId ? `id="${r.noteId}"` : ''} class="ld-row-note u1v-tok" ${r.noteColor ? `style="color:${r.noteColor};"` : ''}>${r.note}</div>` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}
