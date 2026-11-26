// controls.js – Maus- & Tastatur-Steuerung (PC / Mac / iPad mit Tastatur)
export class Controls {
  constructor(ui) {
    this.ui = ui;
    this.keys = {};
    this.mouse = { left: false, right: false };
    this.camYaw = 0;
    this.camPitch = 0.3;
    this.bind();
  }

  bind() {
    window.addEventListener('keydown', e => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      this.keys[e.code] = true;
    });
    window.addEventListener('keyup', e => {
      this.keys[e.code] = false;
    });

    window.addEventListener('mousedown', e => {
      if (e.button === 0) this.mouse.left = true;
      if (e.button === 2) this.mouse.right = true;
    });
    window.addEventListener('mouseup', e => {
      if (e.button === 0) this.mouse.left = false;
      if (e.button === 2) this.mouse.right = false;
    });
    window.addEventListener('contextmenu', e => e.preventDefault());

    window.addEventListener('mousemove', e => {
      if (document.pointerLockElement) {
        this.camYaw -= e.movementX * 0.003;
      }
    });

    const canvas = document.getElementById('game-canvas');
    if (canvas) {
      canvas.addEventListener('click', () => {
        if (this.ui.inHUD && !document.pointerLockElement && this.ui.inputMode === 'desktop') {
          canvas.requestPointerLock();
        }
      });
    }
  }

  update() {
    if (this.ui.inputMode === 'touch') return;

    const k = this.keys;
    let moveX = 0, moveY = 0;
    if (k['KeyW'] || k['ArrowUp']) moveY += 1;
    if (k['KeyS'] || k['ArrowDown']) moveY -= 1;
    if (k['KeyA'] || k['ArrowLeft']) moveX -= 1;
    if (k['KeyD'] || k['ArrowRight']) moveX += 1;

    this.ui.input.moveX = moveX;
    this.ui.input.moveY = moveY;
    this.ui.input.sprint = !!k['ShiftLeft'] || !!k['ShiftRight'];
    this.ui.input.jump = !!k['Space'];
    this.ui.input.head = !!k['KeyC'] || !!k['KeyE'];
    this.ui.input.lift = !!k['ControlLeft'] || !!k['KeyF'];
    this.ui.input.lh = this.mouse.left || !!k['KeyQ'];
    this.ui.input.rh = this.mouse.right || !!k['KeyR'];
  }
}