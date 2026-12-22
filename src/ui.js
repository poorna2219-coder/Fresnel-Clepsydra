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
        subtitle: 'THE CELESTIAL BEACON',
        buttons: [
          { label: 'PLAY GAME', primary: true, onClick: this.callbacks.onStart },
          { label: 'LEVEL SELECTION', onClick: this.callbacks.onLevelSelect },
          { label: 'HOW TO PLAY', onClick: this.callbacks.onHowToPlay },
          { label: 'SETTINGS', onClick: this.callbacks.onSettings },
          { label: 'CREDITS', onClick: this.callbacks.onCredits },
        ],
      });
    } else if (scene === 'levelSelect') {
      const levels = state.levels ?? [];
      const buttons = levels.map((lvl, idx) => ({
        label: `LEVEL ${idx + 1}: ${lvl.name.toUpperCase()}`,
        onClick: () => this.callbacks.onSelectLevel(idx),
      }));
      buttons.push({ label: 'BACK TO MENU', onClick: this.callbacks.onMenu });
      this.renderPanel({
        title: 'LEVEL SELECTION',
        subtitle: 'CHOOSE A CHAMBER',
        buttons,
      });
    } else if (scene === 'howToPlay') {
      this.renderPanel({
        title: 'HOW TO PLAY',
        subtitle: 'CONTROLS & MECHANICS',
        bodyHtml: `
          <div class="ui-info-text">
            <p><strong>Move:</strong> A / D or Left / Right Arrow</p>
            <p><strong>Jump:</strong> W, Up Arrow, or Spacebar</p>
            <p><strong>Pause:</strong> Escape</p>
            <p style="margin-top: 0.75rem;">
              Guide the diver through ancient lighthouse chambers. Align crystal prisms to channel
              Fresnel light and unlock brass gates before the clepsydra drains.
            </p>
          </div>
        `,
        buttons: [{ label: 'BACK TO MENU', onClick: this.callbacks.onMenu }],
      });
    } else if (scene === 'settings') {
      this.renderSettingsPanel(state);
    } else if (scene === 'credits') {
      this.renderPanel({
        title: 'CREDITS',
        subtitle: 'THE CELESTIAL BEACON',
        bodyHtml: `
          <div class="ui-info-text">
            <p><strong>FRESNEL CLEPSYDRA</strong></p>
            <p>A Celestial Oceanpunk 2D Puzzle-Platformer.</p>
            <p style="margin-top: 0.65rem;">Engine, Procedural Art &amp; Web Audio: Built with HTML5 Canvas, ES Modules &amp; CSS.</p>
          </div>
        `,
        buttons: [{ label: 'BACK TO MENU', onClick: this.callbacks.onMenu }],
      });
    } else if (scene === 'paused') {
      this.renderPanel({
        title: 'PAUSED',
        subtitle: `Level ${state.levelIndex + 1}: ${state.levelName}`,
        buttons: [
          { label: 'RESUME', primary: true, onClick: this.callbacks.onResume },
          { label: 'RESTART', onClick: this.callbacks.onRestart },
          { label: 'MAIN MENU', onClick: this.callbacks.onMenu },
        ],
      });
    } else if (scene === 'levelComplete') {
      this.renderPanel({
        title: 'CHAMBER CLEARED',
        subtitle: `Level ${state.levelIndex + 1} complete.`,
        buttons: [
          { label: 'NEXT LEVEL', primary: true, onClick: this.callbacks.onNextLevel },
          { label: 'MAIN MENU', onClick: this.callbacks.onMenu },
        ],
      });
    } else if (scene === 'playing') {
      this.renderHud(state);
    }
  }

  renderPanel({ title, subtitle, bodyHtml = '', buttons = [] }) {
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

    if (bodyHtml) {
      const body = document.createElement('div');
      body.innerHTML = bodyHtml;
      panel.appendChild(body);
    }

    const stack = document.createElement('div');
    stack.className = 'ui-menu-stack';

    for (const btnConfig of buttons) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = btnConfig.primary ? 'ui-button ui-button-primary' : 'ui-button';
      btn.textContent = btnConfig.label;
      btn.addEventListener('click', btnConfig.onClick);
      stack.appendChild(btn);
    }

    panel.appendChild(stack);
    this.overlayEl.appendChild(panel);
  }

  renderSettingsPanel(state) {
    const panel = document.createElement('div');
    panel.className = 'ui-panel';

    const h1 = document.createElement('h1');
    h1.className = 'ui-title';
    h1.textContent = 'SETTINGS';

    const p = document.createElement('p');
    p.className = 'ui-subtitle';
    p.textContent = 'AUDIO & DISPLAY';

    panel.appendChild(h1);
    panel.appendChild(p);

    const muteRow = document.createElement('div');
    muteRow.className = 'ui-setting-row';
    const muteLabel = document.createElement('span');
    muteLabel.textContent = 'Ambient Music';
    const muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    muteBtn.className = 'ui-button';
    muteBtn.textContent = state.muted ? 'MUTED' : 'ON';
    muteBtn.addEventListener('click', () => {
      const nextMuted = !state.muted;
      state.muted = nextMuted;
      this.callbacks.onToggleMute(nextMuted);
      muteBtn.textContent = nextMuted ? 'MUTED' : 'ON';
    });
    muteRow.appendChild(muteLabel);
    muteRow.appendChild(muteBtn);

    const volRow = document.createElement('div');
    volRow.className = 'ui-setting-row';
    const volLabel = document.createElement('span');
    volLabel.textContent = 'Master Volume';
    const volInput = document.createElement('input');
    volInput.type = 'range';
    volInput.min = '0';
    volInput.max = '1';
    volInput.step = '0.05';
    volInput.value = String(state.volume ?? 0.4);
    volInput.addEventListener('input', (e) => {
      this.callbacks.onVolumeChange(parseFloat(e.target.value));
    });
    volRow.appendChild(volLabel);
    volRow.appendChild(volInput);

    panel.appendChild(muteRow);
    panel.appendChild(volRow);

    const stack = document.createElement('div');
    stack.className = 'ui-menu-stack';
    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'ui-button';
    backBtn.textContent = 'BACK TO MENU';
    backBtn.addEventListener('click', this.callbacks.onMenu);
    stack.appendChild(backBtn);

    panel.appendChild(stack);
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
