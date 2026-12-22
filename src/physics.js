export const GRAVITY = 1280;
export const MAX_FALL_SPEED = 780;

export function applyGravity(body, dt, gravity = GRAVITY) {
  body.vy = Math.min(MAX_FALL_SPEED, body.vy + gravity * dt);
}

export function applyHorizontalAcceleration(body, dir, accel, decel, maxSpeed, dt) {
  if (dir !== 0) {
    body.vx += dir * accel * dt;
    if (Math.abs(body.vx) > maxSpeed) {
      body.vx = Math.sign(body.vx) * maxSpeed;
    }
  } else {
    const drop = decel * dt;
    if (Math.abs(body.vx) <= drop) {
      body.vx = 0;
    } else {
      body.vx -= Math.sign(body.vx) * drop;
    }
  }
}

export function integrateHorizontal(body, dt) {
  body.x += body.vx * dt;
}

export function integrateVertical(body, dt) {
  body.y += body.vy * dt;
}
