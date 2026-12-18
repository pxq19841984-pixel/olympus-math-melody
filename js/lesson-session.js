// Shared Lesson Session Controller (v1)
// Unifies across all 11+ lessons:
// 1. Full interactive state checkpointing & exact-step resume (including in-lesson page refresh)
// 2. Step status chips (已完成 / 待订正 / 未完成 / ★ 选做挑战) with monotonic 'done' preservation
// 3. Prev / Next free navigation without blocking popups on temporary skips
// 4. Two-category completion gate modal (待订正 vs 未完成) with guided sequential remediation
// 5. Two-step confirmation for 「重新从头做」

import { audio } from './audio.js?v=105';
import { keypad } from './keypad.js?v=105';
import {
  loadLessonDraft,
  saveLessonDraft,
  clearLessonDraft,
  setActiveLessonId,
  clearActiveLessonId
} from './storage.js?v=105';

const TRANSIENT_KEY_RE = /^(feedback|activeBlankKey|.*Active$|.*JustAdded$|.*Unfold.*|.*JustMerged$|.*RestoredId$|.*Wobble$|.*Anim.*|.*Timer.*)$/;

function deepCloneJSON(obj) {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch {
    return {};
  }
}

function buildPersistSnapshot(local) {
  const snap = {};
  Object.keys(local).forEach((k) => {
    if (TRANSIENT_KEY_RE.test(k)) return;
    const v = local[k];
    if (typeof v === 'function' || v === undefined) return;
    snap[k] = v;
  });
  return deepCloneJSON(snap);
}

