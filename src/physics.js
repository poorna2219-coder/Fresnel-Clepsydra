export const GRAVITY = 980;

export function applyGravity(body, dt, gravity = GRAVITY) {
  body.vy += gravity * dt;
}

export function integrateVelocity(body, dt) {
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}

export function applyHorizontalDamping(body, damping, dt) {
  const factor = Math.max(0, 1 - damping * dt);
  body.vx *= factor;
}
