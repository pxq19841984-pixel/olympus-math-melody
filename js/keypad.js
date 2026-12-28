// Built-in Classical Floating Numeric Keypad Controller (v2 — Zero-Friction Dual-Path Input)
// 1. When another empty blank remains (e.g. 分母 -> 分子), the primary action key transforms into a bold,
//    unmistakable "填分子 →" / "填分母 →" / "下一空 →" button with a gentle attention pulse right after typing.
// 2. Backdrop does NOT swallow taps on other math blanks or "检查": tapping directly on the numerator box
//    or "检查" works in ONE single tap without closing & re-opening the keypad!

import { audio } from './audio.js?v=230';

const BLANK_SELECTOR =
  'button.duo-inline-blank:not(:disabled), button.duo-vdiv-blank:not(:disabled), button.f1-ex1-inline-box:not(:disabled), button.f1-frac-box:not(:disabled), button.f2-int-box:not(:disabled), button[data-blank]:not(:disabled)';

class ClassicalKeypad {
  constructor() {
    this.el = document.getElementById('classical-keypad');
    this.backdrop = document.getElementById('keypad-backdrop');
    this.display = document.getElementById('keypad-display');
    this.closeBtn = document.getElementById('keypad-close');
    this.submitBtn = this.el ? this.el.querySelector('[data-key="submit"]') : null;

    this.isOpen = false;
    this.value = '';
    this.replaceNext = false;
    this.maxLen = 10;
    this.allowX = false;
    this.anchorEl = null;
    this._anchorAttr = null;
    this.onChange = null;
    this.onSubmit = null;
    this.onClose = null;

    this._bind();
  }

