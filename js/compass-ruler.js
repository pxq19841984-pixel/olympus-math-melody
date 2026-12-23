// Reusable Unmarked Straightedge & Compass Interactive Engine for Unit 4 《尺规作图》
// Strictly enforces compass-and-straightedge geometry rules:
// - Straightedge has ZERO ticks/cm; draws real segments or full-canvas infinite lines through 2 chosen points,
//   with a translucent pale-blue unmarked straightedge visual aligned flush to the drawn line.
// - Realistic 2D school drafting compass (black top handle, dark steel fixed needle leg, cobalt-blue drawing leg
//   with sharpened pencil tip and breathing touch hotzone).
// - Supports full progressive scaffolding:
//   * presetCompass mode (pre-positioned compass for Lesson 1 intro, fades out smoothly once circle completes)
//   * standard Euclidean measure/draw/transfer mode (used by Lessons 2–5)
//   * freeCanvas mode (creative geometry canvas for Lesson 1 final task)
// - Fully JSON-serializable state for lesson-session draft persistence & undo/reset.

export function dist(a, b) {
  return Math.hypot((a.x - b.x), (a.y - b.y));
}

export function normDeg(deg) {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

// Merge sorted/unsorted [start, end] angular intervals within [0, 360]
export function mergeIntervals(list) {
  if (!list || !list.length) return [];
  const raw = [];
  list.forEach(([s, e]) => {
    if (e - s >= 359.5) {
      raw.push([0, 360]);
      return;
    }
    const ns = normDeg(s);
    const span = Math.min(360, Math.max(0, e - s));
    if (ns + span > 360) {
      raw.push([ns, 360]);
      raw.push([0, (ns + span) - 360]);
    } else {
      raw.push([ns, ns + span]);
    }
  });
  raw.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [s, e] of raw) {
    if (!out.length || s > out[out.length - 1][1] + 1.5) {
      out.push([s, e]);
    } else {
      out[out.length - 1][1] = Math.max(out[out.length - 1][1], e);
    }
  }
  return out;
}

export function intervalCoverage(intervals) {
  const merged = mergeIntervals(intervals);
  return merged.reduce((acc, [s, e]) => acc + (e - s), 0);
}

export function intervalsCoverAngle(intervals, deg, tol = 4) {
  const d = normDeg(deg);
  const merged = mergeIntervals(intervals);
  return merged.some(([s, e]) => {
    if (d >= s - tol && d <= e + tol) return true;
    if (d + 360 >= s - tol && d + 360 <= e + tol) return true;
    if (d - 360 >= s - tol && d - 360 <= e + tol) return true;
    return false;
  });
}

// Coverage of [spanStart, spanEnd] (supports negative angles & wrap-around e.g. -90 -> 90 or 180 -> 360)
export function intervalsCoverSpan(intervals, spanStart, spanEnd) {
  const span = spanEnd > spanStart ? Math.min(360, spanEnd - spanStart) : 360;
  let covered = 0;
  const step = 2;
  const total = Math.max(1, Math.round(span / step));
  for (let i = 0; i < total; i += 1) {
    const a = normDeg(spanStart + i * step + 1);
    if (intervalsCoverAngle(intervals, a, 1.5)) covered += step;
  }
  return covered;
}

function addAngleSweep(arc, fromDeg, toDeg) {
  let delta = normDeg(toDeg) - normDeg(fromDeg);
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  if (Math.abs(delta) < 0.25) return;
  const s = delta > 0 ? normDeg(fromDeg) : normDeg(toDeg);
  const span = Math.abs(delta);
  arc.intervals = mergeIntervals([...(arc.intervals || []), [s, s + span]]);
}

function svgArcPath(cx, cy, r, sDeg, eDeg) {
  const span = eDeg - sDeg;
  if (span >= 358.5) {
    return `M ${(cx + r).toFixed(2)} ${cy.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 1 ${(cx - r).toFixed(2)} ${cy.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 1 ${(cx + r).toFixed(2)} ${cy.toFixed(2)}`;
  }
  const sRad = (sDeg * Math.PI) / 180;
  const eRad = (eDeg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(sRad);
  const y1 = cy + r * Math.sin(sRad);
  const x2 = cx + r * Math.cos(eRad);
  const y2 = cy + r * Math.sin(eRad);
  const large = span > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

// Clip infinite line through (p1, p2) to canvas [0..W, 0..H]
function clipLineToBox(p1, p2, W, H) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  if (Math.hypot(dx, dy) < 1e-4) return null;
  const pts = [];
  const pushIfInside = (x, y) => {
    if (x >= -0.5 && x <= W + 0.5 && y >= -0.5 && y <= H + 0.5) {
      if (!pts.some((q) => Math.hypot(q.x - x, q.y - y) < 1)) pts.push({ x, y });
    }
  };
  if (Math.abs(dx) > 1e-5) {
    pushIfInside(0, p1.y + ((0 - p1.x) * dy) / dx);
    pushIfInside(W, p1.y + ((W - p1.x) * dy) / dx);
  }
  if (Math.abs(dy) > 1e-5) {
    pushIfInside(p1.x + ((0 - p1.y) * dx) / dy, 0);
    pushIfInside(p1.x + ((H - p1.y) * dx) / dy, H);
  }
  return pts.length >= 2 ? [pts[0], pts[1]] : null;
}

// Mathematical circle-line intersections (returns up to 2 points)
function intersectCircleLine(cx, cy, r, p1, p2, segmentOnly = false) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len2 = dx * dx + dy * dy;
  if (len2 < 1e-6) return [];
  const fx = p1.x - cx;
  const fy = p1.y - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  let disc = b * b - 4 * len2 * c;
  if (disc < -1.5) return [];
  if (disc < 0) disc = 0;
  const sq = Math.sqrt(disc);
  const ts = disc < 1e-3 ? [-b / (2 * len2)] : [(-b - sq) / (2 * len2), (-b + sq) / (2 * len2)];
  const out = [];
  for (const t of ts) {
    if (segmentOnly && (t < -0.02 || t > 1.02)) continue;
    out.push({ x: p1.x + t * dx, y: p1.y + t * dy });
  }
  return out;
}

// Mathematical circle-circle intersections (including exact tangency within 0.8 unit)
function intersectCircleCircle(c1, r1, c2, r2) {
  const dx = c2.x - c1.x;
  const dy = c2.y - c1.y;
  const d = Math.hypot(dx, dy);
  if (d < 1e-3 || d > r1 + r2 + 0.8 || d < Math.abs(r1 - r2) - 0.8) return [];
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h2 = Math.max(0, r1 * r1 - a * a);
  const h = Math.sqrt(h2);
  const xm = c1.x + (a * dx) / d;
  const ym = c1.y + (a * dy) / d;
  if (h < 1.0) {
    return [{ x: xm, y: ym }];
  }
  const rx = (-dy * h) / d;
  const ry = (dx * h) / d;
  return [
    { x: xm + rx, y: ym + ry },
    { x: xm - rx, y: ym - ry }
  ];
}

