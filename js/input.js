/**
 * Unified keyboard input handler.
 * Exposes polling helpers for continuous movement and edge-triggered callbacks for actions.
 */
export class InputHandler {
  constructor() {
    this.keys = new Set();
    this.firePressed = false;
    this.onPauseToggle = null;
    this.onWeaponSelect = null;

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
      if (!e.repeat && ["Digit1", "Digit2", "Digit3", "Digit4"].includes(code)) {
        const idx = Number(code.replace("Digit", "")) - 1;
        if (typeof this.onWeaponSelect === "function") {
          this.onWeaponSelect(idx);
        }
      }
      this.keys.add(code);
    };

    this._handleKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this._handleBlur = () => {
      this.keys.clear();
      this.firePressed = false;
    };

    window.addEventListener("keydown", this._handleKeyDown);
    window.addEventListener("keyup", this._handleKeyUp);
    window.addEventListener("blur", this._handleBlur);
  }

  bindFireButton(button) {
    if (!button) return;
    const press = (e) => {
      e.preventDefault();
      this.firePressed = true;
    };
    const release = () => {
      this.firePressed = false;
    };
    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointerleave", release);
    button.addEventListener("pointercancel", release);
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
    return this.firePressed || this.isDown("Space", "KeyJ");
  }

  destroy() {
    window.removeEventListener("keydown", this._handleKeyDown);
    window.removeEventListener("keyup", this._handleKeyUp);
    window.removeEventListener("blur", this._handleBlur);
  }
}