export function createLessonSession({
  lessonId,
  templeId,
  totalSteps,
  optionalSteps = [totalSteps - 1],
  local,
  onRender,
  onVictory,
  onLeave
}) {
  const initialSnapshot = deepCloneJSON(local);
  const optSet = new Set(optionalSteps);
  const requiredIndices = [];
  for (let i = 0; i < totalSteps; i += 1) {
    if (!optSet.has(i)) requiredIndices.push(i);
  }

  let remediationMode = false;

  // Ensure stepStates map exists on local
  if (!local.stepStates || typeof local.stepStates !== 'object') {
    local.stepStates = {};
  }

  // Hydrate saved draft for this lesson (preserving exact step, inputs, interactive objects, stepStates)
  const saved = loadLessonDraft(lessonId);
  if (saved && saved.localSnapshot && typeof saved.localSnapshot === 'object') {
    const snap = deepCloneJSON(saved.localSnapshot);
    Object.keys(snap).forEach((k) => {
      if (k in local || k === 'stepStates') {
        local[k] = snap[k];
      }
    });
    if (typeof saved.step === 'number' && saved.step >= 0 && saved.step < totalSteps) {
      local.step = saved.step;
    }
    if (saved.stepStates && typeof saved.stepStates === 'object') {
      local.stepStates = { ...saved.stepStates };
    }
    local.feedback = null;
    if ('activeBlankKey' in local) local.activeBlankKey = null;
  }

  // Remember this lesson is currently active so direct browser refresh resumes right here!
  setActiveLessonId(lessonId);

  function persist() {
    if (local.step >= totalSteps) return; // Don't re-save draft on victory screen
    saveLessonDraft(lessonId, {
      lessonId,
      templeId,
      step: local.step,
      totalSteps,
      optionalSteps: Array.from(optSet),
      stepStates: deepCloneJSON(local.stepStates || {}),
      localSnapshot: buildPersistSnapshot(local)
    });
  }

  // Save immediately if user switches apps or closes tab mid-interaction
  const onPageHide = () => persist();
  window.addEventListener('pagehide', onPageHide);
  window.addEventListener('beforeunload', onPageHide);

  function destroy() {
    window.removeEventListener('pagehide', onPageHide);
    window.removeEventListener('beforeunload', onPageHide);
  }

  function markStepResult(stepIdx, ok) {
    if (stepIdx < 0 || stepIdx >= totalSteps) return;
    if (!local.stepStates) local.stepStates = {};
    const prev = local.stepStates[stepIdx];
    // Monotonic 'done' rule: re-visiting & re-playing a completed example NEVER erases its completed record!
    if (ok) {
      local.stepStates[stepIdx] = 'done';
    } else if (prev !== 'done') {
      local.stepStates[stepIdx] = 'wrong';
    }
    persist();
  }

  function getPendingRequired() {
    const wrong = [];
    const todo = [];
    requiredIndices.forEach((idx) => {
      const st = local.stepStates?.[idx];
      if (st === 'done') return;
      if (st === 'wrong') wrong.push(idx);
      else todo.push(idx);
    });
    return { wrong, todo, all: [...wrong, ...todo] };
  }

  function getProgressCounts() {
    let doneRequired = 0;
    requiredIndices.forEach((idx) => {
      if (local.stepStates?.[idx] === 'done') doneRequired += 1;
    });
    return { doneRequired, totalRequired: requiredIndices.length };
  }

  function goToStep(targetIdx) {
    if (targetIdx < 0 || targetIdx >= totalSteps) return;
    keypad.close();
    local.feedback = null;
    if ('activeBlankKey' in local) local.activeBlankKey = null;
    local.step = targetIdx;
    persist();
    audio.tap();
    window.scrollTo({ top: 0, behavior: 'instant' });
    onRender();
  }

  function openConfirmRestartModal() {
    audio.tap();
    keypad.close();
    const mr = document.getElementById('modal-root');
    if (!mr) return;
    mr.classList.remove('hidden');
    mr.innerHTML = `
      <div class="modal-card" style="max-width:400px;text-align:center;">
        <h3 style="margin:2px 0 8px;font-size:18px;color:#14253D;">重新从头做本课？</h3>
        <p style="margin:0 0 16px;font-size:13.5px;color:#525B6B;line-height:1.6;">
          当前未完成的答题进度会被清空并回到第 1 题，已完成课程的勋章与奖励不受影响。
        </p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <button class="btn-outline" id="btn-restart-cancel" type="button" style="padding:10px 12px;font-size:14px;">取消</button>
          <button class="btn-primary" id="btn-restart-ok" type="button" style="padding:10px 12px;font-size:14px;background:#B94A39;border-color:#B94A39;">确认重做</button>
        </div>
      </div>
    `;
    const close = () => {
      mr.classList.add('hidden');
      mr.innerHTML = '';
    };
    mr.querySelector('#btn-restart-cancel')?.addEventListener('click', () => {
      audio.tap();
      close();
    });
    mr.querySelector('#btn-restart-ok')?.addEventListener('click', () => {
      audio.tap();
      close();
      clearLessonDraft(lessonId);
      const fresh = deepCloneJSON(initialSnapshot);
      Object.keys(local).forEach((k) => { delete local[k]; });
      Object.assign(local, fresh);
      local.stepStates = {};
      local.step = 0;
      local.feedback = null;
      remediationMode = false;
      persist();
      window.scrollTo({ top: 0, behavior: 'instant' });
      onRender();
    });
    mr.onclick = (e) => {
      if (e.target === mr) close();
    };
  }

  function openIncompleteGateModal(pending) {
    audio.gentleWrong();
    keypad.close();
    const mr = document.getElementById('modal-root');
    if (!mr) return;
    mr.classList.remove('hidden');

    const fmtList = (arr) => arr.map((i) => `第 ${i + 1} 题`).join('、');
    mr.innerHTML = `
      <div class="modal-card duo-gate-modal" style="max-width:420px;">
        <h3 class="duo-gate-title">再完成一点，就能点亮本课啦！</h3>

        <div class="duo-gate-list">
          ${pending.wrong.length > 0 ? `
            <div class="duo-gate-row is-wrong">
              <span class="duo-gate-ico" aria-hidden="true">!</span>
              <span>待订正：<strong>${fmtList(pending.wrong)}</strong></span>
            </div>
          ` : ''}
          ${pending.todo.length > 0 ? `
            <div class="duo-gate-row is-todo">
              <span class="duo-gate-ico is-dashed" aria-hidden="true"></span>
              <span>未完成：<strong>${fmtList(pending.todo)}</strong></span>
            </div>
          ` : ''}
        </div>

        <button class="duo-cta-btn is-ready" id="btn-gate-continue" type="button" style="width:100%;">继续完成</button>
        <button class="duo-gate-later" id="btn-gate-later" type="button">稍后再做</button>
      </div>
    `;
    const close = () => {
      mr.classList.add('hidden');
      mr.innerHTML = '';
    };
    mr.querySelector('#btn-gate-continue')?.addEventListener('click', () => {
      close();
      remediationMode = true;
      goToStep(pending.all[0]);
    });
    mr.querySelector('#btn-gate-later')?.addEventListener('click', () => {
      audio.tap();
      close();
    });
    mr.onclick = (e) => {
      if (e.target === mr) close();
    };
  }

  function attemptFinish() {
    const pending = getPendingRequired();
    if (pending.all.length > 0) {
      openIncompleteGateModal(pending);
      return false;
    }
    // All required steps complete! Clear ONLY this lesson's unfinished draft & active pointer.
    remediationMode = false;
    clearLessonDraft(lessonId);
    clearActiveLessonId();
    destroy();
    if (typeof onVictory === 'function') onVictory();
    return true;
  }

  function advanceNext() {
    keypad.close();
    local.feedback = null;
    if ('activeBlankKey' in local) local.activeBlankKey = null;

    if (remediationMode) {
      const pending = getPendingRequired();
      if (pending.all.length > 0) {
        goToStep(pending.all[0]);
        return;
      }
      remediationMode = false;
      // All required done after remediation! If optional challenge hasn't been tried yet, jump to it or finish!
      const optIdx = totalSteps - 1;
      if (optSet.has(optIdx) && local.stepStates?.[optIdx] !== 'done' && local.step !== optIdx) {
        goToStep(optIdx);
        return;
      }
      attemptFinish();
      return;
    }

    if (local.step < totalSteps - 1) {
      goToStep(local.step + 1);
    } else {
      attemptFinish();
    }
  }

  function leave() {
    persist();
    clearActiveLessonId();
    destroy();
    if (typeof onLeave === 'function') onLeave();
  }

  // Mount the clean 「学习进度 + 题号状态块 + 上一题/下一题」 bar right inside mainEl!
  function mountProgressNav(mainEl) {
    if (!mainEl || local.step >= totalSteps) return;
    // Remove old nav if re-rendering in place
    mainEl.querySelector('.duo-nav-panel')?.remove();

    const { doneRequired, totalRequired } = getProgressCounts();
    const isFirst = local.step <= 0;
    const isLast = local.step >= totalSteps - 1;

    const chipsHtml = [];
    for (let i = 0; i < totalSteps; i += 1) {
      const isOpt = optSet.has(i);
      const st = local.stepStates?.[i] || 'todo';
      const isCur = i === local.step;
      let stateCls = isOpt ? 'is-opt' : 'is-todo';
      if (st === 'done') stateCls = 'is-done';
      else if (st === 'wrong') stateCls = 'is-wrong';
      const label = isOpt ? '★' : String(i + 1);
      const aria = isOpt ? '选做思维挑战' : `第 ${i + 1} 题`;
      chipsHtml.push(
        `<button class="duo-step-chip ${stateCls} ${isCur ? 'is-cur' : ''}" data-nav-step="${i}" type="button" aria-label="${aria}">${label}</button>`
      );
    }

    const panel = document.createElement('section');
    panel.className = 'duo-nav-panel';
    panel.setAttribute('aria-label', '学习进度与题目切换');
    panel.innerHTML = `
      <div class="duo-nav-head">
        <span class="duo-nav-title">学习进度</span>
        <div class="duo-nav-head-r">
          <span class="duo-nav-count">已完成 ${doneRequired}/${totalRequired} 道必做题</span>
          <button class="duo-nav-restart" id="btn-nav-restart" type="button" title="重新从头做本课">↺ 重做</button>
        </div>
      </div>

      <div class="duo-step-chips">${chipsHtml.join('')}</div>

      <div class="duo-step-legend">
        <span><i class="duo-dot is-done"></i>已完成</span>
        <span><i class="duo-dot is-wrong"></i>待订正</span>
        <span><i class="duo-dot is-todo"></i>未完成</span>
        <span><i class="duo-dot-star">★</i>选做挑战</span>
      </div>

      <div class="duo-nav-btns">
        <button class="duo-nav-btn is-prev" id="btn-nav-prev" type="button" ${isFirst ? 'disabled' : ''}>上一题</button>
        <button class="duo-nav-btn is-next" id="btn-nav-next" type="button" ${isLast ? 'disabled' : ''}>下一题</button>
      </div>
    `;

    mainEl.appendChild(panel);

    panel.querySelectorAll('[data-nav-step]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.navStep);
        if (idx !== local.step) {
          remediationMode = false;
          goToStep(idx);
        }
      });
    });

    panel.querySelector('#btn-nav-prev')?.addEventListener('click', () => {
      if (local.step > 0) {
        remediationMode = false;
        goToStep(local.step - 1);
      }
    });

    panel.querySelector('#btn-nav-next')?.addEventListener('click', () => {
      if (local.step < totalSteps - 1) {
        remediationMode = false;
        goToStep(local.step + 1);
      }
    });

    panel.querySelector('#btn-nav-restart')?.addEventListener('click', openConfirmRestartModal);
  }

  return {
    persist,
    destroy,
    markStepResult,
    getPendingRequired,
    getProgressCounts,
    goToStep,
    advanceNext,
    attemptFinish,
    leave,
    mountProgressNav,
    openConfirmRestartModal
  };
}
