// ============================================================================
// SUPER OPTI WORLD v2 — 60Hz Fixed-Timestep Platformer Engine
// 5 Playable Optimum Heroes + Character Select + 6 Worlds + 2 Boss Battles
// ============================================================================

(function () {
  const VW = 480;
  const VH = 270;
  const TILE = 16;
  const FIXED_DT = 1 / 60;

  const PHYS = {
    walkAccel: 860,
    runAccel: 1100,
    airAccel: 620,
    friction: 980,
    skidDecel: 1480,
    maxWalk: 112,
    maxRun: 162,
    gravityUp: 760,
    gravityDown: 1180,
    gravityShortHop: 1750,
    jumpVel: -302,
    runJumpBonus: -22,
    maxFall: 360,
    coyoteTime: 0.1,
    jumpBuffer: 0.12,
  };

  // Playable Hero Roster with Unique Mario-2 Style Stats & Perks!
  const HEROES = [
    {
      id: 'opti',
      name: 'OPTI',
      role: 'ALL-ROUNDER',
      perk: 'Balanced speed, jump & RLNC mastery',
      accent: '#00e5ff',
      spd: 4, jmp: 4, pwr: 4,
      speedMult: 1.0, jumpMult: 1.0, gravMult: 1.0,
      startForm: 'normal', fireCooldown: 0.22, scoreMult: 1.0,
    },
    {
      id: 'sunday',
      name: 'SUNDAY',
      role: 'HIGH JUMPER',
      perk: '+14% jump height & smooth floaty glide',
      accent: '#ffe44d',
      spd: 3, jmp: 5, pwr: 4,
      speedMult: 0.96, jumpMult: 1.13, gravMult: 0.87,
      startForm: 'normal', fireCooldown: 0.22, scoreMult: 1.0,
    },
    {
      id: 'flash',
      name: 'FLASH',
      role: 'SPEEDSTER',
      perk: '+22% sprint speed & turbo acceleration',
      accent: '#c084ff',
      spd: 5, jmp: 4, pwr: 3,
      speedMult: 1.22, jumpMult: 1.03, gravMult: 1.0,
      startForm: 'normal', fireCooldown: 0.2, scoreMult: 1.0,
    },
    {
      id: 'jultoshi',
      name: 'JULTOSHI',
      role: 'TACTICAL ACE',
      perk: 'Starts with DeRAM Shield + rapid Blaster!',
      accent: '#ff5286',
      spd: 3, jmp: 3, pwr: 5,
      speedMult: 0.96, jumpMult: 0.98, gravMult: 1.0,
      startForm: 'super', fireCooldown: 0.14, scoreMult: 1.0,
    },
    {
      id: 'cat',
      name: 'CAPT. OYEN',
      role: 'LUCKY MASCOT',
      perk: '+25% bonus score on all crystals & stomps!',
      accent: '#ff9f43',
      spd: 4, jmp: 4, pwr: 4,
      speedMult: 1.06, jumpMult: 1.02, gravMult: 0.96,
      startForm: 'normal', fireCooldown: 0.2, scoreMult: 1.25,
    },
  ];
  window.HEROES = HEROES;

  const SOLID_TILES = new Set(['G', 'S', 'B', '?', 'M', 'F', 'U', 'H', '1', '2', '3', '4']);
  const ONEWAY_TILES = new Set(['P']);

  class Game {
    constructor(canvas) {
      this.canvas = canvas;
      this.canvas.width = VW;
      this.canvas.height = VH;
      this.ctx = canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;

      this.keys = { left: false, right: false, up: false, down: false, jump: false, run: false };
      this.jumpPressedEdge = false;
      this.firePressedEdge = false;

      // State Machine: TITLE | SELECT | INTRO | PLAY | PAUSED | CLEAR | GAMEOVER | VICTORY
      this.state = 'TITLE';
      this.stateTimer = 0;
      this.selectedHeroIdx = 0;
      this.hero = HEROES[0];
      this.pendingWorldIdx = 0;

      this.levelIndex = 0;
      this.score = 0;
      this.crystals = 0;
      this.lives = 3;
      this.timeLeft = 240;
      this.tickCount = 0;
      this.hitstop = 0;
      this.shakeTimer = 0;
      this.shakeMag = 0;
      this.checkpointReached = false;

      this.level = null;
      this.player = null;
      this.enemies = [];
      this.items = [];
      this.projectiles = [];
      this.bossOrbs = [];
      this.particles = [];
      this.popups = [];
      this.bumpTiles = [];
      this.boss = null;
      this.bossActive = false;
      this.bossDefeated = false;
      this.flagDropY = 0;
      this.camX = 0;

      // Ambient weather particles (Kyoto Sakura petals / Paris Rain / Space Stars)
      this.ambient = Array.from({ length: 42 }, () => ({
        x: Math.random() * VW,
        y: Math.random() * VH,
        s: 0.6 + Math.random() * 1.4,
        p: Math.random() * Math.PI * 2,
      }));

      this.buildCharSelectUi();
      this.setupInputs();
      this.loadLevel(0, false);
      this.state = 'TITLE';
      this.lastFrameTime = performance.now();
      this.accum = 0;
      requestAnimationFrame((t) => this.loop(t));
    }

    // ------------------------------------------------------------------------
    // CHARACTER SELECT UI (Rendered cleanly inside HTML overlay modal!)
    // ------------------------------------------------------------------------
    buildCharSelectUi() {
      const grid = document.getElementById('char-grid');
      if (!grid) return;
      grid.innerHTML = '';

      HEROES.forEach((h, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'char-card' + (idx === this.selectedHeroIdx ? ' selected' : '');
        card.style.setProperty('--accent', h.accent);
        card.dataset.idx = idx;

        const portraitUrl = window.SPRITES.heroes[h.id].portrait.toDataURL();
        const bars = (n) => '█'.repeat(n) + '░'.repeat(5 - n);

        card.innerHTML = `
          <div class="char-role">${h.role}</div>
          <div class="char-img-wrap"><img src="${portraitUrl}" alt="${h.name}" /></div>
          <div class="char-name">${h.name}</div>
          <div class="char-stats">
            <div>SPD <span>${bars(h.spd)}</span></div>
            <div>JMP <span>${bars(h.jmp)}</span></div>
            <div>PWR <span>${bars(h.pwr)}</span></div>
          </div>
          <div class="char-perk">${h.perk}</div>
        `;

        card.addEventListener('click', () => {
          card.blur();
          window.AUDIO.unlock();
          window.AUDIO.sfxCoin();
          this.selectHero(idx);
        });
        card.addEventListener('dblclick', () => {
          this.confirmHeroAndPlay();
        });
        grid.appendChild(card);
      });
    }

    selectHero(idx) {
      this.selectedHeroIdx = ((idx % HEROES.length) + HEROES.length) % HEROES.length;
      this.hero = HEROES[this.selectedHeroIdx];
      document.querySelectorAll('.char-card').forEach((el, i) => {
        el.classList.toggle('selected', i === this.selectedHeroIdx);
      });
      const confirmBtn = document.getElementById('btn-confirm-hero');
      if (confirmBtn) confirmBtn.textContent = `▶ PLAY AS ${this.hero.name}`;
    }

    openCharacterSelect(targetWorld = 0) {
      window.AUDIO.unlock();
      window.AUDIO.stopBgm();
      this.pendingWorldIdx = targetWorld;
      this.state = 'SELECT';
      this.hideVictoryModal();
      this.selectHero(this.selectedHeroIdx);
      const modal = document.getElementById('char-modal');
      if (modal) modal.classList.remove('hidden');
      this.updateCtaOverlay();
    }

    hideCharacterSelect() {
      const modal = document.getElementById('char-modal');
      if (modal) modal.classList.add('hidden');
    }

    confirmHeroAndPlay() {
      window.AUDIO.unlock();
      window.AUDIO.sfxPowerupGet();
      this.hideCharacterSelect();
      if (this.isTouchMobile()) {
        this.tryLockLandscape(false);
      }
      this.startNewGame(this.pendingWorldIdx);
    }

    isTouchMobile() {
      return window.matchMedia && (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 920);
    }

    async enterMobileLandscape() {
      await this.tryLockLandscape(true);
    }

    async tryLockLandscape(toggleIfFull = false) {
      try {
        if (toggleIfFull && document.fullscreenElement) {
          if (screen.orientation && screen.orientation.unlock) {
            try { screen.orientation.unlock(); } catch {}
          }
          await document.exitFullscreen();
          return;
        }
        const el = document.documentElement;
        if (!document.fullscreenElement && el.requestFullscreen) {
          await el.requestFullscreen();
        }
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock('landscape');
        }
      } catch {
        // iOS Safari or desktop browsers may block orientation lock; CSS responsive layout handles it gracefully
      }
    }

    // ------------------------------------------------------------------------
    // INPUT ABSTRACTION
    // ------------------------------------------------------------------------
    setupInputs() {
      const mapKey = (code, down) => {
        if (code === 'ArrowLeft' || code === 'KeyA') this.keys.left = down;
        if (code === 'ArrowRight' || code === 'KeyD') this.keys.right = down;
        if (code === 'ArrowUp' || code === 'KeyW') this.keys.up = down;
        if (code === 'ArrowDown' || code === 'KeyS') this.keys.down = down;
        if (code === 'Space' || code === 'KeyZ' || code === 'KeyJ' || code === 'ArrowUp' || code === 'KeyW') {
          if (down && !this.keys.jump) this.jumpPressedEdge = true;
          this.keys.jump = down;
        }
        if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX' || code === 'KeyK' || code === 'KeyF') {
          if (down && !this.keys.run) this.firePressedEdge = true;
          this.keys.run = down;
        }
      };

      window.addEventListener('keydown', (e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
          e.preventDefault();
        }
        window.AUDIO.unlock();

        // Keyboard support inside Character Select!
        if (this.state === 'SELECT') {
          if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
            window.AUDIO.sfxCoin();
            this.selectHero(this.selectedHeroIdx - 1);
            return;
          }
          if (e.code === 'ArrowRight' || e.code === 'KeyD') {
            window.AUDIO.sfxCoin();
            this.selectHero(this.selectedHeroIdx + 1);
            return;
          }
          if (e.code === 'Enter' || e.code === 'Space') {
            this.confirmHeroAndPlay();
            return;
          }
          if (e.code === 'Escape') {
            this.hideCharacterSelect();
            this.state = 'TITLE';
            return;
          }
          return;
        }

        if (e.code === 'KeyP' || e.code === 'Escape') {
          if (this.state === 'PLAY') {
            this.state = 'PAUSED';
            window.AUDIO.stopBgm();
          } else if (this.state === 'PAUSED') {
            this.state = 'PLAY';
            this.resumeWorldBgm();
          }
          return;
        }
        if (e.code === 'KeyM') {
          this.toggleMute();
          return;
        }
        if (e.code === 'Enter' || e.code === 'Space') {
          if (this.state === 'TITLE') {
            this.openCharacterSelect(0);
            return;
          }
          if (this.state === 'GAMEOVER' || this.state === 'VICTORY') {
            this.openCharacterSelect(0);
            return;
          }
        }
        mapKey(e.code, true);
      });

      window.addEventListener('keyup', (e) => mapKey(e.code, false));

      this.canvas.addEventListener('pointerdown', () => {
        window.AUDIO.unlock();
        this.canvas.focus();
        if (this.state === 'TITLE' || this.state === 'GAMEOVER') {
          this.openCharacterSelect(0);
        } else if (this.state === 'PAUSED') {
          this.state = 'PLAY';
          this.resumeWorldBgm();
          this.updateCtaOverlay();
        }
      });
    }

    handlePrimaryClick() {
      window.AUDIO.unlock();
      this.canvas.focus();
      if (this.state === 'TITLE' || this.state === 'GAMEOVER') {
        this.openCharacterSelect(0);
      } else if (this.state === 'PAUSED') {
        this.state = 'PLAY';
        this.resumeWorldBgm();
        this.updateCtaOverlay();
      }
    }

    updateCtaOverlay() {
      const btn = document.getElementById('btn-play-cta');
      if (!btn) return;
      if (this.state === 'TITLE') {
        btn.textContent = '▶ CHOOSE HERO & PLAY';
        btn.classList.remove('hidden');
      } else if (this.state === 'GAMEOVER') {
        btn.textContent = '🔄 TRY AGAIN';
        btn.classList.remove('hidden');
      } else if (this.state === 'PAUSED') {
        btn.textContent = '▶ RESUME';
        btn.classList.remove('hidden');
      } else {
        btn.classList.add('hidden');
      }
    }

    setVirtualInput(action, down) {
      window.AUDIO.unlock();
      if (action === 'left') this.keys.left = down;
      if (action === 'right') this.keys.right = down;
      if (action === 'jump') {
        if (down && !this.keys.jump) this.jumpPressedEdge = true;
        this.keys.jump = down;
        if (down && (this.state === 'TITLE' || this.state === 'GAMEOVER')) {
          this.openCharacterSelect(0);
        }
      }
      if (action === 'run') {
        if (down && !this.keys.run) this.firePressedEdge = true;
        this.keys.run = down;
      }
    }

    toggleMute() {
      const next = !window.AUDIO.muted;
      window.AUDIO.setMuted(next);
      const btn = document.getElementById('btn-mute');
      if (btn) btn.textContent = next ? '🔇' : '🔊';
    }

    togglePause() {
      if (this.state === 'PLAY') {
        this.state = 'PAUSED';
        window.AUDIO.stopBgm();
      } else if (this.state === 'PAUSED') {
        this.state = 'PLAY';
        this.resumeWorldBgm();
      }
    }

    // ------------------------------------------------------------------------
    // LEVEL LIFECYCLE
    // ------------------------------------------------------------------------
    startNewGame(startWorld = 0) {
      window.AUDIO.unlock();
      this.score = 0;
      this.crystals = 0;
      this.lives = 3;
      this.checkpointReached = false;
      this.hideVictoryModal();
      this.hideCharacterSelect();
      this.loadLevel(startWorld, false);
      this.state = 'INTRO';
      this.stateTimer = 1.7;
    }

    selectWorld(worldIdx) {
      window.AUDIO.unlock();
      if (this.state === 'TITLE') {
        this.openCharacterSelect(worldIdx);
        return;
      }
      this.checkpointReached = false;
      this.lives = Math.max(this.lives, 3);
      this.hideVictoryModal();
      this.hideCharacterSelect();
      this.loadLevel(worldIdx, true);
      this.state = 'INTRO';
      this.stateTimer = 1.5;
    }

    resumeWorldBgm() {
      if (this.player && this.player.starTimer > 0) {
        window.AUDIO.playBgm('star');
      } else if (this.bossActive && !this.bossDefeated) {
        window.AUDIO.playBgm('boss');
      } else if (this.level) {
        window.AUDIO.playBgm(this.level.bgm);
      }
    }

    loadLevel(idx, keepForm = false) {
      this.levelIndex = idx;
      this.level = window.LEVELS[idx]();
      this.timeLeft = this.level.timeLimit;

      let startForm = this.hero.startForm || 'normal';
      if (keepForm && this.player) {
        // Keep upgraded form across levels (e.g., Blaster stays Blaster)
        const rank = { normal: 0, super: 1, blaster: 2 };
        startForm = rank[this.player.form] >= rank[startForm] ? this.player.form : startForm;
      }

      const spawnX = this.checkpointReached && this.level.checkpoint
        ? this.level.checkpoint.x
        : this.level.spawn.x;
      const spawnY = this.checkpointReached && this.level.checkpoint
        ? this.level.checkpoint.y - 26
        : this.level.spawn.y;

      this.player = {
        x: spawnX,
        y: spawnY,
        w: this.hero.id === 'cat' ? 12 : 12,
        h: this.hero.id === 'cat' ? 15 : 19,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: false,
        coyote: 0,
        jumpBuf: 0,
        form: startForm,
        invuln: 0,
        starTimer: 0,
        fireCooldown: 0,
        walkFrame: 0,
        stompCombo: 0,
        dead: false,
        deadTimer: 0,
      };

      this.worldCrystals = this.level.crystals.map((c) => ({ x: c.x, y: c.y, taken: false }));
      this.melons = this.level.melons.map((m) => ({ x: m.x, y: m.y, taken: false }));
      this.movingPlatforms = this.level.movingPlatforms.map((p) => ({
        ...p, baseX: p.x, baseY: p.y, t: 0, dx: 0, dy: 0,
      }));

      this.enemies = this.level.enemies.map((e) => ({
        type: e.type,
        x: e.x, y: e.y, baseY: e.y,
        w: e.type === 'flyer' ? 16 : 14,
        h: e.type === 'flyer' ? 12 : 14,
        vx: -40, vy: 0, dir: -1,
        amp: e.amp || 20,
        phase: Math.random() * Math.PI * 2,
        state: 'walk', timer: 0, alive: true, active: false,
      }));

      this.items = [];
      this.projectiles = [];
      this.bossOrbs = [];
      this.particles = [];
      this.popups = [];
      this.bumpTiles = [];
      this.boss = null;
      this.bossActive = false;
      this.bossDefeated = false;
      this.flagDropY = 4 * TILE;
      this.clearTimer = 0;

      if (this.level.hasBoss) {
        const bc = this.level.bossConfig;
        this.boss = {
          x: bc.spawnX, y: bc.spawnY, w: 30, h: 30,
          vx: -48, vy: 0, dir: -1,
          hp: bc.maxHp, maxHp: bc.maxHp,
          variant: bc.variant || 'titan',
          shootsOrbs: !!bc.shootsOrbs,
          state: 'PATROL', timer: 1.5, invuln: 0, onGround: false,
        };
      }

      this.camX = Math.max(0, Math.min(spawnX - VW * 0.3, this.level.cols * TILE - VW));
      this.updateHtmlHud();
    }

    // ------------------------------------------------------------------------
    // MAIN 60HZ LOOP
    // ------------------------------------------------------------------------
    loop(now) {
      const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
      this.lastFrameTime = now;
      this.accum += dt;

      while (this.accum >= FIXED_DT) {
        this.update(FIXED_DT);
        this.accum -= FIXED_DT;
      }

      this.render();
      this.updateCtaOverlay();
      requestAnimationFrame((t) => this.loop(t));
    }

    update(dt) {
      this.tickCount++;
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

      if (this.state === 'TITLE' || this.state === 'SELECT') {
        this.camX = (this.camX + 18 * dt) % (40 * TILE);
        return;
      }
      if (this.state === 'PAUSED' || this.state === 'GAMEOVER' || this.state === 'VICTORY') {
        this.updateParticles(dt);
        return;
      }
      if (this.state === 'INTRO') {
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this.state = 'PLAY';
          this.resumeWorldBgm();
        }
        return;
      }
      if (this.hitstop > 0) {
        this.hitstop -= dt;
        return;
      }
      if (this.state === 'CLEAR') {
        this.updateClearSequence(dt);
        this.updateParticles(dt);
        this.updatePopups(dt);
        return;
      }

      if (!this.player.dead) {
        this.timeLeft = Math.max(0, this.timeLeft - dt);
        if (this.timeLeft <= 0) this.killPlayer();
      }

      this.updateMovingPlatforms(dt);
      this.updateBumpTiles(dt);
      this.updatePlayer(dt);
      this.updateItems(dt);
      this.updateProjectiles(dt);
      this.updateBossOrbs(dt);
      this.updateEnemies(dt);
      if (this.level.hasBoss && this.boss) this.updateBoss(dt);
      this.updateParticles(dt);
      this.updatePopups(dt);
      this.updateCamera(dt);

      this.jumpPressedEdge = false;
      this.firePressedEdge = false;
      if (this.tickCount % 6 === 0) this.updateHtmlHud();
    }

    // ------------------------------------------------------------------------
    // PLAYER PHYSICS (Hero Stats + Low-Gravity Space Support!)
    // ------------------------------------------------------------------------
    updatePlayer(dt) {
      const p = this.player;
      const h = this.hero;
      const worldGrav = this.level.gravityScale || 1;
      const effGrav = worldGrav * h.gravMult;

      if (p.dead) {
        p.deadTimer += dt;
        p.vy += 900 * dt;
        p.y += p.vy * dt;
        if (p.deadTimer > 1.7) {
          this.lives--;
          if (this.lives <= 0) {
            this.state = 'GAMEOVER';
            window.AUDIO.stopBgm();
          } else {
            this.loadLevel(this.levelIndex, false);
            this.state = 'INTRO';
            this.stateTimer = 1.4;
          }
        }
        return;
      }

      if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
      if (p.fireCooldown > 0) p.fireCooldown = Math.max(0, p.fireCooldown - dt);

      if (p.starTimer > 0) {
        p.starTimer -= dt;
        if (this.tickCount % 3 === 0) {
          this.spawnSparkle(p.x + Math.random() * p.w, p.y + Math.random() * p.h, '#ffe44d');
        }
        if (p.starTimer <= 0) {
          p.starTimer = 0;
          this.resumeWorldBgm();
        }
      }

      const moveDir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
      const maxSpd = ((this.keys.run || p.starTimer > 0) ? PHYS.maxRun : PHYS.maxWalk) * h.speedMult;
      const accel = (p.onGround ? (this.keys.run ? PHYS.runAccel : PHYS.walkAccel) : PHYS.airAccel) * h.speedMult;

      p.skidding = false;
      if (moveDir !== 0) {
        p.facing = moveDir;
        if (p.onGround && Math.sign(p.vx) !== 0 && Math.sign(p.vx) !== moveDir && Math.abs(p.vx) > 45) {
          p.vx += moveDir * PHYS.skidDecel * dt;
          p.skidding = true;
          if (this.tickCount % 4 === 0) this.spawnDust(p.x + p.w * 0.5, p.y + p.h);
        } else {
          p.vx += moveDir * accel * dt;
        }
        if (Math.abs(p.vx) > maxSpd) {
          p.vx = Math.sign(p.vx) * (Math.abs(p.vx) - 420 * dt);
          if (Math.abs(p.vx) < maxSpd) p.vx = moveDir * maxSpd;
        }
      } else if (p.onGround) {
        const decel = PHYS.friction * dt;
        if (Math.abs(p.vx) <= decel) p.vx = 0;
        else p.vx -= Math.sign(p.vx) * decel;
      }

      if (p.onGround) {
        p.coyote = PHYS.coyoteTime;
        p.stompCombo = 0;
      } else {
        p.coyote = Math.max(0, p.coyote - dt);
      }

      if (this.jumpPressedEdge) p.jumpBuf = PHYS.jumpBuffer;
      else p.jumpBuf = Math.max(0, p.jumpBuf - dt);

      if (p.jumpBuf > 0 && p.coyote > 0) {
        const speedBonus = Math.abs(p.vx) > 125 ? PHYS.runJumpBonus : 0;
        p.vy = (PHYS.jumpVel + speedBonus) * h.jumpMult;
        p.onGround = false;
        p.coyote = 0;
        p.jumpBuf = 0;
        window.AUDIO.sfxJump(p.form !== 'normal');
        this.spawnDust(p.x + p.w * 0.5, p.y + p.h);
      }

      if (this.firePressedEdge && p.form === 'blaster' && p.fireCooldown <= 0 && this.projectiles.length < 4) {
        p.fireCooldown = h.fireCooldown;
        window.AUDIO.sfxShot();
        this.projectiles.push({
          x: p.facing > 0 ? p.x + p.w : p.x - 8,
          y: p.y + 5,
          vx: p.facing * 240,
          vy: 42,
          w: 8, h: 8, life: 2.2, bounces: 0,
        });
      }

      let grav = PHYS.gravityDown * effGrav;
      if (p.vy < 0) {
        grav = (this.keys.jump ? PHYS.gravityUp : PHYS.gravityShortHop) * effGrav;
      }
      p.vy = Math.min(PHYS.maxFall * Math.max(0.82, worldGrav), p.vy + grav * dt);

      p.x += p.vx * dt;
      if (p.x < 0) { p.x = 0; p.vx = 0; }
      if (this.bossActive && !this.bossDefeated) {
        const bc = this.level.bossConfig;
        if (p.x < bc.arenaMinX) { p.x = bc.arenaMinX; p.vx = 0; }
      }
      this.resolvePlayerX();

      const prevBottom = p.y + p.h;
      p.y += p.vy * dt;
      p.onGround = false;
      this.resolvePlayerY(prevBottom);

      for (const mp of this.movingPlatforms) {
        if (
          p.vy >= 0 &&
          p.x + p.w > mp.x + 2 &&
          p.x < mp.x + mp.w - 2 &&
          prevBottom <= mp.y + 4 &&
          p.y + p.h >= mp.y - 1
        ) {
          p.y = mp.y - p.h;
          p.vy = 0;
          p.onGround = true;
          p.x += mp.dx;
        }
      }

      if (p.onGround && Math.abs(p.vx) > 8) p.walkFrame += Math.abs(p.vx) * dt * 0.11;
      else p.walkFrame = 0;

      if (p.y > VH + 24) { this.killPlayer(); return; }

      for (const c of this.worldCrystals) {
        if (c.taken) continue;
        if (this.aabb(p.x, p.y, p.w, p.h, c.x + 2, c.y + 2, 12, 12)) {
          c.taken = true;
          this.collectCrystal(c.x + 8, c.y + 8);
        }
      }

      for (const m of this.melons) {
        if (m.taken) continue;
        if (this.aabb(p.x, p.y, p.w, p.h, m.x, m.y, 16, 16)) {
          m.taken = true;
          this.addScore(500);
          window.AUDIO.sfxPowerupGet();
          this.addPopup(m.x + 8, m.y, 'GAS MELON +500!', '#a6ff2e');
          for (let i = 0; i < 12; i++) this.spawnSparkle(m.x + 8, m.y + 8, '#44c74a');
        }
      }

      if (!this.checkpointReached && this.level.checkpoint && p.x + p.w >= this.level.checkpoint.x) {
        this.checkpointReached = true;
        window.AUDIO.sfxCheckpoint();
        this.addScore(500);
        this.addPopup(this.level.checkpoint.x, this.level.checkpoint.y - 34, 'CHECKPOINT!', '#00f0ff');
        for (let i = 0; i < 14; i++) this.spawnSparkle(this.level.checkpoint.x + 8, this.level.checkpoint.y - 20, '#00f0ff');
      }

      if (this.level.hasBoss && !this.bossActive && !this.bossDefeated) {
        if (p.x >= this.level.bossConfig.triggerX) {
          this.bossActive = true;
          this.shake(0.35, 4);
          window.AUDIO.playBgm('boss');
          this.addPopup(this.boss.x + 16, this.boss.y - 12, this.level.bossConfig.name, '#ff3b4e');
        }
      }

      if (p.x + p.w >= this.level.flagX && (!this.level.hasBoss || this.bossDefeated)) {
        this.triggerStageClear();
      }
    }

    getTile(tx, ty) {
      if (tx < 0 || tx >= this.level.cols) return 'H';
      if (ty < 0 || ty >= this.level.rows) return '.';
      return this.level.grid[ty][tx];
    }

    setTile(tx, ty, ch) {
      if (tx >= 0 && tx < this.level.cols && ty >= 0 && ty < this.level.rows) {
        this.level.grid[ty][tx] = ch;
      }
    }

    resolvePlayerX() {
      const p = this.player;
      const top = Math.floor((p.y + 2) / TILE);
      const bot = Math.floor((p.y + p.h - 2) / TILE);
      if (p.vx > 0) {
        const right = Math.floor((p.x + p.w) / TILE);
        for (let ty = top; ty <= bot; ty++) {
          if (SOLID_TILES.has(this.getTile(right, ty))) {
            p.x = right * TILE - p.w; p.vx = 0; break;
          }
        }
      } else if (p.vx < 0) {
        const left = Math.floor(p.x / TILE);
        for (let ty = top; ty <= bot; ty++) {
          if (SOLID_TILES.has(this.getTile(left, ty))) {
            p.x = (left + 1) * TILE; p.vx = 0; break;
          }
        }
      }
    }

    resolvePlayerY(prevBottom) {
      const p = this.player;
      const left = Math.floor((p.x + 1.5) / TILE);
      const right = Math.floor((p.x + p.w - 1.5) / TILE);

      if (p.vy >= 0) {
        const bot = Math.floor((p.y + p.h) / TILE);
        for (let tx = left; tx <= right; tx++) {
          const t = this.getTile(tx, bot);
          if (SOLID_TILES.has(t)) {
            p.y = bot * TILE - p.h; p.vy = 0; p.onGround = true; return;
          }
          if (ONEWAY_TILES.has(t) && prevBottom <= bot * TILE + 4) {
            p.y = bot * TILE - p.h; p.vy = 0; p.onGround = true; return;
          }
        }
      } else {
        const top = Math.floor(p.y / TILE);
        const centerTx = Math.floor((p.x + p.w * 0.5) / TILE);
        const seen = new Set();
        for (const tx of [centerTx, left, right]) {
          if (seen.has(tx)) continue;
          seen.add(tx);
          const t = this.getTile(tx, top);
          if (SOLID_TILES.has(t)) {
            p.y = (top + 1) * TILE;
            p.vy = 18;
            this.hitBlockFromBelow(tx, top, t);
            return;
          }
        }
      }
    }

    hitBlockFromBelow(tx, ty, tile) {
      const bx = tx * TILE;
      const by = ty * TILE;
      for (const e of this.enemies) {
        if (!e.alive || e.state === 'dead') continue;
        if (this.aabb(bx - 2, by - 16, 20, 16, e.x, e.y, e.w, e.h)) this.defeatEnemyFlip(e);
      }

      if (tile === '?') {
        this.setTile(tx, ty, 'U');
        this.addBumpTile(tx, ty);
        this.collectCrystal(bx + 8, by - 8);
        this.spawnFloatingCoinFx(bx + 8, by - 6);
      } else if (tile === 'M') {
        this.setTile(tx, ty, 'U');
        this.addBumpTile(tx, ty);
        window.AUDIO.sfxPowerupSpawn();
        const itemType = this.player.form === 'normal' ? 'deram' : 'blaster';
        this.items.push({
          type: itemType, x: bx, y: by - 4, targetY: by - 16,
          vx: itemType === 'deram' ? 54 : 0, vy: 0, w: 14, h: 14, rising: true,
        });
      } else if (tile === 'F') {
        this.setTile(tx, ty, 'U');
        this.addBumpTile(tx, ty);
        window.AUDIO.sfxPowerupSpawn();
        this.items.push({
          type: 'star', x: bx, y: by - 4, targetY: by - 16,
          vx: 76, vy: -160, w: 14, h: 14, rising: true,
        });
      } else if (tile === 'B') {
        if (this.player.form !== 'normal') {
          this.setTile(tx, ty, '.');
          window.AUDIO.sfxBrick();
          this.addScore(50);
          this.hitstop = 0.025;
          this.spawnBrickDebris(bx + 8, by + 8);
        } else {
          window.AUDIO.sfxBump();
          this.addBumpTile(tx, ty);
        }
      } else {
        window.AUDIO.sfxBump();
      }
    }

    // ------------------------------------------------------------------------
    // ITEMS, PROJECTILES & BOSS ORBS
    // ------------------------------------------------------------------------
    collectCrystal(x, y) {
      this.crystals++;
      this.addScore(100);
      window.AUDIO.sfxCoin();
      this.spawnSparkle(x, y, '#00f0ff');
      if (this.crystals >= 50) {
        this.crystals -= 50;
        this.lives++;
        window.AUDIO.sfxPowerupGet();
        this.addPopup(x, y - 10, '1-UP!', '#a6ff2e');
      }
    }

    updateItems(dt) {
      const p = this.player;
      for (let i = this.items.length - 1; i >= 0; i--) {
        const it = this.items[i];
        if (it.rising) {
          it.y -= 34 * dt;
          if (it.y <= it.targetY) { it.y = it.targetY; it.rising = false; }
          continue;
        }
        if (it.type === 'deram' || it.type === 'star') {
          it.vy = Math.min(300, it.vy + 780 * dt);
          it.x += it.vx * dt;
          const sideTx = it.vx > 0 ? Math.floor((it.x + it.w) / TILE) : Math.floor(it.x / TILE);
          if (SOLID_TILES.has(this.getTile(sideTx, Math.floor((it.y + it.h * 0.5) / TILE)))) it.vx = -it.vx;
          it.y += it.vy * dt;
          const botTy = Math.floor((it.y + it.h) / TILE);
          if (SOLID_TILES.has(this.getTile(Math.floor((it.x + it.w * 0.5) / TILE), botTy))) {
            it.y = botTy * TILE - it.h;
            it.vy = it.type === 'star' ? -215 : 0;
          }
        }
        if (it.y > VH + 32) { this.items.splice(i, 1); continue; }
        if (this.aabb(p.x, p.y, p.w, p.h, it.x, it.y, it.w, it.h)) {
          window.AUDIO.sfxPowerupGet();
          this.addScore(1000);
          if (it.type === 'deram') {
            if (p.form === 'normal') p.form = 'super';
            this.addPopup(it.x + 8, it.y, 'DeRAM SUPER!', '#00f0ff');
          } else if (it.type === 'blaster') {
            p.form = 'blaster';
            this.addPopup(it.x + 8, it.y, 'RLNC BLASTER!', '#a6ff2e');
          } else if (it.type === 'star') {
            p.starTimer = 8.5;
            window.AUDIO.playBgm('star');
            this.addPopup(it.x + 8, it.y, 'FLASH MUMP2P!', '#ffe44d');
          }
          for (let k = 0; k < 10; k++) this.spawnSparkle(it.x + 8, it.y + 8, '#a6ff2e');
          this.items.splice(i, 1);
        }
      }
    }

    updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const b = this.projectiles[i];
        b.life -= dt;
        if (b.life <= 0) { this.projectiles.splice(i, 1); continue; }
        b.vy = Math.min(280, b.vy + 820 * dt);
        b.x += b.vx * dt;
        const sideTx = b.vx > 0 ? Math.floor((b.x + b.w) / TILE) : Math.floor(b.x / TILE);
        if (SOLID_TILES.has(this.getTile(sideTx, Math.floor((b.y + b.h * 0.5) / TILE)))) {
          this.spawnSparkle(b.x + 4, b.y + 4, '#00f0ff');
          this.projectiles.splice(i, 1);
          continue;
        }
        b.y += b.vy * dt;
        const botTy = Math.floor((b.y + b.h) / TILE);
        if (SOLID_TILES.has(this.getTile(Math.floor((b.x + b.w * 0.5) / TILE), botTy))) {
          b.y = botTy * TILE - b.h;
          b.vy = -175;
          b.bounces++;
          if (b.bounces > 4) { this.projectiles.splice(i, 1); continue; }
        }
        let hit = false;
        for (const e of this.enemies) {
          if (!e.alive || e.state === 'dead' || e.state === 'flat') continue;
          if (this.aabb(b.x, b.y, b.w, b.h, e.x, e.y, e.w, e.h)) {
            this.defeatEnemyFlip(e); hit = true; break;
          }
        }
        if (!hit && this.bossActive && this.boss && !this.bossDefeated) {
          if (this.aabb(b.x, b.y, b.w, b.h, this.boss.x, this.boss.y, this.boss.w, this.boss.h)) {
            this.damageBoss(); hit = true;
          }
        }
        if (hit) {
          this.spawnSparkle(b.x + 4, b.y + 4, '#a6ff2e');
          this.projectiles.splice(i, 1);
        }
      }
    }

    updateBossOrbs(dt) {
      const p = this.player;
      for (let i = this.bossOrbs.length - 1; i >= 0; i--) {
        const o = this.bossOrbs[i];
        o.life -= dt;
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        if (o.life <= 0) { this.bossOrbs.splice(i, 1); continue; }
        if (!p.dead && this.aabb(p.x, p.y, p.w, p.h, o.x, o.y, 8, 8)) {
          if (p.starTimer <= 0) this.hurtPlayer();
          this.bossOrbs.splice(i, 1);
        }
      }
    }

    // ------------------------------------------------------------------------
    // ENEMIES & BOSSES
    // ------------------------------------------------------------------------
    updateEnemies(dt) {
      const p = this.player;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (!e.alive) { this.enemies.splice(i, 1); continue; }
        if (!e.active) {
          if (e.x < this.camX + VW + 40) e.active = true;
          else continue;
        }
        if (e.state === 'flat') {
          e.timer -= dt;
          if (e.timer <= 0) e.alive = false;
          continue;
        }
        if (e.state === 'dead') {
          e.vy += 800 * dt; e.x += e.vx * dt; e.y += e.vy * dt;
          if (e.y > VH + 40) e.alive = false;
          continue;
        }

        if (e.type === 'flyer') {
          e.phase += dt * 3.1;
          e.y = e.baseY + Math.sin(e.phase) * e.amp;
          e.x += e.vx * 0.55 * dt;
          if (e.x < this.camX - 40) e.vx = Math.abs(e.vx);
          const sideTx = e.vx > 0 ? Math.floor((e.x + e.w) / TILE) : Math.floor(e.x / TILE);
          if (SOLID_TILES.has(this.getTile(sideTx, Math.floor((e.y + e.h * 0.5) / TILE)))) e.vx = -e.vx;
          e.dir = Math.sign(e.vx) || -1;
        } else {
          e.vy = Math.min(340, e.vy + 900 * dt);
          e.x += e.vx * dt;
          const sideTx = e.vx > 0 ? Math.floor((e.x + e.w) / TILE) : Math.floor(e.x / TILE);
          if (SOLID_TILES.has(this.getTile(sideTx, Math.floor((e.y + e.h * 0.5) / TILE)))) {
            e.vx = -e.vx;
            if (e.state === 'shell_spin') window.AUDIO.sfxBump();
          }
          e.y += e.vy * dt;
          const botTy = Math.floor((e.y + e.h) / TILE);
          const leftTx = Math.floor((e.x + 2) / TILE);
          const rightTx = Math.floor((e.x + e.w - 2) / TILE);
          if (SOLID_TILES.has(this.getTile(leftTx, botTy)) || SOLID_TILES.has(this.getTile(rightTx, botTy))) {
            e.y = botTy * TILE - e.h; e.vy = 0;
            if (e.type === 'spiky' || (e.type === 'shell' && e.state === 'walk')) {
              const aheadTx = e.vx > 0 ? rightTx + 1 : leftTx - 1;
              if (!SOLID_TILES.has(this.getTile(aheadTx, botTy))) e.vx = -e.vx;
            }
          }
          if (e.vx !== 0) e.dir = Math.sign(e.vx);
          if (e.state === 'shell_spin') {
            for (const other of this.enemies) {
              if (other === e || !other.alive || other.state === 'dead' || other.state === 'flat') continue;
              if (this.aabb(e.x, e.y, e.w, e.h, other.x, other.y, other.w, other.h)) this.defeatEnemyFlip(other);
            }
          }
        }

        if (e.y > VH + 40) { e.alive = false; continue; }

        if (!p.dead && this.aabb(p.x, p.y, p.w, p.h, e.x + 1, e.y + 1, e.w - 2, e.h - 1)) {
          if (p.starTimer > 0) { this.defeatEnemyFlip(e); continue; }
          if (e.state === 'shell') {
            e.state = 'shell_spin';
            e.vx = p.x + p.w * 0.5 < e.x + e.w * 0.5 ? 215 : -215;
            e.x += Math.sign(e.vx) * 6;
            window.AUDIO.sfxKick();
            this.addScore(200);
            this.addPopup(e.x + 8, e.y, 'KICK!', '#ffe44d');
            continue;
          }
          const stomp = p.vy > 0 && (p.y + p.h - p.vy * dt) <= e.y + e.h * 0.58;
          if (stomp && e.type !== 'spiky') {
            p.stompCombo++;
            const pts = 100 * Math.pow(2, Math.min(p.stompCombo - 1, 4));
            const awarded = this.addScore(pts);
            this.addPopup(e.x + 8, e.y - 4, `+${awarded}`, '#ffffff');
            window.AUDIO.sfxStomp(p.stompCombo);
            this.hitstop = 0.032;
            p.vy = (this.keys.jump ? -275 : -195) * this.hero.jumpMult;
            if (e.type === 'shell' && e.state === 'walk') { e.state = 'shell'; e.vx = 0; e.h = 12; }
            else if (e.type === 'shell' && e.state === 'shell_spin') { e.state = 'shell'; e.vx = 0; }
            else if (e.type === 'flyer') this.defeatEnemyFlip(e);
            else { e.state = 'flat'; e.vx = 0; e.timer = 0.45; }
          } else {
            this.hurtPlayer();
          }
        }
      }
    }

    defeatEnemyFlip(e) {
      e.state = 'dead';
      e.vy = -190;
      e.vx = (e.x >= this.player.x ? 1 : -1) * 55;
      window.AUDIO.sfxStomp(2);
      const pts = this.addScore(200);
      this.addPopup(e.x + 8, e.y, `+${pts}`, '#00f0ff');
      this.spawnSparkle(e.x + 8, e.y + 8, '#ffe44d');
    }

    updateBoss(dt) {
      const b = this.boss;
      const bc = this.level.bossConfig;
      const p = this.player;
      if (!this.bossActive || this.bossDefeated) return;

      if (b.invuln > 0) b.invuln = Math.max(0, b.invuln - dt);
      const rage = b.hp <= Math.ceil(b.maxHp * 0.4);

      b.vy = Math.min(380, b.vy + 820 * (this.level.gravityScale || 1) * dt);
      b.timer -= dt;

      if (b.state === 'PATROL') {
        const spd = rage ? 82 : 54;
        b.vx = b.dir * spd;
        if (b.x <= bc.arenaMinX + 8) b.dir = 1;
        if (b.x + b.w >= bc.arenaMaxX - 8) b.dir = -1;
        if (b.timer <= 0) {
          b.state = 'TELEGRAPH';
          b.vx = 0;
          b.timer = rage ? 0.42 : 0.62;
          b.dir = p.x < b.x ? -1 : 1;
        }
      } else if (b.state === 'TELEGRAPH') {
        if (b.timer <= 0) {
          b.state = 'LEAP';
          b.vy = rage ? -310 : -275;
          b.vx = b.dir * (rage ? 128 : 96);
          window.AUDIO.sfxJump(true);
          // Final Boss Void Emperor shoots aimed plasma orbs!
          if (b.shootsOrbs) {
            const dx = (p.x + p.w * 0.5) - (b.x + b.w * 0.5);
            const dy = (p.y + p.h * 0.5) - (b.y + b.h * 0.5);
            const len = Math.hypot(dx, dy) || 1;
            const spd = rage ? 155 : 120;
            this.bossOrbs.push({ x: b.x + 12, y: b.y + 10, vx: (dx / len) * spd, vy: (dy / len) * spd, life: 3.2 });
            if (rage) {
              this.bossOrbs.push({ x: b.x + 12, y: b.y + 10, vx: b.dir * 135, vy: -20, life: 3.2 });
            }
          }
        }
      } else if (b.state === 'LEAP') {
        if (b.onGround && b.vy >= 0) {
          b.state = 'RECOVER';
          b.vx = 0;
          b.timer = rage ? 0.72 : 1.1;
          this.shake(0.28, 5);
          window.AUDIO.sfxBump();
          const activeMinions = this.enemies.filter((e) => e.alive && e.x > bc.arenaMinX).length;
          if (activeMinions < 2) {
            this.enemies.push({
              type: 'blob', x: b.x + (b.dir > 0 ? b.w : -14), y: b.y + 10, baseY: b.y + 10,
              w: 14, h: 14, vx: b.dir * 52, vy: -130, dir: b.dir,
              amp: 0, phase: 0, state: 'walk', timer: 0, alive: true, active: true,
            });
          }
          for (let k = 0; k < 10; k++) this.spawnDust(b.x + Math.random() * b.w, b.y + b.h);
        }
      } else if (b.state === 'RECOVER') {
        if (b.timer <= 0) {
          b.state = 'PATROL';
          b.timer = rage ? 1.0 : 1.55;
          b.dir = p.x < b.x ? -1 : 1;
        }
      }

      b.x += b.vx * dt;
      if (b.x < bc.arenaMinX + 4) { b.x = bc.arenaMinX + 4; b.vx = Math.abs(b.vx); b.dir = 1; }
      if (b.x + b.w > bc.arenaMaxX - 4) { b.x = bc.arenaMaxX - 4 - b.w; b.vx = -Math.abs(b.vx); b.dir = -1; }
      b.y += b.vy * dt;
      b.onGround = false;
      if (b.y + b.h >= 14 * TILE) { b.y = 14 * TILE - b.h; b.vy = 0; b.onGround = true; }

      if (!p.dead && this.aabb(p.x, p.y, p.w, p.h, b.x + 2, b.y + 2, b.w - 4, b.h - 2)) {
        const stomp = p.vy > 0 && (p.y + p.h - p.vy * dt) <= b.y + 12;
        if (stomp || p.starTimer > 0) {
          p.vy = -255;
          p.vx = (p.x < b.x ? -1 : 1) * 115;
          this.damageBoss();
        } else {
          this.hurtPlayer();
        }
      }
    }

    damageBoss() {
      const b = this.boss;
      if (!b || b.invuln > 0 || this.bossDefeated) return;
      b.hp--;
      b.invuln = 0.65;
      this.hitstop = 0.055;
      this.shake(0.25, 5);
      window.AUDIO.sfxBossHit();
      this.addScore(500);
      this.addPopup(b.x + 16, b.y - 6, b.hp > 0 ? `BOSS HP: ${b.hp}` : 'BOSS DEFEATED!', '#ffe44d');
      for (let i = 0; i < 12; i++) this.spawnSparkle(b.x + 15, b.y + 15, '#ffe44d');

      if (b.hp <= 0) {
        this.bossDefeated = true;
        this.bossOrbs = [];
        this.addScore(b.variant === 'emperor' ? 5000 : 3000);
        this.shake(0.65, 7);
        const bc = this.level.bossConfig;
        for (const e of this.enemies) {
          if (e.x >= bc.arenaMinX) this.defeatEnemyFlip(e);
        }
        for (let y = 5; y <= 13; y++) {
          if (this.getTile(bc.gateCol, y) === 'H') {
            this.setTile(bc.gateCol, y, '.');
            this.spawnBrickDebris(bc.gateCol * TILE + 8, y * TILE + 8);
          }
        }
        for (let k = 0; k < 32; k++) {
          const cols = ['#00e5ff', '#a6ff2e', '#ffe44d', '#ff5286'];
          this.spawnSparkle(b.x + Math.random() * 32, b.y + Math.random() * 32, cols[k % 4]);
        }
        window.AUDIO.playBgm('meadow');
      }
    }

    // ------------------------------------------------------------------------
    // DAMAGE / CLEAR / VICTORY
    // ------------------------------------------------------------------------
    hurtPlayer() {
      const p = this.player;
      if (p.invuln > 0 || p.dead) return;
      if (p.form !== 'normal') {
        p.form = p.form === 'blaster' ? 'super' : 'normal';
        p.invuln = 1.6;
        this.hitstop = 0.04;
        this.shake(0.2, 4);
        window.AUDIO.sfxHurt();
        this.addPopup(p.x + 6, p.y - 6, 'SHIELD HIT!', '#ff8a2b');
      } else {
        this.killPlayer();
      }
    }

    killPlayer() {
      const p = this.player;
      if (p.dead) return;
      p.dead = true;
      p.deadTimer = 0;
      p.vx = 0;
      p.vy = -260;
      window.AUDIO.sfxDie();
    }

    triggerStageClear() {
      this.state = 'CLEAR';
      this.clearTimer = 0;
      const p = this.player;
      p.vx = 0; p.vy = 0;
      const timeBonus = Math.floor(this.timeLeft) * 10;
      const total = this.addScore(1000 + timeBonus);
      this.addPopup(p.x, p.y - 14, `BEACON LIT! +${total}`, '#a6ff2e');
      if (this.levelIndex === window.LEVELS.length - 1) window.AUDIO.sfxVictory();
      else window.AUDIO.sfxFlagpole();
      for (let i = 0; i < 24; i++) {
        this.spawnSparkle(this.level.flagX + 4, 6 * TILE + Math.random() * 90, i % 2 ? '#00e5ff' : '#a6ff2e');
      }
    }

    updateClearSequence(dt) {
      this.clearTimer += dt;
      const p = this.player;
      if (this.flagDropY < 12 * TILE) this.flagDropY = Math.min(12 * TILE, this.flagDropY + 130 * dt);
      if (p.y + p.h < 14 * TILE) p.y = Math.min(14 * TILE - p.h, p.y + 140 * dt);
      else if (this.clearTimer > 0.7 && p.x < this.level.goalX - 30) {
        p.facing = 1; p.x += 62 * dt; p.walkFrame += 8 * dt;
      }

      if (this.clearTimer > 2.8) {
        if (this.levelIndex + 1 < window.LEVELS.length) {
          this.checkpointReached = false;
          this.loadLevel(this.levelIndex + 1, true);
          this.state = 'INTRO';
          this.stateTimer = 1.7;
        } else {
          this.state = 'VICTORY';
          this.showVictoryModal();
        }
      }
    }

    // ------------------------------------------------------------------------
    // HELPERS
    // ------------------------------------------------------------------------
    updateMovingPlatforms(dt) {
      for (const mp of this.movingPlatforms) {
        const ox = mp.x, oy = mp.y;
        mp.t += dt * mp.speed;
        if (mp.axis === 'x') mp.x = mp.baseX + Math.sin(mp.t) * mp.range;
        else mp.y = mp.baseY + Math.sin(mp.t) * mp.range;
        mp.dx = mp.x - ox; mp.dy = mp.y - oy;
      }
    }

    addBumpTile(tx, ty) { this.bumpTiles.push({ tx, ty, t: 0.16 }); }
    updateBumpTiles(dt) {
      for (let i = this.bumpTiles.length - 1; i >= 0; i--) {
        this.bumpTiles[i].t -= dt;
        if (this.bumpTiles[i].t <= 0) this.bumpTiles.splice(i, 1);
      }
    }

    spawnDust(x, y) {
      for (let i = 0; i < 3; i++) {
        this.particles.push({ x, y: y - 2, vx: (Math.random() - 0.5) * 40, vy: -15 - Math.random() * 25, size: 3, col: '#ffffff', life: 0.28, maxLife: 0.28, grav: 0 });
      }
    }
    spawnSparkle(x, y, col) {
      this.particles.push({ x, y, vx: (Math.random() - 0.5) * 110, vy: -35 - Math.random() * 90, size: 3, col, life: 0.48, maxLife: 0.48, grav: 240 });
    }
    spawnFloatingCoinFx(x, y) {
      this.particles.push({ x, y, vx: 0, vy: -140, size: 6, col: '#00f0ff', life: 0.42, maxLife: 0.42, grav: 420 });
    }
    spawnBrickDebris(x, y) {
      [[-65, -180], [65, -180], [-45, -120], [45, -120]].forEach(([vx, vy], i) => {
        this.particles.push({ x, y, vx, vy, size: 5, col: ['#cc5e2d', '#f5985b', '#7d3011', '#f5985b'][i], life: 0.75, maxLife: 0.75, grav: 700 });
      });
    }
    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        if (pt.life <= 0) { this.particles.splice(i, 1); continue; }
        pt.vy += pt.grav * dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      }
    }
    addPopup(x, y, text, col = '#ffffff') { this.popups.push({ x, y, text, col, life: 0.95 }); }
    updatePopups(dt) {
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pp = this.popups[i];
        pp.life -= dt; pp.y -= 28 * dt;
        if (pp.life <= 0) this.popups.splice(i, 1);
      }
    }
    updateCamera(dt) {
      const maxCam = this.level.cols * TILE - VW;
      let target = this.player.x - VW * 0.36 + this.player.facing * 26;
      if (this.bossActive && !this.bossDefeated) target = this.level.bossConfig.camLockX;
      target = Math.max(0, Math.min(maxCam, target));
      this.camX += (target - this.camX) * Math.min(1, dt * 8);
    }
    addScore(pts) {
      const gained = Math.round(pts * (this.hero ? this.hero.scoreMult : 1));
      this.score += gained;
      return gained;
    }
    shake(dur, mag) { this.shakeTimer = dur; this.shakeMag = mag; }
    aabb(ax, ay, aw, ah, bx, by, bw, bh) { return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by; }

    // ------------------------------------------------------------------------
    // RENDER PIPELINE (All 6 Worlds + Ambient Weather + Optimum Sky Logo!)
    // ------------------------------------------------------------------------
    render() {
      const ctx = this.ctx;
      ctx.save();
      if (this.shakeTimer > 0) {
        ctx.translate(Math.round((Math.random() - 0.5) * 2 * this.shakeMag), Math.round((Math.random() - 0.5) * 2 * this.shakeMag));
      }

      this.drawParallaxBg(ctx);

      const cx = Math.round(this.camX);
      ctx.save();
      ctx.translate(-cx, 0);
      this.drawTiles(ctx, cx);
      this.drawMovingPlatforms(ctx);
      this.drawCheckpointAndFlag(ctx);
      this.drawNpcs(ctx);
      this.drawCollectibles(ctx);
      this.drawItems(ctx);
      this.drawEnemies(ctx);
      if (this.level.hasBoss && this.boss && !this.bossDefeated) this.drawBoss(ctx);
      this.drawProjectiles(ctx);
      this.drawBossOrbs(ctx);
      this.drawPlayer(ctx);
      this.drawParticles(ctx);
      this.drawPopups(ctx);
      ctx.restore();

      this.drawAmbientOverlay(ctx);
      this.drawCanvasHud(ctx);
      if (this.state === 'TITLE') this.drawTitleOverlay(ctx);
      if (this.state === 'INTRO') this.drawIntroOverlay(ctx);
      if (this.state === 'PAUSED') this.drawPauseOverlay(ctx);
      if (this.state === 'GAMEOVER') this.drawGameOverOverlay(ctx);
      ctx.restore();
    }

    drawParallaxBg(ctx) {
      const theme = this.level.theme;
      const t = this.tickCount * 0.02;

      if (theme === 'meadow') {
        const sky = ctx.createLinearGradient(0, 0, 0, VH);
        sky.addColorStop(0, '#3a9dff'); sky.addColorStop(0.65, '#7fd4ff'); sky.addColorStop(1, '#d2f6ff');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH);
        ctx.fillStyle = '#fff59d'; ctx.fillRect(390, 26, 26, 26);
        ctx.fillStyle = '#ffe047'; ctx.fillRect(394, 30, 18, 18);
        this.drawSkyOptimumLogo(ctx, 'meadow', 198, 34, 0.78, '#ffffff');
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 6; i++) {
          const x = ((i * 110 - this.camX * 0.15) % (VW + 90) + (VW + 90)) % (VW + 90) - 45;
          const y = 32 + (i % 3) * 20;
          ctx.fillRect(Math.round(x), y + 6, 36, 10);
          ctx.fillRect(Math.round(x) + 6, y, 22, 8);
          ctx.fillStyle = '#d4eeff'; ctx.fillRect(Math.round(x) + 2, y + 14, 32, 2);
          ctx.fillStyle = '#ffffff';
        }
        for (let i = -1; i < 8; i++) {
          const x = Math.round(i * 96 - (this.camX * 0.25) % 96);
          ctx.fillStyle = '#47b878'; ctx.fillRect(x + 12, 136, 56, 100); ctx.fillRect(x + 20, 124, 40, 14); ctx.fillRect(x + 28, 118, 24, 8);
          ctx.fillStyle = '#6fe095'; ctx.fillRect(x + 26, 134, 8, 20); ctx.fillRect(x + 42, 146, 8, 18);
        }
        for (let i = -1; i < 10; i++) {
          const x = Math.round(i * 76 - (this.camX * 0.5) % 76);
          ctx.fillStyle = '#259e4c'; ctx.fillRect(x + 6, 188, 44, 44); ctx.fillRect(x + 14, 180, 28, 10);
          ctx.fillStyle = '#4ee069'; ctx.fillRect(x + 18, 184, 10, 4);
        }
      } else if (theme === 'coral') {
        const bg = ctx.createLinearGradient(0, 0, 0, VH);
        bg.addColorStop(0, '#071c30'); bg.addColorStop(0.55, '#0d3654'); bg.addColorStop(1, '#124e6e');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, VW, VH);
        ctx.fillStyle = 'rgba(0, 229, 255, 0.06)';
        for (let i = 0; i < 5; i++) {
          const x = Math.round(((i * 120 - this.camX * 0.12) % (VW + 120) + (VW + 120)) % (VW + 120) - 40);
          ctx.fillRect(x, 0, 24, VH);
        }
        this.drawSkyOptimumLogo(ctx, 'coral', 208, 44, 0.55, '#00f0ff');
        for (let i = 0; i < 6; i++) {
          const x = Math.round(((i * 105 - this.camX * 0.22) % (VW + 80) + (VW + 80)) % (VW + 80) - 30);
          const y = Math.round(62 + (i % 3) * 34 + Math.sin(t + i) * 6);
          ctx.fillStyle = i % 2 === 0 ? '#00e5ff' : '#ff7ab6';
          ctx.fillRect(x, y, 14, 8); ctx.fillRect(x + 2, y - 3, 10, 3);
          ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(x + 3, y + 8, 2, 7); ctx.fillRect(x + 9, y + 8, 2, 7);
        }
        for (let i = -1; i < 9; i++) {
          const x = Math.round(i * 80 - (this.camX * 0.4) % 80);
          ctx.fillStyle = '#143f5c'; ctx.fillRect(x + 12, 162, 12, 70); ctx.fillRect(x + 4, 174, 8, 12); ctx.fillRect(x + 24, 168, 10, 14); ctx.fillRect(x + 44, 178, 16, 56);
        }
      } else if (theme === 'lighthouse') {
        const sky = ctx.createLinearGradient(0, 0, 0, VH);
        sky.addColorStop(0, '#2e2252'); sky.addColorStop(0.38, '#9e3b5c'); sky.addColorStop(0.72, '#f07b42'); sky.addColorStop(1, '#ffd166');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH);
        ctx.fillStyle = '#ffe57f'; ctx.fillRect(340, 62, 46, 46);
        ctx.fillStyle = '#fff8c4'; ctx.fillRect(348, 70, 30, 30);
        this.drawSkyOptimumLogo(ctx, 'lighthouse', 360, 32, 0.78, '#ffe44d');
        ctx.save();
        ctx.fillStyle = 'rgba(255, 245, 166, 0.12)';
        const lx = Math.round(415 - (this.camX * 0.12) % 240);
        ctx.beginPath(); ctx.moveTo(lx + 10, 68); ctx.lineTo(lx - 170, 22 + Math.sin(t) * 28); ctx.lineTo(lx - 170, 96 + Math.sin(t) * 28); ctx.closePath(); ctx.fill();
        ctx.restore();
        for (let i = -1; i < 6; i++) {
          const x = Math.round(i * 130 - (this.camX * 0.2) % 130);
          ctx.fillStyle = '#3c2a4d'; ctx.fillRect(x, 160, 74, 80); ctx.fillRect(x + 16, 146, 42, 16);
          if (i % 2 === 0) {
            ctx.fillStyle = '#fff2d6'; ctx.fillRect(x + 30, 96, 14, 52);
            ctx.fillStyle = '#d9434e'; ctx.fillRect(x + 30, 108, 14, 10); ctx.fillRect(x + 30, 128, 14, 10);
            ctx.fillStyle = '#ffe44d'; ctx.fillRect(x + 32, 88, 10, 8);
            ctx.fillStyle = '#141322'; ctx.fillRect(x + 29, 84, 16, 4);
          }
        }
        ctx.fillStyle = '#1e3a5f'; ctx.fillRect(0, 232, VW, 38);
      } else if (theme === 'kyoto') {
        const sky = ctx.createLinearGradient(0, 0, 0, VH);
        sky.addColorStop(0, '#301b4a'); sky.addColorStop(0.45, '#8f376e'); sky.addColorStop(0.8, '#ff8cb3'); sky.addColorStop(1, '#ffd9b8');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH);
        // Full Moon
        ctx.fillStyle = '#fff3d6'; ctx.fillRect(360, 34, 34, 34);
        this.drawSkyOptimumLogo(ctx, 'kyoto', 200, 34, 0.82, '#ffd4e8');
        // Pixel Kyoto Pagodas (parallax 0.25)
        for (let i = -1; i < 6; i++) {
          const x = Math.round(i * 125 - (this.camX * 0.25) % 125);
          ctx.fillStyle = '#2d1638';
          ctx.fillRect(x + 28, 118, 28, 116);
          ctx.fillRect(x + 18, 126, 48, 8);
          ctx.fillRect(x + 22, 106, 40, 8);
          ctx.fillRect(x + 26, 90, 32, 8);
          ctx.fillRect(x + 40, 72, 4, 18);
          // Warm glowing lantern windows
          ctx.fillStyle = '#ffca57';
          ctx.fillRect(x + 38, 116, 8, 6);
          ctx.fillRect(x + 38, 138, 8, 6);
        }
        // Sakura trees mid layer
        for (let i = -1; i < 8; i++) {
          const x = Math.round(i * 88 - (this.camX * 0.45) % 88);
          ctx.fillStyle = '#4f213a'; ctx.fillRect(x + 24, 186, 8, 52);
          ctx.fillStyle = '#ff7eb6'; ctx.fillRect(x + 6, 166, 44, 24);
          ctx.fillStyle = '#ffc1e3'; ctx.fillRect(x + 14, 160, 28, 12);
        }
      } else if (theme === 'paris') {
        const sky = ctx.createLinearGradient(0, 0, 0, VH);
        sky.addColorStop(0, '#131f38'); sky.addColorStop(0.55, '#2b446e'); sky.addColorStop(1, '#58789e');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH);
        this.drawSkyOptimumLogo(ctx, 'paris', 190, 34, 0.72, '#a3e4ff');
        // Pixel Eiffel Tower silhouette (parallax 0.14)
        const ex = Math.round(((295 - this.camX * 0.14) % (VW + 120) + (VW + 120)) % (VW + 120) - 40);
        ctx.fillStyle = '#1b2b47';
        ctx.fillRect(ex + 22, 54, 4, 34);
        ctx.fillRect(ex + 18, 88, 12, 34);
        ctx.fillRect(ex + 12, 122, 24, 38);
        ctx.fillRect(ex + 4, 160, 40, 70);
        ctx.fillStyle = '#3c5a87';
        ctx.fillRect(ex + 14, 182, 20, 48); // Eiffel arch cutout
        ctx.fillStyle = '#ffe484'; ctx.fillRect(ex + 22, 52, 4, 4); // Beacon tip
        // Parisian Haussmann rooftops (parallax 0.35)
        for (let i = -1; i < 9; i++) {
          const x = Math.round(i * 78 - (this.camX * 0.35) % 78);
          ctx.fillStyle = '#22314d'; ctx.fillRect(x, 164 + (i % 2) * 14, 68, 90);
          ctx.fillStyle = '#ffd770';
          ctx.fillRect(x + 12, 180 + (i % 2) * 14, 8, 10);
          ctx.fillRect(x + 34, 180 + (i % 2) * 14, 8, 10);
        }
      } else {
        // World 1-6: Orbital RLNC Station (Deep Space!)
        const sky = ctx.createLinearGradient(0, 0, 0, VH);
        sky.addColorStop(0, '#040614'); sky.addColorStop(0.6, '#0c1233'); sky.addColorStop(1, '#132a52');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH);
        // Twinkling stars
        for (let i = 0; i < 42; i++) {
          const a = this.ambient[i];
          const sx = Math.round(((a.x - this.camX * 0.08 * a.s) % VW + VW) % VW);
          ctx.fillStyle = (this.tickCount + i * 7) % 40 < 6 ? '#00e5ff' : '#ffffff';
          ctx.fillRect(sx, Math.round(a.y * 0.72), a.s > 1.5 ? 2 : 1, a.s > 1.5 ? 2 : 1);
        }
        // Earth Glow Horizon Curve
        ctx.fillStyle = '#0d4f8b'; ctx.fillRect(0, 212, VW, 58);
        ctx.fillStyle = '#00e5ff'; ctx.fillRect(0, 210, VW, 3);
        ctx.fillStyle = 'rgba(0, 229, 255, 0.16)'; ctx.fillRect(0, 200, VW, 10);
        this.drawSkyOptimumLogo(ctx, 'space', 360, 34, 0.85, '#00f0ff');
      }
    }

    drawAmbientOverlay(ctx) {
      const theme = this.level.theme;
      if (theme === 'kyoto') {
        // Falling pink sakura petals!
        ctx.fillStyle = '#ffc1e3';
        for (const a of this.ambient) {
          const x = Math.round(((a.x - this.tickCount * 0.8 * a.s + Math.sin(this.tickCount * 0.04 + a.p) * 10) % VW + VW) % VW);
          const y = Math.round((a.y + this.tickCount * 0.55 * a.s) % VH);
          ctx.fillRect(x, y, 3, 2);
        }
      } else if (theme === 'paris') {
        // Slanted pixel rain streaks!
        ctx.fillStyle = 'rgba(180, 224, 255, 0.35)';
        for (const a of this.ambient) {
          const x = Math.round(((a.x - this.tickCount * 1.4 * a.s) % VW + VW) % VW);
          const y = Math.round((a.y + this.tickCount * 3.8 * a.s) % VH);
          ctx.fillRect(x, y, 1, 7);
        }
      }
    }

    drawSkyOptimumLogo(ctx, themeKey, baseX, baseY, alpha, textCol) {
      const logo = window.SPRITES.skyLogo && window.SPRITES.skyLogo[themeKey];
      if (!logo) return;
      const driftX = Math.round(((baseX - this.camX * 0.08) % (VW + 140) + (VW + 140)) % (VW + 140) - 70);
      const bobY = Math.round(baseY + Math.sin(this.tickCount * 0.03) * 2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(logo, driftX, bobY);
      this.drawPixelText(ctx, 'OPTIMUM', driftX + Math.round(logo.width / 2), bobY + logo.height + 2, textCol, 'center', 7);
      ctx.restore();
    }

    drawTiles(ctx, cx) {
      const startCol = Math.max(0, Math.floor(cx / TILE) - 1);
      const endCol = Math.min(this.level.cols - 1, Math.ceil((cx + VW) / TILE) + 1);
      const tileSet = window.SPRITES.tiles[this.level.id] || window.SPRITES.tiles[0];
      const qFrame = Math.floor(this.tickCount / 12) % 3;

      for (let ty = 0; ty < this.level.rows; ty++) {
        for (let tx = startCol; tx <= endCol; tx++) {
          const ch = this.level.grid[ty][tx];
          if (ch === '.') continue;
          let img = null;
          if (ch === 'G') img = tileSet.ground;
          else if (ch === 'S') img = tileSet.soil;
          else if (ch === 'B') img = tileSet.brick;
          else if (ch === 'H') img = tileSet.hard;
          else if (ch === '?' || ch === 'M' || ch === 'F') img = window.SPRITES.tiles.q[qFrame];
          else if (ch === 'U') img = window.SPRITES.tiles.used;
          else if (ch === 'P') img = window.SPRITES.tiles.bridge;
          else if (ch === '1') img = tileSet.pipeTL;
          else if (ch === '2') img = tileSet.pipeTR;
          else if (ch === '3') img = tileSet.pipeBL;
          else if (ch === '4') img = tileSet.pipeBR;
          if (!img) continue;
          let bumpY = 0;
          for (const bt of this.bumpTiles) {
            if (bt.tx === tx && bt.ty === ty) bumpY = -Math.round(Math.sin((bt.t / 0.16) * Math.PI) * 5);
          }
          ctx.drawImage(img, tx * TILE, ty * TILE + bumpY);
        }
      }
    }

    drawMovingPlatforms(ctx) {
      for (const mp of this.movingPlatforms) {
        const x = Math.round(mp.x), y = Math.round(mp.y);
        ctx.fillStyle = '#141322'; ctx.fillRect(x, y, mp.w, 9);
        ctx.fillStyle = '#00e5ff'; ctx.fillRect(x + 1, y + 1, mp.w - 2, 3);
        ctx.fillStyle = '#1c5a7a'; ctx.fillRect(x + 1, y + 4, mp.w - 2, 4);
        ctx.fillStyle = '#a6ff2e'; ctx.fillRect(x + 4, y + 2, 4, 2); ctx.fillRect(x + mp.w - 8, y + 2, 4, 2);
      }
    }

    drawCheckpointAndFlag(ctx) {
      if (this.level.checkpoint) {
        const cp = this.level.checkpoint;
        const x = Math.round(cp.x), y = Math.round(cp.y);
        ctx.fillStyle = '#141322'; ctx.fillRect(x + 5, y - 36, 4, 36);
        ctx.fillStyle = '#dce6f5'; ctx.fillRect(x + 6, y - 35, 2, 35);
        ctx.fillStyle = this.checkpointReached ? '#00f0ff' : '#ff5286'; ctx.fillRect(x + 9, y - 34, 14, 9);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 11, y - 32, 6, 3);
        if (cp.npc && window.SPRITES[cp.npc]) ctx.drawImage(window.SPRITES[cp.npc].l, x + 18, y - 22);
      }

      const fx = Math.round(this.level.flagX), baseY = 14 * TILE;
      ctx.fillStyle = '#141322'; ctx.fillRect(fx, 4 * TILE, 5, baseY - 4 * TILE);
      ctx.fillStyle = '#dce6f5'; ctx.fillRect(fx + 1, 4 * TILE, 3, baseY - 4 * TILE);
      const pulse = Math.sin(this.tickCount * 0.14) * 0.5 + 0.5;
      ctx.fillStyle = '#141322'; ctx.fillRect(fx - 3, 4 * TILE - 8, 11, 11);
      ctx.fillStyle = pulse > 0.5 ? '#00f0ff' : '#a6ff2e'; ctx.fillRect(fx - 2, 4 * TILE - 7, 9, 9);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(fx, 4 * TILE - 5, 3, 3);

      const fy = Math.round(this.flagDropY) + 4;
      ctx.fillStyle = '#141322'; ctx.fillRect(fx - 22, fy, 22, 14);
      ctx.fillStyle = '#1c2c52'; ctx.fillRect(fx - 21, fy + 1, 20, 12);
      ctx.fillStyle = '#00e5ff'; ctx.fillRect(fx - 18, fy + 4, 6, 6);
      ctx.fillStyle = '#a6ff2e'; ctx.fillRect(fx - 10, fy + 4, 6, 6);
      ctx.fillStyle = '#1c2c52'; ctx.fillRect(fx - 16, fy + 6, 2, 2); ctx.fillRect(fx - 8, fy + 6, 2, 2);

      const gx = Math.round(this.level.goalX) - 16;
      ctx.fillStyle = '#141322'; ctx.fillRect(gx, baseY - 44, 42, 44);
      ctx.fillStyle = '#2d3b66'; ctx.fillRect(gx + 2, baseY - 42, 38, 42);
      ctx.fillStyle = '#00e5ff'; ctx.fillRect(gx + 2, baseY - 42, 38, 6);
      ctx.fillStyle = '#141322'; ctx.fillRect(gx + 15, baseY - 22, 12, 22);
      ctx.fillStyle = '#ffe44d'; ctx.fillRect(gx + 7, baseY - 30, 8, 8); ctx.fillRect(gx + 27, baseY - 30, 8, 8);
    }

    drawNpcs(ctx) {
      const bounce = Math.round(Math.abs(Math.sin(this.tickCount * 0.12)) * 2);
      for (const n of this.level.npcs) {
        let img = null;
        if (n.who === 'cat') {
          const set = n.cheer ? window.SPRITES.cat.cheer : window.SPRITES.cat.idle;
          img = n.facing > 0 ? set.r : set.l;
        } else if (window.SPRITES[n.who]) {
          img = n.facing > 0 ? window.SPRITES[n.who].r : window.SPRITES[n.who].l;
        }
        if (!img) continue;
        const drawY = n.y - img.height - (n.cheer ? bounce : 0);
        ctx.drawImage(img, Math.round(n.x), Math.round(drawY));
        if (n.label) this.drawPixelText(ctx, n.label, Math.round(n.x + 8), Math.round(drawY - 8), '#ffe44d', 'center', 7);
      }
    }

    drawCollectibles(ctx) {
      const frame = Math.floor(this.tickCount / 10) % 2;
      const bob = Math.round(Math.sin(this.tickCount * 0.1) * 2);
      const cImg = frame === 0 ? window.SPRITES.items.crystal1 : window.SPRITES.items.crystal2;
      for (const c of this.worldCrystals) {
        if (c.taken || c.x < this.camX - 24 || c.x > this.camX + VW + 24) continue;
        ctx.drawImage(cImg, Math.round(c.x), Math.round(c.y + bob));
      }
      for (const m of this.melons) {
        if (!m.taken) ctx.drawImage(window.SPRITES.items.melon, Math.round(m.x), Math.round(m.y));
      }
    }

    drawItems(ctx) {
      for (const it of this.items) {
        const img = window.SPRITES.items[it.type];
        if (img) ctx.drawImage(img, Math.round(it.x), Math.round(it.y));
      }
    }

    drawEnemies(ctx) {
      const f = Math.floor(this.tickCount / 10) % 2;
      for (const e of this.enemies) {
        if (!e.alive || !e.active) continue;
        let img = null;
        if (e.type === 'blob') img = e.state === 'flat' ? window.SPRITES.enemies.blobFlat : (f === 0 ? window.SPRITES.enemies.blob1 : window.SPRITES.enemies.blob2)[e.dir > 0 ? 'r' : 'l'];
        else if (e.type === 'shell') img = (e.state === 'shell' || e.state === 'shell_spin') ? window.SPRITES.enemies.shellItem : (f === 0 ? window.SPRITES.enemies.shell1 : window.SPRITES.enemies.shell2)[e.dir > 0 ? 'r' : 'l'];
        else if (e.type === 'spiky') img = window.SPRITES.enemies.spiky1[e.dir > 0 ? 'r' : 'l'];
        else if (e.type === 'flyer') img = (f === 0 ? window.SPRITES.enemies.flyer1 : window.SPRITES.enemies.flyer2)[e.dir > 0 ? 'r' : 'l'];
        if (!img) continue;
        ctx.save();
        const dx = Math.round(e.x - (img.width - e.w) * 0.5);
        const dy = Math.round(e.y - (img.height - e.h));
        if (e.state === 'dead') {
          ctx.translate(dx + img.width * 0.5, dy + img.height * 0.5);
          ctx.scale(1, -1);
          ctx.drawImage(img, -img.width * 0.5, -img.height * 0.5);
        } else {
          ctx.drawImage(img, dx, dy);
        }
        ctx.restore();
      }
    }

    drawBoss(ctx) {
      const b = this.boss;
      const hurtBlink = b.invuln > 0 && Math.floor(this.tickCount / 3) % 2 === 0;
      const isEmp = b.variant === 'emperor';
      const set = hurtBlink
        ? (isEmp ? window.SPRITES.enemies.emperorHurt : window.SPRITES.enemies.bossHurt)
        : (isEmp ? window.SPRITES.enemies.emperor : window.SPRITES.enemies.boss);
      const img = b.dir > 0 ? set.r : set.l;
      const squishY = b.state === 'TELEGRAPH' ? 4 : 0;
      ctx.drawImage(img, Math.round(b.x - 1), Math.round(b.y - 2 + squishY), img.width, img.height - squishY);

      if (this.bossActive) {
        const bx = Math.round(b.x - 6), by = Math.round(b.y - 12);
        ctx.fillStyle = '#141322'; ctx.fillRect(bx, by, 42, 6);
        ctx.fillStyle = b.hp <= 2 ? '#ff3b4e' : (isEmp ? '#00f0ff' : '#ffe44d');
        ctx.fillRect(bx + 2, by + 2, Math.round((b.hp / b.maxHp) * 38), 2);
      }
    }

    drawProjectiles(ctx) {
      for (const b of this.projectiles) ctx.drawImage(window.SPRITES.items.packet, Math.round(b.x), Math.round(b.y));
    }

    drawBossOrbs(ctx) {
      for (const o of this.bossOrbs) ctx.drawImage(window.SPRITES.items.bossOrb, Math.round(o.x), Math.round(o.y));
    }

    drawPlayer(ctx) {
      const p = this.player;
      if (p.invuln > 0 && Math.floor(this.tickCount / 3) % 2 === 0 && !p.dead) return;
      const heroBank = window.SPRITES.heroes[this.hero.id] || window.SPRITES.heroes.opti;
      let bank = heroBank[p.form];
      if (p.starTimer > 0) bank = heroBank.star[Math.floor(this.tickCount / 4) % 3];

      let pose = 'idle';
      if (!p.onGround || p.dead) pose = 'jump';
      else if (p.skidding) pose = 'skid';
      else if (Math.abs(p.vx) > 8) pose = Math.floor(p.walkFrame) % 2 === 0 ? 'walk1' : 'walk2';

      const img = bank[pose][p.facing > 0 ? 'r' : 'l'];
      const dx = Math.round(p.x - (img.width - p.w) * 0.5);
      const dy = Math.round(p.y - (img.height - p.h) + 1);
      if (p.form !== 'normal' && !p.dead) {
        ctx.fillStyle = p.form === 'blaster' ? 'rgba(166, 255, 46, 0.24)' : 'rgba(0, 229, 255, 0.22)';
        ctx.fillRect(dx + 1, dy + 1, img.width - 2, img.height - 2);
      }
      ctx.drawImage(img, dx, dy);
    }

    drawParticles(ctx) {
      for (const pt of this.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.col;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
      ctx.globalAlpha = 1;
    }

    drawPopups(ctx) {
      for (const pp of this.popups) this.drawPixelText(ctx, pp.text, Math.round(pp.x), Math.round(pp.y), pp.col, 'center', 8);
    }

    // ------------------------------------------------------------------------
    // HUD & OVERLAYS
    // ------------------------------------------------------------------------
    drawPixelText(ctx, text, x, y, col = '#ffffff', align = 'left', size = 8) {
      ctx.font = `900 ${size}px "Press Start 2P", "Consolas", "Lucida Console", monospace`;
      ctx.textAlign = align;
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#0c0e1c';
      ctx.fillText(text, x + 1, y + 1);
      ctx.fillText(text, x - 1, y + 1);
      ctx.fillStyle = col;
      ctx.fillText(text, x, y);
    }

    drawCanvasHud(ctx) {
      if (this.state === 'TITLE' || this.state === 'SELECT') return;
      ctx.fillStyle = 'rgba(10, 14, 30, 0.88)';
      ctx.fillRect(0, 0, VW, 22);
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(0, 21, VW, 1);

      const tag = this.hero.id === 'cat' ? 'OYEN' : this.hero.name;
      this.drawPixelText(ctx, `${tag} x${this.lives}`, 8, 7, this.hero.accent, 'left', 8);
      this.drawPixelText(ctx, `SCORE ${String(this.score).padStart(6, '0')}`, 112, 7, '#ffe44d', 'left', 8);
      this.drawPixelText(ctx, `RLNC ${String(this.crystals).padStart(2, '0')}`, 248, 7, '#00f0ff', 'left', 8);
      this.drawPixelText(ctx, `W ${this.level.code}`, 332, 7, '#a6ff2e', 'left', 8);
      this.drawPixelText(ctx, `TIME ${String(Math.ceil(this.timeLeft)).padStart(3, '0')}`, 472, 7, this.timeLeft < 40 ? '#ff5286' : '#ffffff', 'right', 8);
    }

    drawTitleOverlay(ctx) {
      ctx.fillStyle = 'rgba(12, 16, 36, 0.56)';
      ctx.fillRect(0, 0, VW, VH);
      ctx.fillStyle = '#141322'; ctx.fillRect(68, 22, 344, 98);
      ctx.fillStyle = '#1c2c52'; ctx.fillRect(72, 26, 336, 90);
      ctx.fillStyle = '#00e5ff'; ctx.fillRect(72, 26, 336, 4);
      ctx.fillStyle = '#a6ff2e'; ctx.fillRect(72, 112, 336, 4);

      this.drawPixelText(ctx, 'SUPER OPTI WORLD', VW / 2, 40, '#ffe44d', 'center', 15);
      this.drawPixelText(ctx, '5 PLAYABLE HEROES • OPTIMUM SQUAD', VW / 2, 66, '#00f0ff', 'center', 7);
      this.drawPixelText(ctx, '6 THEMED WORLDS + 2 EPIC BOSSES', VW / 2, 84, '#ffffff', 'center', 7);

      const bob = Math.round(Math.sin(this.tickCount * 0.12) * 3);
      ctx.drawImage(window.SPRITES.heroes.sunday.normal.idle.r, 148, 138);
      ctx.drawImage(window.SPRITES.heroes.opti.super.jump.r, 196, 132 + bob);
      ctx.drawImage(window.SPRITES.heroes.cat.normal.jump.l, 244, 142 - bob);
      ctx.drawImage(window.SPRITES.heroes.jultoshi.normal.idle.l, 282, 138);
      ctx.drawImage(window.SPRITES.heroes.flash.normal.idle.l, 316, 138);

      ctx.fillStyle = 'rgba(12, 16, 36, 0.8)';
      ctx.fillRect(52, 214, 376, 40);
      ctx.fillStyle = '#2b3f78'; ctx.fillRect(52, 214, 376, 1);
      this.drawPixelText(ctx, 'MOVE: ARROWS/WASD  JUMP: SPACE/Z  RUN & FIRE: SHIFT/X', VW / 2, 222, '#eef4ff', 'center', 7);
      this.drawPixelText(ctx, 'CHOOSE OPTI, SUNDAY, FLASH, JULTOSHI OR CAPT. OYEN!', VW / 2, 237, '#9ab0db', 'center', 7);
    }

    drawIntroOverlay(ctx) {
      ctx.fillStyle = '#101426'; ctx.fillRect(0, 0, VW, VH);
      this.drawPixelText(ctx, `WORLD ${this.level.code}`, VW / 2, 68, '#00f0ff', 'center', 13);
      this.drawPixelText(ctx, this.level.name, VW / 2, 96, '#ffe44d', 'center', 11);
      this.drawPixelText(ctx, this.level.subtitle, VW / 2, 122, '#dce6f5', 'center', 8);
      const heroImg = window.SPRITES.heroes[this.hero.id][this.player.form].idle.r;
      ctx.drawImage(heroImg, VW / 2 - 42, 152);
      this.drawPixelText(ctx, `${this.hero.name} x${this.lives}`, VW / 2 - 14, 160, this.hero.accent, 'left', 9);
    }

    drawPauseOverlay(ctx) {
      ctx.fillStyle = 'rgba(10, 14, 30, 0.72)'; ctx.fillRect(0, 0, VW, VH);
      this.drawPixelText(ctx, 'PAUSED', VW / 2, 108, '#ffe44d', 'center', 14);
      this.drawPixelText(ctx, 'PRESS P OR CLICK RESUME', VW / 2, 138, '#00f0ff', 'center', 8);
    }

    drawGameOverOverlay(ctx) {
      ctx.fillStyle = 'rgba(16, 8, 24, 0.85)'; ctx.fillRect(0, 0, VW, VH);
      this.drawPixelText(ctx, 'GAME OVER', VW / 2, 86, '#ff3b4e', 'center', 16);
      this.drawPixelText(ctx, `FINAL SCORE: ${this.score}`, VW / 2, 122, '#ffe44d', 'center', 9);
    }

    updateHtmlHud() {
      const formEl = document.getElementById('hud-form');
      if (formEl && this.player) {
        const labels = {
          normal: `${this.hero.name}`,
          super: `⚡ ${this.hero.name} SUPER`,
          blaster: `🔥 ${this.hero.name} BLASTER`,
        };
        formEl.textContent = this.player.starTimer > 0 ? '★ FLASH MUMP2P!' : labels[this.player.form];
      }
    }

    showVictoryModal() {
      const modal = document.getElementById('victory-modal');
      if (!modal) return;
      const rank = this.score >= 22000 ? 'S' : this.score >= 14000 ? 'A' : 'B';
      document.getElementById('vic-score').textContent = this.score.toLocaleString();
      document.getElementById('vic-crystals').textContent = this.crystals;
      document.getElementById('vic-rank').textContent = rank;
      const heroLine = document.getElementById('vic-hero-line');
      if (heroLine) heroLine.textContent = `Cleared all 6 worlds as ${this.hero.name} (${this.hero.role})!`;

      const tweetText = encodeURIComponent(
        `I just beat all 6 worlds of SUPER OPTI WORLD playing as ${this.hero.name} (Rank ${rank} • Score ${this.score}) and defeated the Void Emperor! ⚡🐱\n\nPlay free here 👉 https://dikzzyofficial-cell.github.io/optimum-game/\n@get_optimum #SuperOptiWorld #Optimum`
      );
      const shareBtn = document.getElementById('btn-share-x');
      if (shareBtn) shareBtn.href = `https://twitter.com/intent/tweet?text=${tweetText}`;
      modal.classList.remove('hidden');
    }

    hideVictoryModal() {
      const modal = document.getElementById('victory-modal');
      if (modal) modal.classList.add('hidden');
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas');
    window.GAME = new Game(canvas);
  });
})();
