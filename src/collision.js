export function aabbIntersects(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function clampToBounds(body, width, height) {
  if (body.x < 0) {
    body.x = 0;
    body.vx = 0;
  } else if (body.x + body.w > width) {
    body.x = width - body.w;
    body.vx = 0;
  }

  if (body.y < 0) {
    body.y = 0;
    body.vy = 0;
  } else if (body.y + body.h > height) {
    body.y = height - body.h;
    body.vy = 0;
    body.onGround = true;
  }
}
