// Built-in Classical Floating Numeric Keypad Controller
// Prevents iPhone/iPad native keyboard from popping up and obscuring math visuals.

import { audio } from './audio.js?v=100';

class ClassicalKeypad {
  constructor() {
    this.el = document.getElementById('classical-keypad');
    this.backdrop = document.getElementById('keypad-backdrop');
    this.display = document.getElementById('keypad-display');
    this.closeBtn = document.getElementById('keypad-close');

    this.value = '';
    this.replaceNext = false;
    this.maxLen = 10;
    this.allowX = false;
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
    this.backdrop?.addEventListener('click', () => this.close());
  }

  open({ value = '', maxLen = 10, allowX = false, anchorEl = null, onChange, onSubmit, onClose }) {
    this.value = String(value || '');
    // Re-entering a filled box replaces the previous answer on the very first digit typed
    this.replaceNext = this.value.length > 0;
    this.maxLen = maxLen;
    this.allowX = allowX;
    this.onChange = onChange;
    this.onSubmit = onSubmit;
    this.onClose = onClose;

    const xBtn = this.el.querySelector('[data-key="x"]');
    if (xBtn) {
      xBtn.style.opacity = allowX ? '1' : '0.35';
      xBtn.disabled = !allowX;
    }

    this._renderDisplay();
    document.body.classList.add('keypad-is-open');
    this.backdrop.classList.remove('hidden');
    this.el.classList.remove('hidden');

    if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
      requestAnimationFrame(() => {
        const keypadH = this.el.offsetHeight || 295;
        const visibleBottom = window.innerHeight - keypadH - 18;
        const focusCard = anchorEl.closest('.duo-dual-card, .duo-adjust-item, .duo-method-card, .duo-pattern-card, .duo-vdiv-card') || anchorEl;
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
    document.body.classList.remove('keypad-is-open');
    this.backdrop.classList.add('hidden');
    this.el.classList.add('hidden');
    this.replaceNext = false;
    if (typeof this.onClose === 'function') {
      this.onClose();
    }
  }

  _renderDisplay() {
    this.display.textContent = this.value ? this.value : '—';
  }

  _handleKey(key) {
    if (key === 'submit') {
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
        // Prevent awkward leading double zeros like "00"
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
  }
}

export const keypad = new ClassicalKeypad();
