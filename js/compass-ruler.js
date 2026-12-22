// Reusable Unmarked Straightedge & Compass Interactive Engine for Unit 4 《尺规作图》
// Strictly enforces compass-and-straightedge geometry rules:
// - Straightedge has ZERO ticks/cm; draws real segments or full-canvas infinite lines through 2 chosen points.
// - Compass captures Euclidean distance between 2 real points (or a selectable source edge), preserves exact
//   opening across translations/rotations, sweeps real arcs by dragging or +/-30° step buttons, and detects
//   ONLY real mathematical intersections actually covered by drawn arcs.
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
  // Shortest angular delta between consecutive pointer samples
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

export function createEmptyCRState(defaultTool = 'compass') {
  return {
    tool: defaultTool,          // 'ruler' | 'compass'
    compassMode: 'measure',     // 'measure' | 'draw' | 'transfer'
    radius: null,               // locked Euclidean radius (null until measured)
    radiusSource: null,         // { edgeId?, p1Id?, p2Id?, label? }
    measureFirst: null,         // point id when picking 2 points to set radius
    rulerFirst: null,           // point id when picking 2 points for straightedge
    centerPt: null,             // { id, x, y } planted needle center
    pencilDeg: -35,             // current visual pencil angle
    transferTarget: null,       // { baselineId, x, y } chosen start on a baseline for 截取
    arcs: [],                   // [{ id, cx, cy, r, intervals: [[s,e],...], sourceEdgeId?, color? }]
    segments: [],               // [{ id, x1, y1, x2, y2, infinite?, p1Id?, p2Id?, color? }]
    markedPoints: [],           // [{ id, x, y, label?, baselineId?, sourceEdgeId?, len?, tree? }]
    transfers: [],              // [{ baselineId, sourceEdgeId, x1, y1, x2, y2, len, color?, dashed? }]
    comparisons: [],            // [{ r, targetP1, targetP2, centerId }]
    notice: '',                 // transient warning (e.g. "这次落点超出了路端，不能种在这里")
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
   config:
   - width: 320, height: number
   - tools: ['ruler', 'compass']
   - allowTransfer: boolean (streamlined 截取 mode on baselines/rays)
   - rulerMode: 'segment' | 'infinite' (default 'segment')
   - locked: boolean
   - points: [{ id, x, y, label?, labelDx?, labelDy?, style?: 'main'|'guide'|'target'|'hidden', icon?, selectable? }]
   - staticSegments: [{ id?, x1, y1, x2, y2, color?, width?, dashed?, label?, selectableEdge?, edgeLen? }]
   - staticArcs: [{ cx, cy, r, startDeg, endDeg, color?, dashed? }]
   - baselines: [{ id, x1, y1, x2, y2, maxDist?, label?, startId?, color?, dashed?, isTreeRoad?: boolean }]
   - extraSvgBefore / extraSvgAfter: string (custom scene art like subtle chameleon silhouette or robot arm)
   - hideStepBtns: boolean (default false when compass draw is available)
   - showIntersectionTargets: boolean (default true)
   - onStateChange: () => void
   - state: CRState object stored inside lesson local state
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
    showIntersectionTargets = true,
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
    if (!showIntersectionTargets) return [];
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

    // 1. Arc × Line/Ray intersections (ONLY where arc actually swept across that angle!)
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

    // 2. Arc × Arc intersections (ONLY where BOTH arcs actually swept across that point!)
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
    if (locked) return '已完成作图';
    if (st.tool === 'ruler') {
      return st.rulerFirst
        ? '无刻度直尺：再点第二个点完成画线'
        : (rulerMode === 'infinite' ? '无刻度直尺：依次点两个点画直线' : '无刻度直尺：依次点两个端点连成线段');
    }
    if (st.compassMode === 'measure') {
      if (allowTransfer && staticSegments.some((s) => s.selectableEdge)) {
        return st.measureFirst
          ? '圆规取长度：再点另一个端点确定开口'
          : (st.radius ? '开口已锁定：可切换「画弧 / 截取」，或重选一条边' : '圆规取长度：点击一条参考边（或点两个端点）');
      }
      return st.measureFirst
        ? '圆规取长度：再点另一个端点锁定开口'
        : (st.radius ? '开口已锁定：点下方「画弧」并放针尖，或重取长度' : '圆规取长度：依次点击参考线段的两个端点');
    }
    if (st.compassMode === 'transfer') {
      if (!st.radius) return '请先在「取长度」中选择一条参考边';
      return st.transferTarget
        ? '已选起点：点击下方「截取」在射线上留弧标点'
        : '圆规截取：点击目标射线上的当前起点，再点「截取」';
    }
    // draw mode
    if (!st.radius) return '请先点「取长度」确定圆规开口';
    return st.centerPt
      ? '针尖已固定：按住拖动笔尖画弧，或点下方 30° 按钮转动'
      : '圆规画弧：点击画布上的一个点放置针尖';
  }

  // Perform a single-step 截取 transfer on the selected baseline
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
    // Clear transferTarget so child explicitly picks next start point (per spec: never auto-chain!)
    st.transferTarget = null;
    draw();
    onStateChange();
  }

  // Rotate compass by +/- deltaDeg (accessibility step button for small phones)
  function stepRotateCompass(deltaDeg) {
    if (locked || !st.radius || !st.centerPt) return;
    pushUndo(st);
    st.notice = '';
    const prevDeg = st.pencilDeg ?? -35;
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
        sourceEdgeId: st.radiusSource?.edgeId || null
      };
      st.arcs.push(arc);
    }
    addAngleSweep(arc, prevDeg, nextDeg);
    st.pencilDeg = normDeg(nextDeg);
    draw();
    onStateChange();
  }

  function renderCompassVisualSVG() {
    if (locked || st.tool !== 'compass' || !st.radius || !st.centerPt) return '';
    if (st.compassMode !== 'draw') return '';
    const cx = st.centerPt.x;
    const cy = st.centerPt.y;
    const r = st.radius;
    const rad = ((st.pencilDeg ?? -35) * Math.PI) / 180;
    const px = cx + r * Math.cos(rad);
    const py = cy + r * Math.sin(rad);
    // Compute compass hinge slightly above midpoint of needle & pencil
    const mx = (cx + px) / 2;
    const my = (cy + py) / 2;
    const lift = Math.max(32, Math.min(54, r * 0.65));
    const hx = mx;
    const hy = Math.max(10, my - lift);
    return `
      <g class="cr-compass-rig" pointer-events="none">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(200,141,42,0.22)" stroke-width="1" stroke-dasharray="3 3"/>
        <line x1="${hx.toFixed(1)}" y1="${hy.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#4B5B70" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="${hx.toFixed(1)}" y1="${hy.toFixed(1)}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="#B88224" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="4.5" fill="#D5A142" stroke="#182A44" stroke-width="1.4"/>
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.5" fill="#334155" stroke="#FFFFFF" stroke-width="1.2"/>
        <text x="${(cx - 12).toFixed(1)}" y="${(cy + 14).toFixed(1)}" font-size="9" font-weight="800" fill="#334155">针尖</text>
      </g>
      <g class="cr-pencil-handle" data-cr-drag="1" style="cursor:grab;">
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="15" fill="rgba(214,154,48,0.18)" stroke="#C88D2A" stroke-width="1.5" stroke-dasharray="3 2"/>
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.5" fill="#C88D2A" stroke="#FFF8E4" stroke-width="1.8"/>
        <text x="${(px + 9).toFixed(1)}" y="${(py - 8).toFixed(1)}" font-size="9.5" font-weight="800" fill="#9A6212" pointer-events="none">笔尖</text>
      </g>
    `;
  }

  function draw() {
    const allPts = getAllVisiblePoints();
    const realHits = computeRealIntersections();
    const hasRuler = tools.includes('ruler');
    const hasCompass = tools.includes('compass');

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

    // Static reference arcs (e.g. broken arc repair or angle proof)
    const staticArcsHtml = staticArcs.map((a) => `
      <path d="${svgArcPath(a.cx, a.cy, a.r, a.startDeg, a.endDeg)}" fill="none" stroke="${a.color || '#1D3557'}" stroke-width="${a.width || 2.2}" ${a.dashed ? `stroke-dasharray="${a.dashed}"` : ''} stroke-linecap="round"/>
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

    // Student-drawn transfers (colored segments along baselines)
    const transfersHtml = (st.transfers || []).map((tr) => `
      <line x1="${tr.x1}" y1="${tr.y1}" x2="${tr.x2}" y2="${tr.y2}" stroke="${tr.color || '#2C6AA0'}" stroke-width="3.2" ${tr.dashed ? 'stroke-dasharray="6 3"' : ''} stroke-linecap="round"/>
    `).join('');

    // Student-drawn segments / infinite lines
    const drawnSegsHtml = (st.segments || []).map((s) => {
      let x1 = s.x1, y1 = s.y1, x2 = s.x2, y2 = s.y2;
      if (s.infinite) {
        const clipped = clipLineToBox({ x: x1, y: y1 }, { x: x2, y: y2 }, width, height);
        if (clipped) { x1 = clipped[0].x; y1 = clipped[0].y; x2 = clipped[1].x; y2 = clipped[1].y; }
      }
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${s.color || '#1D4E89'}" stroke-width="${s.infinite ? 2.1 : 2.6}" stroke-linecap="round"/>`;
    }).join('');

    // Student-drawn arcs
    const drawnArcsHtml = (st.arcs || []).map((a) => {
      const merged = mergeIntervals(a.intervals);
      return merged.map(([sDeg, eDeg]) => `
        <path d="${svgArcPath(a.cx, a.cy, a.r, sDeg, eDeg)}" fill="none" stroke="${a.color || '#C88D2A'}" stroke-width="${a.isTick ? 1.8 : 2.2}" stroke-linecap="round"/>
      `).join('');
    }).join('');

    // Real discovered intersection targets (tappable ONLY after actual arc sweep!)
    const hitsHtml = locked ? '' : realHits.map((h, idx) => `
      <g data-cr-hit="${idx}" style="cursor:pointer;">
        <circle cx="${h.x}" cy="${h.y}" r="12" fill="rgba(214,69,53,0.12)" stroke="#D64535" stroke-width="1.3" stroke-dasharray="2.5 2"/>
        <circle cx="${h.x}" cy="${h.y}" r="3.4" fill="#D64535" stroke="#FFFFFF" stroke-width="1.2"/>
      </g>
    `).join('');

    // Visible endpoints (static + marked)
    const ptsHtml = allPts.map((p) => {
      const isSelected =
        st.rulerFirst === p.id
        || st.measureFirst === p.id
        || (st.centerPt && st.centerPt.id === p.id)
        || (st.transferTarget && st.transferTarget.id === p.id);
      const fill = isSelected ? '#C88D2A' : (p.isMarked ? '#2C6AA0' : (p.fill || '#173257'));
      const rDot = p.isMarked ? 4.4 : (p.r || 4.2);
      const lx = p.x + (p.labelDx ?? 0);
      const ly = p.y + (p.labelDy ?? -10);
      return `
        <g data-cr-pt="${p.id}" style="cursor:${locked ? 'default' : 'pointer'};">
          ${p.tree ? `<g transform="translate(${p.x - 9},${p.y - 24})"><g class="cr-tree-grow" style="transform-box:fill-box;transform-origin:center bottom;"><circle cx="9" cy="8" r="7" fill="#3B9B64"/><rect x="7.5" y="13" width="3" height="9" rx="1" fill="#8B5A2B"/></g></g>` : ''}
          <circle cx="${p.x}" cy="${p.y}" r="14" fill="transparent"/>
          ${isSelected ? `<circle cx="${p.x}" cy="${p.y}" r="8.5" fill="rgba(200,141,42,0.22)" stroke="#C88D2A" stroke-width="1.5"/>` : ''}
          <circle cx="${p.x}" cy="${p.y}" r="${rDot}" fill="${fill}" stroke="#FFFFFF" stroke-width="1.6"/>
          ${p.label ? `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${p.labelColor || '#172B46'}" pointer-events="none">${p.label}</text>` : ''}
        </g>
      `;
    }).join('');

    const showStepRow = !locked && hasCompass && st.tool === 'compass' && st.compassMode === 'draw' && st.radius && st.centerPt;
    const showCutBtn = !locked && allowTransfer && st.tool === 'compass' && st.compassMode === 'transfer';

    hostEl.innerHTML = `
      <div class="cr-shell">
        <div class="cr-toolbar">
          <div class="cr-tool-group">
            ${hasRuler ? `<button class="cr-tool-btn ${st.tool === 'ruler' ? 'is-active' : ''}" data-cr-tool="ruler" type="button" ${locked ? 'disabled' : ''}>📏 无刻度直尺</button>` : ''}
            ${hasCompass ? `<button class="cr-tool-btn ${st.tool === 'compass' ? 'is-active' : ''}" data-cr-tool="compass" type="button" ${locked ? 'disabled' : ''}>🧭 圆规</button>` : ''}
          </div>
          <div class="cr-util-group">
            <button class="cr-util-btn" data-cr-act="undo" type="button" ${locked || !(st.history && st.history.length) ? 'disabled' : ''}>撤销</button>
            <button class="cr-util-btn" data-cr-act="reset" type="button" ${locked ? 'disabled' : ''}>重做本题</button>
          </div>
        </div>

        ${hasCompass && st.tool === 'compass' && !locked ? `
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

        <div class="cr-status ${st.notice ? 'is-warn' : ''}">${getStatusInstruction()}</div>

        <div class="cr-canvas-frame">
          <svg class="cr-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="尺规作图画布">
            ${extraSvgBefore}
            ${baselinesHtml}
            ${staticSegsHtml}
            ${staticArcsHtml}
            ${transfersHtml}
            ${drawnSegsHtml}
            ${drawnArcsHtml}
            ${hitsHtml}
            ${ptsHtml}
            ${renderCompassVisualSVG()}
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
      </div>
    `;

    bindEvents(allPts, realHits);
  }

  function bindEvents(allPts, realHits) {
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

    hostEl.querySelector('[data-cr-act="undo"]')?.addEventListener('click', () => {
      if (undoCR(st)) {
        draw();
        onStateChange();
      }
    });

    hostEl.querySelector('[data-cr-act="reset"]')?.addEventListener('click', () => {
      resetCR(st, tools[0]);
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

    // Click discovered real intersection to mark it permanently as a usable point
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

        // 2. COMPASS MEASURE MODE (pick 2 endpoints to lock opening)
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
              // Match static edge id if these 2 endpoints belong to one
              const matched = staticSegments.find((s) =>
                (Math.hypot(s.x1 - p1.x, s.y1 - p1.y) < 3 && Math.hypot(s.x2 - pt.x, s.y2 - pt.y) < 3)
                || (Math.hypot(s.x2 - p1.x, s.y2 - p1.y) < 3 && Math.hypot(s.x1 - pt.x, s.y1 - pt.y) < 3)
              );
              st.radiusSource = { p1Id: p1.id, p2Id: pt.id, edgeId: matched?.id || null, color: matched?.color, dashed: matched?.dashed };
              st.compassMode = allowTransfer ? 'transfer' : 'draw';
              // If center was already set on one of these points, keep it convenient
            }
          }
          st.measureFirst = null;
          draw();
          onStateChange();
          return;
        }

        // 3. COMPASS TRANSFER MODE (pick start point on a baseline)
        if (st.compassMode === 'transfer') {
          // Find which baseline this point lies on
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

        // 4. COMPASS DRAW MODE (plant needle at clicked point!)
        if (st.compassMode === 'draw') {
          st.centerPt = { id: pt.id, x: pt.x, y: pt.y };
          st.pencilDeg = -35;
          // Record comparison touch if student plants needle on another point with locked radius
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

    // Pointer drag on compass pencil handle for real continuous arc drawing!
    const svgEl = hostEl.querySelector('.cr-svg');
    const dragHandle = hostEl.querySelector('[data-cr-drag]');
    if (svgEl && dragHandle && st.centerPt && st.radius) {
      let dragging = false;
      let lastDeg = st.pencilDeg ?? -35;
      let activeArc = null;

      const ptToSvgDeg = (ev) => {
        const rect = svgEl.getBoundingClientRect();
        const sx = ((ev.clientX - rect.left) / rect.width) * width;
        const sy = ((ev.clientY - rect.top) / rect.height) * height;
        return normDeg((Math.atan2(sy - st.centerPt.y, sx - st.centerPt.x) * 180) / Math.PI);
      };

      dragHandle.addEventListener('pointerdown', (e) => {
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
            sourceEdgeId: st.radiusSource?.edgeId || null
          };
          st.arcs.push(activeArc);
        }
        try { svgEl.setPointerCapture(e.pointerId); } catch {}
      });

      svgEl.addEventListener('pointermove', (e) => {
        if (!dragging || !activeArc) return;
        e.preventDefault();
        const curDeg = ptToSvgDeg(e);
        addAngleSweep(activeArc, lastDeg, curDeg);
        lastDeg = curDeg;
        st.pencilDeg = curDeg;
        // Fast live SVG update without losing pointer capture: update arc paths & compass rig directly
        const liveRig = svgEl.querySelector('.cr-compass-rig');
        const liveHandle = svgEl.querySelector('.cr-pencil-handle');
        if (liveRig && liveHandle) {
          const rad = (curDeg * Math.PI) / 180;
          const px = st.centerPt.x + st.radius * Math.cos(rad);
          const py = st.centerPt.y + st.radius * Math.sin(rad);
          const mx = (st.centerPt.x + px) / 2;
          const my = (st.centerPt.y + py) / 2;
          const lift = Math.max(32, Math.min(54, st.radius * 0.65));
          const hx = mx;
          const hy = Math.max(10, my - lift);
          const lines = liveRig.querySelectorAll('line');
          if (lines[0]) { lines[0].setAttribute('x1', hx.toFixed(1)); lines[0].setAttribute('y1', hy.toFixed(1)); }
          if (lines[1]) {
            lines[1].setAttribute('x1', hx.toFixed(1)); lines[1].setAttribute('y1', hy.toFixed(1));
            lines[1].setAttribute('x2', px.toFixed(1)); lines[1].setAttribute('y2', py.toFixed(1));
          }
          const hinge = liveRig.querySelectorAll('circle')[1];
          if (hinge) { hinge.setAttribute('cx', hx.toFixed(1)); hinge.setAttribute('cy', hy.toFixed(1)); }
          const hCircles = liveHandle.querySelectorAll('circle');
          hCircles.forEach((c) => { c.setAttribute('cx', px.toFixed(1)); c.setAttribute('cy', py.toFixed(1)); });
          const hText = liveHandle.querySelector('text');
          if (hText) { hText.setAttribute('x', (px + 9).toFixed(1)); hText.setAttribute('y', (py - 8).toFixed(1)); }
        }
        // Live render active arc preview
        let preview = svgEl.querySelector('[data-cr-live-arc]');
        if (!preview) {
          preview = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          preview.setAttribute('data-cr-live-arc', '1');
          preview.setAttribute('fill', 'none');
          preview.setAttribute('stroke', '#C88D2A');
          preview.setAttribute('stroke-width', '2.4');
          preview.setAttribute('stroke-linecap', 'round');
          svgEl.insertBefore(preview, svgEl.querySelector('.cr-compass-rig'));
        }
        const dStr = mergeIntervals(activeArc.intervals)
          .map(([sD, eD]) => svgArcPath(activeArc.cx, activeArc.cy, activeArc.r, sD, eD))
          .join(' ');
        preview.setAttribute('d', dStr);
      });

      const endDrag = (e) => {
        if (!dragging) return;
        dragging = false;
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
