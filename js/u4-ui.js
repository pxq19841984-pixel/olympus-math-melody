// Shared Unit 4 (《尺规作图》) V2.2 UI, Guidance Bubbles, Breathing Targets & 60fps Rigid-Body Animations
// Used across u5-l3-dengchang.js, u5-l4-lucheng.js, u5-l5-sanjiao.js to guarantee uniform UX with u5-l1 & u5-l2.

import { buildRealisticCompassInnerSVG } from './compass-ruler.js?v=209';
import { stopAnimState } from './lesson-kit.js?v=209';

// SVG arc path helper (angles in degrees, standard SVG y-down clockwise)
export function svgArc(cx, cy, r, sDeg, eDeg) {
  const s = (sDeg * Math.PI) / 180;
  const e = (eDeg * Math.PI) / 180;
  const span = Math.abs(eDeg - sDeg);
  const large = span > 180 ? 1 : 0;
  const sweep = eDeg >= sDeg ? 1 : 0;
  return `M ${(cx + r * Math.cos(s)).toFixed(1)} ${(cy + r * Math.sin(s)).toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 ${large} ${sweep} ${(cx + r * Math.cos(e)).toFixed(1)} ${(cy + r * Math.sin(e)).toFixed(1)}`;
}

// Compact bobbing floating speech-bubble step guide placed tightly above the canvas (for targets near SVG top)
export function renderFloatTip(stepTag, text, { arrowPct = 50, noArrow = false } = {}) {
  return `
    <div class="b2-float-wrap">
      <div class="b2-float-tip ${noArrow ? 'no-arrow' : ''}" style="--tip-arrow:${arrowPct}%;">
        <span class="b2-float-tag">${stepTag}</span>
        <span class="b2-float-txt">${text}</span>
      </div>
    </div>
  `;
}

// Absolute-positioned bobbing speech bubble hovering directly above a specific SVG target inside .cr-canvas-plain
export function renderCanvasTip(stepTag, text, { xPct = 50, yPct = 10, arrowPct = 50, noArrow = false } = {}) {
  return `
    <div class="b2-float-overlay" style="--tip-x:${xPct}%;--tip-y:${yPct}%;">
      <div class="b2-float-tip ${noArrow ? 'no-arrow' : ''}" style="--tip-arrow:${arrowPct}%;">
        <span class="b2-float-tag">${stepTag}</span>
        <span class="b2-float-txt">${text}</span>
      </div>
    </div>
  `;
}

// Vivid coral-red double-ring radar pulse for clickable target points
export function svgRedPulseTarget(x, y, { hitR = 26, dotR = 5 } = {}) {
  return `
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${hitR}" fill="transparent"/>
    <circle class="cr-pt-pulse" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" fill="rgba(224,70,56,0.22)" stroke="#E04638" stroke-width="2.1"/>
    <circle class="cr-pt-pulse-inner" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="rgba(224,70,56,0.24)" stroke="#E04638" stroke-width="1.5"/>
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${dotR}" fill="#E04638" stroke="#FFFDF8" stroke-width="1.7"/>
  `;
}

