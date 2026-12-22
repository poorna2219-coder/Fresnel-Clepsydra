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
    this.facing = 1;
    this.animTime = 0;
  }

  update(dt, input) {
    this.animTime += dt;
    let moveDir = 0;
    if (input.isDown('KeyA') || input.isDown('ArrowLeft')) {
      moveDir -= 1;
    }
    if (input.isDown('KeyD') || input.isDown('ArrowRight')) {
      moveDir += 1;
    }

    if (moveDir !== 0) {
      this.facing = moveDir;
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
    const cx = this.x + this.w / 2;
    const bob = Math.abs(this.vx) > 10 ? Math.sin(this.animTime * 12) * 2 : Math.sin(this.animTime * 3) * 1;

    ctx.save();
    ctx.translate(cx, this.y + bob);

    // Subtle cyan aura around the diver
    const aura = ctx.createRadialGradient(0, 20, 4, 0, 20, 34);
    aura.addColorStop(0, 'rgba(53, 214, 232, 0.22)');
    aura.addColorStop(1, 'rgba(53, 214, 232, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 20, 34, 0, Math.PI * 2);
    ctx.fill();

    // Diving suit torso
    ctx.fillStyle = '#102E46';
    ctx.strokeStyle = '#E5A83B';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-10, 18, 20, 18);
    ctx.strokeRect(-10, 18, 20, 18);

    // Brass boots
    ctx.fillStyle = '#E5A83B';
    ctx.fillRect(-9, 36, 7, 8 - bob * 0.3);
    ctx.fillRect(2, 36, 7, 8 - bob * 0.3);

    // Brass diving helmet
    ctx.fillStyle = '#E5A83B';
    ctx.beginPath();
    ctx.arc(0, 11, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#07172B';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Glowing cyan visor
    ctx.fillStyle = '#35D6E8';
    ctx.beginPath();
    ctx.arc(this.facing * 3.5, 11, 5.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
