import {
  applyGravity,
  applyHorizontalAcceleration,
  integrateHorizontal,
  integrateVertical,
} from './physics.js';
import {
  clampToBounds,
  resolveHorizontalCollisions,
  resolveVerticalCollisions,
} from './collision.js';

export class Player {
  constructor() {
    this.w = 32;
    this.h = 46;
    this.maxSpeed = 290;
    this.accel = 1900;
    this.decel = 2200;
    this.jumpForce = 510;
    this.interactRange = 68;
    this.reset({ x: 100, y: 500 });
  }

  reset(spawn = { x: 100, y: 500 }) {
    this.x = spawn.x;
    this.y = spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.isFalling = false;
    this.facing = 1;
    this.animTime = 0;
    this.interactTimer = 0;
    this.state = 'idle';
  }

  update(dt, input, level) {
    this.animTime += dt;
    if (this.interactTimer > 0) {
      this.interactTimer = Math.max(0, this.interactTimer - dt);
    }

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

    applyHorizontalAcceleration(this, moveDir, this.accel, this.decel, this.maxSpeed, dt);

    if (input.wasPressed('Space') && this.onGround) {
      this.vy = -this.jumpForce;
      this.onGround = false;
    }

    if (input.wasPressed('KeyE')) {
      this.interactTimer = 0.28;
    }

    const colliders = level?.platforms ?? [];

    // Axis-separated movement & collision resolution to prevent platform clipping
    integrateHorizontal(this, dt);
    resolveHorizontalCollisions(this, colliders);

    applyGravity(this, dt);
    integrateVertical(this, dt);
    resolveVerticalCollisions(this, colliders);

    clampToBounds(this, 1280, 720);

    this.isFalling = !this.onGround && this.vy > 0;
    this.updateAnimationState();
  }

  updateAnimationState() {
    if (this.interactTimer > 0) {
      this.state = 'interact';
    } else if (!this.onGround) {
      this.state = this.vy < 0 ? 'jump' : 'fall';
    } else if (Math.abs(this.vx) > 15) {
      this.state = 'walk';
    } else {
      this.state = 'idle';
    }
  }

  findNearbyInteractable(prisms = [], gates = [], valves = []) {
    const px = this.x + this.w / 2;
    const py = this.y + this.h / 2;

    for (const prism of prisms) {
      if (Math.hypot(prism.x - px, prism.y - py) <= this.interactRange) {
        return { type: 'prism', target: prism };
      }
    }

    for (const valve of valves) {
      if (Math.hypot(valve.x - px, valve.y - py) <= this.interactRange) {
        return { type: 'valve', target: valve };
      }
    }

    for (const gate of gates) {
      const gx = gate.x + gate.w / 2;
      const gy = gate.y + gate.h / 2;
      if (Math.hypot(gx - px, gy - py) <= this.interactRange) {
        return { type: 'gate', target: gate };
      }
    }

    return null;
  }

  render(ctx) {
    const cx = this.x + this.w / 2;
    const isWalking = this.state === 'walk';
    const isJumping = this.state === 'jump' || this.state === 'fall';
    const isInteracting = this.state === 'interact';

    const bob = isWalking
      ? Math.abs(Math.sin(this.animTime * 11)) * -2.5
      : isJumping
      ? -1.5
      : Math.sin(this.animTime * 2.6) * 1.2;

    const legSwing = isWalking ? Math.sin(this.animTime * 11) * 5 : isJumping ? 3 : 0;

    ctx.save();
    ctx.translate(cx, this.y + bob);

    // Subtle cyan aura around the explorer
    const aura = ctx.createRadialGradient(0, 22, 4, 0, 22, 34);
    aura.addColorStop(0, 'rgba(53, 214, 232, 0.22)');
    aura.addColorStop(1, 'rgba(53, 214, 232, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 22, 34, 0, Math.PI * 2);
    ctx.fill();

    // Articulated legs / brass boots
    ctx.fillStyle = '#E5A83B';
    ctx.fillRect(-9 + legSwing * 0.5, 35, 6, isJumping ? 7 : 10);
    ctx.fillRect(3 - legSwing * 0.5, 35, 6, isJumping ? 7 : 10);

    // Explorer coat / diving suit torso
    ctx.fillStyle = '#102E46';
    ctx.strokeStyle = '#E5A83B';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-10, 18, 20, 18);
    ctx.strokeRect(-10, 18, 20, 18);

    // Interaction arm & pulse
    if (isInteracting) {
      ctx.strokeStyle = '#35D6E8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(this.facing * 6, 23);
      ctx.lineTo(this.facing * 20, 20);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(53, 214, 232, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(this.facing * 22, 20, 6 + (0.28 - this.interactTimer) * 20, 0, Math.PI * 2);
      ctx.stroke();
    }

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