// Persistent comparison trace (excess-only colored, matched length stays clean, gray dashed arc supported)
export function svgCompareTrace(x1, y1, x2, y2, r, {
  emphasize = false,
  accentColor = '#E04638',
  accentGlow = 'rgba(224,70,56,0.22)',
  grayDashedArc = true
} = {}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const segLen = Math.hypot(dx, dy) || 1;
  const ux = dx / segLen;
  const uy = dy / segLen;
  const nx = -uy;
  const ny = ux;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const arcD = svgArc(x1, y1, r, ang - 17, ang + 17);
  const tx = x1 + r * ux;
  const ty = y1 + r * uy;
  const diff = r - segLen;
  const exactMatch = Math.abs(diff) <= 2.2;
  const exceeds = diff > 2.2;
  const shorter = diff < -2.2;
  const tickHalf = 5.5;
  const t1x = tx + nx * tickHalf, t1y = ty + ny * tickHalf;
  const t2x = tx - nx * tickHalf, t2y = ty - ny * tickHalf;
  const op = emphasize ? 1 : 0.92;
  const arcStroke = grayDashedArc ? '#94A3B8' : (exceeds ? accentColor : '#C88D2A');
  const arcDash = grayDashedArc ? ' stroke-dasharray="4 3"' : '';
  const arcWidth = grayDashedArc ? 1.8 : 2.3;

  return `
    <g pointer-events="none" opacity="${op}">
      ${exceeds ? `
        <line x1="${x2.toFixed(1)}" y1="${y2.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}"
          stroke="${accentGlow}" stroke-width="9" stroke-linecap="round"/>
        <line x1="${x2.toFixed(1)}" y1="${y2.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}"
          stroke="${accentColor}" stroke-width="3.2" stroke-dasharray="4.5 3" stroke-linecap="round"/>
        <path d="${arcD}" fill="none" stroke="${arcStroke}" stroke-width="${arcWidth}"${arcDash} stroke-linecap="round"/>
        <circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="3.6" fill="${accentColor}" stroke="#FFFDF8" stroke-width="1.4"/>
      ` : ''}
      ${exactMatch ? `
        <path d="${arcD}" fill="none" stroke="${arcStroke}" stroke-width="${arcWidth}"${arcDash} stroke-linecap="round"/>
        <circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="8" fill="rgba(200,141,42,0.16)" stroke="#C88D2A" stroke-width="1.6"/>
        <circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="3.5" fill="#C88D2A" stroke="#FFFDF8" stroke-width="1.4"/>
      ` : ''}
      ${shorter ? `
        <line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
          stroke="${accentGlow}" stroke-width="10" stroke-linecap="round"/>
        <line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
          stroke="${accentColor}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="4" fill="${accentColor}" stroke="#FFFDF8" stroke-width="1.4"/>
        <path d="${arcD}" fill="none" stroke="${arcStroke}" stroke-width="${arcWidth}"${arcDash} stroke-linecap="round"/>
        <line x1="${t1x.toFixed(1)}" y1="${t1y.toFixed(1)}" x2="${t2x.toFixed(1)}" y2="${t2y.toFixed(1)}"
          stroke="${grayDashedArc ? '#64748B' : '#C88D2A'}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="3.4" fill="${grayDashedArc ? '#64748B' : '#C88D2A'}" stroke="#FFFDF8" stroke-width="1.3"/>
      ` : ''}
    </g>
  `;
}

// Clean layered conifer/pine tree vector icon (🌲 silhouette; muted gray for existing trees, vibrant green for newly planted)
export function svgTreeIcon(x, y, { isNew = false } = {}) {
  const cBot = isNew ? '#1E7A4C' : '#94A3B8';
  const cMid = isNew ? '#26915B' : '#A3B1C2';
  const cTop = isNew ? '#32AB6D' : '#B4C1D0';
  const trunk = isNew ? '#8A613A' : '#7B8794';
  const dot = isNew ? '#166534' : '#64748B';
  return `
    <g pointer-events="none">
      <!-- Trunk -->
      <rect x="${(x - 2.3).toFixed(1)}" y="${(y - 9).toFixed(1)}" width="4.6" height="9" rx="1.2" fill="${trunk}"/>
      <!-- 3-tier conifer pine silhouette (🌲) -->
      <polygon points="${x.toFixed(1)},${(y - 20).toFixed(1)} ${(x - 11.2).toFixed(1)},${(y - 7.5).toFixed(1)} ${(x + 11.2).toFixed(1)},${(y - 7.5).toFixed(1)}" fill="${cBot}" stroke="#FFFDF8" stroke-width="0.9" stroke-linejoin="round"/>
      <polygon points="${x.toFixed(1)},${(y - 27).toFixed(1)} ${(x - 9.2).toFixed(1)},${(y - 14.5).toFixed(1)} ${(x + 9.2).toFixed(1)},${(y - 14.5).toFixed(1)}" fill="${cMid}" stroke="#FFFDF8" stroke-width="0.9" stroke-linejoin="round"/>
      <polygon points="${x.toFixed(1)},${(y - 33.5).toFixed(1)} ${(x - 6.8).toFixed(1)},${(y - 21.5).toFixed(1)} ${(x + 6.8).toFixed(1)},${(y - 21.5).toFixed(1)}" fill="${cTop}" stroke="#FFFDF8" stroke-width="0.9" stroke-linejoin="round"/>
      <!-- Ground marker dot -->
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${dot}" stroke="#FFFDF8" stroke-width="1.3"/>
    </g>
  `;
}

