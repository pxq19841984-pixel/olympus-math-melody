// Built-in Classical Floating Numeric Keypad Controller (v2 — Zero-Friction Dual-Path Input)
// 1. When another empty blank remains (e.g. 分母 -> 分子), the primary action key transforms into a bold,
//    unmistakable "填分子 →" / "填分母 →" / "下一空 →" button with a gentle attention pulse right after typing.
// 2. Backdrop does NOT swallow taps on other math blanks or "检查": tapping directly on the numerator box
//    or "检查" works in ONE single tap without closing & re-opening the keypad!

import { audio } from './audio.js?v=252';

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
    this.autoAdvance = false;
    this._autoAdvanceTimer = null;
    this.allowX = false;
    this.anchorEl = null;
    this._anchorAttr = null;
    this._editedAnchors = new Set();
    this._hopping = false;
    this._scrollYBeforeOpen = null;
    this._didAutoScroll = false;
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

  _anchorKey(el) {
    const attr = this._captureAnchorAttr(el);
    if (attr) return `${attr.name}=${attr.value}`;
    if (el && el.id) return `#${el.id}`;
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
    const needsInput = (el) => {
      if (isEmpty(el)) return true;
      if (!el.classList.contains('is-wrong')) return false;
      const k = this._anchorKey(el);
      return !(k && this._editedAnchors.has(k));
    };

    const FRAC_GROUP_SEL = '.f2-frac-inp, .f1-frac-input-col, .f1-ex1-inline-frac';
    // Priority 0: ALWAYS finish the OTHER empty blank inside the SAME fraction pair first!
    // (e.g. after filling 彩带A 分母 -> MUST jump to 彩带A 分子, never jump to 彩带B!)
    const curGroup = curEl?.closest?.(FRAC_GROUP_SEL);
    if (curGroup) {
      const siblingEmpty = allBlanks.find((el) => !this._isCurrentAnchor(el) && el.closest(FRAC_GROUP_SEL) === curGroup && needsInput(el));
      if (siblingEmpty) return siblingEmpty;
    }

    // Helper: if a target blank belongs to another fraction group whose 分母 is still empty, prefer its 分母 first!
    const preferDenInGroup = (candidate) => {
      const grp = candidate?.closest?.(FRAC_GROUP_SEL);
      if (!grp) return candidate;
      const grpDen = allBlanks.find((el) => el.closest(FRAC_GROUP_SEL) === grp && (el.getAttribute('aria-label') || '').trim().endsWith('分母') && needsInput(el));
      return grpDen || candidate;
    };

    // Priority 1: Next empty/wrong blank AFTER current blank in step/DOM order
    for (let i = Math.max(0, curIdx + 1); i < allBlanks.length; i += 1) {
      if (!this._isCurrentAnchor(allBlanks[i]) && needsInput(allBlanks[i])) {
        return preferDenInGroup(allBlanks[i]);
      }
    }
    // Priority 2: Wrap around to any earlier empty/wrong blank BEFORE current blank
    for (let i = 0; i < Math.max(0, curIdx); i += 1) {
      if (!this._isCurrentAnchor(allBlanks[i]) && needsInput(allBlanks[i])) {
        return preferDenInGroup(allBlanks[i]);
      }
    }
    return null;
  }

  _syncSubmitBtn(nudge = false) {
    if (!this.submitBtn) return;
    // When autoAdvance is enabled (multi-box single-digit vertical division),
    // keep the steady golden "确认" button throughout — never flicker blue "下一空 →"!
    if (this.autoAdvance || this.value.length === 0) {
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
      this.submitBtn.textContent = '确认';
    }
  }

  open({ value = '', maxLen = 10, allowX = false, autoAdvance = undefined, anchorEl = null, onChange, onSubmit, onClose }) {
    if (this._autoAdvanceTimer) {
      clearTimeout(this._autoAdvanceTimer);
      this._autoAdvanceTimer = null;
    }
    if (!this.isOpen && !this._hopping) {
      this._editedAnchors.clear();
      this._scrollYBeforeOpen = window.scrollY;
      this._didAutoScroll = false;
    }
    this._hopping = false;
    this.isOpen = true;
    this.value = String(value || '');
    this.replaceNext = this.value.length > 0;
    this.maxLen = maxLen;
    this.autoAdvance = autoAdvance !== undefined ? Boolean(autoAdvance) : (maxLen === 1);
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
    // Force synchronous layout reflow so keypad height & expanded scrollHeight are exact on iOS/WeChat WKWebView
    void document.body.offsetHeight;

    if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
      const scrollAnchorIntoView = () => {
        if (!this.isOpen || !anchorEl.isConnected) return;
        const keypadH = this.el.offsetHeight || 298;
        const topbar = document.querySelector('.duo-topbar');
        const topSafe = (topbar ? topbar.getBoundingClientRect().bottom : 96) + 8;
        const visibleBottom = window.innerHeight - keypadH - 12;
        const availH = Math.max(140, visibleBottom - topSafe);

        const ldWrap = anchorEl.closest('.ld-wrap');
        const focusCard = ldWrap
          || anchorEl.closest('.duo-dual-card, .duo-adjust-item, .duo-method-card, .duo-pattern-card, .duo-vdiv-card, .f1-ex1-compare, .f1-frac-input-card, .f1-pr3-input-card, .f2-dual-frac-card, .f2-inline-ans-row')
          || anchorEl;
        const cardRect = focusCard.getBoundingClientRect();
        const btnRect = anchorEl.getBoundingClientRect();

        let delta = 0;
        if (ldWrap) {
          // Vertical division: ALWAYS lift the division right beneath the sticky topbar so the whole calculation is visible above the keypad!
          if (cardRect.height <= availH) {
            if (cardRect.bottom > visibleBottom) {
              delta = cardRect.bottom - visibleBottom + 8;
            } else if (cardRect.top < topSafe) {
              delta = cardRect.top - topSafe;
            }
          } else {
            // Compact mobile viewport (e.g. WeChat 375x640): pin division top cleanly beneath topbar,
            // and nudge further up whenever the active blank approaches the keypad edge!
            if (btnRect.bottom > visibleBottom - 20) {
              delta = btnRect.bottom - (visibleBottom - 20);
            } else if (cardRect.top > topSafe + 4) {
              delta = cardRect.top - topSafe;
            } else if (btnRect.top < topSafe) {
              delta = btnRect.top - (topSafe + 6);
            }
          }
        } else if (cardRect.height <= availH) {
          if (cardRect.bottom > visibleBottom) {
            delta = cardRect.bottom - visibleBottom + 10;
          } else if (cardRect.top < topSafe) {
            delta = cardRect.top - topSafe;
          }
        } else if (btnRect.bottom > visibleBottom - 40) {
          const targetTop = Math.max(topSafe, Math.round((visibleBottom - btnRect.height - 40) * 0.52));
          delta = btnRect.top - targetTop;
        }

        if (Math.abs(delta) > 6) {
          this._didAutoScroll = true;
          const targetY = Math.max(0, Math.round(window.scrollY + delta));
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
      };

      requestAnimationFrame(scrollAnchorIntoView);
    }
  }

  close() {
    if (this._autoAdvanceTimer) {
      clearTimeout(this._autoAdvanceTimer);
      this._autoAdvanceTimer = null;
    }
    if (!this.isOpen) return;
    this.isOpen = false;
    document.body.classList.remove('keypad-is-open');
    this.backdrop?.classList.add('hidden');
    this.el?.classList.add('hidden');
    this.submitBtn?.classList.remove('is-next-nudge');
    this.replaceNext = false;
    this.anchorEl = null;
    this._anchorAttr = null;
    if (!this._hopping) {
      this._editedAnchors.clear();
      if (this._didAutoScroll && this._scrollYBeforeOpen !== null) {
        const restoreY = this._scrollYBeforeOpen;
        this._didAutoScroll = false;
        this._scrollYBeforeOpen = null;
        requestAnimationFrame(() => {
          window.scrollTo({ top: restoreY, behavior: 'smooth' });
        });
      }
    }
    if (typeof this.onClose === 'function') {
      this.onClose();
    }
  }

  _renderDisplay() {
    this.display.textContent = this.value ? this.value : '—';
  }

  _handleKey(key) {
    if (key === 'submit') {
      if (!this.autoAdvance && this.value.length > 0) {
        const nextBlank = this._findNextBlank();
        if (nextBlank) {
          // Seamlessly advance straight to the next empty/unedited-wrong blank without closing the keypad!
          this._hopping = true;
          nextBlank.click();
          this._hopping = false;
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

    if (this._autoAdvanceTimer) {
      clearTimeout(this._autoAdvanceTimer);
      this._autoAdvanceTimer = null;
    }
    audio.tap();
    const isDigit = /^[0-9]$/.test(key);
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
    } else if (isDigit) {
      if (this.maxLen === 1) {
        this.value = key;
        this.replaceNext = false;
      } else if (this.replaceNext) {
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

    const curKey = this._anchorKey(this.anchorEl);
    if (curKey) {
      if (this.value.length > 0) this._editedAnchors.add(curKey);
      else this._editedAnchors.delete(curKey);
    }

    this._renderDisplay();
    if (typeof this.onChange === 'function') {
      this.onChange(this.value);
    }
    this._syncSubmitBtn(isDigit);

    // Site-wide V1.5 UX (Section 3.3): for single-digit multi-box forms (e.g. vertical division blanks),
    // automatically focus the next empty/wrong blank in mathematical stepOrder without pressing "下一空 →";
    // when all blanks are filled, close cleanly so breathing stops and bottom "检查" is revealed (never auto-judge!).
    if (this.autoAdvance && isDigit && this.value.length >= this.maxLen) {
      this._autoAdvanceTimer = setTimeout(() => {
        this._autoAdvanceTimer = null;
        if (!this.isOpen) return;
        const nextBlank = this._findNextBlank();
        if (nextBlank) {
          this._hopping = true;
          nextBlank.click();
          this._hopping = false;
        } else {
          this.close();
        }
      }, 95);
    }
  }
}

export const keypad = new ClassicalKeypad();
