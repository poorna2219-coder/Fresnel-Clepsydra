/**
 * Unified mouse, touch, and keyboard input manager with pointer drag-and-drop,
 * key-repeat blocking, and configurable interaction cooldowns.
 */
export class InputManager {
    constructor(canvas, callbacks = {}) {
        this.canvas = canvas;
        this.callbacks = callbacks;
        this.enabled = true;

        this.config = {
            dragThresholdPx: 8,
            cooldownMs: 180
        };

        this.pointer = { x: -1, y: -1, inside: false };
        this.activePointerId = null;
        this.dragStartPt = null;
        this.isDragging = false;
        this.lastActionTimes = new Map();
        this.keysDown = new Set();

        this.onPointerDown = this.handlePointerDown.bind(this);
        this.onPointerMove = this.handlePointerMove.bind(this);
        this.onPointerUp = this.handlePointerUp.bind(this);
        this.onPointerCancel = this.handlePointerCancel.bind(this);
        this.onPointerLeave = this.handlePointerLeave.bind(this);
        this.onKeyDown = this.handleKeyDown.bind(this);
        this.onKeyUp = this.handleKeyUp.bind(this);

        this.bind();
    }

    configure(nextConfig = {}) {
        this.config = { ...this.config, ...nextConfig };
    }

    bind() {
        this.canvas.addEventListener('pointerdown', this.onPointerDown);
        this.canvas.addEventListener('pointermove', this.onPointerMove);
        this.canvas.addEventListener('pointerup', this.onPointerUp);
        this.canvas.addEventListener('pointercancel', this.onPointerCancel);
        this.canvas.addEventListener('pointerleave', this.onPointerLeave);
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
    }

    destroy() {
        this.canvas.removeEventListener('pointerdown', this.onPointerDown);
        this.canvas.removeEventListener('pointermove', this.onPointerMove);
        this.canvas.removeEventListener('pointerup', this.onPointerUp);
        this.canvas.removeEventListener('pointercancel', this.onPointerCancel);
        this.canvas.removeEventListener('pointerleave', this.onPointerLeave);
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
    }

    setEnabled(enabled) {
        this.enabled = enabled;
        if (!enabled) {
            this.resetPointerState();
        }
    }

    canTriggerAction(actionKey, overrideCooldownMs = null) {
        const cooldown = overrideCooldownMs ?? this.config.cooldownMs;
        const now = performance.now();
        const prev = this.lastActionTimes.get(actionKey) || 0;
        if (now - prev < cooldown) {
            return false;
        }
        this.lastActionTimes.set(actionKey, now);
        return true;
    }

    toLogicalCanvasPoint(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) {
            return { x: 0, y: 0 };
        }
        const logicalW = Number(this.canvas.dataset.logicalWidth) || this.canvas.width;
        const logicalH = Number(this.canvas.dataset.logicalHeight) || this.canvas.height;
        return {
            x: ((clientX - rect.left) / rect.width) * logicalW,
            y: ((clientY - rect.top) / rect.height) * logicalH
        };
    }

    handlePointerDown(event) {
        if (!this.enabled || (event.pointerType === 'mouse' && event.button !== 0)) {
            return;
        }
        if (this.activePointerId !== null) {
            return;
        }
        const pt = this.toLogicalCanvasPoint(event.clientX, event.clientY);
        this.activePointerId = event.pointerId;
        this.dragStartPt = pt;
        this.isDragging = false;
        this.pointer.x = pt.x;
        this.pointer.y = pt.y;
        this.pointer.inside = true;

        try {
            this.canvas.setPointerCapture(event.pointerId);
        } catch {
            // Pointer capture optional on synthetic events.
        }
    }

    handlePointerMove(event) {
        const pt = this.toLogicalCanvasPoint(event.clientX, event.clientY);
        this.pointer.x = pt.x;
        this.pointer.y = pt.y;
        this.pointer.inside = true;

        if (!this.enabled) {
            return;
        }

        if (this.activePointerId === event.pointerId && this.dragStartPt) {
            const dist = Math.hypot(pt.x - this.dragStartPt.x, pt.y - this.dragStartPt.y);
            if (!this.isDragging && dist >= this.config.dragThresholdPx) {
                const started = this.callbacks.onDragStart?.(this.dragStartPt);
                if (started) {
                    this.isDragging = true;
                }
            }
            if (this.isDragging) {
                this.callbacks.onDragMove?.(pt);
                return;
            }
        }

        this.callbacks.onPointerMove?.(pt);
    }

    handlePointerUp(event) {
        if (this.activePointerId !== event.pointerId) {
            return;
        }
        const pt = this.toLogicalCanvasPoint(event.clientX, event.clientY);

        try {
            if (this.canvas.hasPointerCapture(event.pointerId)) {
                this.canvas.releasePointerCapture(event.pointerId);
            }
        } catch {
            // Ignore release errors.
        }

        if (this.enabled) {
            if (this.isDragging) {
                this.callbacks.onDragEnd?.(pt);
            } else if (this.canTriggerAction('pointer-click', Math.min(120, this.config.cooldownMs))) {
                this.callbacks.onPointerClick?.(pt);
            }
        }
        this.resetPointerState();
    }

    handlePointerCancel(event) {
        if (this.activePointerId !== event.pointerId) {
            return;
        }
        if (this.isDragging) {
            this.callbacks.onDragCancel?.();
        }
        this.resetPointerState();
    }

    handlePointerLeave() {
        this.pointer.inside = false;
        if (!this.isDragging) {
            this.callbacks.onPointerLeave?.();
        }
    }

    resetPointerState() {
        this.activePointerId = null;
        this.dragStartPt = null;
        this.isDragging = false;
    }

    handleKeyDown(event) {
        this.keysDown.add(event.key);

        const tag = event.target?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') {
            return;
        }

        const key = event.key.toLowerCase();

        if (event.key === 'Escape') {
            if (event.repeat || !this.canTriggerAction('pause')) {
                return;
            }
            event.preventDefault();
            this.callbacks.onTogglePause?.();
            return;
        }

        if (!this.enabled) {
            return;
        }

        // Prevent accidental repeated triggers while holding down action keys
        if (key === ' ' || event.code === 'Space') {
            event.preventDefault();
            if (!event.repeat && this.canTriggerAction('activate')) {
                this.callbacks.onActivateSelected?.();
            }
        } else if (key === 'e') {
            event.preventDefault();
            if (!event.repeat && this.canTriggerAction('interact')) {
                this.callbacks.onInteractMechanism?.();
            }
        } else if (key === 'r') {
            event.preventDefault();
            if (!event.repeat && this.canTriggerAction('restart', Math.max(450, this.config.cooldownMs))) {
                this.callbacks.onRestartLevel?.();
            }
        } else if (key === 'q') {
            event.preventDefault();
            if (!event.repeat && this.canTriggerAction('rotate-ccw')) {
                this.callbacks.onRotateCcw?.();
            }
        } else if (key === 'tab') {
            event.preventDefault();
            if (this.canTriggerAction('cycle', 100)) {
                this.callbacks.onCycleOptic?.();
            }
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            this.callbacks.onNavigateSelectable?.(0, -1);
        } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            this.callbacks.onNavigateSelectable?.(0, 1);
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            this.callbacks.onNavigateSelectable?.(-1, 0);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            this.callbacks.onNavigateSelectable?.(1, 0);
        }
    }

    handleKeyUp(event) {
        this.keysDown.delete(event.key);
    }
}