// Translucent unmarked pale-blue straightedge visual aligned along a segment (matches Lesson 1)
export function svgStraightedgeBar(x1, y1, x2, y2, { pad = 12 } = {}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  let nx = -uy;
  let ny = ux;
  if (ny < 0) { nx = -nx; ny = -ny; }
  const ax = x1 - ux * pad, ay = y1 - uy * pad;
  const bx = x2 + ux * pad, by = y2 + uy * pad;
  const o = 2.0, w = 20;
  const pts = [
    `${(ax + nx * o).toFixed(1)},${(ay + ny * o).toFixed(1)}`,
    `${(bx + nx * o).toFixed(1)},${(by + ny * o).toFixed(1)}`,
    `${(bx + nx * (o + w)).toFixed(1)},${(by + ny * (o + w)).toFixed(1)}`,
    `${(ax + nx * (o + w)).toFixed(1)},${(ay + ny * (o + w)).toFixed(1)}`
  ].join(' ');
  return `
    <g pointer-events="none">
      <polygon points="${pts}" fill="rgba(186,216,247,0.52)" stroke="#5B8EC9" stroke-width="1.2" stroke-linejoin="round"/>
      <line x1="${(ax + nx * o).toFixed(1)}" y1="${(ay + ny * o).toFixed(1)}" x2="${(bx + nx * o).toFixed(1)}" y2="${(by + ny * o).toFixed(1)}" stroke="#3B72B4" stroke-width="1.8" stroke-linecap="round"/>
    </g>
  `;
}

// Smooth 60fps rigid-body compass glide & rotation animation (preserves exact opening r!)
export function animateCompassGlide(animState, layerEl, from, to, { width = 320, height = 190, duration = 420, sidewaysIfVertical = true } = {}, onDone = () => {}) {
  stopAnimState(animState);
  if (!layerEl) { onDone(); return; }
  const norm = (a) => ((a % 360) + 360) % 360;
  let dAng = norm(to.ang) - norm(from.ang);
  if (dAng > 180) dAng -= 360;
  if (dAng < -180) dAng += 360;

  const t0 = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / duration);
    const e = 1 - Math.pow(1 - p, 3);
    const cx = from.cx + (to.cx - from.cx) * e;
    const cy = from.cy + (to.cy - from.cy) * e;
    const r = from.r + (to.r - from.r) * e;
    const ang = from.ang + dAng * e;
    const rad = (ang * Math.PI) / 180;
    const px = cx + r * Math.cos(rad);
    const py = cy + r * Math.sin(rad);
    layerEl.innerHTML = buildRealisticCompassInnerSVG(cx, cy, px, py, {
      showGuideCircle: false,
      showRotateHint: false,
      labelParts: false,
      hidePencilHotzone: true,
      sidewaysIfVertical,
      r,
      width,
      height
    });
    if (p < 1) {
      animState.rafId = requestAnimationFrame(tick);
    } else {
      animState.rafId = null;
      onDone();
    }
  };
  animState.rafId = requestAnimationFrame(tick);
}

// Smooth 60fps compass arc sweep animation
export function animateCompassSweep(animState, layerEl, arcEl, cx, cy, r, startDeg, endDeg, { width = 320, height = 190, duration = 360 } = {}, onDone = () => {}) {
  stopAnimState(animState);
  const t0 = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / duration);
    const e = 1 - Math.pow(1 - p, 2.3);
    const curDeg = startDeg + (endDeg - startDeg) * e;
    if (arcEl) arcEl.setAttribute('d', svgArc(cx, cy, r, startDeg, curDeg));
    if (layerEl) {
      const rad = (curDeg * Math.PI) / 180;
      layerEl.innerHTML = buildRealisticCompassInnerSVG(cx, cy, cx + r * Math.cos(rad), cy + r * Math.sin(rad), {
        showGuideCircle: false,
        showRotateHint: false,
        labelParts: false,
        hidePencilHotzone: true,
        r,
        width,
        height
      });
    }
    if (p < 1) {
      animState.rafId = requestAnimationFrame(tick);
    } else {
      animState.rafId = null;
      onDone();
    }
  };
  animState.rafId = requestAnimationFrame(tick);
}

