/**
 * Unified keyboard input handler.
 * Exposes polling helpers for continuous movement and edge-triggered callbacks for actions.
 */
export class InputHandler {
  constructor() {
    this.keys = new Set();
    this.onPauseToggle = null;

    this._handleKeyDown = (e) => {
      const code = e.code;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        e.preventDefault();
      }
      if (code === "KeyP" || code === "Escape") {
        if (!e.repeat && typeof this.onPauseToggle === "function") {
          this.onPauseToggle();
        }
      }
      this.keys.add(code);
    };

    this._handleKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this._handleBlur = () => {
      this.keys.clear();
    };

    window.addEventListener("keydown", this._handleKeyDown);
    window.addEventListener("keyup", this._handleKeyUp);
    window.addEventListener("blur", this._handleBlur);
  }

  isDown(...codes) {
    return codes.some((code) => this.keys.has(code));
  }

  get up() {
    return this.isDown("ArrowUp", "KeyW");
  }

  get down() {
    return this.isDown("ArrowDown", "KeyS");
  }

  get left() {
    return this.isDown("ArrowLeft", "KeyA");
  }

  get right() {
    return this.isDown("ArrowRight", "KeyD");
  }

  get thrust() {
    return this.up || this.down || this.left || this.right;
  }

  get fire() {
    return this.isDown("Space", "KeyJ");
  }

  destroy() {
    window.removeEventListener("keydown", this._handleKeyDown);
    window.removeEventListener("keyup", this._handleKeyUp);
    window.removeEventListener("blur", this._handleBlur);
  }
}
