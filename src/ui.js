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
      this.renderLevelSelectPanel(state);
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
    } else if (scene === 'loading') {
      this.renderPanel({
        title: 'FRESNEL CLEPSYDRA',
        subtitle: 'IGNITING THE CELESTIAL BEACON...',
        buttons: [],
      });
    } else if (scene === 'victory') {
      this.renderPanel({
        title: 'THE BEACON HAS BEEN RESTORED',
        subtitle: 'Beyond the fog, the light endures.',
        buttons: [
          { label: 'REPLAY GAME', primary: true, onClick: this.callbacks.onStart },
          { label: 'LEVEL SELECTION', onClick: this.callbacks.onLevelSelect },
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

  renderLevelSelectPanel(state) {
    const panel = document.createElement('div');
    panel.className = 'ui-panel';

    const h1 = document.createElement('h1');
    h1.className = 'ui-title';
    h1.textContent = 'LEVEL SELECTION';

    const p = document.createElement('p');
    p.className = 'ui-subtitle';
    p.textContent = 'CHOOSE A CHAMBER';

    panel.appendChild(h1);
    panel.appendChild(p);

    const grid = document.createElement('div');
    grid.className = 'ui-level-grid';

    const cards = state.levelCards ?? [];
    for (const card of cards) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ui-level-card';
      btn.disabled = !card.unlocked;

      const left = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'ui-level-card-title';
      title.textContent = `${card.index + 1}. ${card.name}`;
      const desc = document.createElement('div');
      desc.className = 'ui-level-card-desc';
      desc.textContent = card.description;
      left.appendChild(title);
      left.appendChild(desc);

      const right = document.createElement('div');
      right.className = 'ui-level-card-meta';
      const starsStr = card.completed ? '★'.repeat(card.stars) + '☆'.repeat(3 - card.stars) : (card.unlocked ? 'UNLOCKED' : 'LOCKED');
      right.innerHTML = `<div>${card.difficulty}</div><div>${starsStr}</div>`;

      btn.appendChild(left);
      btn.appendChild(right);
      if (card.unlocked) {
        btn.addEventListener('click', () => this.callbacks.onSelectLevel(card.index));
      }
      grid.appendChild(btn);
    }

    panel.appendChild(grid);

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

  renderSettingsPanel(state) {
    const panel = document.createElement('div');
    panel.className = 'ui-panel';

    const h1 = document.createElement('h1');
    h1.className = 'ui-title';
    h1.textContent = 'SETTINGS';

    const p = document.createElement('p');
    p.className = 'ui-subtitle';
    p.textContent = 'AUDIO, DISPLAY & ACCESSIBILITY';

    panel.appendChild(h1);
    panel.appendChild(p);

    const addToggleRow = (label, initial, onToggle) => {
      const row = document.createElement('div');
      row.className = 'ui-setting-row';
      const lbl = document.createElement('span');
      lbl.textContent = label;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ui-button';
      let current = Boolean(initial);
      btn.textContent = current ? 'ON' : 'OFF';
      btn.addEventListener('click', () => {
        current = !current;
        btn.textContent = current ? 'ON' : 'OFF';
        onToggle(current);
      });
      row.appendChild(lbl);
      row.appendChild(btn);
      panel.appendChild(row);
    };

    const addSliderRow = (label, initial, onChange) => {
      const row = document.createElement('div');
      row.className = 'ui-setting-row';
      const lbl = document.createElement('span');
      lbl.textContent = label;
      const input = document.createElement('input');
      input.type = 'range';
      input.min = '0';
      input.max = '1';
      input.step = '0.05';
      input.value = String(initial ?? 0.5);
      input.addEventListener('input', (e) => onChange(parseFloat(e.target.value)));
      row.appendChild(lbl);
      row.appendChild(input);
      panel.appendChild(row);
    };

    addToggleRow('Audio Enabled', !state.muted, (enabled) => this.callbacks.onToggleMute(!enabled));
    addSliderRow('Master Volume', state.volume, (v) => this.callbacks.onVolumeChange(v));
    addSliderRow('Music Volume', state.musicVolume, (v) => this.callbacks.onMusicVolumeChange(v));
    addSliderRow('SFX Volume', state.sfxVolume, (v) => this.callbacks.onSfxVolumeChange(v));
    addToggleRow('Screen Shake', state.screenShake, (v) => this.callbacks.onScreenShakeChange(v));
    addToggleRow('Reduced Effects', state.reducedEffects, (v) => this.callbacks.onReducedEffectsChange(v));

    // Graphics Quality row
    const gfxRow = document.createElement('div');
    gfxRow.className = 'ui-setting-row';
    const gfxLbl = document.createElement('span');
    gfxLbl.textContent = 'Graphics Quality';
    const gfxBtn = document.createElement('button');
    gfxBtn.type = 'button';
    gfxBtn.className = 'ui-button';
    const qualities = ['HIGH', 'MEDIUM', 'LOW'];
    let qIdx = Math.max(0, qualities.indexOf((state.graphicsQuality ?? 'HIGH').toUpperCase()));
    gfxBtn.textContent = qualities[qIdx];
    gfxBtn.addEventListener('click', () => {
      qIdx = (qIdx + 1) % qualities.length;
      gfxBtn.textContent = qualities[qIdx];
      this.callbacks.onGraphicsQualityChange(qualities[qIdx]);
    });
    gfxRow.appendChild(gfxLbl);
    gfxRow.appendChild(gfxBtn);
    panel.appendChild(gfxRow);

    // Fullscreen & Reset Progress
    const stack = document.createElement('div');
    stack.className = 'ui-menu-stack';

    const fsBtn = document.createElement('button');
    fsBtn.type = 'button';
    fsBtn.className = 'ui-button';
    fsBtn.textContent = 'TOGGLE FULLSCREEN';
    fsBtn.addEventListener('click', this.callbacks.onToggleFullscreen);
    stack.appendChild(fsBtn);

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'ui-button';
    resetBtn.textContent = 'RESET PROGRESS';

    const confirmBox = document.createElement('div');
    confirmBox.style.display = 'none';
    confirmBox.style.marginTop = '0.4rem';
    confirmBox.innerHTML = '<div class="ui-info-text" style="text-align:center;margin-bottom:0.4rem;">Erase all saved level progress?</div>';
    const confirmYes = document.createElement('button');
    confirmYes.type = 'button';
    confirmYes.className = 'ui-button';
    confirmYes.textContent = 'CONFIRM RESET';
    confirmYes.addEventListener('click', () => {
      this.callbacks.onResetProgress();
      confirmBox.style.display = 'none';
      resetBtn.textContent = 'PROGRESS RESET';
    });
    const confirmNo = document.createElement('button');
    confirmNo.type = 'button';
    confirmNo.className = 'ui-button';
    confirmNo.textContent = 'CANCEL';
    confirmNo.addEventListener('click', () => {
      confirmBox.style.display = 'none';
    });
    confirmBox.appendChild(confirmYes);
    confirmBox.appendChild(confirmNo);

    resetBtn.addEventListener('click', () => {
      confirmBox.style.display = 'block';
    });

    stack.appendChild(resetBtn);
    stack.appendChild(confirmBox);

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'ui-button ui-button-primary';
    backBtn.textContent = 'BACK TO MENU';
    backBtn.addEventListener('click', this.callbacks.onMenu);
    stack.appendChild(backBtn);

    panel.appendChild(stack);
    this.overlayEl.appendChild(panel);
  }

  renderLevelSelectPanel(state) {
    const panel = document.createElement('div');
    panel.className = 'ui-panel';

    const h1 = document.createElement('h1');
    h1.className = 'ui-title';
    h1.textContent = 'LEVEL SELECTION';

    const p = document.createElement('p');
    p.className = 'ui-subtitle';
    p.textContent = 'CHOOSE A CHAMBER';

    panel.appendChild(h1);
    panel.appendChild(p);

    const grid = document.createElement('div');
    grid.className = 'ui-level-grid';

    const cards = state.levelCards ?? [];
    for (const card of cards) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ui-level-card';
      btn.disabled = !card.unlocked;

      const left = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'ui-level-card-title';
      title.textContent = `${card.index + 1}. ${card.name}`;
      const desc = document.createElement('div');
      desc.className = 'ui-level-card-desc';
      desc.textContent = card.description;
      left.appendChild(title);
      left.appendChild(desc);

      const right = document.createElement('div');
      right.className = 'ui-level-card-meta';
      const starsStr = card.completed ? '★'.repeat(card.stars) + '☆'.repeat(3 - card.stars) : (card.unlocked ? 'UNLOCKED' : 'LOCKED');
      right.innerHTML = `<div>${card.difficulty}</div><div>${starsStr}</div>`;

      btn.appendChild(left);
      btn.appendChild(right);
      if (card.unlocked) {
        btn.addEventListener('click', () => this.callbacks.onSelectLevel(card.index));
      }
      grid.appendChild(btn);
    }

    panel.appendChild(grid);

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

    const topRow = document.createElement('div');
    topRow.className = 'ui-hud-top';

    // Left panel: Level & Objective
    const leftPanel = document.createElement('div');
    leftPanel.className = 'ui-hud-panel';
    const levelEl = document.createElement('div');
    levelEl.className = 'ui-hud-level';
    const objEl = document.createElement('div');
    objEl.className = 'ui-hud-objective';
    leftPanel.appendChild(levelEl);
    leftPanel.appendChild(objEl);

    // Right panel: Metrics & Controls
    const rightPanel = document.createElement('div');
    rightPanel.className = 'ui-hud-panel ui-hud-metrics';

    const waterMetric = this.createMeterMetric('Water Vessel', 'ui-meter-fill');
    const beaconMetric = this.createMeterMetric('Beacon Energy', 'ui-meter-fill ui-meter-fill-gold');

    const fogMetric = document.createElement('div');
    fogMetric.className = 'ui-metric';
    fogMetric.style.minWidth = '72px';
    const fogLabel = document.createElement('div');
    fogLabel.className = 'ui-metric-label';
    fogLabel.innerHTML = '<span>Fog</span>';
    const fogValue = document.createElement('span');
    fogLabel.appendChild(fogValue);
    fogMetric.appendChild(fogLabel);

    const gatePill = document.createElement('div');
    gatePill.className = 'ui-gate-pill';

    const actions = document.createElement('div');
    actions.className = 'ui-hud-actions';
    const pauseBtn = document.createElement('button');
    pauseBtn.type = 'button';
    pauseBtn.className = 'ui-hud-btn';
    pauseBtn.textContent = 'PAUSE';
    pauseBtn.addEventListener('click', this.callbacks.onPause);

    const restartBtn = document.createElement('button');
    restartBtn.type = 'button';
    restartBtn.className = 'ui-hud-btn';
    restartBtn.textContent = 'RESTART';
    restartBtn.addEventListener('click', this.callbacks.onRestart);

    actions.appendChild(pauseBtn);
    actions.appendChild(restartBtn);

    rightPanel.appendChild(waterMetric.root);
    rightPanel.appendChild(beaconMetric.root);
    rightPanel.appendChild(fogMetric);
    rightPanel.appendChild(gatePill);
    rightPanel.appendChild(actions);

    topRow.appendChild(leftPanel);
    topRow.appendChild(rightPanel);

    // Bottom row: Contextual notification toast & interaction instructions
    const bottomRow = document.createElement('div');
    bottomRow.className = 'ui-hud-bottom';

    const toast = document.createElement('div');
    toast.className = 'ui-toast';

    const hint = document.createElement('div');
    hint.className = 'ui-controls-hint';
    hint.textContent = 'A / D or Arrows: Move  •  Space: Jump  •  E: Interact  •  R: Restart  •  Esc: Pause';

    bottomRow.appendChild(toast);
    bottomRow.appendChild(hint);

    hud.appendChild(topRow);
    hud.appendChild(bottomRow);
    this.overlayEl.appendChild(hud);

    this.hudRefs = {
      levelEl,
      objEl,
      waterValue: waterMetric.valueEl,
      waterFill: waterMetric.fillEl,
      beaconValue: beaconMetric.valueEl,
      beaconFill: beaconMetric.fillEl,
      fogValue,
      gatePill,
      toast,
      toastTimer: null,
    };

    this.updateHud(state);
  }

  createMeterMetric(title, fillClass) {
    const root = document.createElement('div');
    root.className = 'ui-metric';

    const label = document.createElement('div');
    label.className = 'ui-metric-label';
    const titleSpan = document.createElement('span');
    titleSpan.textContent = title;
    const valueEl = document.createElement('span');
    label.appendChild(titleSpan);
    label.appendChild(valueEl);

    const track = document.createElement('div');
    track.className = 'ui-meter-track';
    const fillEl = document.createElement('div');
    fillEl.className = fillClass;
    track.appendChild(fillEl);

    root.appendChild(label);
    root.appendChild(track);
    return { root, valueEl, fillEl };
  }

  showNotification(message) {
    if (!this.hudRefs || !this.hudRefs.toast) {
      return;
    }
    const toast = this.hudRefs.toast;
    toast.textContent = message;
    toast.classList.add('visible');

    if (this.hudRefs.toastTimer) {
      clearTimeout(this.hudRefs.toastTimer);
    }
    this.hudRefs.toastTimer = setTimeout(() => {
      toast.classList.remove('visible');
    }, 2600);
  }

  updateHud(state) {
    if (!this.hudRefs) {
      return;
    }
    const waterPct = Math.round((state.waterRatio ?? 0) * 100);
    const waterCur = Math.round(state.waterCurrent ?? 0);
    const waterMax = Math.round(state.waterMax ?? 100);
    const beaconPct = Math.round((state.beaconEnergy ?? 0) * 100);
    const fogPct = Math.round((state.fogIntensity ?? 0.35) * 100);
    const gateOpen = Boolean(state.gateOpen);

    this.hudRefs.levelEl.textContent = `CHAMBER 0${state.levelIndex + 1} // ${state.levelName}`;
    this.hudRefs.objEl.textContent = state.objective || 'Channel Fresnel light to unlock the brass gate.';
    this.hudRefs.waterValue.textContent = `${waterCur}/${waterMax}L`;
    this.hudRefs.waterFill.style.width = `${waterPct}%`;
    this.hudRefs.beaconValue.textContent = `${beaconPct}%`;
    this.hudRefs.beaconFill.style.width = `${beaconPct}%`;
    this.hudRefs.fogValue.textContent = `${fogPct}%`;

    this.hudRefs.gatePill.textContent = gateOpen ? 'GATE: UNLOCKED' : 'GATE: LOCKED';
    this.hudRefs.gatePill.classList.toggle('open', gateOpen);
  }
}