// Smooth 60fps straightedge line-drawing animation
export function animateStraightedgeDraw(animState, lineEl, x1, y1, x2, y2, { duration = 360 } = {}, onDone = () => {}) {
  stopAnimState(animState);
  if (!lineEl) { onDone(); return; }
  const t0 = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / duration);
    const e = 1 - Math.pow(1 - p, 2.5);
    lineEl.setAttribute('x2', (x1 + (x2 - x1) * e).toFixed(1));
    lineEl.setAttribute('y2', (y1 + (y2 - y1) * e).toFixed(1));
    if (p < 1) {
      animState.rafId = requestAnimationFrame(tick);
    } else {
      animState.rafId = null;
      onDone();
    }
  };
  animState.rafId = requestAnimationFrame(tick);
}

// Rigid-body SVG renderer & 60fps alignment animation (rotates & slides segments into left-aligned parallel rows)
export function renderAlignedFrameSVG(items, progress, { alignX = 88, rightGuideX = null, topY = 34, botY = 148 } = {}) {
  const e = 1 - Math.pow(1 - Math.max(0, Math.min(1, progress)), 3);
  const guideOp = Math.max(0, Math.min(1, (progress - 0.72) / 0.28));

  const barsHtml = items.map((it) => {
    const L = Math.hypot(it.from.x2 - it.from.x1, it.from.y2 - it.from.y1);
    const mx0 = (it.from.x1 + it.from.x2) / 2;
    const my0 = (it.from.y1 + it.from.y2) / 2;
    const mx1 = (it.to.x1 + it.to.x2) / 2;
    const my1 = (it.to.y1 + it.to.y2) / 2;
    let a0 = Math.atan2(it.from.y2 - it.from.y1, it.from.x2 - it.from.x1);
    while (a0 > Math.PI) a0 -= Math.PI * 2;
    while (a0 < -Math.PI) a0 += Math.PI * 2;
    const a = a0 * (1 - e);
    const mx = mx0 + (mx1 - mx0) * e;
    const my = my0 + (my1 - my0) * e;
    const x1 = mx - (L / 2) * Math.cos(a);
    const y1 = my - (L / 2) * Math.sin(a);
    const x2 = mx + (L / 2) * Math.cos(a);
    const y2 = my + (L / 2) * Math.sin(a);
    return `
      <g>
        ${it.glow && guideOp > 0 ? `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${it.glow}" stroke-width="11" stroke-linecap="round" opacity="${(guideOp * 0.9).toFixed(2)}"/>` : ''}
        <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${it.color}" stroke-width="4.2" stroke-linecap="round"/>
        <circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="4" fill="${it.color}" stroke="#FFFDF8" stroke-width="1.4"/>
        <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="4" fill="${it.color}" stroke="#FFFDF8" stroke-width="1.4"/>
        ${it.label ? `<text x="${(it.to.x1 - 10).toFixed(1)}" y="${(it.to.y1 + 4).toFixed(1)}" text-anchor="end" font-size="11.5" font-weight="900" fill="${it.color}" opacity="${guideOp.toFixed(2)}">${it.label}</text>` : ''}
        ${it.endBadge ? `<text x="${(it.to.x2 + 9).toFixed(1)}" y="${(it.to.y2 + 4).toFixed(1)}" text-anchor="start" font-size="11" font-weight="900" fill="${it.color}" opacity="${guideOp.toFixed(2)}">${it.endBadge}</text>` : ''}
      </g>
    `;
  }).join('');

  return `
    <g pointer-events="none">
      <line x1="${alignX}" y1="${topY}" x2="${alignX}" y2="${botY}" stroke="#94A3B8" stroke-width="1.6" stroke-dasharray="4 3" opacity="${guideOp.toFixed(2)}"/>
      <text x="${alignX}" y="${topY - 6}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#64748B" opacity="${guideOp.toFixed(2)}">起点对齐</text>
      ${rightGuideX ? `
        <line x1="${rightGuideX}" y1="${topY}" x2="${rightGuideX}" y2="${botY}" stroke="#237A4B" stroke-width="1.6" stroke-dasharray="4 3" opacity="${guideOp.toFixed(2)}"/>
        <text x="${rightGuideX}" y="${topY - 6}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#237A4B" opacity="${guideOp.toFixed(2)}">终点重合</text>
      ` : ''}
      ${barsHtml}
    </g>
  `;
}

export function animateSegmentsAlign(animState, layerEl, items, opts, onDone = () => {}) {
  stopAnimState(animState);
  if (!layerEl) { onDone(); return; }
  const dur = opts.duration || 760;
  const t0 = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    layerEl.innerHTML = renderAlignedFrameSVG(items, p, opts);
    if (p < 1) {
      animState.rafId = requestAnimationFrame(tick);
    } else {
      animState.rafId = null;
      onDone();
    }
  };
  animState.rafId = requestAnimationFrame(tick);
}

// 5-Stage Rigid-Body Triangle Verification Proof (used after Check in Lesson 5 Steps 0, 5, 6, 7):
// Stages 1-3: trace colored light-trails sequentially along Edge 1, Edge 2, Edge 3 (keeping earlier traces lit!)
// Stage 4: detach true-length copies of all 3 edges, rotate to horizontal & glide down to left-aligned rows (NO stretching!)
// Stage 5: fade in alignment guides / equal-end ticks / gray reference bars and KEEP final comparison permanently visible!
export function renderTriangleProofFrameSVG(edges, elapsedMs, {
  alignX = 82,
  rowStartY = 232,
  rowGap = 24,
  dividerY = 210,
  equalEndCount = 3,      // 3 for equilateral (all 3 match), 2 for isosceles (first 2 match), 0 for scalene
  refCompare = false,     // optional gray reference bar directly above each colored unfolded edge
  hideAlignCaption = false, // true to omit "左端对齐" text (pure visual alignment)
  vertexColors = null,    // optional { A: '#EA580C', B: '#1F9D63', C: '#7C3AED' } for multi-color edge labels
  caption = ''
} = {}) {
  // Stage timings (total ~2700ms):
  // Edge 0 trace: 0..520, Edge 1 trace: 520..1040, Edge 2 trace: 1040..1560
  // Unfold copies: 1560..2360, Alignment guides & labels: 2360..2720
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);

  const traceHtml = edges.map((e, i) => {
    const t = clamp((elapsedMs - i * 520) / 520);
    if (t <= 0) return '';
    const p = easeOut(t);
    const x2 = e.x1 + (e.x2 - e.x1) * p;
    const y2 = e.y1 + (e.y2 - e.y1) * p;
    const headGlow = t < 1 ? `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="6.5" fill="${e.color}" opacity="0.32"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.4" fill="#FFFDF8" stroke="${e.color}" stroke-width="1.8"/>` : '';
    return `
      <line x1="${e.x1.toFixed(1)}" y1="${e.y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${e.color}" stroke-width="7.5" stroke-linecap="round" opacity="0.22"/>
      <line x1="${e.x1.toFixed(1)}" y1="${e.y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${e.color}" stroke-width="3.6" stroke-linecap="round"/>
      ${headGlow}
    `;
  }).join('');

  const unfoldP = easeOut((elapsedMs - 1560) / 800);
  const guideOp = clamp((elapsedMs - 2300) / 360);

  let unfoldHtml = '';
  if (elapsedMs >= 1560) {
    const botY = rowStartY + (edges.length - 1) * rowGap + 12;
    const firstLen = Math.hypot(edges[0].x2 - edges[0].x1, edges[0].y2 - edges[0].y1);
    const rightGuideX = alignX + firstLen;

    const copiesHtml = edges.map((e, i) => {
      const L = Math.hypot(e.x2 - e.x1, e.y2 - e.y1);
      const targetY = rowStartY + i * rowGap + (refCompare ? 4 : 0);
      const mx0 = (e.x1 + e.x2) / 2;
      const my0 = (e.y1 + e.y2) / 2;
      const mx1 = alignX + L / 2;
      const my1 = targetY;
      // Ensure rigid rotation picks the shortest turn to horizontal (0 rad)
      let a0 = Math.atan2(e.y2 - e.y1, e.x2 - e.x1);
      while (a0 > Math.PI / 2) a0 -= Math.PI;
      while (a0 < -Math.PI / 2) a0 += Math.PI;
      const a = a0 * (1 - unfoldP);
      const mx = mx0 + (mx1 - mx0) * unfoldP;
      const my = my0 + (my1 - my0) * unfoldP;
      const x1 = mx - (L / 2) * Math.cos(a);
      const y1 = my - (L / 2) * Math.sin(a);
      const x2 = mx + (L / 2) * Math.cos(a);
      const y2 = my + (L / 2) * Math.sin(a);

      // Optional gray reference bar directly above each colored bar (for Step 6 scalene comparison!)
      const refBarHtml = refCompare && guideOp > 0 ? `
        <g opacity="${guideOp.toFixed(2)}">
          <line x1="${alignX}" y1="${targetY - 8.5}" x2="${(alignX + L).toFixed(1)}" y2="${targetY - 8.5}" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>
          <circle cx="${alignX}" cy="${targetY - 8.5}" r="2.6" fill="#64748B"/>
          <circle cx="${(alignX + L).toFixed(1)}" cy="${targetY - 8.5}" r="2.6" fill="#64748B"/>
          <line x1="${(alignX + L).toFixed(1)}" y1="${targetY - 12}" x2="${(alignX + L).toFixed(1)}" y2="${targetY + 5}" stroke="#237A4B" stroke-width="1.3" stroke-dasharray="2.5 2"/>
          <text x="${alignX - 8}" y="${targetY - 5}" text-anchor="end" font-size="9.5" font-weight="800" fill="#64748B">${e.refLabel || ''}</text>
          <text x="${(alignX + L + 8).toFixed(1)}" y="${targetY + 1}" font-size="10" font-weight="900" fill="#237A4B">✓ 一样长</text>
        </g>
      ` : '';

      const labelInner = vertexColors
        ? Array.from(String(e.label || '')).map((ch) => `<tspan fill="${vertexColors[ch] || e.color}">${ch}</tspan>`).join('')
        : e.label;

      return `
        ${refBarHtml}
        <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${e.color}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="3.2" fill="${e.color}" stroke="#FFFDF8" stroke-width="1.2"/>
        <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.2" fill="${e.color}" stroke="#FFFDF8" stroke-width="1.2"/>
        ${guideOp > 0 ? `<text x="${alignX - 8}" y="${(targetY + 3.5).toFixed(1)}" text-anchor="end" font-size="11" font-weight="900" fill="${e.color}" opacity="${guideOp.toFixed(2)}">${labelInner}</text>` : ''}
      `;
    }).join('');

    const equalGuideBot = equalEndCount > 0 ? rowStartY + (equalEndCount - 1) * rowGap + 8 : 0;
    unfoldHtml = `
      <line x1="18" y1="${dividerY}" x2="302" y2="${dividerY}" stroke="#E5D9C0" stroke-width="1.2" opacity="${clamp(unfoldP * 1.6).toFixed(2)}"/>
      ${guideOp > 0 ? `
        ${!hideAlignCaption ? `
          <line x1="${alignX}" y1="${rowStartY - 12}" x2="${alignX}" y2="${botY}" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="3.5 3" opacity="${guideOp.toFixed(2)}"/>
          <text x="${alignX}" y="${rowStartY - 16}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#64748B" opacity="${guideOp.toFixed(2)}">左端对齐</text>
        ` : ''}
        ${equalEndCount > 0 ? `
          <line x1="${rightGuideX.toFixed(1)}" y1="${rowStartY - 12}" x2="${rightGuideX.toFixed(1)}" y2="${equalGuideBot}" stroke="#237A4B" stroke-width="1.6" stroke-dasharray="3.5 2.5" opacity="${guideOp.toFixed(2)}"/>
          <text x="${(rightGuideX + 8).toFixed(1)}" y="${(rowStartY + (equalEndCount - 1) * rowGap / 2 + 4).toFixed(1)}" font-size="11" font-weight="900" fill="#237A4B" opacity="${guideOp.toFixed(2)}">${caption || '右端重合 · 一样长'}</text>
        ` : ''}
      ` : ''}
      ${copiesHtml}
    `;
  }

  return `<g pointer-events="none">${traceHtml}${unfoldHtml}</g>`;
}

export function animateTriangleProof(animState, layerEl, edges, opts = {}, onDone = () => {}) {
  stopAnimState(animState);
  if (!layerEl) { onDone(); return; }
  const totalDur = 2740;
  const t0 = performance.now();
  const tick = (now) => {
    const elapsed = Math.min(totalDur, now - t0);
    layerEl.innerHTML = renderTriangleProofFrameSVG(edges, elapsed, opts);
    if (elapsed < totalDur) {
      animState.rafId = requestAnimationFrame(tick);
    } else {
      animState.rafId = null;
      onDone();
    }
  };
  animState.rafId = requestAnimationFrame(tick);
}
