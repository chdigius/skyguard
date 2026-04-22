export class InputController {
  constructor() {
    this.keys = new Set();
    this._firePressed = false;
    this._overlayPressed = false;
    this._onDown = (e) => {
      const k = e.code;
      if (!this.keys.has(k)) {
        if (k === 'Space') this._firePressed = true;
        if (k === 'Enter' || k === 'Space' || k === 'KeyR') this._overlayPressed = true;
      }
      this.keys.add(k);
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(k)) {
        e.preventDefault();
      }
    };
    this._onUp = (e) => { this.keys.delete(e.code); };
    window.addEventListener('keydown', this._onDown);
    window.addEventListener('keyup', this._onUp);
  }

  dispose() {
    window.removeEventListener('keydown', this._onDown);
    window.removeEventListener('keyup', this._onUp);
  }

  axisX() {
    let x = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    return x;
  }

  axisY() {
    let y = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) y += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) y -= 1;
    return y;
  }

  isBoost() {
    return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
  }

  isFireHeld() {
    return this.keys.has('Space');
  }

  consumeFirePressed() {
    const v = this._firePressed;
    this._firePressed = false;
    return v;
  }

  consumeOverlayPress() {
    const v = this._overlayPressed;
    this._overlayPressed = false;
    return v;
  }

  isRestart() {
    return this.keys.has('KeyR');
  }
}
