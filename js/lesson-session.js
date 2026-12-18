// Shared Lesson Session Controller (v1)
// Unifies across all 11+ lessons:
// 1. Full interactive state checkpointing & exact-step resume (including in-lesson page refresh)
// 2. Step status chips (已完成 / 待订正 / 未完成 / ★ 选做挑战) with monotonic 'done' preservation
// 3. Prev / Next free navigation without blocking popups on temporary skips
// 4. Two-category completion gate modal (待订正 vs 未完成) with guided sequential remediation
// 5. Two-step confirmation for 「重新从头做」

import { audio } from './audio.js?v=106';
import { keypad } from './keypad.js?v=106';
import {
  loadLessonDraft,
  saveLessonDraft,
  clearLessonDraft,
  setActiveLessonId,
  clearActiveLessonId
} from './storage.js?v=106';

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

  let footerObserver = null;
  let observedFooter = null;
  let isEnhancingFooter = false;

  function destroy() {
    window.removeEventListener('pagehide', onPageHide);
    window.removeEventListener('beforeunload', onPageHide);
    if (footerObserver) {
      footerObserver.disconnect();
      footerObserver = null;
      observedFooter = null;
    }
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

  function openProgressModal() {
    audio.tap();
    keypad.close();
    const mr = document.getElementById('modal-root');
    if (!mr) return;
    const { doneRequired, totalRequired } = getProgressCounts();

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
        `<button class="duo-step-chip ${stateCls} ${isCur ? 'is-cur' : ''}" data-modal-step="${i}" type="button" aria-label="${aria}">${label}</button>`
      );
    }

    mr.classList.remove('hidden');
    mr.innerHTML = `
      <div class="modal-card duo-progress-modal" style="max-width:440px;">
        <div class="modal-head" style="margin-bottom:8px;">
          <div>
            <h3 style="margin:0;font-size:17.5px;color:#14253D;">学习进度</h3>
            <div style="font-size:12.5px;font-weight:700;color:#6B7585;margin-top:2px;">已完成 ${doneRequired}/${totalRequired} 道必做题（点击题号可直达）</div>
          </div>
          <button class="modal-close" id="btn-prog-close" type="button" aria-label="关闭">✕</button>
        </div>

        <div class="duo-step-chips" style="margin:12px 0 10px;">${chipsHtml.join('')}</div>

        <div class="duo-step-legend" style="margin-bottom:14px;">
          <span><i class="duo-dot is-done"></i>已完成</span>
          <span><i class="duo-dot is-wrong"></i>待订正</span>
          <span><i class="duo-dot is-todo"></i>未完成</span>
          <span><i class="duo-dot-star">★</i>选做挑战</span>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <button class="duo-nav-restart" id="btn-prog-restart" type="button" style="padding:7px 12px;font-size:12.5px;">↺ 重新从头做本课</button>
          <button class="btn-outline" id="btn-prog-done" type="button" style="padding:7px 16px;font-size:13px;">返回答题</button>
        </div>
      </div>
    `;

    const close = () => {
      mr.classList.add('hidden');
      mr.innerHTML = '';
    };

    mr.querySelector('#btn-prog-close')?.addEventListener('click', () => {
      audio.tap();
      close();
    });
    mr.querySelector('#btn-prog-done')?.addEventListener('click', () => {
      audio.tap();
      close();
    });
    mr.querySelector('#btn-prog-restart')?.addEventListener('click', () => {
      close();
      openConfirmRestartModal();
    });
    mr.querySelectorAll('[data-modal-step]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.modalStep);
        close();
        if (idx !== local.step) {
          remediationMode = false;
          goToStep(idx);
        }
      });
    });
    mr.onclick = (e) => {
      if (e.target === mr) close();
    };
  }

  function enhanceFooterBar(footerEl) {
    if (isEnhancingFooter || !footerEl || local.step >= totalSteps) return;
    const footerInner = footerEl.querySelector('.duo-footer-inner');
    const checkBtn = footerInner?.querySelector('#btn-duo-check');
    if (!footerInner || !checkBtn || footerInner.querySelector('.duo-footer-bar')) return;

    isEnhancingFooter = true;
    try {
      const isFirst = local.step <= 0;
      const isLast = local.step >= totalSteps - 1;

      const bar = document.createElement('div');
      bar.className = 'duo-footer-bar';

      const prevBtn = document.createElement('button');
      prevBtn.className = 'duo-foot-nav';
      prevBtn.id = 'btn-nav-prev';
      prevBtn.type = 'button';
      prevBtn.disabled = isFirst;
      prevBtn.innerHTML = `
        <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5L5.5 8 10 12.5"/></svg>
        <span>上一题</span>
      `;
      prevBtn.addEventListener('click', () => {
        if (local.step > 0) {
          remediationMode = false;
          goToStep(local.step - 1);
        }
      });

      const nextBtn = document.createElement('button');
      nextBtn.className = 'duo-foot-nav';
      nextBtn.id = 'btn-nav-next';
      nextBtn.type = 'button';
      nextBtn.disabled = isLast;
      nextBtn.innerHTML = `
        <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>
        <span>下一题</span>
      `;
      nextBtn.addEventListener('click', () => {
        if (local.step < totalSteps - 1) {
          remediationMode = false;
          goToStep(local.step + 1);
        }
      });

      footerInner.insertBefore(bar, checkBtn);
      bar.appendChild(prevBtn);
      bar.appendChild(checkBtn);
      bar.appendChild(nextBtn);
    } finally {
      isEnhancingFooter = false;
    }
  }

  // Mount top-right 「进度」 button next to 「笔记」 + clean bottom 3-action bar (上一题 | 检查 | 下一题)
  function mountProgressNav(mainEl) {
    if (!mainEl || local.step >= totalSteps) return;
    const shell = mainEl.closest('.duo-shell') || document;

    // 1. Inject compact 「进度」 pill right beside 「笔记」 in topbar-right
    const topRight = shell.querySelector('.duo-topbar-right');
    if (topRight && !topRight.querySelector('#btn-duo-progress')) {
      const progBtn = document.createElement('button');
      progBtn.className = 'duo-tool-btn is-compact is-progress-btn';
      progBtn.id = 'btn-duo-progress';
      progBtn.type = 'button';
      progBtn.setAttribute('aria-label', '查看学习进度');
      progBtn.innerHTML = `
        <svg class="duo-prog-ico" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2.5 4.2l1.3 1.3 2.4-2.5M8.2 4.2h5.3M2.5 8.5l1.3 1.3 2.4-2.5M8.2 8.5h5.3M2.5 12.8h11"/>
        </svg>
        <span>进度</span>
      `;
      progBtn.addEventListener('click', openProgressModal);
      const notesBtn = topRight.querySelector('#btn-duo-notes');
      if (notesBtn) topRight.insertBefore(progBtn, notesBtn);
      else topRight.appendChild(progBtn);
    }

    // 2. Enhance bottom footer into [ ‹ 上一题 ] [   检查   ] [ › 下一题 ] while keeping #btn-duo-check intact,
    //    and keep watching #duo-footer so mid-step renderFooter() calls (e.g. keypad onChange) never drop the nav buttons!
    const footerEl = shell.querySelector('#duo-footer');
    if (footerEl) {
      enhanceFooterBar(footerEl);
      if (observedFooter !== footerEl && typeof MutationObserver === 'function') {
        if (footerObserver) footerObserver.disconnect();
        observedFooter = footerEl;
        footerObserver = new MutationObserver(() => enhanceFooterBar(footerEl));
        footerObserver.observe(footerEl, { childList: true, subtree: true });
      }
    }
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
    openProgressModal,
    openConfirmRestartModal
  };
}