  _bind() {
    if (!this.el) return;
    this.el.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-key]');
      if (!btn) return;
      const key = btn.dataset.key;
      this._handleKey(key);
    });

    this.closeBtn?.addEventListener('click', () => this.close());

    // Smart outside-click handler: lets taps on OTHER blanks or "检查" work in 1 tap instead of swallowing them!
    document.addEventListener('click', (e) => {
      if (!this.isOpen) return;
      if (this.el.contains(e.target)) return;
      if (e.target.closest(`${BLANK_SELECTOR}, #btn-duo-check, #btn-duo-next, #btn-f1-cta, #btn-f2-cta, #btn-f3-cta, #btn-u1v-cta`)) return;
      this.close();
    });
  }

  _captureAnchorAttr(el) {
    if (!el || !el.attributes) return null;
    for (const a of el.attributes) {
      if (a.name.startsWith('data-') && a.value) {
        return { name: a.name, value: a.value };
      }
    }
    return null;
  }

  _isCurrentAnchor(el) {
    if (el === this.anchorEl) return true;
    if (this._anchorAttr && el.getAttribute(this._anchorAttr.name) === this._anchorAttr.value) {
      return true;
    }
    return false;
  }

  _findNextBlank() {
    if (!this.anchorEl) return null;
    const allBlanks = Array.from(document.querySelectorAll(BLANK_SELECTOR))
      .filter((el) => el.offsetParent !== null);
    if (allBlanks.length <= 1) return null;
    if (allBlanks.some((el) => el.dataset?.stepOrder)) {
      allBlanks.sort((a, b) => (Number(a.dataset?.stepOrder) || 999) - (Number(b.dataset?.stepOrder) || 999));
    }

    const curIdx = allBlanks.findIndex((el) => this._isCurrentAnchor(el));
    const curEl = curIdx >= 0 ? allBlanks[curIdx] : this.anchorEl;
    const isEmpty = (el) => {
      const txt = (el.textContent || '').trim();
      return el.classList.contains('is-empty') || txt === '' || txt === '?';
    };

    const FRAC_GROUP_SEL = '.f2-frac-inp, .f1-frac-input-col, .f1-ex1-inline-frac';
    // Priority 0: ALWAYS finish the OTHER empty blank inside the SAME fraction pair first!
    // (e.g. after filling 彩带A 分母 -> MUST jump to 彩带A 分子, never jump to 彩带B!)
    const curGroup = curEl?.closest?.(FRAC_GROUP_SEL);
    if (curGroup) {
      const siblingEmpty = allBlanks.find((el) => !this._isCurrentAnchor(el) && el.closest(FRAC_GROUP_SEL) === curGroup && isEmpty(el));
      if (siblingEmpty) return siblingEmpty;
    }

    // Helper: if a target blank belongs to another fraction group whose 分母 is still empty, prefer its 分母 first!
    const preferDenInGroup = (candidate) => {
      const grp = candidate?.closest?.(FRAC_GROUP_SEL);
      if (!grp) return candidate;
      const grpDen = allBlanks.find((el) => el.closest(FRAC_GROUP_SEL) === grp && (el.getAttribute('aria-label') || '').trim().endsWith('分母') && isEmpty(el));
      return grpDen || candidate;
    };

    // Priority 1: Next empty blank AFTER current blank in DOM order
    for (let i = Math.max(0, curIdx + 1); i < allBlanks.length; i += 1) {
      if (!this._isCurrentAnchor(allBlanks[i]) && isEmpty(allBlanks[i])) {
        return preferDenInGroup(allBlanks[i]);
      }
    }
    // Priority 2: Wrap around to any earlier empty blank BEFORE current blank
    for (let i = 0; i < Math.max(0, curIdx); i += 1) {
      if (!this._isCurrentAnchor(allBlanks[i]) && isEmpty(allBlanks[i])) {
        return preferDenInGroup(allBlanks[i]);
      }
    }
    return null;
  }

  _syncSubmitBtn(nudge = false) {
    if (!this.submitBtn) return;
    // CRITICAL UX: While the CURRENT active box is still empty, NEVER show "填分子 →" yet
    // (telling a child "填分子 →" while they haven't typed the 分母 is confusing!).
    // Show neutral "确认" while empty, then transform into vibrant blue "填分子 →" the instant they type!
    if (this.value.length === 0) {
      this.submitBtn.classList.remove('is-next-mode', 'is-next-nudge');
      this.submitBtn.textContent = '确认';
      return;
    }
    const nextBlank = this._findNextBlank();
    if (nextBlank) {
      this.submitBtn.classList.add('is-next-mode');
      this.submitBtn.textContent = '下一空 →';
      if (nudge) {
        this.submitBtn.classList.remove('is-next-nudge');
        void this.submitBtn.offsetWidth;
        this.submitBtn.classList.add('is-next-nudge');
      }
    } else {
      this.submitBtn.classList.remove('is-next-mode', 'is-next-nudge');
      this.submitBtn.textContent = '完成';
    }
  }

  open({ value = '', maxLen = 10, allowX = false, anchorEl = null, onChange, onSubmit, onClose }) {
    this.isOpen = true;
    this.value = String(value || '');
    this.replaceNext = this.value.length > 0;
    this.maxLen = maxLen;
    this.allowX = allowX;
    this.anchorEl = anchorEl;
    this._anchorAttr = this._captureAnchorAttr(anchorEl);
    this.onChange = onChange;
    this.onSubmit = onSubmit;
    this.onClose = onClose;

    const xBtn = this.el.querySelector('[data-key="x"]');
    if (xBtn) {
      xBtn.style.opacity = allowX ? '1' : '0.35';
      xBtn.disabled = !allowX;
    }

    this._renderDisplay();
    this._syncSubmitBtn(false);
    document.body.classList.add('keypad-is-open');
    this.backdrop?.classList.remove('hidden');
    this.el.classList.remove('hidden');

    if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
      requestAnimationFrame(() => {
        const keypadH = this.el.offsetHeight || 295;
        const visibleBottom = window.innerHeight - keypadH - 18;
        const focusCard = anchorEl.closest('.duo-dual-card, .duo-adjust-item, .duo-method-card, .duo-pattern-card, .duo-vdiv-card, .f1-ex1-compare, .f1-frac-input-card, .f1-pr3-input-card, .f2-dual-frac-card, .f2-inline-ans-row') || anchorEl;
        const cardRect = focusCard.getBoundingClientRect();
        const btnRect = anchorEl.getBoundingClientRect();

        if (cardRect.height <= visibleBottom - 92) {
          if (cardRect.bottom > visibleBottom) {
            const delta = cardRect.bottom - visibleBottom + 14;
            window.scrollBy({ top: delta, behavior: 'smooth' });
          } else if (cardRect.top < 92) {
            window.scrollBy({ top: cardRect.top - 96, behavior: 'smooth' });
          }
        } else if (btnRect.bottom > visibleBottom - 44) {
          const targetTop = Math.max(96, Math.round((visibleBottom - btnRect.height - 44) * 0.52));
          window.scrollBy({ top: btnRect.top - targetTop, behavior: 'smooth' });
        }
      });
    }
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    document.body.classList.remove('keypad-is-open');
    this.backdrop?.classList.add('hidden');
    this.el?.classList.add('hidden');
    this.submitBtn?.classList.remove('is-next-nudge');
    this.replaceNext = false;
    this.anchorEl = null;
    this._anchorAttr = null;
    if (typeof this.onClose === 'function') {
      this.onClose();
    }
  }

  _renderDisplay() {
    this.display.textContent = this.value ? this.value : '—';
  }

  _handleKey(key) {
    if (key === 'submit') {
      if (this.value.length > 0) {
        const nextBlank = this._findNextBlank();
        if (nextBlank) {
          // Seamlessly advance straight to the next empty blank without closing the keypad!
          nextBlank.click();
          return;
        }
      }
      audio.tap();
      const submitCb = this.onSubmit;
      const currentVal = this.value;
      this.close();
      if (typeof submitCb === 'function') submitCb(currentVal);
      return;
    }

    audio.tap();
    if (key === 'backspace') {
      this.replaceNext = false;
      this.value = this.value.slice(0, -1);
    } else if (key === 'clear') {
      this.replaceNext = false;
      this.value = '';
    } else if (key === '.') {
      if (this.replaceNext) {
        this.value = '0.';
        this.replaceNext = false;
      } else if (!this.value.includes('.')) {
        this.value = this.value === '' ? '0.' : this.value + '.';
      }
    } else if (key === 'x') {
      if (this.allowX) {
        if (this.replaceNext) {
          this.value = 'x';
          this.replaceNext = false;
        } else if (this.value.length < this.maxLen) {
          this.value += 'x';
        }
      }
    } else if (/^[0-9]$/.test(key)) {
      if (this.replaceNext) {
        this.value = key;
        this.replaceNext = false;
      } else if (this.value.length < this.maxLen) {
        if (this.value === '0') {
          this.value = key;
        } else {
          this.value += key;
        }
      }
    }

    this._renderDisplay();
    if (typeof this.onChange === 'function') {
      this.onChange(this.value);
    }
    this._syncSubmitBtn(/^[0-9]$/.test(key));
  }
}

export const keypad = new ClassicalKeypad();
