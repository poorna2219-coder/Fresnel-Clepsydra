export class UIManager {
  constructor(overlayEl, callbacks) {
    this.overlayEl = overlayEl;
    this.callbacks = callbacks;
    this.hudRefs = null;
  }

  renderScene(scene, state) {
    this.hudRefs = null;
    this.overlayEl.innerHTML = '';

    if (scene === 'menu') {
      this.renderPanel({
        title: 'FRESNEL CLEPSYDRA',
        subtitle: 'Refract light. Master the flow of time.',
        buttons: [{ label: 'Start Game', onClick: this.callbacks.onStart }],
      });
    } else if (scene === 'paused') {
      this.renderPanel({
        title: 'PAUSED',
        subtitle: `Level ${state.levelIndex + 1}: ${state.levelName}`,
        buttons: [
          { label: 'Resume', onClick: this.callbacks.onResume },
          { label: 'Restart', onClick: this.callbacks.onRestart },
          { label: 'Main Menu', onClick: this.callbacks.onMenu },
        ],
      });
    } else if (scene === 'levelComplete') {
      this.renderPanel({
        title: 'CHAMBER CLEARED',
        subtitle: `Level ${state.levelIndex + 1} complete.`,
        buttons: [
          { label: 'Next Level', onClick: this.callbacks.onNextLevel },
          { label: 'Main Menu', onClick: this.callbacks.onMenu },
        ],
      });
    } else if (scene === 'playing') {
      this.renderHud(state);
    }
  }

  renderPanel({ title, subtitle, buttons }) {
    const panel = document.createElement('div');
    panel.className = 'ui-panel';

    const h1 = document.createElement('h1');
    h1.className = 'ui-title';
    h1.textContent = title;

    const p = document.createElement('p');
    p.className = 'ui-subtitle';
    p.textContent = subtitle;

    panel.appendChild(h1);
    panel.appendChild(p);

    for (const btnConfig of buttons) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ui-button';
      btn.textContent = btnConfig.label;
      btn.addEventListener('click', btnConfig.onClick);
      panel.appendChild(btn);
    }

    this.overlayEl.appendChild(panel);
  }

  renderHud(state) {
    const hud = document.createElement('div');
    hud.className = 'ui-hud';

    const levelBadge = document.createElement('div');
    levelBadge.className = 'ui-hud-badge';
    levelBadge.textContent = `Level ${state.levelIndex + 1}: ${state.levelName}`;

    const waterBadge = document.createElement('div');
    waterBadge.className = 'ui-hud-badge';
    waterBadge.textContent = `Clepsydra: ${Math.round(state.waterRatio * 100)}%`;

    hud.appendChild(levelBadge);
    hud.appendChild(waterBadge);
    this.overlayEl.appendChild(hud);

    this.hudRefs = { levelBadge, waterBadge };
  }

  updateHud(state) {
    if (!this.hudRefs) {
      return;
    }
    this.hudRefs.levelBadge.textContent = `Level ${state.levelIndex + 1}: ${state.levelName}`;
    this.hudRefs.waterBadge.textContent = `Clepsydra: ${Math.round(state.waterRatio * 100)}%`;
  }
}
