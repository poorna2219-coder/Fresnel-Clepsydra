/**
 * 2D Physics & Collision Detection module for optical rays, rotating prisms,
 * colored light receivers, bounding boxes, and reflection/refraction.
 */

export function aabbIntersects(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

export function pointInRect(px, py, rect) {
    return (
        px >= rect.x &&
        px <= rect.x + rect.width &&
        py >= rect.y &&
        py <= rect.y + rect.height
    );
}

export function pointInCircle(px, py, circle) {
    const dx = px - circle.cx;
    const dy = py - circle.cy;
    return dx * dx + dy * dy <= circle.radius * circle.radius;
}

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

export class PhysicsEngine {
    pickObjectAtPoint(px, py, objects) {
        for (let i = objects.length - 1; i >= 0; i--) {
            const obj = objects[i];
            if (!obj.active || !obj.visible) {
                continue;
            }
            if (pointInRect(px, py, obj.getBounds())) {
                return obj;
            }
        }
        return null;
    }

    solveOptics(cols, rows, opticalObjects, envState = {}) {
        const grid = new Map();
        const nodes = [];
        const receivers = [];
        const activeSwitchChannels = new Set();
        const activeCircuits = new Set();
        const blackoutActive = Boolean(envState.blackoutActive);
        const pressurePsi = Number.isFinite(envState.pressurePsi) ? envState.pressurePsi : 15;
        const temperatureC = Number.isFinite(envState.temperatureC) ? envState.temperatureC : 15;
        const gravityInverted = Boolean(envState.gravityInverted);
        const vanishSolid = envState.vanishSolid !== false;

        for (const obj of opticalObjects) {
            obj.energized = false;
            obj.wrongColorHit = null;
            obj.cleared = false;
            obj.rayDiscovered = false;
            obj.passageOpen = false;
            obj.solidPhase = obj.type === 'VANISHING_PLATFORM' ? vanishSolid : true;
            obj.melted = obj.type === 'ICE_PRISM' ? temperatureC >= 5 : false;
            grid.set(`${obj.gridX},${obj.gridY}`, obj);
            if (obj.type === 'RESONANCE_NODE') {
                nodes.push(obj.id);
            } else if (obj.type === 'RECEIVER' || obj.type === 'ROTATING_RECEIVER') {
                receivers.push(obj);
            } else if ((obj.type === 'UNDERWATER_SWITCH' || obj.type === 'ENV_SWITCH' || obj.type === 'MECH_SWITCH') && obj.switchOn) {
                obj.energized = true;
                activeSwitchChannels.add(obj.linkedGateId || obj.id);
            } else if (obj.type === 'TIMED_SWITCH' && obj.powerRemaining > 0 && !blackoutActive) {
                obj.energized = true;
                activeCircuits.add(obj.linkedGateId || obj.id);
            }
        }

        const queue = [];
        for (const obj of opticalObjects) {
            if (obj.type === 'EMITTER') {
                obj.energized = true;
                const vec = angleToVector(obj.angle);
                queue.push({
                    x: obj.gridX,
                    y: obj.gridY,
                    dx: vec.dx,
                    dy: vec.dy,
                    color: obj.beamColor || 'CYAN',
                    distorted: false
                });
            }
        }

        const segments = [];
        const collisions = [];
        const litNodes = new Set();
        const litReceivers = new Set();
        const visitedStates = new Set();

        const maxStepsPerRay = cols * rows * 2;

        while (queue.length > 0) {
            const ray = queue.shift();
            let { x, y, dx, dy, color, distorted } = ray;
            let steps = 0;

            while (steps < maxStepsPerRay) {
                steps += 1;
                const stateKey = `${x},${y},${dx},${dy},${color},${distorted ? 1 : 0}`;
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
                        toY: y + dy * 0.5,
                        color,
                        distorted: Boolean(distorted)
                    });
                    break;
                }

                segments.push({ fromX: x, fromY: y, toX: nx, toY: ny, color, distorted: Boolean(distorted) });

                const target = grid.get(`${nx},${ny}`);
                if (!target) {
                    x = nx;
                    y = ny;
                    continue;
                }

                collisions.push({ gridX: nx, gridY: ny, type: target.type, color });

                if (target.type === 'RESONANCE_NODE') {
                    target.energized = true;
                    litNodes.add(target.id);
                    x = nx;
                    y = ny;
                    continue;
                }

                if (target.type === 'RECEIVER') {
                    const reqColor = target.beamColor || 'CYAN';
                    if (reqColor === 'ANY' || reqColor === color) {
                        target.energized = true;
                        litReceivers.add(target.id);
                    } else if (!target.energized) {
                        target.wrongColorHit = color;
                    }
                    break;
                }

                if (target.type === 'ROTATING_RECEIVER') {
                    const reqColor = target.beamColor || 'CYAN';
                    const recvDir = angleToVector(target.angle);
                    const colorOk = reqColor === 'ANY' || reqColor === color;
                    const dirOk = dx === recvDir.dx && dy === recvDir.dy;
                    if (colorOk && dirOk) {
                        target.energized = true;
                        litReceivers.add(target.id);
                    } else if (!target.energized) {
                        target.wrongColorHit = colorOk ? 'APERTURE ANGLE' : color;
                    }
                    break;
                }

                if (target.type === 'OBSTACLE' || target.type === 'EMITTER' || target.type === 'HAZARD_ZONE') {
                    break;
                }

                if (target.vineCovered && !target.vineCleared) {
                    // Dense coastal vines smother mechanism until cleared by explorer
                    break;
                }

                if (target.type === 'PHANTOM_ILLUSION') {
                    // Beams pierce straight through spectral mirages, exposing them as illusions
                    target.illusionExposed = true;
                    target.energized = true;
                    x = nx;
                    y = ny;
                    continue;
                }

                if (target.type === 'VANISHING_PLATFORM') {
                    target.solidPhase = vanishSolid;
                    if (!vanishSolid) {
                        // Phased out ghostly platform lets beams pass straight through
                        x = nx;
                        y = ny;
                        continue;
                    }
                    target.energized = true;
                    const refl = reflectAngle(dx, dy, target.angle);
                    queue.push({ x: nx, y: ny, dx: refl.dx, dy: refl.dy, color, distorted });
                    break;
                }

                if (target.type === 'MIRROR' || target.type === 'FLOATING_PLATFORM' || target.type === 'SUSPENDED_PLATFORM') {
                    target.energized = true;
                    const refl = reflectAngle(dx, dy, target.angle);
                    queue.push({ x: nx, y: ny, dx: refl.dx, dy: refl.dy, color, distorted });
                    break;
                }

                if (target.type === 'GRAVITY_ZONE') {
                    if (gravityInverted) {
                        target.energized = true;
                        x = nx;
                        y = ny;
                        continue;
                    }
                    // Normal gravity well warps incoming beam downward/sideways off target
                    const warpDx = dx === 0 ? 1 : 0;
                    const warpDy = dx === 0 ? 0 : 1;
                    queue.push({ x: nx, y: ny, dx: warpDx, dy: warpDy, color, distorted: true });
                    break;
                }

                if (target.type === 'COOLING_VALVE') {
                    // Beam passes cleanly through cryo nozzle while boosting passive cooling 1.8x
                    target.energized = true;
                    x = nx;
                    y = ny;
                    continue;
                }

                if (target.type === 'UNDERWATER_SWITCH' || target.type === 'TIMED_SWITCH' || target.type === 'ENV_SWITCH' || target.type === 'MECH_SWITCH') {
                    x = nx;
                    y = ny;
                    continue;
                }

                if (target.type === 'BONUS_RELIC') {
                    target.energized = true;
                    target.rayDiscovered = true;
                    x = nx;
                    y = ny;
                    continue;
                }

                if (target.type === 'SECRET_PASSAGE') {
                    const isOpen = Boolean(target.linkedGateId && activeSwitchChannels.has(target.linkedGateId));
                    target.passageOpen = isOpen;
                    if (isOpen) {
                        target.energized = true;
                        x = nx;
                        y = ny;
                        continue;
                    }
                    break;
                }

                if (target.type === 'BUBBLE_OBSTACLE') {
                    const isCleared = target.linkedGateId === 'pressure-25'
                        ? pressurePsi >= 25
                        : Boolean(target.linkedGateId && activeSwitchChannels.has(target.linkedGateId));
                    target.cleared = isCleared;
                    if (isCleared) {
                        target.energized = true;
                        x = nx;
                        y = ny;
                        continue;
                    }
                    break;
                }

                if (target.type === 'SPLITTER') {
                    target.energized = true;
                    const refl = reflectAngle(dx, dy, target.angle);
                    queue.push({ x: nx, y: ny, dx, dy, color, distorted });
                    queue.push({ x: nx, y: ny, dx: refl.dx, dy: refl.dy, color, distorted });
                    break;
                }

                if (target.type === 'FRESNEL_LENS') {
                    const out = angleToVector(target.angle);
                    if (dx === -out.dx && dy === -out.dy) {
                        break;
                    }
                    target.energized = true;
                    queue.push({ x: nx, y: ny, dx: out.dx, dy: out.dy, color, distorted });
                    break;
                }

                if (target.type === 'DISTORTION_LENS') {
                    const out = angleToVector(target.angle);
                    if (dx === -out.dx && dy === -out.dy) {
                        break;
                    }
                    target.energized = true;
                    queue.push({ x: nx, y: ny, dx: out.dx, dy: out.dy, color, distorted: true });
                    break;
                }

                if (target.type === 'PRISM' || target.type === 'CLOCKWORK_GEAR' || target.type === 'MOVING_PRISM' || target.type === 'HIDDEN_OPTIC') {
                    if (target.type === 'HIDDEN_OPTIC') {
                        target.discoveredByLight = true;
                    }
                    const out = angleToVector(target.angle);
                    if (dx === -out.dx && dy === -out.dy) {
                        break;
                    }
                    target.energized = true;
                    const refractedColor = target.beamColor || 'AMBER';
                    queue.push({ x: nx, y: ny, dx: out.dx, dy: out.dy, color: refractedColor, distorted });
                    break;
                }

                if (target.type === 'CENTRAL_BEACON') {
                    target.energized = true;
                    const beaconColor = target.beamColor || color;
                    for (const offset of [0, 90, 270]) {
                        const out = angleToVector(target.angle + offset);
                        queue.push({ x: nx, y: ny, dx: out.dx, dy: out.dy, color: beaconColor, distorted });
                    }
                    break;
                }

                if (target.type === 'ICE_PRISM') {
                    if (temperatureC < 5) {
                        // Frozen solid crystal scatters incoming ray until warmed >= +5°C
                        break;
                    }
                    const out = angleToVector(target.angle);
                    if (dx === -out.dx && dy === -out.dy) {
                        break;
                    }
                    target.energized = true;
                    target.melted = true;
                    const refractedColor = target.beamColor || 'CYAN';
                    queue.push({ x: nx, y: ny, dx: out.dx, dy: out.dy, color: refractedColor, distorted });
                    break;
                }

                if (target.type === 'ICE_BLOCK') {
                    const isMelted = target.beamColor === 'AMBER'
                        ? color === 'AMBER'
                        : temperatureC >= 10;
                    target.melted = isMelted;
                    if (isMelted) {
                        target.energized = true;
                        x = nx;
                        y = ny;
                        continue;
                    }
                    break;
                }

                break;
            }
        }

        const gateLightMap = {};
        for (const rec of receivers) {
            if (rec.linkedGateId) {
                gateLightMap[rec.linkedGateId] = litReceivers.has(rec.id);
            }
        }

        const totalNodes = nodes.length;
        const totalReceivers = receivers.length;
        const allReceiversLit = totalReceivers > 0 && litReceivers.size === totalReceivers;

        return {
            segments,
            collisions,
            litNodes,
            totalNodes,
            litReceivers,
            totalReceivers,
            gateLightMap,
            activeCircuits,
            blackoutActive,
            receiverLit: allReceiversLit,
            solved: allReceiversLit && litNodes.size === totalNodes
        };
    }

    detectParticleHits(particles, opticalObjects) {
        const hits = [];
        for (const particle of particles) {
            if (!particle.active) {
                continue;
            }
            const pBounds = particle.getBounds();
            for (const obj of opticalObjects) {
                if ((obj.type === 'RESONANCE_NODE' || obj.type === 'RECEIVER') && aabbIntersects(pBounds, obj.getBounds())) {
                    hits.push({ particleId: particle.id, targetId: obj.id });
                }
            }
        }
        return hits;
    }
}