// Inline real-tool icons (replaces 🧭 compass emoji & 📏 ticked ruler emoji everywhere)
export const ICON_STRAIGHTEDGE_SVG = `<svg class="cr-btn-ico" viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><rect x="2.2" y="7.5" width="15.6" height="5" rx="1.4" transform="rotate(-24 10 10)" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6"/><line x1="3.4" y1="11.2" x2="16.4" y2="5.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;
export const ICON_DRAFTING_COMPASS_SVG = `<svg class="cr-btn-ico" viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><line x1="10" y1="2.2" x2="10" y2="5.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="10" cy="6.6" r="1.9" fill="currentColor"/><line x1="9.2" y1="8.1" x2="5.2" y2="17.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><line x1="10.8" y1="8.1" x2="14.8" y2="17.6" stroke="#3B82F6" stroke-width="1.9" stroke-linecap="round"/><path d="M 6.4 13.4 A 4.8 4.8 0 0 0 13.6 13.4" fill="none" stroke="currentColor" stroke-width="1.1" stroke-opacity="0.65" stroke-linecap="round"/></svg>`;

// Build realistic 2D school drafting compass SVG (matching textbook reference:
// black top handle, dark metal fixed leg with sharp steel needle, cobalt-blue drawing leg with sharpened pencil)
export function buildRealisticCompassInnerSVG(cx, cy, px, py, {
  showGuideCircle = true,
  showRotateHint = false,
  rotateHintDir = 'cw',
  labelParts = true,
  showRadiusDash = false,
  hidePencilHotzone = false,
  sidewaysIfVertical = false,
  r = 50,
  width = 320,
  height = 200
} = {}) {
  const dx = px - cx;
  const dy = py - cy;
  const distR = Math.hypot(dx, dy) || r;
  const mx = (cx + px) / 2;
  const my = (cy + py) / 2;

  // Natural upright hinge position above midpoint of needle & pencil (or clean sideways V for vertical line comparisons)
  const legTarget = Math.max(60, distR * 0.94);
  const rawLift = Math.sqrt(Math.max(1400, legTarget * legTarget - (distR * distR) / 4));
  const lift = Math.max(40, Math.min(68, rawLift));
  let hx;
  let hy;
  if (sidewaysIfVertical && Math.abs(dx) < 18) {
    const sideDir = mx <= width / 2 ? 1 : -1;
    hx = Math.max(20, Math.min(width - 20, mx + sideDir * Math.min(54, lift)));
    hy = Math.max(22, Math.min(height - 16, my));
  } else {
    const sepBias = Math.abs(dx) < 12 ? (dy >= 0 ? 11 : -11) : 0;
    hx = Math.max(20, Math.min(width - 20, mx + sepBias));
    hy = Math.max(18, Math.min(my - 30, my - lift));
  }

  // Helper to construct tapered polygon along segment (x1,y1)->(x2,y2) from t0 to t1 with half-widths w0, w1
  const taperedQuad = (x1, y1, x2, y2, t0, t1, w0, w1) => {
    const vx = x2 - x1;
    const vy = y2 - y1;
    const L = Math.hypot(vx, vy) || 1;
    const nx = -vy / L;
    const ny = vx / L;
    const ax = x1 + vx * t0;
    const ay = y1 + vy * t0;
    const bx = x1 + vx * t1;
    const by = y1 + vy * t1;
    return [
      `${(ax + nx * w0).toFixed(1)},${(ay + ny * w0).toFixed(1)}`,
      `${(ax - nx * w0).toFixed(1)},${(ay - ny * w0).toFixed(1)}`,
      `${(bx - nx * w1).toFixed(1)},${(by - ny * w1).toFixed(1)}`,
      `${(bx + nx * w1).toFixed(1)},${(by + ny * w1).toFixed(1)}`
    ].join(' ');
  };

  // Curved rotational hint arrow slightly outside the pencil circle so it is NEVER buried behind compass legs/hinge
  let rotateHintHtml = '';
  if (showRotateHint) {
    const curDeg = normDeg((Math.atan2(dy, dx) * 180) / Math.PI);
    const isCCW = rotateHintDir === 'ccw';
    const hintR = distR + 10;
    const a1 = isCCW ? curDeg - 16 : curDeg + 16;
    const a2 = isCCW ? curDeg - 62 : curDeg + 62;
    const arrowPath = isCCW
      ? svgArcPath(cx, cy, hintR, a2, a1)
      : svgArcPath(cx, cy, hintR, a1, a2);
    const endRad = (a2 * Math.PI) / 180;
    const ex = cx + hintR * Math.cos(endRad);
    const ey = cy + hintR * Math.sin(endRad);
    // Tangent direction: cw in SVG y-down is (-sin, cos); ccw is (sin, -cos)
    const tx = isCCW ? Math.sin(endRad) : -Math.sin(endRad);
    const ty = isCCW ? -Math.cos(endRad) : Math.cos(endRad);
    const rx = Math.cos(endRad);
    const ry = Math.sin(endRad);
    const ah1x = ex - tx * 7 + rx * 4.2;
    const ah1y = ey - ty * 7 + ry * 4.2;
    const ah2x = ex - tx * 7 - rx * 4.2;
    const ah2y = ey - ty * 7 - ry * 4.2;
    rotateHintHtml = `
      <g class="cr-rotate-hint" pointer-events="none">
        <path d="${arrowPath}" fill="none" stroke="rgba(255,253,248,0.88)" stroke-width="4.4" stroke-linecap="round"/>
        <path d="${arrowPath}" fill="none" stroke="#2563EB" stroke-width="2.3" stroke-linecap="round"/>
        <polyline points="${ah1x.toFixed(1)},${ah1y.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)} ${ah2x.toFixed(1)},${ah2y.toFixed(1)}" fill="none" stroke="rgba(255,253,248,0.88)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
        <polyline points="${ah1x.toFixed(1)},${ah1y.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)} ${ah2x.toFixed(1)},${ah2y.toFixed(1)}" fill="none" stroke="#2563EB" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    `;
  }

  // Smart label placement so labels stay inside SVG bounds and never cover tips
  const needleLabelY = cy + 16 <= height - 6 ? cy + 16 : cy - 11;
  const pencilOnRight = px >= cx;
  const pencilLabelX = pencilOnRight
    ? Math.min(width - 20, px + 22)
    : Math.max(20, px - 22);
  const pencilLabelY = py + 4;

  // Pencil collar coordinates at t=0.68 along drawing leg
  const collarX = hx + (px - hx) * 0.68;
  const collarY = hy + (py - hy) * 0.68;

  return `
    ${showGuideCircle ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${distR.toFixed(1)}" fill="none" stroke="rgba(100,116,139,0.34)" stroke-width="1.15" stroke-dasharray="3.5 3.5" pointer-events="none"/>` : ''}
    ${showRadiusDash ? `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="rgba(100,116,139,0.45)" stroke-width="1.3" stroke-dasharray="3 3" pointer-events="none"/>` : ''}
    <g class="cr-compass-body" pointer-events="none">
      <!-- Fixed steel leg (固定针脚): dark metallic shaft + gleaming sharp needle tip -->
      <polygon points="${taperedQuad(hx, hy, cx, cy, 0.04, 0.78, 3.3, 1.85)}" fill="#3E4B5E" stroke="#1E293B" stroke-width="0.6" stroke-linejoin="round"/>
      <polygon points="${taperedQuad(hx, hy, cx, cy, 0.77, 1.0, 1.15, 0.22)}" fill="#94A3B8" stroke="#334155" stroke-width="0.5"/>
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.1" fill="#8B5A12" stroke="#FFFDF8" stroke-width="0.9"/>

      <!-- Drawing leg (蓝色绘图脚 + 削尖铅笔) -->
      <polygon points="${taperedQuad(hx, hy, px, py, 0.04, 0.68, 3.6, 2.5)}" fill="#2D74C4" stroke="#1A4D8F" stroke-width="0.65" stroke-linejoin="round"/>
      <!-- Pencil clamp sleeve -->
      <circle cx="${collarX.toFixed(1)}" cy="${collarY.toFixed(1)}" r="3.1" fill="#232F42" stroke="#94A3B8" stroke-width="0.6"/>
      <!-- Pencil body + sharpened wood cone + sharp graphite tip -->
      <polygon points="${taperedQuad(hx, hy, px, py, 0.67, 0.84, 2.25, 2.0)}" fill="#5B9AE8" stroke="#1E4B8A" stroke-width="0.5"/>
      <polygon points="${taperedQuad(hx, hy, px, py, 0.84, 0.945, 2.0, 0.85)}" fill="#EAC78E" stroke="#B68B4C" stroke-width="0.45"/>
      <polygon points="${taperedQuad(hx, hy, px, py, 0.94, 1.0, 0.85, 0.2)}" fill="#1E293B"/>

      <!-- Top black handle (手柄) + circular metallic hinge joint -->
      <rect x="${(hx - 2.6).toFixed(1)}" y="${(hy - 15).toFixed(1)}" width="5.2" height="12" rx="2.4" fill="#1F2937" stroke="#0F172A" stroke-width="0.6"/>
      <line x1="${(hx - 1.5).toFixed(1)}" y1="${(hy - 12.5).toFixed(1)}" x2="${(hx + 1.5).toFixed(1)}" y2="${(hy - 12.5).toFixed(1)}" stroke="#475569" stroke-width="0.7"/>
      <line x1="${(hx - 1.5).toFixed(1)}" y1="${(hy - 10).toFixed(1)}" x2="${(hx + 1.5).toFixed(1)}" y2="${(hy - 10).toFixed(1)}" stroke="#475569" stroke-width="0.7"/>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="5.6" fill="#232D3F" stroke="#0F172A" stroke-width="0.8"/>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="2.2" fill="#CBD5E1"/>

      ${labelParts ? `<text x="${cx.toFixed(1)}" y="${needleLabelY.toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#7D5211">固定针</text>` : ''}
    </g>
    ${rotateHintHtml}

    <!-- Translucent circular touch hotzone around sharp pencil tip (strong double-ring breathing cue, never obscures needle sharpness) -->
    ${hidePencilHotzone ? '' : `
      <g class="cr-pencil-handle" data-cr-drag="1" style="cursor:grab;">
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="28" fill="transparent"/>
        <circle class="cr-pencil-radar" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="15.5" fill="rgba(37,99,235,0.18)" stroke="#2563EB" stroke-width="2"/>
        <circle class="cr-pencil-pulse" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="12.5" fill="rgba(37,99,235,0.2)" stroke="#1D4ED8" stroke-width="2" stroke-dasharray="3.4 2.2"/>
        ${labelParts ? `<text x="${pencilLabelX.toFixed(1)}" y="${pencilLabelY.toFixed(1)}" text-anchor="${pencilOnRight ? 'start' : 'end'}" font-size="9.5" font-weight="800" fill="#235A9C" pointer-events="none">笔尖</text>` : ''}
      </g>
    `}
  `;
}

// Render translucent unmarked pale-blue straightedge aligned flush along a drawn line (zero ticks!)
function buildStraightedgeBarSVG(x1, y1, x2, y2, { width = 320, height = 165, infinite = false } = {}) {
  let sx1 = x1, sy1 = y1, sx2 = x2, sy2 = y2;
  if (infinite) {
    const clipped = clipLineToBox({ x: x1, y: y1 }, { x: x2, y: y2 }, width, height);
    if (clipped) { sx1 = clipped[0].x; sy1 = clipped[0].y; sx2 = clipped[1].x; sy2 = clipped[1].y; }
  }
  const dx = sx2 - sx1;
  const dy = sy2 - sy1;
  const len = Math.hypot(dx, dy);
  if (len < 12) return '';
  const ux = dx / len;
  const uy = dy / len;
  // Choose normal pointing downward (positive y) so straightedge rests naturally below points & labels
  let nx = -uy;
  let ny = ux;
  if (ny < 0) { nx = -nx; ny = -ny; }

  const pad = infinite ? -8 : 16;
  const ax = sx1 - ux * pad;
  const ay = sy1 - uy * pad;
  const bx = sx2 + ux * pad;
  const by = sy2 + uy * pad;
  const barW = 24;
  // Offset slightly below the line (1.5px) so the dark-blue line sits cleanly right on the straightedge's top edge
  const o = 1.6;
  const p1x = ax + nx * o;
  const p1y = ay + ny * o;
  const p2x = bx + nx * o;
  const p2y = by + ny * o;
  const p3x = bx + nx * (o + barW);
  const p3y = by + ny * (o + barW);
  const p4x = ax + nx * (o + barW);
  const p4y = ay + ny * (o + barW);

  // Subtle sheen line inside straightedge body (strictly NO ticks/numbers!)
  const h1x = ax + nx * (o + 5.5);
  const h1y = ay + ny * (o + 5.5);
  const h2x = bx + nx * (o + 5.5);
  const h2y = by + ny * (o + 5.5);

  return `
    <g class="cr-straightedge-bar" pointer-events="none">
      <polygon points="${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)} ${p3x.toFixed(1)},${p3y.toFixed(1)} ${p4x.toFixed(1)},${p4y.toFixed(1)}"
        fill="rgba(182,211,236,0.44)" stroke="#6C9AC4" stroke-width="1.35" stroke-linejoin="round"/>
      <line x1="${h1x.toFixed(1)}" y1="${h1y.toFixed(1)}" x2="${h2x.toFixed(1)}" y2="${h2y.toFixed(1)}"
        stroke="rgba(255,255,255,0.65)" stroke-width="1.2" stroke-linecap="round"/>
    </g>
  `;
}

export function createEmptyCRState(defaultTool = 'compass') {
  return {
    tool: defaultTool,          // 'ruler' | 'compass'
    compassMode: 'measure',     // 'measure' | 'draw' | 'transfer'
    radius: null,               // locked Euclidean radius (null until measured)
    radiusSource: null,         // { edgeId?, p1Id?, p2Id?, label? }
    measureFirst: null,         // point id when picking 2 points to set radius
    rulerFirst: null,           // point id or { x, y } when picking 2 points for straightedge
    centerPt: null,             // { id, x, y } planted needle center
    pencilDeg: null,            // current visual pencil angle (null => use presetCompass.startDeg or 20)
    transferTarget: null,       // { baselineId, x, y } chosen start on a baseline for 截取
    arcs: [],                   // [{ id, cx, cy, r, intervals: [[s,e],...], sourceEdgeId?, color? }]
    segments: [],               // [{ id, x1, y1, x2, y2, infinite?, p1Id?, p2Id?, color? }]
    markedPoints: [],           // [{ id, x, y, label?, baselineId?, sourceEdgeId?, len?, tree? }]
    transfers: [],              // [{ baselineId, sourceEdgeId, x1, y1, x2, y2, len, color?, dashed? }]
    comparisons: [],            // [{ r, targetP1, targetP2, centerId }]
    notice: '',                 // transient warning
    history: []                 // undo stack (max 24 shallow clones)
  };
}

function cloneSnap(st) {
  return JSON.parse(JSON.stringify({
    radius: st.radius,
    radiusSource: st.radiusSource,
    centerPt: st.centerPt,
    pencilDeg: st.pencilDeg,
    arcs: st.arcs,
    segments: st.segments,
    markedPoints: st.markedPoints,
    transfers: st.transfers,
    comparisons: st.comparisons
  }));
}

function pushUndo(st) {
  if (!Array.isArray(st.history)) st.history = [];
  st.history.push(cloneSnap(st));
  if (st.history.length > 24) st.history.shift();
}

export function undoCR(st) {
  if (!st.history || !st.history.length) return false;
  const prev = st.history.pop();
  Object.assign(st, prev);
  st.measureFirst = null;
  st.rulerFirst = null;
  st.transferTarget = null;
  st.notice = '';
  return true;
}

export function resetCR(st, defaultTool = 'compass') {
  const fresh = createEmptyCRState(defaultTool);
  Object.assign(st, fresh);
}

/* ============================================================================
   GEOMETRY VERIFICATION HELPERS (for lesson check logic)
   ============================================================================ */
export function hasFullCircle(st, cx, cy, r, { minCoverageDeg = 352, rTol = 2.5, cTol = 3.2 } = {}) {
  const combined = [];
  for (const a of st.arcs || []) {
    if (Math.hypot(a.cx - cx, a.cy - cy) <= cTol && Math.abs(a.r - r) <= rTol) {
      combined.push(...(a.intervals || []));
    }
  }
  return intervalCoverage(combined) >= minCoverageDeg;
}

export function countFullCircles(st, { minCoverageDeg = 330 } = {}) {
  let count = 0;
  for (const a of st.arcs || []) {
    if (!a.isTick && intervalCoverage(a.intervals) >= minCoverageDeg) count += 1;
  }
  return count;
}

export function hasArcCoveringAngles(st, cx, cy, r, requiredDegs, { rTol = 2.5, cTol = 3.2, angleTol = 5 } = {}) {
  const combined = [];
  for (const a of st.arcs || []) {
    if (Math.hypot(a.cx - cx, a.cy - cy) <= cTol && Math.abs(a.r - r) <= rTol) {
      combined.push(...(a.intervals || []));
    }
  }
  if (!combined.length) return false;
  return requiredDegs.every((deg) => intervalsCoverAngle(combined, deg, angleTol));
}

export function hasArcCoveringSpan(st, cx, cy, r, startDeg, endDeg, minDeg, { rTol = 2.5, cTol = 3.2 } = {}) {
  const combined = [];
  for (const a of st.arcs || []) {
    if (Math.hypot(a.cx - cx, a.cy - cy) <= cTol && Math.abs(a.r - r) <= rTol) {
      combined.push(...(a.intervals || []));
    }
  }
  if (!combined.length) return false;
  return intervalsCoverSpan(combined, startDeg, endDeg) >= minDeg;
}

export function hasSegment(st, x1, y1, x2, y2, tol = 3.8) {
  return (st.segments || []).some((s) => {
    if (s.infinite) return false;
    const d1 = Math.hypot(s.x1 - x1, s.y1 - y1) + Math.hypot(s.x2 - x2, s.y2 - y2);
    const d2 = Math.hypot(s.x1 - x2, s.y1 - y2) + Math.hypot(s.x2 - x1, s.y2 - y1);
    return Math.min(d1, d2) <= tol * 2;
  });
}

// Checks if an infinite line (or segment containing both points) passes through (x1,y1) and (x2,y2)
export function hasLineThrough(st, x1, y1, x2, y2, tol = 3.5) {
  return (st.segments || []).some((s) => {
    const dx = s.x2 - s.x1;
    const dy = s.y2 - s.y1;
    const len = Math.hypot(dx, dy);
    if (len < 1e-3) return false;
    const distPt = (px, py) => Math.abs(dy * px - dx * py + s.x2 * s.y1 - s.y2 * s.x1) / len;
    return distPt(x1, y1) <= tol && distPt(x2, y2) <= tol;
  });
}

export function hasMarkedPoint(st, x, y, tol = 4.0) {
  return (st.markedPoints || []).some((p) => Math.hypot(p.x - x, p.y - y) <= tol);
}

/* ============================================================================
   MAIN MOUNT & RENDER FUNCTION
   ============================================================================ */
export function mountCompassRuler(hostEl, config) {
  const {
    width = 320,
    height = 200,
    tools = ['compass'],
    allowTransfer = false,
    rulerMode = 'segment',
    locked = false,
    points = [],
    staticSegments = [],
    staticArcs = [],
    baselines = [],
    extraSvgBefore = '',
    extraSvgAfter = '',
    topOverlayHtml = '',    // Optional floating step bubble above the canvas
    canvasOverlayHtml = '', // Optional absolute-positioned floating bubble anchored directly over SVG target
    showIntersectionTargets = true,
    showStraightedgeBar = true,
    hideStepBtns = false,
    hideSubbar = false,
    hideToolbar = false,
    minimalLayout = false,  // Single outer frame, no nested canvas border, no status strip, bottom undo/reset
    hideStatus = false,     // Hide .cr-status bar
    utilPosition = 'top',   // 'top' | 'bottom'
    toolLabels = null,      // Optional { ruler: '选择无刻度直尺', compass: '选择圆规' }
    breatheTools = null,    // Optional { ruler?: boolean, compass?: boolean }
    disableCompassDrag = false, // Prevent accidental drawing before needle is moved (e.g. Step 5)
    statusTextOverride = '',
    presetCompass = null,   // { cx, cy, r, startDeg?, centerId?, lockCenter?, showGuideCircle?, showRotateHint?, showRadiusDash?, labelParts?, hideOnComplete?, isCompleted?: (st)=>bool, closeSpan?: [s,e], arcColor? }
    freeCanvas = false,     // Creative free-drawing canvas mode (Lesson 1 Step 7)
    onUndo = null,          // Optional fallback invoked when user clicks 撤销 with empty local CR undo stack
    onReset = null,         // Optional callback invoked when user clicks 重画
    onStateChange = () => {},
    state: st
  } = config;

  // Ensure valid active tool
  if (!tools.includes(st.tool)) {
    st.tool = tools[0];
  }
  if (!allowTransfer && st.compassMode === 'transfer') {
    st.compassMode = st.radius ? 'draw' : 'measure';
  }

  // Apply presetCompass configuration (pre-positions needle & opening cleanly for Lesson 1!)
  if (presetCompass) {
    st.compassMode = 'draw';
    st.radius = presetCompass.r;
    if (presetCompass.lockCenter !== false || !st.centerPt) {
      st.centerPt = {
        id: presetCompass.centerId || 'O',
        x: presetCompass.cx,
        y: presetCompass.cy
      };
    }
    if (st.pencilDeg === undefined || st.pencilDeg === null || st.pencilDeg === -35) {
      st.pencilDeg = presetCompass.startDeg ?? 20;
    }
  }

  // Apply freeCanvas default compass placement on first visit
  if (freeCanvas) {
    st.compassMode = 'draw';
    if (!st.radius) st.radius = 42;
    if (!st.centerPt) {
      st.centerPt = { id: 'fc_center', x: Math.round(width / 2), y: Math.round(height / 2) };
      st.pencilDeg = 20;
    }
  }

  const presetCompleted = Boolean(
    presetCompass
    && presetCompass.hideOnComplete !== false
    && (
      typeof presetCompass.isCompleted === 'function'
        ? presetCompass.isCompleted(st)
        : hasFullCircle(st, presetCompass.cx, presetCompass.cy, presetCompass.r, { minCoverageDeg: 350 })
    )
  );

  // Collect all currently visible/lockable points (static + baseline starts + student-marked)
  function getAllVisiblePoints() {
    const list = [];
    points.forEach((p) => list.push(p));
    baselines.forEach((b) => {
      const sid = b.startId || `bs_${b.id}`;
      if (!list.some((p) => p.id === sid)) {
        list.push({ id: sid, x: b.x1, y: b.y1, label: b.startLabel || '', baselineId: b.id, isBaselineStart: true });
      }
    });
    (st.markedPoints || []).forEach((mp) => {
      list.push({ ...mp, isMarked: true });
    });
    return list;
  }

  // Collect all visible lines/rays for mathematical arc-line intersection detection
  function getAllLinesForIntersection() {
    const lines = [];
    baselines.forEach((b) => {
      lines.push({ x1: b.x1, y1: b.y1, x2: b.x2, y2: b.y2, segmentOnly: true, baselineId: b.id });
    });
    staticSegments.forEach((s) => {
      if (s.intersectable) {
        lines.push({ x1: s.x1, y1: s.y1, x2: s.x2, y2: s.y2, segmentOnly: !s.infinite });
      }
    });
    (st.segments || []).forEach((s) => {
      lines.push({ x1: s.x1, y1: s.y1, x2: s.x2, y2: s.y2, segmentOnly: !s.infinite });
    });
    return lines;
  }

  // Compute REAL mathematical intersections from actual swept arcs (never pre-drawn!)
  function computeRealIntersections() {
    if (!showIntersectionTargets || freeCanvas) return [];
    const arcs = st.arcs || [];
    if (!arcs.length) return [];
    const existingPts = getAllVisiblePoints();
    const lines = getAllLinesForIntersection();
    const found = [];

    const addIfNew = (pt, meta = {}) => {
      if (pt.x < 4 || pt.x > width - 4 || pt.y < 4 || pt.y > height - 4) return;
      if (existingPts.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) < 5.5)) return;
      if (found.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) < 5.5)) return;
      found.push({ x: Number(pt.x.toFixed(2)), y: Number(pt.y.toFixed(2)), ...meta });
    };

    for (const a of arcs) {
      for (const ln of lines) {
        const pts = intersectCircleLine(a.cx, a.cy, a.r, { x: ln.x1, y: ln.y1 }, { x: ln.x2, y: ln.y2 }, ln.segmentOnly);
        for (const pt of pts) {
          const deg = normDeg((Math.atan2(pt.y - a.cy, pt.x - a.cx) * 180) / Math.PI);
          if (intervalsCoverAngle(a.intervals, deg, 6)) {
            addIfNew(pt, { baselineId: ln.baselineId || null });
          }
        }
      }
    }

    for (let i = 0; i < arcs.length; i += 1) {
      for (let j = i + 1; j < arcs.length; j += 1) {
        const a1 = arcs[i];
        const a2 = arcs[j];
        if (Math.hypot(a1.cx - a2.cx, a1.cy - a2.cy) < 2) continue;
        const pts = intersectCircleCircle({ x: a1.cx, y: a1.cy }, a1.r, { x: a2.cx, y: a2.cy }, a2.r);
        for (const pt of pts) {
          const d1 = normDeg((Math.atan2(pt.y - a1.cy, pt.x - a1.cx) * 180) / Math.PI);
          const d2 = normDeg((Math.atan2(pt.y - a2.cy, pt.x - a2.cx) * 180) / Math.PI);
          if (intervalsCoverAngle(a1.intervals, d1, 6) && intervalsCoverAngle(a2.intervals, d2, 6)) {
            addIfNew(pt, { isArcArc: true });
          }
        }
      }
    }
    return found;
  }

  function getStatusInstruction() {
    if (st.notice) return st.notice;
    if (statusTextOverride) return statusTextOverride;
    if (locked) return '已完成作图';
    if (freeCanvas) {
      if (st.tool === 'ruler') {
        return st.rulerFirst
          ? '无刻度直尺：再点击第二个位置，画出线段'
          : '无刻度直尺：点击画布上任意两点画线段（自动吸附网格和圆心）';
      }
      return '圆规：拖动蓝色笔尖画圆；点击画布别处可移动固定针位置';
    }
    if (presetCompass) {
      if (presetCompleted) return '圆已经画完整啦，圆规已自动收起！';
      return '按住并拖动蓝色笔尖，绕固定针旋转画圆';
    }
    if (st.tool === 'ruler') {
      return st.rulerFirst
        ? '无刻度直尺：再点第二个点，沿直尺画出线'
        : (rulerMode === 'infinite' ? '无刻度直尺：依次点击两个点画直线' : '无刻度直尺：依次点两个端点连成线段');
    }
    if (st.compassMode === 'measure') {
      if (allowTransfer && staticSegments.some((s) => s.selectableEdge)) {
        return st.measureFirst
          ? '圆规取长度：再点另一个端点确定开口'
          : (st.radius ? '开口已锁定：可切换「画弧 / 截取」，或重选一条边' : '圆规取长度：点击一条参考边（或点两个端点）');
      }
      return st.measureFirst
        ? '圆规取长度：再点另一个端点锁定开口'
        : (st.radius ? '开口已锁定：点下方「画弧」并放固定针，或重取长度' : '圆规取长度：依次点击参考线段的两个端点');
    }
    if (st.compassMode === 'transfer') {
      if (!st.radius) return '请先在「取长度」中选择一条参考边';
      return st.transferTarget
        ? '已选起点：点击下方「截取」在射线上留弧标点'
        : '圆规截取：点击目标射线上的当前起点，再点「截取」';
    }
    if (!st.radius) return '请先点「取长度」确定圆规开口';
    return st.centerPt
      ? '固定针已就位：拖动蓝色笔尖画弧，或点下方 30° 按钮转动'
      : '圆规画弧：点击画布上的一个点放置固定针';
  }

  function doTransferCut() {
    if (locked || !st.radius || !st.transferTarget) return;
    const b = baselines.find((item) => item.id === st.transferTarget.baselineId);
    if (!b) return;
    const dx = b.x2 - b.x1;
    const dy = b.y2 - b.y1;
    const blen = Math.hypot(dx, dy);
    if (blen < 1e-3) return;
    const ux = dx / blen;
    const uy = dy / blen;
    const sx = st.transferTarget.x;
    const sy = st.transferTarget.y;
    const nx = sx + ux * st.radius;
    const ny = sy + uy * st.radius;
    const along = (nx - b.x1) * ux + (ny - b.y1) * uy;
    const maxAlong = b.maxDist != null ? b.maxDist : blen;

    if (along > maxAlong + 1.5) {
      st.notice = b.outOfBoundsMsg || '这次落点超出了射线边界，不能截取在这里';
      draw();
      onStateChange();
      return;
    }

    pushUndo(st);
    st.notice = '';
    const angleDeg = normDeg((Math.atan2(uy, ux) * 180) / Math.PI);
    const arcId = `arc_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    st.arcs.push({
      id: arcId,
      cx: sx,
      cy: sy,
      r: st.radius,
      intervals: [[angleDeg - 18, angleDeg + 18]],
      sourceEdgeId: st.radiusSource?.edgeId || null,
      color: st.radiusSource?.color || '#C88D2A',
      isTick: true
    });
    const ptId = `mp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    st.markedPoints.push({
      id: ptId,
      x: Number(nx.toFixed(2)),
      y: Number(ny.toFixed(2)),
      baselineId: b.id,
      sourceEdgeId: st.radiusSource?.edgeId || null,
      len: Number(st.radius.toFixed(2)),
      tree: Boolean(b.isTreeRoad)
    });
    st.transfers.push({
      baselineId: b.id,
      sourceEdgeId: st.radiusSource?.edgeId || null,
      x1: sx,
      y1: sy,
      x2: Number(nx.toFixed(2)),
      y2: Number(ny.toFixed(2)),
      len: Number(st.radius.toFixed(2)),
      color: st.radiusSource?.color || b.color || '#2C6AA0',
      dashed: Boolean(st.radiusSource?.dashed ?? b.dashed)
    });
    st.transferTarget = null;
    draw();
    onStateChange();
  }

  function snapCloseArcIfReady(arc) {
    if (!arc || arc.isTick) return;
    if (presetCompass?.closeSpan) {
      const [cs, ce] = presetCompass.closeSpan;
      const need = (ce - cs) - 8;
      if (intervalsCoverSpan(arc.intervals, cs, ce) >= need) {
        arc.intervals = mergeIntervals([...(arc.intervals || []), [cs, ce]]);
      }
      return;
    }
    if (intervalCoverage(arc.intervals) >= 346) {
      arc.intervals = [[0, 360]];
    }
  }

  function stepRotateCompass(deltaDeg) {
    if (locked || disableCompassDrag || !st.radius || !st.centerPt) return;
    if (presetCompleted) return;
    pushUndo(st);
    st.notice = '';
    const prevDeg = st.pencilDeg ?? 20;
    const nextDeg = prevDeg + deltaDeg;
    let arc = (st.arcs || []).find(
      (a) => !a.isTick && Math.hypot(a.cx - st.centerPt.x, a.cy - st.centerPt.y) < 1.5 && Math.abs(a.r - st.radius) < 1.5
    );
    if (!arc) {
      arc = {
        id: `arc_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        cx: st.centerPt.x,
        cy: st.centerPt.y,
        r: st.radius,
        intervals: [],
        sourceEdgeId: st.radiusSource?.edgeId || null,
        color: presetCompass?.arcColor || '#C88D2A'
      };
      st.arcs.push(arc);
    }
    addAngleSweep(arc, prevDeg, nextDeg);
    snapCloseArcIfReady(arc);
    st.pencilDeg = normDeg(nextDeg);
    draw();
    onStateChange();
  }

  function renderCompassVisualSVG() {
    if (locked || st.tool !== 'compass' || !st.radius || !st.centerPt) return '';
    if (!freeCanvas && !presetCompass && st.compassMode !== 'draw') return '';
    if (presetCompleted) return '';

    const cx = st.centerPt.x;
    const cy = st.centerPt.y;
    const r = st.radius;
    const rad = ((st.pencilDeg ?? 20) * Math.PI) / 180;
    const px = cx + r * Math.cos(rad);
    const py = cy + r * Math.sin(rad);

    const activeArc = (st.arcs || []).find(
      (a) => !a.isTick && Math.hypot(a.cx - cx, a.cy - cy) < 1.5 && Math.abs(a.r - r) < 1.5
    );
    const alreadyDrawnSome = activeArc && intervalCoverage(activeArc.intervals) >= 12;

    const showGuide = presetCompass
      ? (presetCompass.showGuideCircle !== false)
      : (!freeCanvas);
    const showHint = Boolean(
      !disableCompassDrag
      && !alreadyDrawnSome
      && (presetCompass ? presetCompass.showRotateHint !== false : true)
    );
    const showRadiusDash = Boolean(presetCompass?.showRadiusDash);
    const labelParts = presetCompass ? (presetCompass.labelParts !== false) : !freeCanvas;

    return `
      <g class="cr-compass-live">
        ${buildRealisticCompassInnerSVG(cx, cy, px, py, {
          showGuideCircle: showGuide,
          showRotateHint: showHint,
          rotateHintDir: presetCompass?.rotateHintDir || 'cw',
          showRadiusDash,
          labelParts,
          hidePencilHotzone: disableCompassDrag,
          r,
          width,
          height
        })}
      </g>
    `;
  }

  // Snap tap coordinate in freeCanvas mode to existing centers, endpoints, or subtle 20px grid
  function snapFreePoint(sx, sy) {
    const candidates = [];
    (st.arcs || []).forEach((a) => {
      if (!a.isTick) {
        candidates.push({ x: a.cx, y: a.cy });
        // Cardinal points on circles (top/bottom/left/right) make inscribed diamonds & crosshairs effortless!
        candidates.push({ x: a.cx, y: a.cy - a.r });
        candidates.push({ x: a.cx, y: a.cy + a.r });
        candidates.push({ x: a.cx - a.r, y: a.cy });
        candidates.push({ x: a.cx + a.r, y: a.cy });
      }
    });
    (st.segments || []).forEach((s) => {
      candidates.push({ x: s.x1, y: s.y1 }, { x: s.x2, y: s.y2 });
    });
    let best = null;
    let bestD = 12;
    for (const c of candidates) {
      const d = Math.hypot(c.x - sx, c.y - sy);
      if (d < bestD) { bestD = d; best = c; }
    }
    if (best) return { x: Number(best.x.toFixed(1)), y: Number(best.y.toFixed(1)) };
    const gx = Math.round(sx / 20) * 20;
    const gy = Math.round(sy / 20) * 20;
    if (gx >= 20 && gx <= width - 20 && gy >= 20 && gy <= height - 20 && Math.hypot(gx - sx, gy - sy) <= 9) {
      return { x: gx, y: gy };
    }
    return {
      x: Math.max(14, Math.min(width - 14, Number(sx.toFixed(1)))),
      y: Math.max(14, Math.min(height - 14, Number(sy.toFixed(1))))
    };
  }

  function renderFreeGridSVG() {
    if (!freeCanvas) return '';
    const dots = [];
    for (let x = 20; x <= width - 20; x += 20) {
      for (let y = 20; y <= height - 20; y += 20) {
        dots.push(`<circle cx="${x}" cy="${y}" r="1.25" fill="#D5C7AC"/>`);
      }
    }
    return `<g pointer-events="none">${dots.join('')}</g>`;
  }

  function draw() {
    const allPts = getAllVisiblePoints();
    const realHits = computeRealIntersections();
    const hasRuler = tools.includes('ruler');
    const hasCompass = tools.includes('compass');

    // Re-evaluate completion dynamically on every redraw
    const isNowComplete = Boolean(
      presetCompass
      && presetCompass.hideOnComplete !== false
      && (
        typeof presetCompass.isCompleted === 'function'
          ? presetCompass.isCompleted(st)
          : hasFullCircle(st, presetCompass.cx, presetCompass.cy, presetCompass.r, { minCoverageDeg: 350 })
      )
    );

    // Static reference segments
    const staticSegsHtml = staticSegments.map((s) => {
      const isSelectedEdge = st.radiusSource?.edgeId && st.radiusSource.edgeId === s.id;
      const stroke = isSelectedEdge ? '#C88D2A' : (s.color || '#1D3557');
      const sw = isSelectedEdge ? 3.2 : (s.width || 2.2);
      const dash = s.dashed ? `stroke-dasharray="${s.dashed}"` : '';
      const mx = (s.x1 + s.x2) / 2;
      const my = (s.y1 + s.y2) / 2;
      return `
        <g>
          <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="${stroke}" stroke-width="${sw}" ${dash} stroke-linecap="round"/>
          ${s.selectableEdge && !locked ? `<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="transparent" stroke-width="20" data-cr-edge="${s.id}" style="cursor:pointer;"/>` : ''}
          ${s.label ? `<text x="${(s.labelX ?? mx).toFixed(1)}" y="${(s.labelY ?? (my - 7)).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${s.labelColor || '#475569'}">${s.label}</text>` : ''}
        </g>
      `;
    }).join('');

    // Static reference arcs
    const staticArcsHtml = staticArcs.map((a) => `
      <path d="${svgArcPath(a.cx, a.cy, a.r, a.startDeg, a.endDeg)}" fill="none" stroke="${a.color || '#1D3557'}" stroke-width="${a.width || 2.3}" ${a.dashed ? `stroke-dasharray="${a.dashed}"` : ''} stroke-linecap="round"/>
    `).join('');

    // Target baselines / rays
    const baselinesHtml = baselines.map((b) => {
      const dx = b.x2 - b.x1;
      const dy = b.y2 - b.y1;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const ax = b.x2 - ux * 7;
      const ay = b.y2 - uy * 7;
      const px = -uy * 4;
      const py = ux * 4;
      return `
        <g>
          <line x1="${b.x1}" y1="${b.y1}" x2="${b.x2}" y2="${b.y2}" stroke="${b.trackColor || '#8A9AB0'}" stroke-width="1.8" stroke-linecap="round"/>
          ${b.noArrow ? '' : `<polyline points="${(ax + px).toFixed(1)},${(ay + py).toFixed(1)} ${b.x2},${b.y2} ${(ax - px).toFixed(1)},${(ay - py).toFixed(1)}" fill="none" stroke="${b.trackColor || '#8A9AB0'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`}
          ${b.endTick ? `<line x1="${b.x2}" y1="${b.y2 - 7}" x2="${b.x2}" y2="${b.y2 + 7}" stroke="#B94133" stroke-width="2" stroke-linecap="round"/>` : ''}
          ${b.label ? `<text x="${b.labelX ?? b.x1}" y="${b.labelY ?? (b.y1 - 9)}" font-size="10.5" font-weight="800" fill="${b.labelColor || '#334155'}">${b.label}</text>` : ''}
        </g>
      `;
    }).join('');

    // Student-drawn transfers
    const transfersHtml = (st.transfers || []).map((tr) => `
      <line x1="${tr.x1}" y1="${tr.y1}" x2="${tr.x2}" y2="${tr.y2}" stroke="${tr.color || '#2C6AA0'}" stroke-width="3.2" ${tr.dashed ? 'stroke-dasharray="6 3"' : ''} stroke-linecap="round"/>
    `).join('');

    // Translucent unmarked straightedge visual behind the latest drawn straightedge line
    let straightedgeVisualHtml = '';
    if (showStraightedgeBar && st.tool === 'ruler' && (st.segments || []).length > 0) {
      const lastSeg = st.segments[st.segments.length - 1];
      straightedgeVisualHtml = buildStraightedgeBarSVG(lastSeg.x1, lastSeg.y1, lastSeg.x2, lastSeg.y2, {
        width,
        height,
        infinite: Boolean(lastSeg.infinite)
      });
    }

    // Student-drawn segments / infinite lines
    const drawnSegsHtml = (st.segments || []).map((s) => {
      let x1 = s.x1, y1 = s.y1, x2 = s.x2, y2 = s.y2;
      if (s.infinite) {
        const clipped = clipLineToBox({ x: x1, y: y1 }, { x: x2, y: y2 }, width, height);
        if (clipped) { x1 = clipped[0].x; y1 = clipped[0].y; x2 = clipped[1].x; y2 = clipped[1].y; }
      }
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${s.color || '#1F568F'}" stroke-width="${s.infinite ? 2.4 : 2.6}" stroke-linecap="round"/>`;
    }).join('');

    // Student-drawn arcs
    const drawnArcsHtml = (st.arcs || []).map((a) => {
      const merged = mergeIntervals(a.intervals);
      return merged.map(([sDeg, eDeg]) => `
        <path d="${svgArcPath(a.cx, a.cy, a.r, sDeg, eDeg)}" fill="none" stroke="${a.color || '#C88D2A'}" stroke-width="${a.isTick ? 1.8 : 2.4}" stroke-linecap="round"/>
      `).join('');
    }).join('');

    // Real discovered intersection targets
    const hitsHtml = locked ? '' : realHits.map((h, idx) => `
      <g data-cr-hit="${idx}" style="cursor:pointer;">
        <circle cx="${h.x}" cy="${h.y}" r="12" fill="rgba(214,69,53,0.12)" stroke="#D64535" stroke-width="1.3" stroke-dasharray="2.5 2"/>
        <circle cx="${h.x}" cy="${h.y}" r="3.4" fill="#D64535" stroke="#FFFFFF" stroke-width="1.2"/>
      </g>
    `).join('');

    // Free-canvas ruler first-point marker
    const freeRulerMarkerHtml = (freeCanvas && st.tool === 'ruler' && st.rulerFirst && typeof st.rulerFirst === 'object')
      ? `<circle cx="${st.rulerFirst.x}" cy="${st.rulerFirst.y}" r="8" fill="rgba(45,116,196,0.18)" stroke="#2D74C4" stroke-width="1.5"/><circle cx="${st.rulerFirst.x}" cy="${st.rulerFirst.y}" r="3.6" fill="#2D74C4" stroke="#FFFFFF" stroke-width="1.4"/>`
      : '';

    // Visible endpoints (static + marked)
    const ptsHtml = allPts.map((p) => {
      const isSelected =
        st.rulerFirst === p.id
        || st.measureFirst === p.id
        || (st.centerPt && st.centerPt.id === p.id && !presetCompass)
        || (st.transferTarget && st.transferTarget.id === p.id);
      const fill = isSelected ? '#C88D2A' : (p.isMarked ? '#2C6AA0' : (p.fill || '#173257'));
      const rDot = p.isMarked ? 4.4 : (p.r || 4.2);
      const lx = p.x + (p.labelDx ?? 0);
      const ly = p.y + (p.labelDy ?? -10);
      const pulseRing = p.pulse && !locked
        ? `<circle class="cr-pt-pulse" cx="${p.x}" cy="${p.y}" r="14" fill="rgba(224,70,56,0.18)" stroke="#E04638" stroke-width="2"/><circle class="cr-pt-pulse-inner" cx="${p.x}" cy="${p.y}" r="9.5" fill="rgba(224,70,56,0.2)" stroke="#E04638" stroke-width="1.4"/>`
        : '';
      const dotFill = p.pulse && !locked && !isSelected ? '#E04638' : fill;
      return `
        <g class="${!locked && st.tool === 'ruler' ? 'cr-pt-target' : ''}" data-cr-pt="${p.id}" style="cursor:${locked ? 'default' : 'pointer'};">
          ${p.tree ? `<g transform="translate(${p.x - 9},${p.y - 24})"><g class="cr-tree-grow" style="transform-box:fill-box;transform-origin:center bottom;"><circle cx="9" cy="8" r="7" fill="#3B9B64"/><rect x="7.5" y="13" width="3" height="9" rx="1" fill="#8B5A2B"/></g></g>` : ''}
          <circle cx="${p.x}" cy="${p.y}" r="${!locked && st.tool === 'ruler' ? 26 : 16}" fill="transparent"/>
          ${pulseRing}
          ${isSelected ? `<circle cx="${p.x}" cy="${p.y}" r="8.5" fill="rgba(200,141,42,0.22)" stroke="#C88D2A" stroke-width="1.5"/>` : ''}
          <circle cx="${p.x}" cy="${p.y}" r="${rDot}" fill="${dotFill}" stroke="#FFFFFF" stroke-width="1.6"/>
          ${p.label ? `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${p.labelColor || '#172B46'}" pointer-events="none">${p.label}</text>` : ''}
        </g>
      `;
    }).join('');

    const showStepRow = !locked && !disableCompassDrag && !hideStepBtns && !isNowComplete && hasCompass && st.tool === 'compass'
      && (presetCompass || freeCanvas || st.compassMode === 'draw') && st.radius && st.centerPt;
    const showCutBtn = !locked && allowTransfer && st.tool === 'compass' && st.compassMode === 'transfer';
    const showStandardSubbar = !locked && !hideSubbar && !presetCompass && !freeCanvas && hasCompass && st.tool === 'compass';
    const showFreeCornerStepper = !locked && freeCanvas && st.tool === 'compass';

    const putUtilsBottom = minimalLayout || utilPosition === 'bottom';
    const showTopToolBtns = !hideToolbar && (!minimalLayout || tools.length > 1);
    const showTopBar = !hideToolbar && (showTopToolBtns || !putUtilsBottom);
    const showStatusBar = (!minimalLayout && !hideStatus) || Boolean(st.notice);

    const rulerLabel = toolLabels?.ruler || '无刻度直尺';
    const compassLabel = toolLabels?.compass || '圆规';
    const rulerBreathe = Boolean(breatheTools?.ruler && st.tool !== 'ruler' && !locked);
    const compassBreathe = Boolean(breatheTools?.compass && st.tool !== 'compass' && !locked);

    const canUndo = Boolean(!locked && ((st.history && st.history.length) || typeof onUndo === 'function'));
    const utilsHtml = `
      <div class="cr-util-group">
        <button class="cr-util-btn" data-cr-act="undo" type="button" ${canUndo ? '' : 'disabled'}>撤销</button>
        <button class="cr-util-btn" data-cr-act="reset" type="button" ${locked ? 'disabled' : ''}>重画</button>
      </div>
    `;

    hostEl.innerHTML = `
      <div class="cr-shell ${minimalLayout ? 'is-minimal' : ''}">
        ${showTopBar ? `
          <div class="cr-toolbar ${putUtilsBottom ? 'is-tools-only' : ''}">
            ${showTopToolBtns ? `
              <div class="cr-tool-group ${putUtilsBottom && tools.length > 1 ? 'is-full' : ''}">
                ${hasRuler ? `<button class="cr-tool-btn ${st.tool === 'ruler' ? 'is-active' : ''} ${rulerBreathe ? 'is-breathe' : ''}" data-cr-tool="ruler" type="button" ${locked ? 'disabled' : ''}>${ICON_STRAIGHTEDGE_SVG}<span>${rulerLabel}</span></button>` : ''}
                ${hasCompass ? `<button class="cr-tool-btn ${st.tool === 'compass' ? 'is-active' : ''} ${compassBreathe ? 'is-breathe' : ''}" data-cr-tool="compass" type="button" ${locked ? 'disabled' : ''}>${ICON_DRAFTING_COMPASS_SVG}<span>${compassLabel}</span></button>` : ''}
              </div>
            ` : ''}
            ${putUtilsBottom ? '' : utilsHtml}
          </div>
        ` : ''}

        ${showStandardSubbar ? `
          <div class="cr-subbar">
            <button class="cr-mode-btn ${st.compassMode === 'measure' ? 'is-active' : ''}" data-cr-mode="measure" type="button">
              ${st.radius ? '✓ 已取长度（重取）' : '① 取长度'}
            </button>
            <button class="cr-mode-btn ${st.compassMode === 'draw' ? 'is-active' : ''}" data-cr-mode="draw" type="button" ${st.radius ? '' : 'disabled'}>
              ② 画弧 / 比较
            </button>
            ${allowTransfer ? `
              <button class="cr-mode-btn ${st.compassMode === 'transfer' ? 'is-active' : ''}" data-cr-mode="transfer" type="button" ${st.radius ? '' : 'disabled'}>
                ③ 截取
              </button>
            ` : ''}
          </div>
        ` : ''}

        ${showStatusBar ? `<div class="cr-status ${st.notice ? 'is-warn' : ''}">${getStatusInstruction()}</div>` : ''}
        ${topOverlayHtml}

        <div class="${minimalLayout ? `cr-canvas-plain ${freeCanvas && st.tool === 'ruler' ? 'has-scroll-rails' : ''}` : 'cr-canvas-frame'}">
          ${canvasOverlayHtml}
          ${showFreeCornerStepper ? `
            <div class="cr-corner-stepper" role="group" aria-label="调节圆规开口大小">
              <button class="cr-stepper-btn" data-cr-rstep="-8" type="button" aria-label="减小开口" ${(st.radius || 42) <= 16 ? 'disabled' : ''}>−</button>
              <span class="cr-stepper-lbl">开口</span>
              <button class="cr-stepper-btn" data-cr-rstep="8" type="button" aria-label="加大开口" ${(st.radius || 42) >= 88 ? 'disabled' : ''}>+</button>
            </div>
          ` : ''}
          <svg class="cr-svg ${freeCanvas && st.tool === 'ruler' && !locked ? 'is-free-ruler' : ''}" viewBox="0 0 ${width} ${height}" role="img" aria-label="尺规作图画布">
            ${renderFreeGridSVG()}
            ${extraSvgBefore}
            ${baselinesHtml}
            ${staticSegsHtml}
            ${staticArcsHtml}
            ${transfersHtml}
            ${straightedgeVisualHtml}
            ${drawnSegsHtml}
            ${drawnArcsHtml}
            ${hitsHtml}
            ${freeRulerMarkerHtml}
            ${ptsHtml}
            ${isNowComplete ? '' : renderCompassVisualSVG()}
            ${extraSvgAfter}
          </svg>
        </div>

        ${showStepRow ? `
          <div class="cr-step-row">
            <button class="cr-step-btn" data-cr-step="-30" type="button">↶ 逆时针转 30°</button>
            <button class="cr-step-btn" data-cr-step="30" type="button">↷ 顺时针转 30°</button>
          </div>
        ` : ''}

        ${showCutBtn ? `
          <div class="cr-step-row">
            <button class="cr-cut-btn ${st.transferTarget ? 'is-ready' : ''}" data-cr-cut="1" type="button" ${st.transferTarget ? '' : 'disabled'}>
              ${st.transferTarget ? '✓ 截取这一段（留弧标点）' : '先点击目标射线上的起点'}
            </button>
          </div>
        ` : ''}

        ${putUtilsBottom && !hideToolbar ? `<div class="cr-bottom-bar">${utilsHtml}</div>` : ''}
      </div>
    `;

    bindEvents(allPts, realHits, isNowComplete);
  }

  function bindEvents(allPts, realHits, isNowComplete) {
    if (locked) return;

    hostEl.querySelectorAll('[data-cr-tool]').forEach((b) => {
      b.addEventListener('click', () => {
        st.tool = b.dataset.crTool;
        st.measureFirst = null;
        st.rulerFirst = null;
        st.transferTarget = null;
        st.notice = '';
        draw();
        onStateChange();
      });
    });

    hostEl.querySelectorAll('[data-cr-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        st.compassMode = b.dataset.crMode;
        st.measureFirst = null;
        st.transferTarget = null;
        st.notice = '';
        draw();
        onStateChange();
      });
    });

    hostEl.querySelectorAll('[data-cr-rstep]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const delta = Number(b.dataset.crRstep);
        const cur = Number(st.radius || 42);
        st.radius = Math.max(16, Math.min(88, cur + delta));
        st.notice = '';
        draw();
        onStateChange();
      });
    });

    hostEl.querySelector('[data-cr-act="undo"]')?.addEventListener('click', () => {
      if (undoCR(st)) {
        if (presetCompass) {
          st.radius = presetCompass.r;
          st.centerPt = { id: presetCompass.centerId || 'O', x: presetCompass.cx, y: presetCompass.cy };
        }
        draw();
        onStateChange();
      } else if (typeof onUndo === 'function') {
        onUndo();
      }
    });

    hostEl.querySelector('[data-cr-act="reset"]')?.addEventListener('click', () => {
      resetCR(st, tools[0]);
      if (typeof onReset === 'function') {
        onReset(st);
      } else if (presetCompass) {
        st.compassMode = 'draw';
        st.radius = presetCompass.r;
        st.centerPt = { id: presetCompass.centerId || 'O', x: presetCompass.cx, y: presetCompass.cy };
        st.pencilDeg = presetCompass.startDeg ?? 20;
      } else if (freeCanvas) {
        st.compassMode = 'draw';
        st.radius = 42;
        st.centerPt = { id: 'fc_center', x: Math.round(width / 2), y: Math.round(height / 2) };
        st.pencilDeg = 20;
      }
      draw();
      onStateChange();
    });

    hostEl.querySelectorAll('[data-cr-step]').forEach((b) => {
      b.addEventListener('click', () => stepRotateCompass(Number(b.dataset.crStep)));
    });

    hostEl.querySelector('[data-cr-cut]')?.addEventListener('click', doTransferCut);

    // Click selectable reference edge to lock compass opening cleanly
    hostEl.querySelectorAll('[data-cr-edge]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (st.tool !== 'compass') st.tool = 'compass';
        const seg = staticSegments.find((s) => s.id === el.dataset.crEdge);
        if (!seg) return;
        st.radius = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
        st.radiusSource = { edgeId: seg.id, color: seg.color, dashed: seg.dashed };
        st.measureFirst = null;
        st.notice = '';
        st.compassMode = allowTransfer ? 'transfer' : 'draw';
        draw();
        onStateChange();
      });
    });

    // Click discovered real intersection to mark it permanently
    hostEl.querySelectorAll('[data-cr-hit]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const hit = realHits[Number(el.dataset.crHit)];
        if (!hit) return;
        pushUndo(st);
        st.notice = '';
        const newId = `hit_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
        st.markedPoints.push({
          id: newId,
          x: hit.x,
          y: hit.y,
          baselineId: hit.baselineId || null,
          isIntersection: true
        });
        draw();
        onStateChange();
      });
    });

    // Click any visible endpoint
    hostEl.querySelectorAll('[data-cr-pt]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const pt = allPts.find((p) => p.id === el.dataset.crPt);
        if (!pt) return;
        st.notice = '';

        // 1. STRAIGHTEDGE MODE
        if (st.tool === 'ruler') {
          if (!st.rulerFirst) {
            st.rulerFirst = pt.id;
            draw();
            onStateChange();
            return;
          }
          if (st.rulerFirst === pt.id) {
            st.rulerFirst = null;
            draw();
            onStateChange();
            return;
          }
          const p1 = allPts.find((p) => p.id === st.rulerFirst);
          if (p1) {
            pushUndo(st);
            st.segments.push({
              id: `seg_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              x1: p1.x,
              y1: p1.y,
              x2: pt.x,
              y2: pt.y,
              p1Id: p1.id,
              p2Id: pt.id,
              infinite: rulerMode === 'infinite'
            });
          }
          st.rulerFirst = null;
          draw();
          onStateChange();
          return;
        }

        // If presetCompass locks center, ignore clicks on points to prevent accidental new circles!
        if (presetCompass && presetCompass.lockCenter !== false) {
          return;
        }

        // 2. COMPASS MEASURE MODE
        if (st.compassMode === 'measure') {
          if (!st.measureFirst) {
            st.measureFirst = pt.id;
            draw();
            onStateChange();
            return;
          }
          if (st.measureFirst === pt.id) {
            st.measureFirst = null;
            draw();
            onStateChange();
            return;
          }
          const p1 = allPts.find((p) => p.id === st.measureFirst);
          if (p1) {
            const r = Math.hypot(pt.x - p1.x, pt.y - p1.y);
            if (r >= 4) {
              st.radius = r;
              const matched = staticSegments.find((s) =>
                (Math.hypot(s.x1 - p1.x, s.y1 - p1.y) < 3 && Math.hypot(s.x2 - pt.x, s.y2 - pt.y) < 3)
                || (Math.hypot(s.x2 - p1.x, s.y2 - p1.y) < 3 && Math.hypot(s.x1 - pt.x, s.y1 - pt.y) < 3)
              );
              st.radiusSource = { p1Id: p1.id, p2Id: pt.id, edgeId: matched?.id || null, color: matched?.color, dashed: matched?.dashed };
              st.compassMode = allowTransfer ? 'transfer' : 'draw';
            }
          }
          st.measureFirst = null;
          draw();
          onStateChange();
          return;
        }

        // 3. COMPASS TRANSFER MODE
        if (st.compassMode === 'transfer') {
          let bId = pt.baselineId;
          if (!bId) {
            const onB = baselines.find((b) => {
              const dx = b.x2 - b.x1;
              const dy = b.y2 - b.y1;
              const len = Math.hypot(dx, dy) || 1;
              const perp = Math.abs(dy * pt.x - dx * pt.y + b.x2 * b.y1 - b.y2 * b.x1) / len;
              return perp <= 3.5;
            });
            if (onB) bId = onB.id;
          }
          if (bId) {
            st.transferTarget = { id: pt.id, baselineId: bId, x: pt.x, y: pt.y };
          } else {
            st.notice = '请点击目标射线上的起点（或已标出的分点）';
          }
          draw();
          onStateChange();
          return;
        }

        // 4. COMPASS DRAW MODE (plant fixed needle at clicked point)
        if (st.compassMode === 'draw') {
          st.centerPt = { id: pt.id, x: pt.x, y: pt.y };
          st.pencilDeg = 20;
          if (st.radius) {
            st.comparisons = st.comparisons || [];
            st.comparisons.push({
              r: Number(st.radius.toFixed(2)),
              centerId: pt.id,
              cx: pt.x,
              cy: pt.y,
              source: st.radiusSource || null
            });
          }
          draw();
          onStateChange();
        }
      });
    });

    const svgEl = hostEl.querySelector('.cr-svg');
    let suppressNextClick = false;

    // Helper: client event -> SVG coordinate + magnetic snap to points (or freeCanvas grid/centers)
    const clientToSvg = (ev) => {
      const rect = svgEl.getBoundingClientRect();
      return {
        x: ((ev.clientX - rect.left) / rect.width) * width,
        y: ((ev.clientY - rect.top) / rect.height) * height
      };
    };

    const snapRulerPoint = (sx, sy) => {
      if (freeCanvas) return snapFreePoint(sx, sy);
      let best = null;
      let bestD = 28;
      for (const p of allPts) {
        const d = Math.hypot(p.x - sx, p.y - sy);
        if (d < bestD) { bestD = d; best = { x: p.x, y: p.y, id: p.id }; }
      }
      if (best) return best;
      return {
        x: Math.max(6, Math.min(width - 6, Number(sx.toFixed(1)))),
        y: Math.max(6, Math.min(height - 6, Number(sy.toFixed(1)))),
        id: null
      };
    };

    // Real-time finger-drag straightedge drawing
    // - On fixed-point canvases: only begins when touching a point target (leaving blank canvas 100% scrollable!)
    // - On freeCanvas: drags smoothly anywhere inside the dot grid
    if (svgEl && st.tool === 'ruler') {
      let rDragging = false;
      let rMoved = false;
      let rStartClient = null;
      let rStartPt = null;
      let rCurPt = null;

      svgEl.addEventListener('pointerdown', (e) => {
        if (e.target.closest('[data-cr-hit]')) return;
        const raw = clientToSvg(e);
        const snapped = snapRulerPoint(raw.x, raw.y);
        // On fixed-point tasks, ignore touches on empty background so vertical page scrolling stays 100% native!
        if (!freeCanvas && !e.target.closest('[data-cr-pt]') && !snapped.id) return;
        rDragging = true;
        rMoved = false;
        rStartClient = { x: e.clientX, y: e.clientY };
        rStartPt = snapped;
        rCurPt = rStartPt;
        try { svgEl.setPointerCapture(e.pointerId); } catch {}
      });

      svgEl.addEventListener('touchmove', (e) => {
        if (rDragging) e.preventDefault();
      }, { passive: false });

      svgEl.addEventListener('pointermove', (e) => {
        if (!rDragging || !rStartPt) return;
        const movePx = Math.hypot(e.clientX - rStartClient.x, e.clientY - rStartClient.y);
        if (!rMoved && movePx < 8) return;
        e.preventDefault();
        rMoved = true;
        suppressNextClick = true;
        const raw = clientToSvg(e);
        rCurPt = snapRulerPoint(raw.x, raw.y);

        let liveGroup = svgEl.querySelector('[data-cr-live-ruler]');
        if (!liveGroup) {
          liveGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          liveGroup.setAttribute('data-cr-live-ruler', '1');
          liveGroup.setAttribute('pointer-events', 'none');
          svgEl.appendChild(liveGroup);
        }
        let lx1 = rStartPt.x, ly1 = rStartPt.y, lx2 = rCurPt.x, ly2 = rCurPt.y;
        if (rulerMode === 'infinite' && Math.hypot(lx2 - lx1, ly2 - ly1) >= 10) {
          const clipped = clipLineToBox({ x: lx1, y: ly1 }, { x: lx2, y: ly2 }, width, height);
          if (clipped) { lx1 = clipped[0].x; ly1 = clipped[0].y; lx2 = clipped[1].x; ly2 = clipped[1].y; }
        }
        const barHtml = showStraightedgeBar && Math.hypot(rCurPt.x - rStartPt.x, rCurPt.y - rStartPt.y) >= 14
          ? buildStraightedgeBarSVG(rStartPt.x, rStartPt.y, rCurPt.x, rCurPt.y, {
              width,
              height,
              infinite: rulerMode === 'infinite'
            })
          : '';
        liveGroup.innerHTML = `
          ${barHtml}
          <line x1="${lx1.toFixed(1)}" y1="${ly1.toFixed(1)}" x2="${lx2.toFixed(1)}" y2="${ly2.toFixed(1)}" stroke="#1F568F" stroke-width="${rulerMode === 'infinite' ? 2.4 : 2.6}" stroke-linecap="round"/>
          <circle cx="${rStartPt.x.toFixed(1)}" cy="${rStartPt.y.toFixed(1)}" r="6" fill="rgba(45,116,196,0.22)" stroke="#2D74C4" stroke-width="1.4"/>
          <circle cx="${rCurPt.x.toFixed(1)}" cy="${rCurPt.y.toFixed(1)}" r="6" fill="rgba(45,116,196,0.22)" stroke="#2D74C4" stroke-width="1.4"/>
        `;
      });

      const endRulerDrag = (e) => {
        if (!rDragging) return;
        rDragging = false;
        try { svgEl.releasePointerCapture(e.pointerId); } catch {}
        if (rMoved && rStartPt && rCurPt && Math.hypot(rCurPt.x - rStartPt.x, rCurPt.y - rStartPt.y) >= 14) {
          pushUndo(st);
          st.segments.push({
            id: `seg_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            x1: rStartPt.x,
            y1: rStartPt.y,
            x2: rCurPt.x,
            y2: rCurPt.y,
            p1Id: rStartPt.id || null,
            p2Id: rCurPt.id || null,
            infinite: rulerMode === 'infinite'
          });
          st.rulerFirst = null;
          draw();
          onStateChange();
        } else if (rMoved) {
          draw();
        }
      };
      svgEl.addEventListener('pointerup', endRulerDrag);
      svgEl.addEventListener('pointercancel', endRulerDrag);
    }

    // FreeCanvas click interaction (move needle in compass mode, or tap-2-points fallback in ruler mode)
    if (freeCanvas && svgEl) {
      svgEl.addEventListener('click', (e) => {
        if (suppressNextClick) {
          suppressNextClick = false;
          return;
        }
        if (e.target.closest('[data-cr-drag]')) return;
        const raw = clientToSvg(e);
        const pt = snapFreePoint(raw.x, raw.y);
        st.notice = '';

        if (st.tool === 'ruler') {
          if (!st.rulerFirst || typeof st.rulerFirst !== 'object') {
            st.rulerFirst = pt;
            draw();
            onStateChange();
            return;
          }
          if (Math.hypot(st.rulerFirst.x - pt.x, st.rulerFirst.y - pt.y) < 8) {
            st.rulerFirst = null;
            draw();
            onStateChange();
            return;
          }
          pushUndo(st);
          st.segments.push({
            id: `seg_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            x1: st.rulerFirst.x,
            y1: st.rulerFirst.y,
            x2: pt.x,
            y2: pt.y,
            infinite: false
          });
          st.rulerFirst = null;
          draw();
          onStateChange();
          return;
        }

        if (st.tool === 'compass') {
          st.centerPt = { id: `fc_${Date.now()}`, x: pt.x, y: pt.y };
          st.pencilDeg = 20;
          draw();
          onStateChange();
        }
      });
    }

    // Pointer drag on compass pencil handle for smooth continuous arc drawing!
    const dragHandle = hostEl.querySelector('[data-cr-drag]');
    if (svgEl && dragHandle && !disableCompassDrag && st.centerPt && st.radius && !isNowComplete) {
      let dragging = false;
      let lastDeg = st.pencilDeg ?? 20;
      let activeArc = null;

      const ptToSvgDeg = (ev) => {
        const rect = svgEl.getBoundingClientRect();
        const sx = ((ev.clientX - rect.left) / rect.width) * width;
        const sy = ((ev.clientY - rect.top) / rect.height) * height;
        return normDeg((Math.atan2(sy - st.centerPt.y, sx - st.centerPt.x) * 180) / Math.PI);
      };

      const startDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dragging = true;
        pushUndo(st);
        lastDeg = ptToSvgDeg(e);
        st.pencilDeg = lastDeg;
        activeArc = (st.arcs || []).find(
          (a) => !a.isTick && Math.hypot(a.cx - st.centerPt.x, a.cy - st.centerPt.y) < 1.5 && Math.abs(a.r - st.radius) < 1.5
        );
        if (!activeArc) {
          activeArc = {
            id: `arc_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            cx: st.centerPt.x,
            cy: st.centerPt.y,
            r: st.radius,
            intervals: [],
            sourceEdgeId: st.radiusSource?.edgeId || null,
            color: presetCompass?.arcColor || '#C88D2A'
          };
          st.arcs.push(activeArc);
        }
        try { svgEl.setPointerCapture(e.pointerId); } catch {}
      };

      dragHandle.addEventListener('pointerdown', startDrag);

      svgEl.addEventListener('touchmove', (e) => {
        if (dragging) e.preventDefault();
      }, { passive: false });

      svgEl.addEventListener('pointermove', (e) => {
        if (!dragging || !activeArc) return;
        e.preventDefault();
        suppressNextClick = true;
        const curDeg = ptToSvgDeg(e);
        addAngleSweep(activeArc, lastDeg, curDeg);
        lastDeg = curDeg;
        st.pencilDeg = curDeg;

        // Live rigid-body update of the entire realistic 2D compass SVG
        const liveWrap = svgEl.querySelector('.cr-compass-live');
        if (liveWrap) {
          const rad = (curDeg * Math.PI) / 180;
          const px = st.centerPt.x + st.radius * Math.cos(rad);
          const py = st.centerPt.y + st.radius * Math.sin(rad);
          liveWrap.innerHTML = buildRealisticCompassInnerSVG(st.centerPt.x, st.centerPt.y, px, py, {
            showGuideCircle: presetCompass ? (presetCompass.showGuideCircle !== false) : !freeCanvas,
            showRotateHint: false,
            showRadiusDash: Boolean(presetCompass?.showRadiusDash),
            labelParts: presetCompass ? (presetCompass.labelParts !== false) : !freeCanvas,
            r: st.radius,
            width,
            height
          });
        }

        // Live render active arc preview
        let preview = svgEl.querySelector('[data-cr-live-arc]');
        if (!preview) {
          preview = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          preview.setAttribute('data-cr-live-arc', '1');
          preview.setAttribute('fill', 'none');
          preview.setAttribute('stroke', activeArc.color || '#C88D2A');
          preview.setAttribute('stroke-width', '2.5');
          preview.setAttribute('stroke-linecap', 'round');
          const compassLive = svgEl.querySelector('.cr-compass-live');
          if (compassLive) svgEl.insertBefore(preview, compassLive);
          else svgEl.appendChild(preview);
        }
        const dStr = mergeIntervals(activeArc.intervals)
          .map(([sD, eD]) => svgArcPath(activeArc.cx, activeArc.cy, activeArc.r, sD, eD))
          .join(' ');
        preview.setAttribute('d', dStr);

        // If presetCompass just completed a full circle / target span during drag, snap cleanly & hide compass!
        if (presetCompass && presetCompass.hideOnComplete !== false) {
          const doneNow = typeof presetCompass.isCompleted === 'function'
            ? presetCompass.isCompleted(st)
            : hasFullCircle(st, presetCompass.cx, presetCompass.cy, presetCompass.r, { minCoverageDeg: 346 });
          if (doneNow) {
            snapCloseArcIfReady(activeArc);
            dragging = false;
            try { svgEl.releasePointerCapture(e.pointerId); } catch {}
            draw();
            onStateChange();
          }
        }
      });

      const endDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        snapCloseArcIfReady(activeArc);
        try { svgEl.releasePointerCapture(e.pointerId); } catch {}
        draw();
        onStateChange();
      };
      svgEl.addEventListener('pointerup', endDrag);
      svgEl.addEventListener('pointercancel', endDrag);
    }
  }

  draw();
}
