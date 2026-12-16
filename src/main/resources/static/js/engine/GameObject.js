/**
 * Reusable 2D game object system with spatial bounds, lifecycle hooks,
 * and specialized optical/prism/particle entities.
 */
export class GameObject {
    constructor({
        id = '',
        kind = 'generic',
        x = 0,
        y = 0,
        width = 0,
        height = 0,
        radius = 0,
        angle = 0,
        active = true,
        visible = true
    } = {}) {
        this.id = id;
        this.kind = kind;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.radius = radius;
        this.angle = angle;
        this.active = active;
        this.visible = visible;
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }

    getCircleBounds() {
        return {
            cx: this.x + this.width * 0.5,
            cy: this.y + this.height * 0.5,
            radius: this.radius || Math.min(this.width, this.height) * 0.4
        };
    }

    update(_dt, _context) {}
    render(_ctx, _context) {}
}

export class OpticalGameObject extends GameObject {
    constructor(elementConfig, cellW = 80, cellH = 80) {
        super({
            id: elementConfig.id,
            kind: elementConfig.type,
            x: elementConfig.x * cellW,
            y: elementConfig.y * cellH,
            width: cellW,
            height: cellH,
            radius: Math.min(cellW, cellH) * 0.36,
            angle: elementConfig.angle || 0
        });
        this.type = elementConfig.type;
        this.gridX = elementConfig.x;
        this.gridY = elementConfig.y;
        this.movable = Boolean(elementConfig.movable);
        this.rotatable = Boolean(elementConfig.rotatable);
        this.toggleable =
            elementConfig.type === 'UNDERWATER_SWITCH' ||
            elementConfig.type === 'ENV_SWITCH' ||
            elementConfig.type === 'MECH_SWITCH';
        this.envSwitch = elementConfig.type === 'ENV_SWITCH';
        this.mechSwitch = elementConfig.type === 'MECH_SWITCH';
        this.isClockworkGear = elementConfig.type === 'CLOCKWORK_GEAR';
        this.syncTrain = this.isClockworkGear ? elementConfig.linkedGateId : null;
        this.isGravityZone = elementConfig.type === 'GRAVITY_ZONE';
        this.isCoolingValve = elementConfig.type === 'COOLING_VALVE';
        this.coolCooldown = 0;
        this.isDistortionLens = elementConfig.type === 'DISTORTION_LENS';
        this.isRotatingReceiver = elementConfig.type === 'ROTATING_RECEIVER';
        this.orbitClock = 0;
        this.isSuspendedPlatform = elementConfig.type === 'SUSPENDED_PLATFORM';
        this.isMovingPrism = elementConfig.type === 'MOVING_PRISM';
        this.isIllusion = elementConfig.type === 'PHANTOM_ILLUSION';
        this.isHiddenOptic = elementConfig.type === 'HIDDEN_OPTIC';
        this.isVanishingPlatform = elementConfig.type === 'VANISHING_PLATFORM';
        this.discoveredByLight = !this.isHiddenOptic;
        this.illusionExposed = false;
        this.solidPhase = true;
        this.timedSwitch = elementConfig.type === 'TIMED_SWITCH';
        this.isHazard = elementConfig.type === 'HAZARD_ZONE';
        this.isIcePrism = elementConfig.type === 'ICE_PRISM';
        this.isIceBlock = elementConfig.type === 'ICE_BLOCK';
        this.isSecretPassage = elementConfig.type === 'SECRET_PASSAGE';
        this.isBonusRelic = elementConfig.type === 'BONUS_RELIC';
        this.vineCovered = typeof elementConfig.linkedGateId === 'string' && elementConfig.linkedGateId.startsWith('vine:');
        this.vineCleared = !this.vineCovered;
        this.passageOpen = false;
        this.collected = false;
        this.switchOn = this.toggleable ? Boolean(elementConfig.angle) : false;
        this.powerDuration = this.timedSwitch ? (elementConfig.beamColor === 'AMBER' ? 20.0 : 24.0) : 0;
        this.powerRemaining = this.timedSwitch && elementConfig.angle ? this.powerDuration : 0;
        this.cleared = false;
        this.melted = false;
        this.beamColor = elementConfig.beamColor || 'CYAN';
        this.linkedGateId = elementConfig.linkedGateId || null;
        this.energized = false;
        this.wrongColorHit = null;
        this.pulsePhase = Math.random() * Math.PI * 2;
    }

    syncGridDimensions(cellW, cellH) {
        this.x = this.gridX * cellW;
        this.y = this.gridY * cellH;
        this.width = cellW;
        this.height = cellH;
        this.radius = Math.min(cellW, cellH) * 0.36;
    }

    moveToGrid(gridX, gridY, cellW, cellH) {
        this.gridX = gridX;
        this.gridY = gridY;
        this.syncGridDimensions(cellW, cellH);
    }

    rotateStep(direction = 1) {
        if (!this.rotatable) {
            return false;
        }
        if (
            this.type === 'MIRROR' ||
            this.type === 'SPLITTER' ||
            this.type === 'FLOATING_PLATFORM' ||
            this.type === 'SUSPENDED_PLATFORM' ||
            this.type === 'VANISHING_PLATFORM'
        ) {
            this.angle = this.angle === 45 ? 135 : 45;
        } else {
            const step = direction < 0 ? 270 : 90;
            this.angle = (this.angle + step) % 360;
        }
        return true;
    }

    update(dt) {
        this.pulsePhase += dt * 4.5;
        if (this.timedSwitch && this.powerRemaining > 0) {
            this.powerRemaining = Math.max(0, this.powerRemaining - dt);
        }
    }
}

export class BeamParticle extends GameObject {
    constructor(segment, progress = 0, speed = 2.6) {
        super({
            kind: 'beam-particle',
            radius: 3.4
        });
        this.segment = segment;
        this.color = segment.color || 'CYAN';
        this.progress = progress;
        this.speed = speed;
    }

    update(dt, context) {
        this.progress += dt * this.speed;
        if (this.progress > 1) {
            this.active = false;
            return;
        }
        const { cellW, cellH } = context;
        const px = this.segment.fromX + (this.segment.toX - this.segment.fromX) * this.progress;
        const py = this.segment.fromY + (this.segment.toY - this.segment.fromY) * this.progress;
        this.x = (px + 0.5) * cellW - this.radius;
        this.y = (py + 0.5) * cellH - this.radius;
        this.width = this.radius * 2;
        this.height = this.radius * 2;
    }
}
