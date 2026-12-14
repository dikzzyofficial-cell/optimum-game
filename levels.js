// ============================================================================
// SUPER OPTI WORLD v2 — 6 Hand-Crafted 16-Bit Worlds + Mini Boss & Final Boss
// 1-1 Emerald Meadow | 1-2 Coral Tunnel | 1-3 Nordic Lighthouse (Mini Boss)
// 1-4 Kyoto Sakura   | 1-5 Paris Rain   | 1-6 Orbital RLNC Station (Final Boss)
// ============================================================================

(function () {
  const ROWS = 17;

  function createGrid(cols) {
    return Array.from({ length: ROWS }, () => Array(cols).fill('.'));
  }

  function fillGround(g, x0, x1, topRow = 14) {
    for (let x = x0; x <= x1; x++) {
      if (x < 0 || x >= g[0].length) continue;
      g[topRow][x] = 'G';
      for (let y = topRow + 1; y < ROWS; y++) g[y][x] = 'S';
    }
  }

  function fillCeiling(g, x0, x1, bottomRow = 1) {
    for (let x = x0; x <= x1; x++) {
      if (x < 0 || x >= g[0].length) continue;
      for (let y = 0; y <= bottomRow; y++) g[y][x] = 'H';
    }
  }

  function setTile(g, x, y, ch) {
    if (y >= 0 && y < ROWS && x >= 0 && x < g[0].length) g[y][x] = ch;
  }

  function fillRow(g, x0, x1, y, ch) {
    for (let x = x0; x <= x1; x++) setTile(g, x, y, ch);
  }

  function addPipe(g, x, topY, groundY = 14) {
    setTile(g, x, topY, '1');
    setTile(g, x + 1, topY, '2');
    for (let y = topY + 1; y < groundY; y++) {
      setTile(g, x, y, '3');
      setTile(g, x + 1, y, '4');
    }
  }

  function addStairs(g, startX, height, dir = 1, groundY = 14) {
    for (let i = 0; i < height; i++) {
      const col = dir > 0 ? startX + i : startX + (height - 1 - i);
      for (let h = 0; h <= i; h++) {
        setTile(g, col, groundY - 1 - h, 'H');
      }
    }
  }

  function crystalArc(arr, startX, y, count, step = 1.5, arch = 0) {
    for (let i = 0; i < count; i++) {
      const norm = count > 1 ? (i / (count - 1)) * 2 - 1 : 0;
      const dy = -Math.round((1 - norm * norm) * arch);
      arr.push({ x: (startX + i * step) * 16, y: (y + dy) * 16 });
    }
  }

  // ==========================================================================
  // WORLD 1-1: EMERALD MEADOW HILLS
  // ==========================================================================
  function buildWorld1() {
    const cols = 146;
    const g = createGrid(cols);

    fillGround(g, 0, 44);
    fillGround(g, 47, 78);
    fillGround(g, 82, 108);
    fillGround(g, 111, 145);

    setTile(g, 12, 10, '?');
    fillRow(g, 16, 20, 10, 'B');
    setTile(g, 17, 10, 'M');
    setTile(g, 19, 10, '?');
    setTile(g, 18, 6, '?');

    addPipe(g, 25, 12);
    addPipe(g, 33, 11);
    addPipe(g, 41, 11);

    fillRow(g, 43, 50, 8, 'P');
    setTile(g, 46, 5, '?');
    setTile(g, 47, 5, '?');

    fillRow(g, 53, 59, 10, 'B');
    setTile(g, 55, 10, '?');
    setTile(g, 57, 10, 'M');
    fillRow(g, 61, 67, 7, 'B');
    setTile(g, 64, 7, '?');

    fillRow(g, 79, 81, 11, 'P');

    fillRow(g, 87, 91, 10, 'B');
    setTile(g, 89, 10, 'F');
    addPipe(g, 96, 12);
    fillRow(g, 101, 105, 10, 'B');
    setTile(g, 103, 10, '?');

    addStairs(g, 115, 6, 1, 14);
    setTile(g, 121, 13, 'H');

    const crystals = [];
    crystalArc(crystals, 6, 12, 4, 1.3, 0);
    crystalArc(crystals, 28, 9, 4, 1.2, 1.5);
    crystalArc(crystals, 44, 6.5, 5, 1.2, 1.5);
    crystalArc(crystals, 61.5, 5.5, 5, 1.2, 0);
    crystalArc(crystals, 78.5, 9, 4, 1.2, 1.5);
    crystalArc(crystals, 99, 7, 5, 1.2, 1.5);

    return {
      id: 0, code: '1-1', name: 'EMERALD MEADOW', subtitle: 'Outrun the Congestion Blobs!',
      theme: 'meadow', bgm: 'meadow', gravityScale: 1,
      cols, rows: ROWS, grid: g,
      spawn: { x: 2 * 16, y: 11 * 16 },
      checkpoint: { x: 69 * 16, y: 14 * 16, npc: 'sunday' },
      flagX: 128 * 16, goalX: 136 * 16, timeLimit: 240,
      crystals,
      enemies: [
        { type: 'blob', x: 20 * 16, y: 12 * 16 },
        { type: 'blob', x: 30 * 16, y: 12 * 16 },
        { type: 'shell', x: 38 * 16, y: 12 * 16 },
        { type: 'blob', x: 52 * 16, y: 12 * 16 },
        { type: 'blob', x: 56 * 16, y: 12 * 16 },
        { type: 'shell', x: 64 * 16, y: 12 * 16 },
        { type: 'blob', x: 72 * 16, y: 12 * 16 },
        { type: 'blob', x: 75 * 16, y: 12 * 16 },
        { type: 'blob', x: 92 * 16, y: 12 * 16 },
        { type: 'blob', x: 94 * 16, y: 12 * 16 },
        { type: 'shell', x: 102 * 16, y: 12 * 16 },
        { type: 'blob', x: 106 * 16, y: 12 * 16 },
      ],
      movingPlatforms: [],
      melons: [{ x: 35.5 * 16, y: 13 * 16 }],
      npcs: [
        { who: 'sunday', x: 4 * 16, y: 14 * 16, facing: 1, label: 'GO SQUAD!' },
        { who: 'cat', x: 132 * 16, y: 14 * 16, facing: -1, cheer: true, label: 'MEOW!' },
      ],
      hasBoss: false,
    };
  }

  // ==========================================================================
  // WORLD 1-2: CORAL SUBMARINE TUNNEL
  // ==========================================================================
  function buildWorld2() {
    const cols = 150;
    const g = createGrid(cols);

    fillCeiling(g, 0, 149, 1);
    fillGround(g, 0, 26);
    fillGround(g, 30, 50);
    fillGround(g, 58, 84);
    fillGround(g, 92, 118);
    fillGround(g, 122, 149);

    setTile(g, 10, 10, '?');
    setTile(g, 11, 10, 'M');
    setTile(g, 12, 10, 'M');
    setTile(g, 13, 10, '?');

    addPipe(g, 19, 12);
    fillRow(g, 24, 29, 9, 'P');
    fillRow(g, 34, 40, 10, 'B');
    setTile(g, 36, 10, '?');
    setTile(g, 38, 10, '?');
    addPipe(g, 45, 11);
    fillRow(g, 52, 56, 6, 'P');

    fillRow(g, 62, 68, 10, 'B');
    setTile(g, 65, 10, 'M');
    fillRow(g, 74, 79, 9, 'P');
    addPipe(g, 81, 12);

    fillRow(g, 96, 102, 10, 'B');
    setTile(g, 99, 10, 'F');
    addPipe(g, 107, 11);
    addPipe(g, 114, 12);
    addStairs(g, 125, 5, 1, 14);

    const crystals = [];
    crystalArc(crystals, 15, 11, 3, 1.3, 1);
    crystalArc(crystals, 25, 7.5, 4, 1.2, 0);
    crystalArc(crystals, 35, 8, 5, 1.2, 1);
    crystalArc(crystals, 52.5, 4.5, 4, 1.2, 0);
    crystalArc(crystals, 74.5, 7, 5, 1.2, 1);
    crystalArc(crystals, 102, 8, 4, 1.3, 1.5);

    return {
      id: 1, code: '1-2', name: 'CORAL TUNNEL', subtitle: 'Dive Under the Ocean Floor!',
      theme: 'coral', bgm: 'coral', gravityScale: 1,
      cols, rows: ROWS, grid: g,
      spawn: { x: 2 * 16, y: 11 * 16 },
      checkpoint: { x: 60 * 16, y: 14 * 16, npc: 'jultoshi' },
      flagX: 134 * 16, goalX: 142 * 16, timeLimit: 240,
      crystals,
      enemies: [
        { type: 'blob', x: 15 * 16, y: 12 * 16 },
        { type: 'spiky', x: 35 * 16, y: 12 * 16 },
        { type: 'flyer', x: 42 * 16, y: 8 * 16, amp: 22 },
        { type: 'shell', x: 64 * 16, y: 12 * 16 },
        { type: 'spiky', x: 70 * 16, y: 12 * 16 },
        { type: 'flyer', x: 76 * 16, y: 7 * 16, amp: 24 },
        { type: 'flyer', x: 88 * 16, y: 8 * 16, amp: 20 },
        { type: 'blob', x: 101 * 16, y: 12 * 16 },
        { type: 'spiky', x: 104 * 16, y: 12 * 16 },
        { type: 'shell', x: 111 * 16, y: 12 * 16 },
        { type: 'flyer', x: 119 * 16, y: 8 * 16, amp: 18 },
      ],
      movingPlatforms: [
        { x: 52 * 16, y: 12 * 16, w: 48, axis: 'x', range: 36, speed: 0.9 },
        { x: 86 * 16, y: 11.5 * 16, w: 48, axis: 'y', range: 26, speed: 1.1 },
      ],
      melons: [{ x: 54 * 16, y: 5 * 16 }],
      npcs: [
        { who: 'jultoshi', x: 5 * 16, y: 14 * 16, facing: 1, label: 'WATCH SPIKES!' },
        { who: 'cat', x: 138 * 16, y: 14 * 16, facing: -1, cheer: true, label: 'AYE AYE!' },
      ],
      hasBoss: false,
    };
  }

  // ==========================================================================
  // WORLD 1-3: NORDIC SUNSET LIGHTHOUSE + MINI BOSS (MEGA LAG-TITAN)
  // ==========================================================================
  function buildWorld3() {
    const cols = 152;
    const g = createGrid(cols);

    fillGround(g, 0, 22);
    fillRow(g, 23, 30, 13, 'P');
    fillGround(g, 31, 48);
    fillRow(g, 52, 59, 11, 'P');
    fillGround(g, 62, 84);
    fillRow(g, 88, 95, 12, 'P');
    fillGround(g, 96, 151);

    fillRow(g, 10, 14, 10, 'B');
    setTile(g, 12, 10, 'M');
    setTile(g, 14, 10, '?');

    fillRow(g, 35, 41, 10, 'B');
    setTile(g, 37, 10, '?');
    setTile(g, 39, 10, 'M');
    addPipe(g, 45, 11);

    fillRow(g, 66, 70, 9, 'B');
    setTile(g, 68, 9, '?');
    fillRow(g, 74, 78, 7, 'P');
    addPipe(g, 81, 12);

    setTile(g, 103, 10, 'M');
    setTile(g, 105, 10, 'M');
    setTile(g, 107, 10, '?');

    fillRow(g, 118, 121, 10, 'P');
    fillRow(g, 128, 131, 10, 'P');
    for (let y = 7; y <= 13; y++) setTile(g, 139, y, 'H');

    const crystals = [];
    crystalArc(crystals, 24, 11, 5, 1.3, 1.5);
    crystalArc(crystals, 53, 9, 5, 1.2, 1);
    crystalArc(crystals, 74.5, 5.5, 4, 1.2, 0);
    crystalArc(crystals, 89, 10, 5, 1.3, 1.5);

    return {
      id: 2, code: '1-3', name: 'NORDIC LIGHTHOUSE', subtitle: 'Mini Boss: Mega Lag-Titan!',
      theme: 'lighthouse', bgm: 'lighthouse', gravityScale: 1,
      cols, rows: ROWS, grid: g,
      spawn: { x: 2 * 16, y: 11 * 16 },
      checkpoint: { x: 101 * 16, y: 14 * 16, npc: 'flash' },
      flagX: 142 * 16, goalX: 149 * 16, timeLimit: 280,
      crystals,
      enemies: [
        { type: 'shell', x: 16 * 16, y: 12 * 16 },
        { type: 'flyer', x: 27 * 16, y: 8 * 16, amp: 20 },
        { type: 'blob', x: 36 * 16, y: 12 * 16 },
        { type: 'spiky', x: 42 * 16, y: 12 * 16 },
        { type: 'flyer', x: 56 * 16, y: 7 * 16, amp: 22 },
        { type: 'shell', x: 67 * 16, y: 12 * 16 },
        { type: 'blob', x: 75 * 16, y: 12 * 16 },
        { type: 'flyer', x: 91 * 16, y: 8 * 16, amp: 18 },
      ],
      movingPlatforms: [
        { x: 49 * 16, y: 12 * 16, w: 40, axis: 'y', range: 22, speed: 1.1 },
        { x: 85 * 16, y: 12.5 * 16, w: 40, axis: 'x', range: 20, speed: 1.0 },
      ],
      melons: [{ x: 76 * 16, y: 6 * 16 }],
      npcs: [
        { who: 'flash', x: 100 * 16, y: 14 * 16, facing: 1, label: 'BOSS AHEAD!' },
        { who: 'cat', x: 145 * 16, y: 14 * 16, facing: -1, cheer: true, label: 'ONWARD!' },
      ],
      hasBoss: true,
      bossConfig: {
        variant: 'titan',
        name: 'MEGA LAG-TITAN!',
        triggerX: 113 * 16, camLockX: 111 * 16,
        arenaMinX: 112 * 16, arenaMaxX: 138 * 16, gateCol: 139,
        spawnX: 131 * 16, spawnY: 10 * 16, maxHp: 5, shootsOrbs: false,
      },
    };
  }

  // ==========================================================================
  // WORLD 1-4: KYOTO SAKURA ARCADE (Twilight Pagoda Rooftops!)
  // ==========================================================================
  function buildWorld4() {
    const cols = 152;
    const g = createGrid(cols);

    fillGround(g, 0, 24);
    fillGround(g, 28, 44, 12); // Elevated Kyoto rooftop!
    fillGround(g, 48, 72, 14);
    fillGround(g, 77, 94, 11); // High temple terrace!
    fillGround(g, 99, 122, 14);
    fillGround(g, 126, 151, 14);

    setTile(g, 11, 10, 'M');
    setTile(g, 13, 10, '?');
    setTile(g, 15, 10, '?');
    fillRow(g, 24, 27, 11, 'P');

    // Rooftop dojo bricks
    fillRow(g, 33, 39, 8, 'B');
    setTile(g, 36, 8, 'M');
    addPipe(g, 41, 10, 12);

    // Mid blossom alley
    addPipe(g, 54, 12);
    fillRow(g, 60, 66, 10, 'B');
    setTile(g, 63, 10, '?');
    fillRow(g, 73, 76, 12, 'P');

    // High temple terrace + Flash Star!
    fillRow(g, 82, 88, 7, 'B');
    setTile(g, 85, 7, 'F');
    addPipe(g, 91, 9, 11);

    // Sakura bridge dash to finish
    fillRow(g, 106, 112, 10, 'B');
    setTile(g, 109, 10, 'M');
    addPipe(g, 117, 12);
    addStairs(g, 129, 6, 1, 14);

    const crystals = [];
    crystalArc(crystals, 7, 11.5, 3, 1.3, 1);
    crystalArc(crystals, 29, 9.5, 4, 1.3, 1.5);
    crystalArc(crystals, 56, 8.5, 4, 1.2, 1.5);
    crystalArc(crystals, 78, 8.5, 5, 1.2, 1);
    crystalArc(crystals, 102, 10, 5, 1.3, 1.5);

    return {
      id: 3, code: '1-4', name: 'KYOTO SAKURA', subtitle: 'Dash Across Cherry-Blossom Roofs!',
      theme: 'kyoto', bgm: 'meadow', gravityScale: 1,
      cols, rows: ROWS, grid: g,
      spawn: { x: 2 * 16, y: 11 * 16 },
      checkpoint: { x: 69 * 16, y: 14 * 16, npc: 'sunday' },
      flagX: 139 * 16, goalX: 146 * 16, timeLimit: 250,
      crystals,
      enemies: [
        { type: 'blob', x: 18 * 16, y: 12 * 16 },
        { type: 'shell', x: 34 * 16, y: 10 * 16 },
        { type: 'flyer', x: 46 * 16, y: 8 * 16, amp: 20 },
        { type: 'blob', x: 59 * 16, y: 12 * 16 },
        { type: 'spiky', x: 64 * 16, y: 12 * 16 },
        { type: 'shell', x: 83 * 16, y: 9 * 16 },
        { type: 'flyer', x: 96 * 16, y: 7 * 16, amp: 24 },
        { type: 'blob', x: 105 * 16, y: 12 * 16 },
        { type: 'blob', x: 108 * 16, y: 12 * 16 },
        { type: 'shell', x: 114 * 16, y: 12 * 16 },
        { type: 'flyer', x: 124 * 16, y: 8 * 16, amp: 18 },
      ],
      movingPlatforms: [
        { x: 95 * 16, y: 11 * 16, w: 44, axis: 'y', range: 24, speed: 1.15 },
      ],
      melons: [{ x: 85 * 16, y: 5 * 16 }], // Secret Kyoto temple Melon LPG!
      npcs: [
        { who: 'sunday', x: 5 * 16, y: 14 * 16, facing: 1, label: 'SAKURA RUN!' },
        { who: 'cat', x: 143 * 16, y: 14 * 16, facing: -1, cheer: true, label: 'NYAN!' },
      ],
      hasBoss: false,
    };
  }

  // ==========================================================================
  // WORLD 1-5: PARIS RAINY ROOFTOPS (Eiffel Dusk + Moving Sky Gondolas!)
  // ==========================================================================
  function buildWorld5() {
    const cols = 154;
    const g = createGrid(cols);

    fillGround(g, 0, 22);
    fillRow(g, 24, 30, 12, 'P');
    fillGround(g, 32, 48, 13);
    fillGround(g, 57, 78, 14);
    fillRow(g, 81, 88, 11, 'P');
    fillGround(g, 90, 108, 13);
    fillGround(g, 117, 153, 14);

    setTile(g, 10, 10, 'M');
    setTile(g, 12, 10, 'M');
    setTile(g, 14, 10, '?');
    addPipe(g, 18, 12);

    fillRow(g, 36, 42, 9, 'B');
    setTile(g, 39, 9, '?');
    addPipe(g, 45, 11, 13);

    // Mid Paris skyline gap (49..56) bridged by moving gondola
    fillRow(g, 62, 68, 10, 'B');
    setTile(g, 65, 10, 'M');
    addPipe(g, 73, 12);

    // Late rain dash + Flash Star
    fillRow(g, 95, 101, 9, 'B');
    setTile(g, 98, 9, 'F');
    addPipe(g, 105, 11, 13);

    addStairs(g, 129, 6, 1, 14);

    const crystals = [];
    crystalArc(crystals, 24.5, 9.5, 5, 1.2, 1);
    crystalArc(crystals, 50, 9.5, 4, 1.3, 1.5);
    crystalArc(crystals, 62, 7.5, 5, 1.2, 0);
    crystalArc(crystals, 81.5, 8.5, 5, 1.2, 1);
    crystalArc(crystals, 110, 9.5, 4, 1.3, 1.5);

    return {
      id: 4, code: '1-5', name: 'PARIS ROOFTOPS', subtitle: 'Rainy Sky-Bridge Sprint!',
      theme: 'paris', bgm: 'coral', gravityScale: 1,
      cols, rows: ROWS, grid: g,
      spawn: { x: 2 * 16, y: 11 * 16 },
      checkpoint: { x: 60 * 16, y: 14 * 16, npc: 'jultoshi' },
      flagX: 140 * 16, goalX: 148 * 16, timeLimit: 260,
      crystals,
      enemies: [
        { type: 'shell', x: 15 * 16, y: 12 * 16 },
        { type: 'flyer', x: 27 * 16, y: 7 * 16, amp: 20 },
        { type: 'spiky', x: 37 * 16, y: 11 * 16 },
        { type: 'flyer', x: 52 * 16, y: 8 * 16, amp: 24 },
        { type: 'blob', x: 63 * 16, y: 12 * 16 },
        { type: 'shell', x: 69 * 16, y: 12 * 16 },
        { type: 'flyer', x: 84 * 16, y: 7 * 16, amp: 22 },
        { type: 'spiky', x: 96 * 16, y: 11 * 16 },
        { type: 'blob', x: 101 * 16, y: 11 * 16 },
        { type: 'flyer', x: 113 * 16, y: 8 * 16, amp: 20 },
        { type: 'shell', x: 122 * 16, y: 12 * 16 },
      ],
      movingPlatforms: [
        { x: 51 * 16, y: 12 * 16, w: 46, axis: 'x', range: 30, speed: 1.05 },
        { x: 111 * 16, y: 12 * 16, w: 46, axis: 'x', range: 30, speed: 1.15 },
      ],
      melons: [{ x: 40 * 16, y: 7 * 16 }],
      npcs: [
        { who: 'jultoshi', x: 5 * 16, y: 14 * 16, facing: 1, label: 'BONJOUR!' },
        { who: 'cat', x: 144 * 16, y: 14 * 16, facing: -1, cheer: true, label: 'OUI OUI!' },
      ],
      hasBoss: false,
    };
  }

  // ==========================================================================
  // WORLD 1-6: ORBITAL RLNC STATION (Low Gravity + FINAL BOSS: VOID EMPEROR!)
  // ==========================================================================
  function buildWorld6() {
    const cols = 158;
    const g = createGrid(cols);

    fillGround(g, 0, 22);
    fillRow(g, 25, 31, 11, 'P');
    fillGround(g, 35, 52, 13);
    fillRow(g, 56, 62, 9, 'P');
    fillGround(g, 66, 86, 14);
    fillRow(g, 90, 96, 10, 'P');
    fillGround(g, 100, 157, 14); // Pre-final-boss deck + Arena + Victory Core!

    setTile(g, 10, 10, 'M');
    setTile(g, 12, 10, 'M');
    setTile(g, 14, 10, '?');

    fillRow(g, 39, 45, 9, 'B');
    setTile(g, 42, 9, 'M');
    addPipe(g, 48, 11, 13);

    fillRow(g, 71, 77, 10, 'B');
    setTile(g, 74, 10, 'F'); // Low-gravity Star flight!
    addPipe(g, 82, 12);

    // Pre-Final Boss full supply deck (104..110)
    setTile(g, 106, 10, 'M');
    setTile(g, 108, 10, 'M');
    setTile(g, 110, 10, '?');

    // Final Boss Arena (116..143) with 3 floating tactical low-G platforms!
    fillRow(g, 120, 123, 10, 'P');
    fillRow(g, 128, 131, 8, 'P');
    fillRow(g, 136, 139, 10, 'P');

    // Energy blast door (breaks when Void Emperor is defeated!)
    for (let y = 5; y <= 13; y++) setTile(g, 144, y, 'H');

    const crystals = [];
    crystalArc(crystals, 25, 8, 5, 1.3, 2);
    crystalArc(crystals, 56, 6.5, 5, 1.3, 1.5);
    crystalArc(crystals, 90, 7.5, 5, 1.3, 1.5);

    return {
      id: 5, code: '1-6', name: 'ORBITAL STATION', subtitle: 'Low-G Finale: Void Emperor!',
      theme: 'space', bgm: 'lighthouse', gravityScale: 0.78, // Low-gravity space jumps!
      cols, rows: ROWS, grid: g,
      spawn: { x: 2 * 16, y: 11 * 16 },
      checkpoint: { x: 103 * 16, y: 14 * 16, npc: 'flash' },
      flagX: 147 * 16, goalX: 154 * 16, timeLimit: 320,
      crystals,
      enemies: [
        { type: 'flyer', x: 28 * 16, y: 7 * 16, amp: 24 },
        { type: 'spiky', x: 40 * 16, y: 11 * 16 },
        { type: 'shell', x: 45 * 16, y: 11 * 16 },
        { type: 'flyer', x: 59 * 16, y: 6 * 16, amp: 22 },
        { type: 'blob', x: 70 * 16, y: 12 * 16 },
        { type: 'spiky', x: 76 * 16, y: 12 * 16 },
        { type: 'flyer', x: 93 * 16, y: 7 * 16, amp: 24 },
      ],
      movingPlatforms: [
        { x: 53 * 16, y: 11 * 16, w: 42, axis: 'y', range: 26, speed: 1.0 },
        { x: 87 * 16, y: 11 * 16, w: 42, axis: 'y', range: 26, speed: 1.1 },
      ],
      melons: [{ x: 59 * 16, y: 7 * 16 }], // Space Melon LPG!!
      npcs: [
        { who: 'flash', x: 102 * 16, y: 14 * 16, facing: 1, label: 'FINAL BOSS!' },
        { who: 'cat', x: 149 * 16, y: 14 * 16, facing: -1, cheer: true, label: 'CHAMPION!' },
        { who: 'sunday', x: 151 * 16, y: 14 * 16, facing: -1, label: '' },
        { who: 'jultoshi', x: 153 * 16, y: 14 * 16, facing: -1, label: '' },
      ],
      hasBoss: true,
      bossConfig: {
        variant: 'emperor',
        name: 'VOID EMPEROR!',
        triggerX: 117 * 16, camLockX: 115 * 16,
        arenaMinX: 116 * 16, arenaMaxX: 143 * 16, gateCol: 144,
        spawnX: 136 * 16, spawnY: 10 * 16, maxHp: 8, shootsOrbs: true,
      },
    };
  }

  window.LEVELS = [buildWorld1, buildWorld2, buildWorld3, buildWorld4, buildWorld5, buildWorld6];
})();
