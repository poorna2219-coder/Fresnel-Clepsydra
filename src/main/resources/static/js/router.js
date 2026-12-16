/**
 * Client-side screen navigation controller with smooth transitions and back-stack history.
 */
export class ScreenRouter {
    constructor({ initialScreen = 'main-menu', onChange = null } = {}) {
        this.screens = new Map();
        this.activeName = null;
        this.historyStack = [];
        this.onChange = onChange;
        this.transitionTimer = null;

        document.querySelectorAll('[data-screen]').forEach(el => {
            const name = el.dataset.screen;
            this.screens.set(name, el);
        });

        if (this.screens.has(initialScreen)) {
            this.activateImmediate(initialScreen);
        }
    }

    getCurrent() {
        return this.activeName;
    }

    canGoBack() {
        return this.historyStack.length > 0;
    }

    activateImmediate(screenName) {
        this.screens.forEach((el, name) => {
            const active = name === screenName;
            el.classList.toggle('is-active', active);
            el.classList.remove('is-leaving', 'is-entering');
            el.setAttribute('aria-hidden', String(!active));
        });
        this.activeName = screenName;
    }

    navigate(screenName, { pushHistory = true, clearHistory = false } = {}) {
        if (!this.screens.has(screenName)) {
            return;
        }
        const prevName = this.activeName;
        if (prevName === screenName) {
            return;
        }

        if (clearHistory) {
            this.historyStack = [];
        } else if (pushHistory && prevName) {
            this.historyStack.push(prevName);
        }

        this.performTransition(prevName, screenName);
    }

    back(fallback = 'main-menu') {
        const target = this.historyStack.pop() || fallback;
        if (target === this.activeName) {
            return;
        }
        this.performTransition(this.activeName, target);
    }

    performTransition(prevName, nextName) {
        if (this.transitionTimer) {
            clearTimeout(this.transitionTimer);
            this.transitionTimer = null;
        }

        const prevEl = prevName ? this.screens.get(prevName) : null;
        const nextEl = this.screens.get(nextName);

        this.screens.forEach((el, name) => {
            if (name !== prevName && name !== nextName) {
                el.classList.remove('is-active', 'is-entering', 'is-leaving');
                el.setAttribute('aria-hidden', 'true');
            }
        });

        if (prevEl) {
            prevEl.classList.remove('is-entering');
            prevEl.classList.add('is-leaving');
            prevEl.setAttribute('aria-hidden', 'true');
        }

        nextEl.classList.remove('is-leaving');
        nextEl.classList.add('is-active', 'is-entering');
        nextEl.setAttribute('aria-hidden', 'false');

        this.activeName = nextName;

        this.transitionTimer = setTimeout(() => {
            if (prevEl && this.activeName !== prevName) {
                prevEl.classList.remove('is-active', 'is-leaving');
            }
            nextEl.classList.remove('is-entering');
            this.transitionTimer = null;
        }, 260);

        if (typeof this.onChange === 'function') {
            this.onChange(nextName, prevName);
        }
    }
}
