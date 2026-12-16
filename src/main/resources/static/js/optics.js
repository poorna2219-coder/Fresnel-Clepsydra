/**
 * Pure 2D grid optical raytracing engine for Fresnel Clepsydra.
 */

export function angleToVector(angle) {
    const normalized = ((angle % 360) + 360) % 360;
    switch (normalized) {
        case 0:
            return { dx: 1, dy: 0 };
        case 90:
            return { dx: 0, dy: 1 };
        case 180:
            return { dx: -1, dy: 0 };
        case 270:
            return { dx: 0, dy: -1 };
        default:
            return { dx: 1, dy: 0 };
    }
}

export function reflectAngle(dx, dy, mirrorAngle) {
    const normalized = ((mirrorAngle % 180) + 180) % 180;
    if (normalized === 45) {
        return { dx: -dy, dy: -dx };
    }
    return { dx: dy, dy: dx };
}

export function nextElementAngle(element) {
    if (element.type === 'MIRROR' || element.type === 'SPLITTER') {
        return element.angle === 45 ? 135 : 45;
    }
    return (element.angle + 90) % 360;
}

export function traceChamberOptics(cols, rows, elements) {
    const grid = new Map();
    const nodes = [];

    for (const el of elements) {
        grid.set(`${el.x},${el.y}`, el);
        if (el.type === 'RESONANCE_NODE') {
            nodes.push(el.id);
        }
    }

    const queue = [];
    for (const el of elements) {
        if (el.type === 'EMITTER') {
            const vec = angleToVector(el.angle);
            queue.push({ x: el.x, y: el.y, dx: vec.dx, dy: vec.dy });
        }
    }

    const segments = [];
    const litNodes = new Set();
    const visitedStates = new Set();
    let receiverLit = false;

    const maxStepsPerRay = cols * rows * 2;

    while (queue.length > 0) {
        const ray = queue.shift();
        let { x, y, dx, dy } = ray;
        let steps = 0;

        while (steps < maxStepsPerRay) {
            steps += 1;
            const stateKey = `${x},${y},${dx},${dy}`;
            if (visitedStates.has(stateKey)) {
                break;
            }
            visitedStates.add(stateKey);

            const nx = x + dx;
            const ny = y + dy;

            if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) {
                segments.push({
                    fromX: x,
                    fromY: y,
                    toX: x + dx * 0.5,
                    toY: y + dy * 0.5
                });
                break;
            }

            segments.push({ fromX: x, fromY: y, toX: nx, toY: ny });

            const target = grid.get(`${nx},${ny}`);
            if (!target) {
                x = nx;
                y = ny;
                continue;
            }

            if (target.type === 'RESONANCE_NODE') {
                litNodes.add(target.id);
                x = nx;
                y = ny;
                continue;
            }

            if (target.type === 'RECEIVER') {
                receiverLit = true;
                break;
            }

            if (target.type === 'OBSTACLE' || target.type === 'EMITTER') {
                break;
            }

            if (target.type === 'MIRROR') {
                const refl = reflectAngle(dx, dy, target.angle);
                queue.push({ x: nx, y: ny, dx: refl.dx, dy: refl.dy });
                break;
            }

            if (target.type === 'SPLITTER') {
                const refl = reflectAngle(dx, dy, target.angle);
                queue.push({ x: nx, y: ny, dx, dy });
                queue.push({ x: nx, y: ny, dx: refl.dx, dy: refl.dy });
                break;
            }

            if (target.type === 'FRESNEL_LENS') {
                const out = angleToVector(target.angle);
                if (dx === -out.dx && dy === -out.dy) {
                    break;
                }
                queue.push({ x: nx, y: ny, dx: out.dx, dy: out.dy });
                break;
            }

            break;
        }
    }

    const totalNodes = nodes.length;
    const solved = receiverLit && litNodes.size === totalNodes;

    return {
        segments,
        litNodes,
        totalNodes,
        receiverLit,
        solved
    };
}
