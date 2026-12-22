export class InputManager {
  constructor(canvas, logicalWidth, logicalHeight) {
    this.canvas = canvas;
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;

    this.keysDown = new Set();
    this.keysPressed = new Set();
    this.pointer = { x: 0, y: 0, down: false, clicked: false };

    this._onKeyDown = (e) => {
      if (!this.keysDown.has(e.code)) {
        this.keysPressed.add(e.code);
      }
      this.keysDown.add(e.code);
    };

    this._onKeyUp = (e) => {
      this.keysDown.delete(e.code);
    };

    this._onPointerMove = (e) => {
      this.updatePointerPosition(e);
    };

    this._onPointerDown = (e) => {
      this.updatePointerPosition(e);
      this.pointer.down = true;
      this.pointer.clicked = true;
    };

    this._onPointerUp = () => {
      this.pointer.down = false;
    };
  }

  init() {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
  }

  updatePointerPosition(event) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * this.logicalWidth;
    this.pointer.y = ((event.clientY - rect.top) / rect.height) * this.logicalHeight;
  }

  isDown(code) {
    return this.keysDown.has(code);
  }

  wasPressed(code) {
    return this.keysPressed.has(code);
  }

  endFrame() {
    this.keysPressed.clear();
    this.pointer.clicked = false;
  }
}
