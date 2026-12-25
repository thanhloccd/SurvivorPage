(() => {
  const canvas = document.getElementById('demoCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Logical arena coordinates
  const W = 900;
  const H = 540;
  const ARENA_PAD_X = 110;
  const ARENA_PAD_Y = 72;
  const BOSS_SPAWN_TIME = 38;
  const MAX_RUN_TIME = 60;

  // DOM elements
  const hudLevel = document.getElementById('demoLevel');
  const hudXpFill = document.getElementById('demoXpFill');
  const hudTimer = document.getElementById('demoTimer');
  const hudKills = document.getElementById('demoKills');
  const hudPets = document.getElementById('demoPets');
  const bossBarWrap = document.getElementById('demoBossBar');
  const bossBarFill = document.getElementById('demoBossFill');
  const bossNotice = document.getElementById('demoBossNotice');

  const overlayStart = document.getElementById('demoStartOverlay');
  const overlayLevelUp = document.getElementById('demoLevelUpOverlay');
  const overlayEnd = document.getElementById('demoEndOverlay');
  const skillGrid = document.getElementById('demoSkillGrid');

  const endTitle = document.getElementById('demoEndTitle');
  const endSubtitle = document.getElementById('demoEndSubtitle');
  const endKills = document.getElementById('demoEndKills');
  const endLevel = document.getElementById('demoEndLevel');
  const endPets = document.getElementById('demoEndPets');
  const endTime = document.getElementById('demoEndTime');

  const startBtn = document.getElementById('demoStartBtn');
  const retryBtn = document.getElementById('demoRetryBtn');
  const restartTopBtn = document.getElementById('demoRestartBtn');
  const muteBtn = document.getElementById('demoMuteBtn');

  const DEMO_TEXT = {
    en: {
      lv: 'LV',
      bossIncoming: 'BOSS INCOMING: CROWN LICH!',
      voidActive: 'VOID DOMAIN ACTIVATED!',
      raised: 'RAISED!',
      merged: 'MERGED',
      victoryTitle: 'CROWN LICH DEFEATED!',
      victorySub: 'You conquered the Colosseum! Download the full game for 70+ maps, 21+ pets & Shadow Arena PvP.',
      survivedTitle: 'HORDE SURVIVED!',
      survivedSub: 'Awesome run! Download Summoner Survivor for 70+ maps, 50+ runes & Shadow Arena PvP.',
      defeatTitle: 'OVERRUN BY THE HORDE',
      defeatSub: 'Try another skill build or merge 3 matching raised summons into a stronger ally!',
      soundOn: 'Sound: ON',
      soundOff: 'Sound: OFF',
      skills: {
        multishot: {
          name: 'Multi-Shot Horizontal',
          rarity: 'uncommon',
          tag: 'UNCOMMON',
          desc: 'Adds +1 parallel arrow fired side-by-side in a horizontal spread.',
        },
        ambush: {
          name: 'Ambush Arrows',
          rarity: 'rare',
          tag: 'RARE',
          desc: 'Spawns ambush arrows from outside your range that fly inward to snipe foes.',
        },
        summon: {
          name: 'Summon Pet',
          rarity: 'rare',
          tag: 'RARE',
          desc: 'Raise fallen foes from graves & merge 3 matching allies into a higher rank.',
        },
        blackhole: {
          name: 'Black Hole',
          rarity: 'epic',
          tag: 'EPIC',
          desc: 'Drops a vortex that pulls monsters inward, then explodes & stuns them.',
        },
        blades: {
          name: 'Dance of Blades',
          rarity: 'common',
          tag: 'COMMON',
          desc: 'Summons spinning blades orbiting around you to slice nearby enemies.',
        },
        lightning: {
          name: 'Random Lightning',
          rarity: 'uncommon',
          tag: 'UNCOMMON',
          desc: 'Calls down sky lightning strikes on random enemies with AoE shockwaves.',
        },
        voiddomain: {
          name: 'Void Domain',
          rarity: 'legendary',
          tag: 'LEGENDARY',
          desc: 'Transform & freeze the entire battlefield (even Boss!), then unleash Void Orbs.',
        },
      },
    },
    vi: {
      lv: 'CẤP',
      bossIncoming: 'BOSS XUẤT HIỆN: CROWN LICH!',
      voidActive: 'KÍCH HOẠT HƯ KHÔNG LĨNH VỰC!',
      raised: 'TRIỆU HỒI!',
      merged: 'HỢP NHẤT',
      victoryTitle: 'ĐÃ HẠ GỤC CROWN LICH!',
      victorySub: 'Quá đỉnh! Tải bản đầy đủ để chinh phục 70+ bản đồ, 21+ thú cưng & Đấu Trường Bóng Ma!',
      survivedTitle: 'SỐNG SÓT THÀNH CÔNG!',
      survivedSub: 'Tuyệt vời! Tải game để trải nghiệm 70+ bản đồ, 50+ rune & Đấu Trường Bóng Ma PvP.',
      defeatTitle: 'BỊ BẦY QUÁI ÁP ĐẢO',
      defeatSub: 'Thử lối build khác hoặc triệu hồi 3 quái cùng loại để hợp nhất thành đồng minh cấp cao!',
      soundOn: 'Âm thanh: BẬT',
      soundOff: 'Âm thanh: TẮT',
      skills: {
        multishot: {
          name: 'Bắn Ngang Đa Tên',
          rarity: 'uncommon',
          tag: 'HIẾM VỪA',
          desc: 'Thêm +1 mũi tên bắn song song theo hàng ngang về phía mục tiêu.',
        },
        ambush: {
          name: 'Tên Phục Kích',
          rarity: 'rare',
          tag: 'HIẾM',
          desc: 'Triệu hồi mũi tên từ ngoài tầm đánh lao ngược vào bắn tỉa mục tiêu.',
        },
        summon: {
          name: 'Triệu Hồi Quái',
          rarity: 'rare',
          tag: 'HIẾM',
          desc: 'Hồi sinh quái từ bia mộ & tự hợp nhất 3 quái cùng loại thành cấp cao hơn.',
        },
        blackhole: {
          name: 'Hố Đen',
          rarity: 'epic',
          tag: 'SỬ THI',
          desc: 'Tạo hố đen hút bầy quái vào tâm gây sát thương rồi phát nổ làm choáng.',
        },
        blades: {
          name: 'Vũ Điệu Kiếm',
          rarity: 'common',
          tag: 'THƯỜNG',
          desc: 'Triệu hồi các thanh kiếm xoay quanh nhân vật chém xuyên bầy quái.',
        },
        lightning: {
          name: 'Sét Ngẫu Nhiên',
          rarity: 'uncommon',
          tag: 'HIẾM VỪA',
          desc: 'Gọi tia sét từ trên trời giáng xuống quái ngẫu nhiên gây sát thương vùng.',
        },
        voiddomain: {
          name: 'Hư Không Lĩnh Vực',
          rarity: 'legendary',
          tag: 'HUYỀN THOẠI',
          desc: 'Biến hình & đóng băng toàn chiến trường (kể cả Boss!), rồi tung loạt Cầu Hư Không.',
        },
      },
    },
  };

  function getLang() {
    return document.documentElement.lang === 'vi' ? 'vi' : 'en';
  }
  function t() {
    return DEMO_TEXT[getLang()] || DEMO_TEXT.en;
  }

  // Real game sprites & animation sheets
  const sprites = {};
  const spriteDefs = {
    arena: 'assets/demo/arena-map.jpg',
    heroIdle: 'assets/demo/hero-idle.png?v=2',
    heroWalk: 'assets/demo/hero-walk.png?v=2',
    heroAttack: 'assets/demo/hero-attack.png?v=2',
    voidIdle: 'assets/demo/void-idle.png',
    voidAttack: 'assets/demo/void-attack.png',
    grave: 'assets/demo/grave.png',
    bat: 'assets/demo/bat-sheet.png',
    golem: 'assets/demo/golem-sheet.png',
    beetle: 'assets/demo/pet-beetle-sheet.png',
    venom: 'assets/demo/pet-venom-sheet.png',
    boss: 'assets/demo/boss-lich-sheet.png',
  };

  const SKILL_ICON_PATHS = {
    multishot: 'assets/demo/skills/multishot.png',
    ambush: 'assets/demo/skills/ambush.png',
    summon: 'assets/demo/skills/summon.png',
    blackhole: 'assets/demo/skills/blackhole.png',
    blades: 'assets/demo/skills/blades.png',
    lightning: 'assets/demo/skills/lightning.png',
    voiddomain: 'assets/demo/skills/voiddomain.png',
  };

  Object.entries(spriteDefs).forEach(([key, src]) => {
    const img = new Image();
    img.src = src;
    sprites[key] = img;
  });

  // Web Audio Synth SFX
  let audioCtx = null;
  let muted = false;

  function ensureAudio() {
    if (muted) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, endFreq, duration, type = 'triangle', gainVal = 0.05) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  const sfx = {
    shoot: () => playTone(640, 320, 0.055, 'triangle', 0.028),
    ambush: () => playTone(880, 420, 0.07, 'sine', 0.03),
    hit: () => playTone(210, 110, 0.04, 'square', 0.018),
    xp: () => playTone(720, 980, 0.055, 'sine', 0.026),
    raise: () => {
      playTone(320, 660, 0.15, 'sine', 0.05);
      setTimeout(() => playTone(520, 880, 0.14, 'triangle', 0.045), 65);
    },
    merge: () => {
      [440, 587, 880].forEach((f, i) => setTimeout(() => playTone(f, f * 1.15, 0.16, 'triangle', 0.055), i * 65));
    },
    levelUp: () => {
      playTone(440, 660, 0.12, 'triangle', 0.06);
      setTimeout(() => playTone(660, 880, 0.16, 'triangle', 0.06), 90);
    },
    blackhole: () => playTone(140, 62, 0.28, 'sine', 0.05),
    explode: () => playTone(170, 48, 0.24, 'sawtooth', 0.055),
    voidOpen: () => {
      playTone(220, 74, 0.42, 'sawtooth', 0.06);
      setTimeout(() => playTone(480, 180, 0.3, 'sine', 0.05), 110);
    },
    voidOrb: () => playTone(520, 260, 0.1, 'sine', 0.035),
    lightning: () => playTone(940, 220, 0.09, 'sawtooth', 0.035),
    hurt: () => playTone(150, 70, 0.12, 'sawtooth', 0.055),
    boss: () => {
      playTone(130, 80, 0.35, 'sawtooth', 0.07);
      setTimeout(() => playTone(105, 65, 0.4, 'sawtooth', 0.07), 160);
    },
    victory: () => {
      [523, 659, 784, 1046].forEach((f, idx) => {
        setTimeout(() => playTone(f, f * 1.03, 0.18, 'triangle', 0.06), idx * 95);
      });
    },
  };

  const ICON_SOUND_ON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  const ICON_SOUND_OFF =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  function updateMuteLabel() {
    if (!muteBtn) return;
    muteBtn.innerHTML = muted ? ICON_SOUND_OFF : ICON_SOUND_ON;
    muteBtn.setAttribute('aria-label', muted ? t().soundOff : t().soundOn);
    muteBtn.title = muted ? t().soundOff : t().soundOn;
  }

  if (muteBtn) {
    muteBtn.addEventListener('click', () => {
      muted = !muted;
      updateMuteLabel();
    });
  }

  // Input state
  const keys = new Set();
  const pointer = { active: false, id: null, originX: 0, originY: 0, currX: 0, currY: 0 };

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
      if (state.mode === 'playing') e.preventDefault();
      keys.add(k);
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  function canvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (state.mode !== 'playing') return;
    canvas.setPointerCapture(e.pointerId);
    const pos = canvasCoords(e.clientX, e.clientY);
    pointer.active = true;
    pointer.id = e.pointerId;
    pointer.originX = pos.x;
    pointer.originY = pos.y;
    pointer.currX = pos.x;
    pointer.currY = pos.y;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointer.active || e.pointerId !== pointer.id) return;
    const pos = canvasCoords(e.clientX, e.clientY);
    pointer.currX = pos.x;
    pointer.currY = pos.y;
  });
  function releasePointer(e) {
    if (e.pointerId === pointer.id) {
      pointer.active = false;
      pointer.id = null;
    }
  }
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);

  // Game State
  let state = createInitialState();

  function createInitialState() {
    return {
      mode: 'idle',
      elapsed: 0,
      kills: 0,
      shake: 0,
      bossSpawned: false,
      noticeTimer: 0,
      spawnTimer: 0.4,
      mergeCheckTimer: 0.8,
      player: {
        x: W / 2,
        y: H / 2,
        vx: 0,
        vy: 0,
        facing: 1,
        hp: 100,
        maxHp: 100,
        speed: 200,
        level: 1,
        xp: 0,
        xpNeed: 5,
        fireCooldown: 0,
        fireRate: 0.44,
        arrowDamage: 20,
        horizontalArrows: 1,
        invuln: 0,
        // Real 3-state hero animation
        animState: 'idle', // 'idle' | 'walk' | 'attack'
        animFrame: 0,
        attackAnimTimer: 0,
        skills: {
          multishot: 0,
          ambush: 0,
          summon: 1, // Signature Summon Pet active at Lv 1 from start!
          blackhole: 0,
          blades: 0,
          lightning: 0,
          voiddomain: 0,
        },
        ambushTimer: 0.9,
        blackholeTimer: 1.4,
        lightningTimer: 1.5,
        bladeAngle: 0,
        // Void Domain real state machine (Idle -> Active freeze -> Finisher 8 orbs)
        voidCooldown: 0.4,
        voidActiveTime: 0,
        voidOrbTimer: 0,
      },
      pets: [],
      enemies: [],
      arrows: [],
      enemyBolts: [],
      blackHoles: [],
      lightningStrikes: [],
      gems: [],
      graves: [],
      particles: [],
      rings: [],
      floatTexts: [],
    };
  }

  function addPet(kind, x, y, opts = {}) {
    state.pets.push({
      kind, // 'beetle' | 'venom' | 'bat' | 'golem'
      raised: Boolean(opts.raised),
      rank: opts.rank || 1, // 1, 2 (★), 3 (★★ Overlord)
      x,
      y,
      facing: 1,
      anim: Math.random() * 16,
      attackCd: 0.35 + Math.random() * 0.3,
      popTimer: opts.pop ? 0.35 : 0,
    });
  }

  function showBanner(text, duration = 2.4) {
    state.noticeTimer = duration;
    bossNotice.textContent = text;
    bossNotice.hidden = false;
  }

  function resetAndStart() {
    ensureAudio();
    state = createInitialState();
    state.mode = 'playing';
    // Equipped starter companion pet (Crystal Shield Beetle)
    addPet('beetle', W / 2 - 58, H / 2 + 12, { raised: false, rank: 1 });

    overlayStart.hidden = true;
    overlayLevelUp.hidden = true;
    overlayEnd.hidden = true;
    bossBarWrap.hidden = true;
    bossNotice.hidden = true;
    syncHud();
  }

  if (startBtn) startBtn.addEventListener('click', resetAndStart);
  if (retryBtn) retryBtn.addEventListener('click', resetAndStart);
  if (restartTopBtn) restartTopBtn.addEventListener('click', resetAndStart);

  function syncHud() {
    const p = state.player;
    hudLevel.textContent = `${t().lv} ${p.level}`;
    hudXpFill.style.width = `${Math.min(100, (p.xp / p.xpNeed) * 100)}%`;

    const rem = Math.max(0, Math.ceil(MAX_RUN_TIME - state.elapsed));
    const mins = String(Math.floor(rem / 60)).padStart(2, '0');
    const secs = String(rem % 60).padStart(2, '0');
    hudTimer.textContent = `${mins}:${secs}`;
    hudKills.textContent = String(state.kills);
    hudPets.textContent = String(state.pets.length);

    const boss = state.enemies.find((e) => e.isBoss);
    if (boss) {
      bossBarWrap.hidden = false;
      bossBarFill.style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    } else {
      bossBarWrap.hidden = true;
    }
  }

  function spawnBurst(x, y, color, count = 8, speed = 120) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const spd = speed * (0.45 + Math.random() * 0.75);
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.2 + Math.random() * 2.8,
        color,
        life: 0.32 + Math.random() * 0.22,
        maxLife: 0.54,
      });
    }
  }

  function addFloatText(x, y, text, color = '#ffffff', size = 14) {
    state.floatTexts.push({ x, y, text, color, size, life: 0.68, maxLife: 0.68 });
  }

  function spawnEnemy(type) {
    const side = Math.floor(Math.random() * 4);
    let x = W / 2;
    let y = H / 2;
    if (side === 0) {
      x = ARENA_PAD_X + Math.random() * (W - ARENA_PAD_X * 2);
      y = ARENA_PAD_Y - 10;
    } else if (side === 1) {
      x = W - ARENA_PAD_X + 10;
      y = ARENA_PAD_Y + Math.random() * (H - ARENA_PAD_Y * 2);
    } else if (side === 2) {
      x = ARENA_PAD_X + Math.random() * (W - ARENA_PAD_X * 2);
      y = H - ARENA_PAD_Y + 10;
    } else {
      x = ARENA_PAD_X - 10;
      y = ARENA_PAD_Y + Math.random() * (H - ARENA_PAD_Y * 2);
    }

    const waveScale = 1 + state.elapsed * 0.022;

    if (type === 'boss') {
      state.enemies.push({
        type: 'boss',
        isBoss: true,
        x: W / 2,
        y: ARENA_PAD_Y + 16,
        radius: 34,
        size: 94,
        hp: 760,
        maxHp: 760,
        speed: 62,
        damage: 18,
        anim: 0,
        flash: 0,
        stun: 0,
        facing: 1,
        shootCd: 1.6,
      });
      state.bossSpawned = true;
      state.shake = 10;
      showBanner(t().bossIncoming, 2.6);
      sfx.boss();
      return;
    }

    if (type === 'golem') {
      state.enemies.push({
        type: 'golem',
        isBoss: false,
        x,
        y,
        radius: 21,
        size: 62,
        hp: Math.round(56 * waveScale),
        maxHp: Math.round(56 * waveScale),
        speed: 52 + Math.random() * 14,
        damage: 13,
        anim: Math.random() * 16,
        flash: 0,
        stun: 0,
        facing: 1,
      });
    } else {
      state.enemies.push({
        type: 'bat',
        isBoss: false,
        x,
        y,
        radius: 15,
        size: 50,
        hp: Math.round(24 * waveScale),
        maxHp: Math.round(24 * waveScale),
        speed: 82 + Math.random() * 24,
        damage: 8,
        anim: Math.random() * 16,
        flash: 0,
        stun: 0,
        facing: 1,
      });
    }
  }

  function damageEnemy(enemy, dmg, isCrit = false, knockX = 0, knockY = 0) {
    if (enemy.hp <= 0) return;
    enemy.hp -= dmg;
    enemy.flash = 0.11;
    if (!enemy.isBoss && state.player.voidActiveTime <= 0) {
      enemy.x += knockX;
      enemy.y += knockY;
    }
    sfx.hit();
    addFloatText(
      enemy.x + (Math.random() - 0.5) * 14,
      enemy.y - enemy.radius - 4,
      isCrit ? `${dmg}!` : `${dmg}`,
      isCrit ? '#fbbf24' : '#ffffff',
      isCrit ? 16 : 13
    );

    if (enemy.hp <= 0) {
      state.kills += 1;
      spawnBurst(enemy.x, enemy.y, enemy.isBoss ? '#a855f7' : '#5ef2a8', enemy.isBoss ? 26 : 10, enemy.isBoss ? 220 : 120);

      state.gems.push({
        x: enemy.x,
        y: enemy.y,
        val: enemy.isBoss ? 12 : enemy.type === 'golem' ? 2 : 1,
      });

      // Summon Pet: Fallen monsters drop gravestones storing their exact monster type!
      const summonLv = state.player.skills.summon;
      const maxGraves = 2 + summonLv;
      const maxPets = 5 + summonLv * 2;
      const dropChance = (enemy.type === 'golem' ? 0.36 : 0.22) + summonLv * 0.05;
      if (
        !enemy.isBoss &&
        summonLv > 0 &&
        state.graves.length < maxGraves &&
        state.pets.length < maxPets &&
        Math.random() < dropChance
      ) {
        state.graves.push({
          kind: enemy.type, // Raises the EXACT monster that fell!
          x: enemy.x,
          y: enemy.y,
          progress: 0,
          life: 16,
        });
      }

      if (enemy.isBoss) {
        finishRun(true, true);
      }
    }
  }

  // Faithful 3-of-a-kind Summon Pet Merge (Bat/Golem Rank 1 -> Rank 2 ★ -> Rank 3 ★★)
  function checkPetMerges() {
    for (const kind of ['bat', 'golem']) {
      for (let rank = 1; rank <= 2; rank++) {
        const matching = state.pets.filter((pt) => pt.raised && pt.kind === kind && pt.rank === rank);
        if (matching.length >= 3) {
          const trio = matching.slice(0, 3);
          const cx = (trio[0].x + trio[1].x + trio[2].x) / 3;
          const cy = (trio[0].y + trio[1].y + trio[2].y) / 3;

          // Remove the 3 base summons
          trio.forEach((m) => {
            const idx = state.pets.indexOf(m);
            if (idx >= 0) state.pets.splice(idx, 1);
          });

          const nextRank = rank + 1;
          addPet(kind, cx, cy, { raised: true, rank: nextRank, pop: true });
          state.rings.push({ x: cx, y: cy, r: 10, maxR: 82, color: '#fbbf24', life: 0.5, maxLife: 0.5 });
          spawnBurst(cx, cy, '#fbbf24', 18, 175);
          const stars = '★'.repeat(nextRank - 1);
          addFloatText(cx, cy - 28, `${t().merged} ${stars}!`, '#fbbf24', 16);
          state.shake = Math.max(state.shake, 5);
          sfx.merge();

          // Knockback & stun shockwave on nearby enemies (Overlord stomp feel!)
          for (const e of state.enemies) {
            const d = Math.hypot(e.x - cx, e.y - cy);
            if (d < 95 && !e.isBoss) {
              e.stun = Math.max(e.stun, 0.7);
              damageEnemy(e, 24 * nextRank, true);
            }
          }
          return;
        }
      }
    }
  }

  // Level-up skill selection
  const BASE_SKILLS = ['multishot', 'ambush', 'summon', 'blackhole', 'blades', 'lightning'];

  function openLevelUp() {
    state.mode = 'levelup';
    pointer.active = false;
    keys.clear();
    sfx.levelUp();

    const p = state.player;
    const candidates = [...BASE_SKILLS];
    // Void Domain (Legendary, 1 level) enters pool starting at Level 2+ if not yet unlocked
    if (p.level >= 2 && p.skills.voiddomain === 0) {
      candidates.push('voiddomain');
    }

    const pool = candidates.sort(() => Math.random() - 0.5).slice(0, 3);
    const copy = t().skills;
    skillGrid.innerHTML = '';

    pool.forEach((id) => {
      const info = copy[id];
      const nextLv = (p.skills[id] || 0) + 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `demo-skill-card rarity-${info.rarity}`;
      btn.innerHTML = `
        <span class="demo-skill-top">
          <img class="demo-skill-icon" src="${SKILL_ICON_PATHS[id]}" alt="" width="44" height="44" />
          <span class="demo-skill-tag">${info.tag} · ${t().lv} ${nextLv}</span>
        </span>
        <strong>${info.name}</strong>
        <small>${info.desc}</small>
      `;
      btn.addEventListener('click', () => chooseSkill(id));
      skillGrid.appendChild(btn);
    });

    overlayLevelUp.hidden = false;
  }

  function chooseSkill(id) {
    const p = state.player;
    p.skills[id] = (p.skills[id] || 0) + 1;

    // Gentle level-up heal so runs feel rewarding
    p.hp = Math.min(p.maxHp, p.hp + 12);

    if (id === 'multishot') {
      p.horizontalArrows += 1;
    } else if (id === 'ambush') {
      p.ambushTimer = 0.2;
    } else if (id === 'summon') {
      // Bonus Venom Deity companion when upgrading Summon Pet + instant boost
      addPet('venom', p.x + (Math.random() - 0.5) * 60, p.y + (Math.random() - 0.5) * 60, {
        raised: false,
        rank: 1,
        pop: true,
      });
      spawnBurst(p.x, p.y, '#5ef2a8', 14, 140);
      sfx.raise();
    } else if (id === 'blackhole') {
      p.blackholeTimer = 0.25;
    } else if (id === 'lightning') {
      p.lightningTimer = 0.25;
    } else if (id === 'voiddomain') {
      p.voidCooldown = 0.15; // Trigger Void Domain right away for dramatic payoff!
    }

    overlayLevelUp.hidden = true;
    state.mode = 'playing';
    syncHud();
  }

  function finishRun(won, bossKilled = false) {
    state.mode = 'ended';
    pointer.active = false;
    keys.clear();
    bossNotice.hidden = true;

    const copy = t();
    if (won) {
      endTitle.textContent = bossKilled ? copy.victoryTitle : copy.survivedTitle;
      endSubtitle.textContent = bossKilled ? copy.victorySub : copy.survivedSub;
      overlayEnd.classList.add('is-victory');
      sfx.victory();
    } else {
      endTitle.textContent = copy.defeatTitle;
      endSubtitle.textContent = copy.defeatSub;
      overlayEnd.classList.remove('is-victory');
      sfx.hurt();
    }

    endKills.textContent = String(state.kills);
    endLevel.textContent = String(state.player.level);
    endPets.textContent = String(state.pets.length);
    endTime.textContent = `${Math.min(MAX_RUN_TIME, Math.round(state.elapsed))}s`;

    overlayEnd.hidden = false;
    syncHud();
  }

  function fireVoidOrbs(count) {
    const p = state.player;
    const dmg = 34 + p.level * 5;
    sfx.voidOrb();
    p.attackAnimTimer = 0.32;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + state.elapsed * 0.7;
      state.arrows.push({
        x: p.x + Math.cos(ang) * 20,
        y: p.y + Math.sin(ang) * 20,
        vx: Math.cos(ang) * 320,
        vy: Math.sin(ang) * 320,
        angle: ang,
        damage: dmg,
        color: '#c084fc',
        style: 'voidorb',
        life: 1.5,
        pierce: 99, // Void Orbs pierce through the frozen horde!
        hitSet: new Set(),
      });
    }
  }

  // Simulation Update
  function update(dt) {
    // Animate hero idle even in attract/start mode!
    if (state.mode === 'idle') {
      state.player.animFrame += dt * 8;
      state.pets.forEach((pt) => (pt.anim += dt * 11));
      return;
    }

    if (state.mode !== 'playing') return;

    const p = state.player;
    const isVoidFrozen = p.voidActiveTime > 0;

    state.elapsed += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 26);

    if (state.noticeTimer > 0) {
      state.noticeTimer -= dt;
      if (state.noticeTimer <= 0) bossNotice.hidden = true;
    }

    if (state.elapsed >= MAX_RUN_TIME && !state.enemies.some((e) => e.isBoss)) {
      finishRun(true, false);
      return;
    }

    // Spawn enemies (paused during Void Domain time freeze!)
    if (!isVoidFrozen) {
      if (!state.bossSpawned && state.elapsed >= BOSS_SPAWN_TIME) {
        spawnEnemy('boss');
      }

      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0 && state.enemies.length < 34) {
        const interval = Math.max(0.4, 1.12 - state.elapsed * 0.015);
        state.spawnTimer = interval;
        const golemChance = state.elapsed > 14 ? 0.34 : 0.14;
        spawnEnemy(Math.random() < golemChance ? 'golem' : 'bat');
        if (state.elapsed > 24 && Math.random() < 0.45) {
          spawnEnemy('bat');
        }
      }
    }

    // Player movement
    let mx = 0;
    let my = 0;
    if (keys.has('w') || keys.has('arrowup')) my -= 1;
    if (keys.has('s') || keys.has('arrowdown')) my += 1;
    if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
    if (keys.has('d') || keys.has('arrowright')) mx += 1;

    if (mx === 0 && my === 0 && pointer.active) {
      const dx = pointer.currX - pointer.originX;
      const dy = pointer.currY - pointer.originY;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const mag = Math.min(1, dist / 46);
        mx = (dx / dist) * mag;
        my = (dy / dist) * mag;
      }
    } else if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      mx /= len;
      my /= len;
    }

    p.vx = mx * p.speed;
    p.vy = my * p.speed;
    p.x = Math.max(ARENA_PAD_X + 20, Math.min(W - ARENA_PAD_X - 20, p.x + p.vx * dt));
    p.y = Math.max(ARENA_PAD_Y + 20, Math.min(H - ARENA_PAD_Y - 20, p.y + p.vy * dt));

    const isMoving = Math.hypot(p.vx, p.vy) > 12;
    if (Math.abs(mx) > 0.08) p.facing = mx >= 0 ? 1 : -1;
    if (p.invuln > 0) p.invuln -= dt;

    // 3-State Hero Sprite Animation (Attack > Walk > Idle)
    if (p.attackAnimTimer > 0) {
      p.attackAnimTimer -= dt;
      if (p.animState !== 'attack') {
        p.animState = 'attack';
        p.animFrame = 0;
      }
      p.animFrame += dt * (isVoidFrozen ? 24 : 22);
    } else if (isMoving) {
      if (p.animState !== 'walk') {
        p.animState = 'walk';
        p.animFrame = 0;
      }
      p.animFrame += dt * (isVoidFrozen ? 16 : 12);
    } else {
      if (p.animState !== 'idle') {
        p.animState = 'idle';
        p.animFrame = 0;
      }
      p.animFrame += dt * (isVoidFrozen ? 11 : 8);
    }

    // Find nearest enemy target
    let nearest = null;
    let bestDist = Infinity;
    for (const e of state.enemies) {
      if (e.hp <= 0) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < bestDist) {
        bestDist = d;
        nearest = e;
      }
    }

    // Basic Attack + Multi-Shot Horizontal (parallel side-by-side arrows!)
    p.fireCooldown -= dt;
    if (p.fireCooldown <= 0 && nearest && bestDist < 430) {
      p.fireCooldown = p.fireRate;
      p.attackAnimTimer = 0.34;
      if (!isMoving) p.facing = nearest.x >= p.x ? 1 : -1;

      const angle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
      const perpX = -Math.sin(angle);
      const perpY = Math.cos(angle);
      const count = p.horizontalArrows;
      const spacing = 13;

      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * spacing;
        state.arrows.push({
          x: p.x + Math.cos(angle) * 18 + perpX * offset,
          y: p.y + Math.sin(angle) * 18 + perpY * offset,
          vx: Math.cos(angle) * 480,
          vy: Math.sin(angle) * 480,
          angle,
          damage: p.arrowDamage,
          color: '#38d6ff',
          style: 'arrow',
          life: 1.1,
          pierce: 0,
          hitSet: new Set(),
        });
      }
      sfx.shoot();
    }

    // Skill: Ambush Arrows (spawns OUTSIDE range around hero, flies INWARD to snipe target!)
    if (p.skills.ambush > 0) {
      p.ambushTimer -= dt;
      if (p.ambushTimer <= 0 && nearest) {
        p.ambushTimer = Math.max(0.55, 1.35 - p.skills.ambush * 0.16);
        const qty = 1 + p.skills.ambush;
        const spawnRange = 230;
        const dmg = Math.round(p.arrowDamage * (1.1 + p.skills.ambush * 0.15));
        for (let i = 0; i < qty; i++) {
          const randAng = Math.random() * Math.PI * 2;
          const sx = Math.max(ARENA_PAD_X, Math.min(W - ARENA_PAD_X, p.x + Math.cos(randAng) * spawnRange));
          const sy = Math.max(ARENA_PAD_Y, Math.min(H - ARENA_PAD_Y, p.y + Math.sin(randAng) * spawnRange));
          const shotAng = Math.atan2(nearest.y - sy, nearest.x - sx);
          state.arrows.push({
            x: sx,
            y: sy,
            vx: Math.cos(shotAng) * 520,
            vy: Math.sin(shotAng) * 520,
            angle: shotAng,
            damage: dmg,
            color: '#67e8f9',
            style: 'ambush',
            life: 1.0,
            pierce: 1,
            hitSet: new Set(),
          });
          spawnBurst(sx, sy, '#38bdf8', 4, 60);
        }
        sfx.ambush();
      }
    }

    // Skill: Black Hole (drops vortex -> 0.5s windup -> pulls enemies & deals core dmg -> EXPLODES + stuns!)
    if (p.skills.blackhole > 0) {
      p.blackholeTimer -= dt;
      if (p.blackholeTimer <= 0 && nearest) {
        p.blackholeTimer = Math.max(4.0, 6.2 - p.skills.blackhole * 0.5);
        const radius = 92 + p.skills.blackhole * 18;
        state.blackHoles.push({
          x: nearest.x,
          y: nearest.y,
          radius,
          delay: 0.45,
          life: 2.4 + p.skills.blackhole * 0.25,
          tickTimer: 0.25,
          coreDmg: 10 + p.skills.blackhole * 5,
          finalDmg: 36 + p.skills.blackhole * 16,
          spin: 0,
        });
        sfx.blackhole();
      }
    }

    // Update active Black Holes
    for (let i = state.blackHoles.length - 1; i >= 0; i--) {
      const bh = state.blackHoles[i];
      bh.spin += dt * 5.2;
      if (bh.delay > 0) {
        bh.delay -= dt;
        continue;
      }
      bh.life -= dt;
      bh.tickTimer -= dt;

      // Gravity pull inward
      if (!isVoidFrozen) {
        for (const e of state.enemies) {
          if (e.hp <= 0) continue;
          const dx = bh.x - e.x;
          const dy = bh.y - e.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 6 && dist < bh.radius + e.radius) {
            const pull = e.isBoss ? 36 : 135;
            e.x += (dx / dist) * pull * dt;
            e.y += (dy / dist) * pull * dt;
          }
        }
      }

      if (bh.tickTimer <= 0) {
        bh.tickTimer = 0.35;
        for (const e of state.enemies) {
          if (e.hp > 0 && Math.hypot(e.x - bh.x, e.y - bh.y) < bh.radius * 0.58 + e.radius) {
            damageEnemy(e, bh.coreDmg, false);
          }
        }
      }

      if (bh.life <= 0) {
        // Final explosion + stun!
        const expR = bh.radius * 1.35;
        state.rings.push({ x: bh.x, y: bh.y, r: 12, maxR: expR, color: '#a855f7', life: 0.42, maxLife: 0.42 });
        spawnBurst(bh.x, bh.y, '#c084fc', 16, 170);
        state.shake = Math.max(state.shake, 5);
        sfx.explode();
        for (const e of state.enemies) {
          if (e.hp > 0 && Math.hypot(e.x - bh.x, e.y - bh.y) < expR + e.radius) {
            if (!e.isBoss) e.stun = Math.max(e.stun, 1.0);
            damageEnemy(e, bh.finalDmg, true);
          }
        }
        state.blackHoles.splice(i, 1);
      }
    }

    // Skill: Random Lightning (vertical sky strikes on random enemies + AoE shock circle!)
    if (p.skills.lightning > 0) {
      p.lightningTimer -= dt;
      if (p.lightningTimer <= 0 && state.enemies.length > 0) {
        p.lightningTimer = Math.max(1.25, 2.35 - p.skills.lightning * 0.24);
        const qty = 1 + p.skills.lightning;
        const aoeRadius = 56 + p.skills.lightning * 8;
        const dmg = 26 + p.skills.lightning * 11;
        const shuffled = [...state.enemies].filter((e) => e.hp > 0).sort(() => Math.random() - 0.5).slice(0, qty);

        if (shuffled.length > 0) {
          sfx.lightning();
          for (const target of shuffled) {
            state.lightningStrikes.push({
              x: target.x,
              y: target.y,
              r: aoeRadius,
              life: 0.28,
              maxLife: 0.28,
            });
            for (const e of state.enemies) {
              if (e.hp > 0 && Math.hypot(e.x - target.x, e.y - target.y) <= aoeRadius + e.radius) {
                damageEnemy(e, dmg, e === target);
              }
            }
          }
        }
      }
    }

    // Skill: Dance of Blades (orbiting blades around player!)
    if (p.skills.blades > 0) {
      p.bladeAngle += dt * (3.6 + p.skills.blades * 0.3);
      const bladeCount = 2 + (p.skills.blades - 1) * 2;
      const orbitR = 72 + p.skills.blades * 5;
      for (let i = 0; i < bladeCount; i++) {
        const ang = p.bladeAngle + (Math.PI * 2 * i) / bladeCount;
        const bx = p.x + Math.cos(ang) * orbitR;
        const by = p.y + Math.sin(ang) * orbitR;
        for (const e of state.enemies) {
          if (e.hp > 0 && (!e.bladeCd || e.bladeCd <= 0) && Math.hypot(e.x - bx, e.y - by) < e.radius + 17) {
            e.bladeCd = 0.3;
            damageEnemy(e, 18 + p.skills.blades * 6, false);
          }
        }
      }
    }

    // Skill: Void Domain (Legendary! Freezes ALL enemies & boss, transforms hero, fires Void Orbs + 8-orb Finisher!)
    if (p.skills.voiddomain > 0) {
      if (p.voidActiveTime > 0) {
        p.voidActiveTime -= dt;
        p.voidOrbTimer -= dt;
        if (p.voidOrbTimer <= 0 && p.voidActiveTime > 0.25) {
          p.voidOrbTimer = 0.85;
          fireVoidOrbs(3);
        }
        if (p.voidActiveTime <= 0) {
          // Final 8-Orb Finisher Burst!
          p.voidActiveTime = 0;
          p.voidCooldown = 13.5; // Cooldown starts AFTER finisher, just like real game!
          state.rings.push({ x: p.x, y: p.y, r: 16, maxR: 220, color: '#a855f7', life: 0.55, maxLife: 0.55 });
          state.shake = 9;
          fireVoidOrbs(8);
        }
      } else {
        p.voidCooldown -= dt;
        if (p.voidCooldown <= 0 && state.enemies.length > 0) {
          p.voidActiveTime = 3.6;
          p.voidOrbTimer = 0.7;
          state.shake = 7;
          state.rings.push({ x: p.x, y: p.y, r: 12, maxR: 320, color: '#9333ea', life: 0.5, maxLife: 0.5 });
          showBanner(t().voidActive, 2.0);
          sfx.voidOpen();
        }
      }
    }

    // Periodic 3-of-a-kind Pet Merge check (Summon Pet signature mechanic!)
    state.mergeCheckTimer -= dt;
    if (state.mergeCheckTimer <= 0) {
      state.mergeCheckTimer = 0.7;
      checkPetMerges();
    }

    // Update Pets (Beetle, Venom Deity, Raised Bat, Raised Golem)
    state.pets.forEach((pet, idx) => {
      pet.anim += dt * (pet.kind === 'venom' ? 16 : 12);
      pet.attackCd -= dt;
      if (pet.popTimer > 0) pet.popTimer -= dt;

      let target = null;
      let bestD = Infinity;
      for (const e of state.enemies) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - pet.x, e.y - pet.y);
        if (d < bestD) {
          bestD = d;
          target = e;
        }
      }

      const rankMult = pet.rank === 3 ? 2.5 : pet.rank === 2 ? 1.65 : 1.0;

      if (pet.kind === 'venom') {
        const orbitAng = state.elapsed * 1.2 + idx * 2.1;
        const goalX = p.x + Math.cos(orbitAng) * 74;
        const goalY = p.y + Math.sin(orbitAng) * 62;
        pet.x += (goalX - pet.x) * Math.min(1, dt * 4.5);
        pet.y += (goalY - pet.y) * Math.min(1, dt * 4.5);
        if (target) pet.facing = target.x >= pet.x ? 1 : -1;
        if (target && bestD < 320 && pet.attackCd <= 0) {
          pet.attackCd = 0.85;
          const a = Math.atan2(target.y - pet.y, target.x - pet.x);
          state.arrows.push({
            x: pet.x,
            y: pet.y,
            vx: Math.cos(a) * 350,
            vy: Math.sin(a) * 350,
            angle: a,
            damage: 22,
            color: '#5ef2a8',
            style: 'poison',
            life: 1.0,
            pierce: 0,
            hitSet: new Set(),
          });
        }
      } else {
        // Melee charger pets (Crystal Beetle, Raised Bat, Raised Golem)
        const homeAng = state.elapsed * 1.35 + idx * 1.7;
        const aggroDist = 270;
        const goalX = target && bestD < aggroDist ? target.x : p.x + Math.cos(homeAng) * 64;
        const goalY = target && bestD < aggroDist ? target.y : p.y + Math.sin(homeAng) * 64;
        const dx = goalX - pet.x;
        const dy = goalY - pet.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist > 8) {
          const baseSpd = pet.kind === 'bat' ? 205 : pet.kind === 'golem' ? 148 : 175;
          pet.x += (dx / dist) * baseSpd * dt;
          pet.y += (dy / dist) * baseSpd * dt;
          pet.facing = dx >= 0 ? 1 : -1;
        }
        if (target && bestD < target.radius + 22 && pet.attackCd <= 0) {
          pet.attackCd = pet.kind === 'bat' ? 0.52 : 0.68;
          const baseDmg = pet.kind === 'golem' ? 22 : pet.kind === 'beetle' ? 18 : 14;
          damageEnemy(target, Math.round(baseDmg * rankMult), pet.rank > 1, (dx / dist) * 8, (dy / dist) * 8);
          spawnBurst(target.x, target.y, pet.rank > 1 ? '#fbbf24' : '#5ef2a8', 5, 90);
        }
      }
    });

    // Update Player & Pet Projectiles
    for (let i = state.arrows.length - 1; i >= 0; i--) {
      const a = state.arrows[i];
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.life -= dt;
      let remove =
        a.life <= 0 ||
        a.x < ARENA_PAD_X - 40 ||
        a.x > W - ARENA_PAD_X + 40 ||
        a.y < ARENA_PAD_Y - 40 ||
        a.y > H - ARENA_PAD_Y + 40;

      if (!remove) {
        const hitPad = a.style === 'voidorb' ? 16 : 9;
        for (const e of state.enemies) {
          if (e.hp <= 0 || a.hitSet.has(e)) continue;
          if (Math.hypot(e.x - a.x, e.y - a.y) < e.radius + hitPad) {
            a.hitSet.add(e);
            const crit = Math.random() < 0.22;
            const dmg = crit ? Math.round(a.damage * 1.5) : a.damage;
            const len = Math.hypot(a.vx, a.vy) || 1;
            damageEnemy(e, dmg, crit, (a.vx / len) * 6, (a.vy / len) * 6);
            spawnBurst(a.x, a.y, a.color, 4, 80);
            if (a.pierce > 0) {
              a.pierce -= 1;
            } else {
              remove = true;
              break;
            }
          }
        }
      }
      if (remove) state.arrows.splice(i, 1);
    }

    // Update Enemies (completely FROZEN during Void Domain!)
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (e.hp <= 0) {
        state.enemies.splice(i, 1);
        continue;
      }

      if (e.flash > 0) e.flash -= dt;
      if (e.bladeCd > 0) e.bladeCd -= dt;
      if (isVoidFrozen) continue; // Frozen solid in Void Domain (even Boss!)

      if (e.stun > 0) {
        e.stun -= dt;
        continue;
      }

      e.anim += dt * 11;
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      e.x += (dx / dist) * e.speed * dt;
      e.y += (dy / dist) * e.speed * dt;
      e.facing = dx >= 0 ? 1 : -1;

      if (e.isBoss) {
        e.shootCd -= dt;
        if (e.shootCd <= 0) {
          e.shootCd = 2.1;
          const aim = Math.atan2(p.y - e.y, p.x - e.x);
          for (let k = -1; k <= 1; k++) {
            const ang = aim + k * 0.34;
            state.enemyBolts.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(ang) * 195,
              vy: Math.sin(ang) * 195,
              life: 3.0,
            });
          }
        }
      }

      if (dist < e.radius + 17 && p.invuln <= 0) {
        p.hp = Math.max(0, p.hp - e.damage);
        p.invuln = 0.55;
        state.shake = 7;
        sfx.hurt();
        spawnBurst(p.x, p.y, '#fb7185', 8, 120);
        if (p.hp <= 0) {
          finishRun(false, false);
          return;
        }
      }
    }

    // Enemy bolts (also frozen during Void Domain!)
    if (!isVoidFrozen) {
      for (let i = state.enemyBolts.length - 1; i >= 0; i--) {
        const b = state.enemyBolts[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;
        if (Math.hypot(b.x - p.x, b.y - p.y) < 20 && p.invuln <= 0) {
          p.hp = Math.max(0, p.hp - 14);
          p.invuln = 0.55;
          state.shake = 7;
          sfx.hurt();
          spawnBurst(p.x, p.y, '#c084fc', 9, 130);
          state.enemyBolts.splice(i, 1);
          if (p.hp <= 0) {
            finishRun(false, false);
            return;
          }
          continue;
        }
        if (b.life <= 0) state.enemyBolts.splice(i, 1);
      }
    }

    // XP Gems
    for (let i = state.gems.length - 1; i >= 0; i--) {
      const g = state.gems[i];
      const dx = p.x - g.x;
      const dy = p.y - g.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 115) {
        const pull = (1 - dist / 115) * 350 + 135;
        g.x += (dx / (dist || 1)) * pull * dt;
        g.y += (dy / (dist || 1)) * pull * dt;
      }
      if (dist < 22) {
        p.xp += g.val;
        sfx.xp();
        state.gems.splice(i, 1);
        if (p.xp >= p.xpNeed) {
          p.xp -= p.xpNeed;
          p.level += 1;
          p.xpNeed = Math.round(p.xpNeed * 1.45 + 3);
          openLevelUp();
          return;
        }
      }
    }

    // Graves -> Raise the fallen monster as your allied pet!
    const raiseSpeed = 1.65 + p.skills.summon * 0.25;
    for (let i = state.graves.length - 1; i >= 0; i--) {
      const gr = state.graves[i];
      gr.life -= dt;
      const dist = Math.hypot(p.x - gr.x, p.y - gr.y);
      if (dist < 66) {
        gr.progress += dt * raiseSpeed;
        if (gr.progress >= 1) {
          addPet(gr.kind, gr.x, gr.y, { raised: true, rank: 1, pop: true });
          spawnBurst(gr.x, gr.y, '#5ef2a8', 16, 150);
          state.rings.push({ x: gr.x, y: gr.y, r: 10, maxR: 64, color: '#5ef2a8', life: 0.4, maxLife: 0.4 });
          addFloatText(gr.x, gr.y - 26, t().raised, '#5ef2a8', 15);
          sfx.raise();
          state.graves.splice(i, 1);
          checkPetMerges();
          continue;
        }
      } else {
        gr.progress = Math.max(0, gr.progress - dt * 0.45);
      }
      if (gr.life <= 0) state.graves.splice(i, 1);
    }

    // Visual effects decay
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.93;
      pt.vy *= 0.93;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.rings.length - 1; i >= 0; i--) {
      const r = state.rings[i];
      r.life -= dt;
      r.r = r.maxR * (1 - r.life / r.maxLife);
      if (r.life <= 0) state.rings.splice(i, 1);
    }

    for (let i = state.lightningStrikes.length - 1; i >= 0; i--) {
      state.lightningStrikes[i].life -= dt;
      if (state.lightningStrikes[i].life <= 0) state.lightningStrikes.splice(i, 1);
    }

    for (let i = state.floatTexts.length - 1; i >= 0; i--) {
      const ft = state.floatTexts[i];
      ft.y -= 36 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatTexts.splice(i, 1);
    }

    syncHud();
  }

  function drawSheet(img, cols, rows, frameIdx, x, y, drawSize, facing = 1, filterStr = '') {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const total = cols * rows;
    const f = Math.floor(frameIdx) % total;
    const col = f % cols;
    const row = Math.floor(f / cols);
    const fw = img.naturalWidth / cols;
    const fh = img.naturalHeight / rows;

    ctx.save();
    ctx.translate(x, y);
    if (facing < 0) ctx.scale(-1, 1);
    if (filterStr) ctx.filter = filterStr;
    ctx.drawImage(img, col * fw, row * fh, fw, fh, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    ctx.restore();
  }

  // Render Frame
  function render() {
    const p = state.player;
    const isVoid = p.voidActiveTime > 0;

    ctx.save();
    if (state.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    // Colosseum Arena Map
    const arenaImg = sprites.arena;
    if (arenaImg && arenaImg.complete && arenaImg.naturalWidth > 0) {
      ctx.drawImage(arenaImg, 0, -180, W, W);
    } else {
      ctx.fillStyle = '#14192d';
      ctx.fillRect(0, 0, W, H);
    }

    // Atmospheric vignette (turns deep cosmic purple during Void Domain!)
    const grad = ctx.createRadialGradient(W / 2, H / 2, 110, W / 2, H / 2, W * 0.62);
    if (isVoid) {
      grad.addColorStop(0, 'rgba(59, 7, 100, 0.45)');
      grad.addColorStop(1, 'rgba(15, 6, 36, 0.86)');
    } else {
      grad.addColorStop(0, 'rgba(10, 14, 30, 0.2)');
      grad.addColorStop(1, 'rgba(7, 9, 20, 0.72)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Arena border
    ctx.strokeStyle = isVoid ? 'rgba(192, 132, 252, 0.55)' : 'rgba(94, 242, 168, 0.22)';
    ctx.lineWidth = isVoid ? 3 : 2;
    ctx.strokeRect(ARENA_PAD_X, ARENA_PAD_Y, W - ARENA_PAD_X * 2, H - ARENA_PAD_Y * 2);

    // Active Black Holes
    for (const bh of state.blackHoles) {
      ctx.save();
      ctx.translate(bh.x, bh.y);
      const active = bh.delay <= 0;
      const r = active ? bh.radius : bh.radius * 0.45;
      const g = ctx.createRadialGradient(0, 0, 6, 0, 0, r);
      g.addColorStop(0, 'rgba(15, 5, 32, 0.96)');
      g.addColorStop(0.45, 'rgba(126, 34, 206, 0.52)');
      g.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Swirling event-horizon arcs
      ctx.rotate(bh.spin);
      ctx.strokeStyle = active ? 'rgba(216, 180, 254, 0.78)' : 'rgba(216, 180, 254, 0.35)';
      ctx.lineWidth = 2.5;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.55, k * 2.1, k * 2.1 + 1.15);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Expanding rings
    for (const r of state.rings) {
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.save();
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = alpha * 0.9;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = r.color;
      ctx.globalAlpha = alpha * 0.14;
      ctx.fill();
      ctx.restore();
    }

    // Graves
    for (const gr of state.graves) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(gr.x, gr.y + 4, 32, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(94, 242, 168, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (gr.progress > 0) {
        ctx.beginPath();
        ctx.arc(gr.x, gr.y + 4, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * gr.progress);
        ctx.strokeStyle = '#5ef2a8';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      const gImg = sprites.grave;
      if (gImg && gImg.complete && gImg.naturalWidth > 0) {
        ctx.drawImage(gImg, gr.x - 19, gr.y - 22, 38, 38);
      }
      ctx.restore();
    }

    // XP Gems
    for (const g of state.gems) {
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = g.val > 1 ? '#fbbf24' : '#38d6ff';
      ctx.shadowColor = g.val > 1 ? '#fbbf24' : '#38d6ff';
      ctx.shadowBlur = 10;
      const sz = g.val > 1 ? 8 : 6;
      ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }

    // Pets (Equipped + Raised Allies with Rank ★/★★ Scaling & Stars!)
    for (const pet of state.pets) {
      const rankScale = pet.rank === 3 ? 1.48 : pet.rank === 2 ? 1.24 : 1.0;
      const popScale = pet.popTimer > 0 ? 1 + Math.sin((pet.popTimer / 0.35) * Math.PI) * 0.28 : 1;
      const baseSize = pet.kind === 'golem' ? 56 : pet.kind === 'bat' ? 46 : 54;
      const drawSize = baseSize * rankScale * popScale;

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(pet.x, pet.y + drawSize * 0.32, 18 * rankScale, 8 * rankScale, 0, 0, Math.PI * 2);
      ctx.fillStyle = pet.rank > 1 ? 'rgba(251, 191, 36, 0.35)' : 'rgba(94, 242, 168, 0.3)';
      ctx.fill();
      ctx.strokeStyle = pet.rank > 1 ? 'rgba(251, 191, 36, 0.78)' : 'rgba(94, 242, 168, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      const raisedFilter = pet.raised ? 'hue-rotate(105deg) saturate(1.25) brightness(1.12)' : '';
      if (pet.kind === 'venom') {
        drawSheet(sprites.venom, 8, 4, pet.anim, pet.x, pet.y - 2, drawSize, pet.facing);
      } else if (pet.kind === 'beetle') {
        drawSheet(sprites.beetle, 4, 4, pet.anim, pet.x, pet.y, drawSize, pet.facing);
      } else if (pet.kind === 'golem') {
        drawSheet(sprites.golem, 4, 4, pet.anim, pet.x, pet.y, drawSize, pet.facing, raisedFilter);
      } else {
        drawSheet(sprites.bat, 4, 4, pet.anim, pet.x, pet.y, drawSize, pet.facing, raisedFilter);
      }

      // Rank stars above merged allies (Rank 2 = ★, Rank 3 = ★★)
      if (pet.rank > 1) {
        ctx.save();
        ctx.font = '900 13px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(8, 11, 22, 0.9)';
        ctx.lineWidth = 3;
        const stars = '★'.repeat(pet.rank - 1);
        ctx.strokeText(stars, pet.x, pet.y - drawSize * 0.44);
        ctx.fillStyle = '#fbbf24';
        ctx.fillText(stars, pet.x, pet.y - drawSize * 0.44);
        ctx.restore();
      }
    }

    // Enemies
    for (const e of state.enemies) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + e.radius * 0.72, e.radius * 0.85, e.radius * 0.36, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.fill();
      ctx.restore();

      const sheet = e.isBoss ? sprites.boss : e.type === 'golem' ? sprites.golem : sprites.bat;
      let flt = '';
      if (e.flash > 0) flt = 'brightness(2.2) saturate(0.4)';
      else if (isVoid) flt = 'hue-rotate(210deg) saturate(1.4) brightness(0.95)';
      drawSheet(sheet, 4, 4, e.anim, e.x, e.y, e.size, e.facing, flt);

      // Stun / Freeze indicator
      if (e.stun > 0 && !isVoid) {
        ctx.save();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(e.x, e.y - e.radius - 6, 12, 4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (!e.isBoss && e.hp < e.maxHp) {
        const bw = 32;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(e.x - bw / 2, e.y - e.radius - 12, bw, 4);
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(e.x - bw / 2, e.y - e.radius - 12, bw * Math.max(0, e.hp / e.maxHp), 4);
      }
    }

    // Hero (Animated 16-frame Stellar Mage OR Animated Void Domain Form!)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 24, 21, 8.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 24, 26, 11, 0, 0, Math.PI * 2);
    ctx.strokeStyle = isVoid ? 'rgba(192, 132, 252, 0.85)' : 'rgba(56, 214, 255, 0.58)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    let heroSheet;
    let heroRows = 2;
    let heroSize = 72;
    if (isVoid) {
      heroSheet = p.animState === 'attack' ? sprites.voidAttack : sprites.voidIdle;
      heroRows = 4;
      heroSize = 86;
    } else if (p.animState === 'attack') {
      heroSheet = sprites.heroAttack;
    } else if (p.animState === 'walk') {
      heroSheet = sprites.heroWalk;
    } else {
      heroSheet = sprites.heroIdle;
    }

    const hurtFilter = p.invuln > 0 && Math.floor(p.invuln * 18) % 2 === 0 ? 'opacity(0.55)' : '';
    drawSheet(heroSheet, 4, heroRows, p.animFrame, p.x, p.y - 4, heroSize, p.facing, hurtFilter);

    // Hero HP Bar
    const hpW = 48;
    ctx.fillStyle = 'rgba(8, 11, 22, 0.85)';
    ctx.fillRect(p.x - hpW / 2, p.y + 32, hpW, 6);
    ctx.fillStyle = p.hp / p.maxHp < 0.3 ? '#fb7185' : '#5ef2a8';
    ctx.fillRect(p.x - hpW / 2 + 1, p.y + 33, (hpW - 2) * Math.max(0, p.hp / p.maxHp), 4);

    // Dance of Blades orbiting swords
    if (p.skills.blades > 0) {
      const bladeCount = 2 + (p.skills.blades - 1) * 2;
      const orbitR = 72 + p.skills.blades * 5;
      for (let i = 0; i < bladeCount; i++) {
        const ang = p.bladeAngle + (Math.PI * 2 * i) / bladeCount;
        const bx = p.x + Math.cos(ang) * orbitR;
        const by = p.y + Math.sin(ang) * orbitR;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(ang + Math.PI / 2);
        ctx.fillStyle = '#fbbf24';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(5, 3);
        ctx.lineTo(0, 12);
        ctx.lineTo(-5, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Player, Ambush, Poison & Void Orb Projectiles
    for (const a of state.arrows) {
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.angle);
      ctx.shadowColor = a.color;
      ctx.shadowBlur = 12;
      if (a.style === 'voidorb') {
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f5d0fe';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (a.style === 'poison') {
        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = a.color;
        ctx.lineWidth = a.style === 'ambush' ? 3.5 : 3;
        ctx.beginPath();
        ctx.moveTo(a.style === 'ambush' ? -14 : -10, 0);
        ctx.lineTo(8, 0);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(4, -4.5);
        ctx.lineTo(4, 4.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Boss Bolts
    for (const b of state.enemyBolts) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(b.x, b.y, 7, 0, Math.PI * 2);
      ctx.fillStyle = isVoid ? '#818cf8' : '#c084fc';
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(b.x, b.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();
    }

    // Random Lightning vertical sky strikes + ground AoE ring
    for (const s of state.lightningStrikes) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      // AoE shock circle
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.fill();

      // Jagged sky bolt coming straight down from top!
      ctx.strokeStyle = '#e0f2fe';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(s.x + (Math.random() - 0.5) * 16, Math.max(0, s.y - 240));
      ctx.lineTo(s.x - 10, s.y - 140);
      ctx.lineTo(s.x + 12, s.y - 65);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating Texts
    for (const ft of state.floatTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = `900 ${ft.size}px Nunito, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(8, 11, 22, 0.9)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // Virtual Joystick
    if (pointer.active && state.mode === 'playing') {
      const dx = pointer.currX - pointer.originX;
      const dy = pointer.currY - pointer.originY;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(42, dist);
      const ang = Math.atan2(dy, dx);
      ctx.save();
      ctx.beginPath();
      ctx.arc(pointer.originX, pointer.originY, 42, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pointer.originX + Math.cos(ang) * clamped, pointer.originY + Math.sin(ang) * clamped, 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(94, 242, 168, 0.48)';
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setTimeout(() => {
        syncHud();
        updateMuteLabel();
      }, 0);
    });
  });

  // Initial attract-mode scene
  addPet('beetle', W / 2 - 64, H / 2 + 12, { raised: false, rank: 1 });
  syncHud();
  updateMuteLabel();
  requestAnimationFrame(loop);
})();
