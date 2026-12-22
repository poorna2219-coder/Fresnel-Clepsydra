import { applyGravity, integrateVelocity } from './physics.js';
import { clampToBounds } from './collision.js';

export class Player {
  constructor() {
    this.w = 32;
    this.h = 44;
    this.speed = 260;
    this.jumpForce = 420;
    this.reset({ x: 100, y: 500 });
  }

  reset(spawn = { x: 100, y: 500 }) {
    this.x = spawn.x;
    this.y = spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
  }

  update(dt, input) {
    let moveDir = 0;
    if (input.isDown('KeyA') || input.isDown('ArrowLeft')) {
      moveDir -= 1;
    }
    if (input.isDown('KeyD') || input.isDown('ArrowRight')) {
      moveDir += 1;
    }

    this.vx = moveDir * this.speed;

    if ((input.wasPressed('Space') || input.wasPressed('KeyW') || input.wasPressed('ArrowUp')) && this.onGround) {
      this.vy = -this.jumpForce;
      this.onGround = false;
    }

    applyGravity(this, dt);
    integrateVelocity(this, dt);
    this.onGround = false;
    clampToBounds(this, 1280, 720);
  }

  render(ctx) {
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(this.x, this.y, this.w, this.h);
  }
}
