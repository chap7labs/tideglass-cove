// Keyboard and pointer controls for casting, reeling, rod leaning, spots, tides, overlays, and mute.

export class InputController {
  constructor(target = null, callbacks = {}) {
    this.target = target;
    this.callbacks = callbacks;
    this.state = { primaryDown: false, leftDown: false, rightDown: false, counterTap: false, pointerX: 0, pointerY: 0 };
    this._bound = [];
    if (target) this.attach(target);
  }

  attach(target) {
    this.detach();
    this.target = target;
    const win = typeof window !== 'undefined' ? window : null;
    if (!win) return;

    const onKeyDown = (e) => {
      this.callbacks.onGesture?.();
      const k = e.key;
      if (k === ' ' || k === 'Spacebar') {
        e.preventDefault();
        if (!e.repeat) { this.state.primaryDown = true; this.state.counterTap = true; this.callbacks.onPrimaryDown?.(); }
      } else if (k === 'a' || k === 'A' || k === 'ArrowLeft') this.state.leftDown = true;
      else if (k === 'd' || k === 'D' || k === 'ArrowRight') this.state.rightDown = true;
      else if (k >= '1' && k <= '6') this.callbacks.onSpotKey?.(Number(k) - 1);
      else if (k === 't' || k === 'T') this.callbacks.onCycleTide?.();
      else if (k === 'l' || k === 'L' || k === 'Tab') { e.preventDefault(); this.callbacks.onToggleLedger?.(); }
      else if (k === 'm' || k === 'M') this.callbacks.onToggleMute?.();
      else if (k === 'Escape') this.callbacks.onEscape?.();
    };
    const onKeyUp = (e) => {
      const k = e.key;
      if (k === ' ' || k === 'Spacebar') { this.state.primaryDown = false; this.callbacks.onPrimaryUp?.(); }
      else if (k === 'a' || k === 'A' || k === 'ArrowLeft') this.state.leftDown = false;
      else if (k === 'd' || k === 'D' || k === 'ArrowRight') this.state.rightDown = false;
    };
    const onPointerDown = (e) => {
      if (e.button !== 0) return;
      this.callbacks.onGesture?.();
      this.state.primaryDown = true; this.state.counterTap = true;
      this.state.pointerX = e.clientX; this.state.pointerY = e.clientY;
      this.callbacks.onPrimaryDown?.(e);
    };
    const onPointerUp = (e) => {
      if (e.button === 0 && this.state.primaryDown) { this.state.primaryDown = false; this.callbacks.onPrimaryUp?.(e); }
    };
    const onPointerMove = (e) => { this.state.pointerX = e.clientX; this.state.pointerY = e.clientY; };
    const onBlur = () => { this.state.primaryDown = false; this.state.leftDown = false; this.state.rightDown = false; this.state.counterTap = false; };

    this._bound = [
      [win, 'keydown', onKeyDown], [win, 'keyup', onKeyUp], [win, 'blur', onBlur],
      [target, 'pointerdown', onPointerDown], [win, 'pointerup', onPointerUp], [target, 'pointermove', onPointerMove],
    ];
    for (const [el, evt, fn] of this._bound) el.addEventListener(evt, fn);
  }

  detach() {
    for (const [el, evt, fn] of this._bound) el.removeEventListener(evt, fn);
    this._bound = [];
  }

  getFightInput() {
    const lean = (this.state.rightDown ? 1 : 0) - (this.state.leftDown ? 1 : 0);
    const counterTap = this.state.counterTap;
    this.state.counterTap = false;
    return { reel: this.state.primaryDown, lean, counterTap };
  }
}
