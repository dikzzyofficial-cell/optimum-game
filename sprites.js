// ============================================================================
// SUPER OPTI WORLD v2 — 16-Bit Pixel Art Sprite & Tile Baker
// 5 Playable Heroes (Opti, Sunday, Flash, Jultoshi, Capt. Oyen) + 6 Worlds
// ============================================================================

(function () {
  const CACHE = {};

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { c, ctx };
  }

  function bakeGrid(grid, palette, scale = 1) {
    const h = grid.length;
    const w = grid[0].length;
    const { c, ctx } = makeCanvas(w * scale, h * scale);
    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        const col = palette[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    return c;
  }

  function flipH(src) {
    const { c, ctx } = makeCanvas(src.width, src.height);
    ctx.translate(src.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(src, 0, 0);
    return c;
  }

  const PAL = {
    K: '#141322',
    W: '#ffffff',
    S: '#dce6f5',
    G: '#9aa7c2',
    L: '#d9c6ff',
    l: '#b695ff',
    N: '#1c2c52',
    n: '#111c38',
    C: '#00e5ff',
    c: '#0099c6',
    M: '#a6ff2e',
    m: '#5dc200',
    Y: '#ffe44d',
    y: '#e69d00',
    O: '#ff8a2b',
    o: '#d45a12',
    P: '#ffb7c5',
    p: '#ff5286',
    R: '#ff3b4e',
    r: '#a8182e',
    B: '#6b3e26',
    b: '#422212',
    E: '#fff2d6',
    e: '#e2cca0',
    V: '#8f4bff',
    v: '#5120a8',
    T: '#2ce8b5',
    t: '#13967a',
    D: '#2a2d3e',
    H: '#44c74a',
    h: '#1f8a2e',
  };

  // ==========================================================================
  // 1. OPTI (16x22) — Hollow infinity visor contour + navy/cyan/lime tracksuit
  // ==========================================================================
  const OPTI_FRAMES = {
    idle: [
      '....KKKKKKKK....',
      '...KWWWWWWWWK...',
      '..KWWWWWWWWWWK..',
      '.KWKKLLLLLLKKWK.',
      '.KWLKLLWWLLKLWK.',
      '.KWLKLWLLWLKLWK.',
      '.KWLKLLWWLLKLWK.',
      '.KWKKLLLLLLKKWK.',
      '..KWWSSSSSSWWK..',
      '...KKNNNNNNKK...',
      '..KCNNMMMMNNCK..',
      '.KCWNNCCCCNNWCK.',
      '.KWWNNNNNNNNWWK.',
      '..KKNNMNNMNNKK..',
      '...KNNNNNNNNK...',
      '...KNNKKKKNNK...',
      '...KNNK..KNNK...',
      '...KNNK..KNNK...',
      '...KCCK..KCCK...',
      '..KWWWK..KWWWK..',
      '..KKKKK..KKKKK..',
      '................',
    ],
    walk1: [
      '....KKKKKKKK....',
      '...KWWWWWWWWK...',
      '..KWWWWWWWWWWK..',
      '.KWKKLLLLLLKKWK.',
      '.KWLKLLWWLLKLWK.',
      '.KWLKLWLLWLKLWK.',
      '.KWLKLLWWLLKLWK.',
      '.KWKKLLLLLLKKWK.',
      '..KWWSSSSSSWWK..',
      '...KKNNNNNNKK...',
      '..KCNNMMMMNNCK..',
      '.KCWNNCCCCNNWCK.',
      '..KKNNNNNNNNKK..',
      '...KNNMNNMNNK...',
      '..KNNNNKKNNNNK..',
      '.KNNKK....KKNNK.',
      '.KCCK......KCCK.',
      '.KWWK......KWWK.',
      '..KKK......KKK..',
      '................',
      '................',
      '................',
    ],
    walk2: [
      '................',
      '....KKKKKKKK....',
      '...KWWWWWWWWK...',
      '..KWWWWWWWWWWK..',
      '.KWKKLLLLLLKKWK.',
      '.KWLKLLWWLLKLWK.',
      '.KWLKLWLLWLKLWK.',
      '.KWLKLLWWLLKLWK.',
      '.KWKKLLLLLLKKWK.',
      '..KWWSSSSSSWWK..',
      '...KKNNNNNNKK...',
      '..KCNNMMMMNNCK..',
      '..KWNNCCCCNNWK..',
      '...KNNNNNNNNK...',
      '...KNNMNNMNNK...',
      '....KNNKKNNK....',
      '...KNNK..KNNK...',
      '...KCCK..KCCK...',
      '...KWWK..KWWK...',
      '...KKKK..KKKK...',
      '................',
      '................',
    ],
    jump: [
      '....KKKKKKKK....',
      '...KWWWWWWWWK...',
      '..KWWWWWWWWWWK..',
      '.KWKKLLLLLLKKWK.',
      '.KWLKLLWWLLKLWK.',
      '.KWLKLWLLWLKLWK.',
      '.KWLKLLWWLLKLWK.',
      '.KWKKLLLLLLKKWK.',
      '.KWKWWSSSSWWKWK.',
      '.KCKKNNNNNNKKCK.',
      '..KKNNMMMMNNKK..',
      '...KNNCCCCNNK...',
      '...KNNNNNNNNK...',
      '..KNNNKKKKNNNK..',
      '.KNNK......KNNK.',
      '.KCCK......KCCK.',
      '.KWWWK....KWWWK.',
      '..KKK......KKK..',
      '................',
      '................',
      '................',
      '................',
    ],
    skid: [
      '....KKKKKKKK....',
      '...KWWWWWWWWK...',
      '..KWWWWWWWWWWK..',
      '.KWKKLLLLLLKKWK.',
      '.KWLKLLWWLLKLWK.',
      '.KWLKLWLLWLKLWK.',
      '.KWLKLLWWLLKLWK.',
      '.KWKKLLLLLLKKWK.',
      '..KWWSSSSSSWWK..',
      '..KKKNNNNNNKK...',
      '.KCWNNMMMMNNCK..',
      '.KWWNNCCCCNNWK..',
      '..KKNNNNNNNNKK..',
      '...KNNMNNMNNK...',
      '..KNNNK..KNNK...',
      '.KNNK.....KCCK..',
      '.KWWWK....KWWK..',
      '..KKKK....KKKK..',
      '................',
      '................',
      '................',
      '................',
    ],
  };

  // ==========================================================================
  // 2. SUNDAY (16x22) — Cream chibi, hex aviator goggles, scarf, navy duffle coat
  // ==========================================================================
  const SUNDAY_FRAMES = {
    idle: [
      '....KKKKKKKK....',
      '...KEEEEEEEEK...',
      '..KKGGGGGGGGKK..',
      '.KGGCCGGGGCCGGK.',
      '.KEKGGGGGGGGKEK.',
      '.KEEKKEEEEKKEEK.',
      '.KEPKEEEEEKEPEK.',
      '..KEEEEEEEEEEEK.',
      '..KKEEEEEEEEKK..',
      '.KEeeEEEEEEeeEK.',
      '..KKNNNNNNNNKK..',
      '.KNNNNBNNBNNNNK.',
      '.KNNNNBNNBNNNNK.',
      '.KNNNNNNNNNNNNK.',
      '..KNNNNNNNNNNK..',
      '...KNNKKKKNNK...',
      '...KBBK..KBBK...',
      '...KbbK..KbbK...',
      '...KKKK..KKKK...',
      '................',
      '................',
      '................',
    ],
    walk1: [
      '....KKKKKKKK....',
      '...KEEEEEEEEK...',
      '..KKGGGGGGGGKK..',
      '.KGGCCGGGGCCGGK.',
      '.KEKGGGGGGGGKEK.',
      '.KEEKKEEEEKKEEK.',
      '.KEPKEEEEEKEPEK.',
      '..KEEEEEEEEEEEK.',
      '..KKEEEEEEEEKK..',
      'KEeeEEEEEEEEeeEK',
      '..KKNNNNNNNNKK..',
      '.KNNNNBNNBNNNNK.',
      '.KNNNNBNNBNNNNK.',
      '..KNNNNNNNNNNK..',
      '..KNNNNKKNNNNK..',
      '.KBBKK....KKBBK.',
      '.KbbK......KbbK.',
      '.KKKK......KKKK.',
      '................',
      '................',
      '................',
      '................',
    ],
    walk2: [
      '................',
      '....KKKKKKKK....',
      '...KEEEEEEEEK...',
      '..KKGGGGGGGGKK..',
      '.KGGCCGGGGCCGGK.',
      '.KEKGGGGGGGGKEK.',
      '.KEEKKEEEEKKEEK.',
      '.KEPKEEEEEKEPEK.',
      '..KEEEEEEEEEEEK.',
      '..KKEEEEEEEEKK..',
      '.KEeeEEEEEEeeEK.',
      '..KKNNNNNNNNKK..',
      '..KNNNBNNBNNNK..',
      '..KNNNNNNNNNNK..',
      '...KNNKKKKNNK...',
      '...KBBK..KBBK...',
      '...KbbK..KbbK...',
      '...KKKK..KKKK...',
      '................',
      '................',
      '................',
      '................',
    ],
    jump: [
      '....KKKKKKKK....',
      '...KEEEEEEEEK...',
      '..KKGGGGGGGGKK..',
      '.KGGCCGGGGCCGGK.',
      '.KEKGGGGGGGGKEK.',
      '.KEEKKEEEEKKEEK.',
      '.KEPKEEEEEKEPEK.',
      'KEKKEEEEEEEEKKEK',
      'KEeeEEEEEEEEeeEK',
      '..KKNNNNNNNNKK..',
      '..KNNNBNNBNNNK..',
      '..KNNNNNNNNNNK..',
      '..KNNNKKKKNNNK..',
      '.KBBK......KBBK.',
      '.KbbK......KbbK.',
      '.KKKK......KKKK.',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    skid: [
      '....KKKKKKKK....',
      '...KEEEEEEEEK...',
      '..KKGGGGGGGGKK..',
      '.KGGCCGGGGCCGGK.',
      '.KEKGGGGGGGGKEK.',
      '.KEEKKEEEEKKEEK.',
      '.KEPKEEEEEKEPEK.',
      '..KEEEEEEEEEEEK.',
      '.KKEEEEEEEEKK...',
      'KEeeEEEEEEeeEK..',
      '.KKNNNNNNNNKK...',
      '.KNNNNBNNBNNNK..',
      '..KNNNNNNNNNNK..',
      '..KNNNK..KNNK...',
      '.KBBK.....KBBK..',
      '.KKKK.....KKKK..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  };

  // ==========================================================================
  // 3. FLASH (16x22) — Galaxy purple tattered hood, blazing rainbow eyes, runes
  // ==========================================================================
  const FLASH_FRAMES = {
    idle: [
      '.....KKKKKK.....',
      '....KVVVVVVK....',
      '...KVVvVVvVVK...',
      '..KVVKKKKKKVVK..',
      '..KVKKMKKCKKVK..',
      '..KVKKRKKYKKVK..',
      '..KVVKKKKKKVVK..',
      '..KVVvVVVVvVVK..',
      '.KVVCCVVVVMMVVK.',
      '.KVvVVVVVVVVvVK.',
      '.KVVVVYVVYVVVVK.',
      'KVVvVVVVVVVVvVVK',
      'KVVKVVVVVVVVKVVK',
      '.KK.KVvVVvVK.KK.',
      '....KVKVKVK.....',
      '....KVK.KVK.....',
      '...KCCK.KMMK....',
      '...KKKK.KKKK....',
      '................',
      '................',
      '................',
      '................',
    ],
    walk1: [
      '.....KKKKKK.....',
      '....KVVVVVVK....',
      '...KVVvVVvVVK...',
      '..KVVKKKKKKVVK..',
      '..KVKKMKKCKKVK..',
      '..KVKKRKKYKKVK..',
      '..KVVKKKKKKVVK..',
      '..KVVvVVVVvVVK..',
      '.KVVCCVVVVMMVVK.',
      'KVVvVVVVVVVVvVVK',
      'KVVKVVYVVYVVVKVK',
      '.KK.KVvVVvVK.KK.',
      '...KVVVKKVVVK...',
      '..KVVKK..KKVVK..',
      '.KCCK......KMMK.',
      '.KKKK......KKKK.',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    walk2: [
      '................',
      '.....KKKKKK.....',
      '....KVVVVVVK....',
      '...KVVvVVvVVK...',
      '..KVVKKKKKKVVK..',
      '..KVKKMKKCKKVK..',
      '..KVKKRKKYKKVK..',
      '..KVVKKKKKKVVK..',
      '..KVVvVVVVvVVK..',
      '.KVVCCVVVVMMVVK.',
      '.KVvVVYVVYVVvVK.',
      '.KVVVVVVVVVVVVK.',
      '..KVVvVVVVvVVK..',
      '...KVVKKKKVVK...',
      '...KCCK..KMMK...',
      '...KKKK..KKKK...',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    jump: [
      '.....KKKKKK.....',
      '....KVVVVVVK....',
      '...KVVvVVvVVK...',
      '..KVVKKKKKKVVK..',
      '..KVKKMKKCKKVK..',
      '..KVKKRKKYKKVK..',
      '..KVVKKKKKKVVK..',
      '.KVVvVVVVVVvVVK.',
      'KVVCCVVVVVVMMVVK',
      'KVvVVVYVVYVVVvVK',
      'KVK.KVVVVVVK.KVK',
      '.K..KVvKKvVK..K.',
      '...KCCK..KMMK...',
      '..KKKK....KKKK..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    skid: [
      '.....KKKKKK.....',
      '....KVVVVVVK....',
      '...KVVvVVvVVK...',
      '..KVVKKKKKKVVK..',
      '..KVKKMKKCKKVK..',
      '..KVKKRKKYKKVK..',
      '..KVVKKKKKKVVK..',
      '.KVVvVVVVvVVK...',
      'KVVCCVVVVMMVK...',
      'KVvVVYVVYVVVK...',
      '.KKKVvVVVvVVK...',
      '..KCCK...KMMK...',
      '..KKKK...KKKK...',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  };

  // ==========================================================================
  // 4. JULTOSHI (16x22) — Tactical black mask, metallic purple eye-frame, 3pc suit
  // ==========================================================================
  const JULTOSHI_FRAMES = {
    idle: [
      '....KKKKKKKK....',
      '...KDDDDDDDDK...',
      '..KDDDDDDDDDDK..',
      '.KDKVVVVVVVVKDK.',
      '.KDVKWDDDDWKVVK.',
      '.KDKVVVVVVVVKDK.',
      '..KDDDDDDDDDDK..',
      '...KDDDDDDDDK...',
      '..KKDDVVVVDDKK..',
      '.KDDDDVKKVDDDDK.',
      '.KDDDDVKKVDDDDK.',
      '.KDDDDDDDDDDDDK.',
      '.KDDDDKDDKDDDDK.',
      '..KDDDKDDKDDDK..',
      '...KDDKKKKDDK...',
      '...KDDK..KDDK...',
      '...KDDK..KDDK...',
      '...KVVK..KVVK...',
      '...KKKK..KKKK...',
      '................',
      '................',
      '................',
    ],
    walk1: [
      '....KKKKKKKK....',
      '...KDDDDDDDDK...',
      '..KDDDDDDDDDDK..',
      '.KDKVVVVVVVVKDK.',
      '.KDVKWDDDDWKVVK.',
      '.KDKVVVVVVVVKDK.',
      '..KDDDDDDDDDDK..',
      '...KDDDDDDDDK...',
      '..KKDDVVVVDDKK..',
      '.KDDDDVKKVDDDDK.',
      '.KDDDDVKKVDDDDK.',
      '..KDDDDDDDDDDK..',
      '..KDDDDKKDDDDK..',
      '.KDDKK....KKDDK.',
      '.KVVK......KVVK.',
      '.KKKK......KKKK.',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    walk2: [
      '................',
      '....KKKKKKKK....',
      '...KDDDDDDDDK...',
      '..KDDDDDDDDDDK..',
      '.KDKVVVVVVVVKDK.',
      '.KDVKWDDDDWKVVK.',
      '.KDKVVVVVVVVKDK.',
      '..KDDDDDDDDDDK..',
      '...KDDDDDDDDK...',
      '..KKDDVVVVDDKK..',
      '..KDDDVKKVDDDK..',
      '..KDDDDDDDDDDK..',
      '...KDDKKKKDDK...',
      '...KDDK..KDDK...',
      '...KVVK..KVVK...',
      '...KKKK..KKKK...',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    jump: [
      '....KKKKKKKK....',
      '...KDDDDDDDDK...',
      '..KDDDDDDDDDDK..',
      '.KDKVVVVVVVVKDK.',
      '.KDVKWDDDDWKVVK.',
      '.KDKVVVVVVVVKDK.',
      '..KDDDDDDDDDDK..',
      '.KDKDDDDDDDDKDK.',
      'KDDKKDVVVVDKKDDK',
      '.KK.KDVKKVDK.KK.',
      '....KDDDDDDK....',
      '...KDDKKKKDDK...',
      '..KVVK....KVVK..',
      '..KKKK....KKKK..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    skid: [
      '....KKKKKKKK....',
      '...KDDDDDDDDK...',
      '..KDDDDDDDDDDK..',
      '.KDKVVVVVVVVKDK.',
      '.KDVKWDDDDWKVVK.',
      '.KDKVVVVVVVVKDK.',
      '..KDDDDDDDDDDK..',
      '..KKDDVVVVDDK...',
      '.KDDDDVKKVDDDK..',
      '.KDDDDDDDDDDK...',
      '..KDDDK..KDDK...',
      '.KVVK.....KVVK..',
      '.KKKK.....KKKK..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  };

  // ==========================================================================
  // 5. CAPTAIN ORANGE CAT (KUCING OYEN — Playable 16x18!)
  // ==========================================================================
  const CAT_FRAMES = {
    idle: [
      '....KKKKKKKK....',
      '...KWWWWWWWWK...',
      '..KWWKYYYYKWWK..',
      '..KKNNNNNNNNKK..',
      '..KOOKKKKKKOOK..',
      '..KOOoOOOOoOOK..',
      '.KOOOOoOOoOOOOK.',
      '.KOOKWOOOOOWKOK.',
      '.KOOOKOPPOKOOOK.',
      '..KOOOOOOOOOOK..',
      '..KWWOOOOOOWWK.K',
      '.KOOOWWWWWOOOKOK',
      '..KOOOOOOOOOOKOK',
      '...KOOOKKOOOKKK.',
      '...KWWK..KWWK...',
      '...KKKK..KKKK...',
    ],
    walk1: [
      '....KKKKKKKK....',
      '...KWWWWWWWWK...',
      '..KWWKYYYYKWWK..',
      '..KKNNNNNNNNKK..',
      '..KOOKKKKKKOOK..',
      '..KOOoOOOOoOOK..',
      '.KOOOOoOOoOOOOK.',
      '.KOOKWOOOOOWKOK.',
      '.KOOOKOPPOKOOOK.',
      '..KOOOOOOOOOOK.K',
      '.KOOOWWWWWOOOKOK',
      '..KOOOOOOOOOOKKK',
      '..KOOOK..KOOOK..',
      '.KWWK......KWWK.',
      '.KKKK......KKKK.',
      '................',
    ],
    walk2: [
      '................',
      '....KKKKKKKK....',
      '...KWWWWWWWWK...',
      '..KWWKYYYYKWWK..',
      '..KKNNNNNNNNKK..',
      '..KOOKKKKKKOOK..',
      '..KOOoOOOOoOOK..',
      '.KOOOOoOOoOOOOK.',
      '.KOOKWOOOOOWKOK.',
      '.KOOOKOPPOKOOOK.',
      '..KWWOOOOOOWWK.K',
      '..KOOWWWWWOOOKOK',
      '...KOOOKKOOOKKK.',
      '...KWWK..KWWK...',
      '...KKKK..KKKK...',
      '................',
    ],
    jump: [
      '...KKKKKKKK.....',
      '..KWWWWWWWWK....',
      '.KWWKYYYYKWWK...',
      '.KKNNNNNNNNKK...',
      '..KOOKKKKKKOOK..',
      '..KOOoOOOOoOOK..',
      '.KOOOOoOOoOOOOK.',
      '.KOOKKOOOOKKKOK.',
      '.KOOOKOPPOKOOOK.',
      '.KWWOOOOOOOOOWWK',
      'KOOOWWWWWWWWWOOOK',
      '..KOOOOOOOOOOK.K',
      '...KOOOOOOOOOKOK',
      '...KOOOKKOOOKKK.',
      '..KWWWK..KWWWK..',
      '..KKKK....KKKK..',
    ],
    skid: [
      '....KKKKKKKK....',
      '...KWWWWWWWWK...',
      '..KWWKYYYYKWWK..',
      '..KKNNNNNNNNKK..',
      '..KOOKKKKKKOOK..',
      '..KOOoOOOOoOOK..',
      '.KOOOOoOOoOOOOK.',
      '.KOOKWOOOOOWKOK.',
      '.KOOOKOPPOKOOOK.',
      '.KWWOOOOOOOWWK..',
      'KOOOWWWWWOOOK.K.',
      '..KOOOK..KOOOKK.',
      '.KWWK.....KWWK..',
      '.KKKK.....KKKK..',
      '................',
      '................',
    ],
  };

  // ==========================================================================
  // ENEMIES & BOSSES
  // ==========================================================================
  const BLOB_1 = [
    '.....KKKKKK.....',
    '...KKVVVVVVKK...',
    '..KVVvVVVVvVVK..',
    '.KVVVVVVVVVVVVK.',
    '.KVVKKVVVVKKVVK.',
    '.KVVWRKVVKRWVVK.',
    '.KVVWWKVVKWVVVK.',
    'KVVVVVVVVVVVVVVK',
    'KVVvKKWWWWKKvVVK',
    'KVVvVVKKKKVVvVVK',
    '.KVVvVVVVVVvVVK.',
    '..KKvvvvvvvvKK..',
    '..KNNK....KNNK..',
    '.KNNNK....KNNNK.',
    '.KKKKK....KKKKK.',
    '................',
  ];

  const BLOB_2 = [
    '................',
    '....KKKKKKKK....',
    '..KKVVVVVVVVKK..',
    '.KVVvVVVVVVvVVK.',
    'KVVVVKKVVKKVVVVK',
    'KVVVWRKVVKRWVVVK',
    'KVVVWWKVVKWVVVVK',
    'KVVVVVVVVVVVVVVK',
    'KVVvKKWWWWKKvVVK',
    '.KVVvVKKKKVvVVK.',
    '..KKvvvvvvvvKK..',
    '...KNNK..KNNK...',
    '...KNNK..KNNK...',
    '...KKKK..KKKK...',
    '................',
    '................',
  ];

  const BLOB_FLAT = [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '..KKKKKKKKKKKK..',
    '.KVVvVVVVVVvVVK.',
    'KVVKKWWVVWWKKVVK',
    'KvvVVvvvvvvVVvvK',
    '.KKKKKKKKKKKKKK.',
    '................',
    '................',
  ];

  const SHELL_WALK1 = [
    '......KKKKK.....',
    '.....KRRRRRK....',
    '....KRWWRWRRK...',
    '....KRWKRRWRK...',
    '....KRRRRRRK....',
    '..KKKOOOOOOKK...',
    '.KOOOYOOOOYOOK..',
    'KOOOYOYYYYOYOOK.',
    'KOOOYOOOOOOYOOK.',
    'KOOOYYYYYYYYOOK.',
    'KOOoOOOOOOOOoOK.',
    '.KOOooooooooOOK.',
    '..KKWWWWWWWWKK..',
    '...KRRK..KRRK...',
    '..KRRRK..KRRK...',
    '..KKKK....KKK...',
  ];

  const SHELL_WALK2 = [
    '......KKKKK.....',
    '.....KRRRRRK....',
    '....KRWWRWRRK...',
    '....KRWKRRWRK...',
    '....KRRRRRRK....',
    '..KKKOOOOOOKK...',
    '.KOOOYOOOOYOOK..',
    'KOOOYOYYYYOYOOK.',
    'KOOOYOOOOOOYOOK.',
    'KOOOYYYYYYYYOOK.',
    'KOOoOOOOOOOOoOK.',
    '.KOOooooooooOOK.',
    '..KKWWWWWWWWKK..',
    '....KRRK.KRRK...',
    '....KRRK.KRRRK..',
    '....KKK...KKKK..',
  ];

  const SHELL_ITEM = [
    '................',
    '................',
    '....KKKKKKKK....',
    '..KKOOOOOOOOOK..',
    '.KOOOYOOOOYOOOK.',
    'KOOOYOYYYYOYOOOK',
    'KOOOYOOOOOOYOOOK',
    'KOOOYYYYYYYYOOOK',
    'KOOoOOOOOOOOoOOK',
    'KOOoOYYYYYYOoOOK',
    '.KOOooooooooOOK.',
    '..KKWWWWWWWWKK..',
    '...KKKKKKKKKK...',
    '................',
    '................',
    '................',
  ];

  const SPIKY_1 = [
    '.......KK.......',
    '......KYYK......',
    '..KK..KRRK..KK..',
    '..KYKRRRRRKKYK..',
    '...KRRRRRRRRK...',
    'KKKRRWWRRWRRRKKK',
    'KYYRRWKRRWKRRYYK',
    '.KKRRRRRRRRRRKK.',
    '..KRRrKKKKrRRK..',
    '.KRRrRRRRRRrRRK.',
    'KYYrrrrrrrrrrYYK',
    'KKKrrrrrrrrrrKKK',
    '..KrrK....KrrK..',
    '..KKKK....KKKK..',
    '................',
    '................',
  ];

  const FLYER_1 = [
    'KK..............KK',
    'KWWK...KKKK...KWWK',
    'KWWWK.KpppppK.KWWWK',
    '.KWWWKpppppPKWWWK.',
    '..KKKppKWKppKKKK..',
    '....KppKKKppK.....',
    '...KppWKKKWppK....',
    '...KpppppppppK....',
    '...KppKKWKKppK....',
    '....KpppppppK.....',
    '.....KpppppK......',
    '......KKKKK.......',
  ];

  const FLYER_2 = [
    '..................',
    '.......KKKK.......',
    '......KpppppK.....',
    '.....KppppppK.....',
    '....KppKWKppK.....',
    '..KKKppKKKppKKK...',
    '.KWWKppWKWppKWWK..',
    'KWWWKpppppppKWWWK.',
    'KWWK.KppKppK.KWWK.',
    '.KK...KpppK...KK..',
    '.......KKK........',
    '..................',
  ];

  const BOSS_1 = [
    '..........KKKKKKKKKKKK..........',
    '........KKYYYYYYYYYYYYKK........',
    '.......KYKYYKYYYYYYKYYKYK.......',
    '......KYYYYYYYYYYYYYYYYYYK......',
    '.....KKRRRRRRRRRRRRRRRRRRKK.....',
    '....KRRVVVVVVVVVVVVVVVVVVRRK....',
    '...KRVVVVVVVVVVVVVVVVVVVVVVRK...',
    '..KVVVVVVvVVVVVVVVVVVVvVVVVVVK..',
    '..KVVVVKKVVVVVVVVVVVVVVKKVVVVK..',
    '.KVVVVKKKKVVVVVVVVVVVVKKKKVVVVK.',
    '.KVVVVKYYKKVVVVVVVVVVKKYYKVVVVK.',
    '.KVVVVKYYKKVVVVVVVVVVKKYYKVVVVK.',
    '.KVVVVKKKKVVVVRRRRVVVVKKKKVVVVK.',
    '.KVVVVVVVVVVVRRYYRRVVVVVVVVVVVK.',
    'KVVVVVVvVVVVVRYYYYRVVVVVvVVVVVVK',
    'KVVVVVVVVVVVVRRYYRRVVVVVVVVVVVVK',
    'KVVVVKKKKKKKKKRRRRKKKKKKKKKVVVVK',
    'KVVVKWKKWWKKWWKKKKWWKKWWKKWKVVVK',
    'KVVVKWWKWWKWWKWWWWKWWKWWKWWKVVVK',
    '.KVVVKKKKKKKKKKKKKKKKKKKKKKVVVK.',
    '.KVVVvVVVVVVVVVVVVVVVVVVVVvVVVK.',
    '..KVVvvVVVVVRRRRRRRRVVVVVvvVVK..',
    '..KVVvvVVVVRRYYYYYYRRVVVVvvVVK..',
    '...KVVvvVVVVRRRRRRRRVVVVvvVVK...',
    '....KKvvvVVVVVVVVVVVVVVvvvKK....',
    '.....KKvvvvvvvvvvvvvvvvvvKK.....',
    '....KNNNK..KKKKKKKKKK..KNNNK....',
    '...KNNNNK..............KNNNNK...',
    '...KRRRRK..............KRRRRK...',
    '..KRRRRRK..............KRRRRRK..',
    '..KKKKKKK..............KKKKKKK..',
    '................................',
  ];

  // Collectibles & Items
  const CRYSTAL_1 = [
    '.......KK.......',
    '......KCCK......',
    '.....KCWWCK.....',
    '....KCWCCWCK....',
    '...KCWCCCCWCK...',
    '..KCWCCMMCCWCK..',
    '..KCCCCMMCCCCK..',
    '..KCCCMMMMCCCK..',
    '..KCCCCMMCCCCK..',
    '...KCCCCCCCCK...',
    '....KccCCccK....',
    '.....KccccK.....',
    '......KccK......',
    '.......KK.......',
    '................',
    '................',
  ];

  const CRYSTAL_2 = [
    '.......KK.......',
    '......KCCK......',
    '.....KCWCCK.....',
    '.....KCCMCK.....',
    '....KCCMMCCK....',
    '....KCMMMMCK....',
    '....KCCMMCCK....',
    '....KCCCMCCK....',
    '.....KCCCCK.....',
    '.....KccccK.....',
    '......KccK......',
    '.......KK.......',
    '................',
    '................',
    '................',
    '................',
  ];

  const DERAM_CORE = [
    '....KKKKKKKK....',
    '..KKCCCCCCCCKK..',
    '.KCCWWCCCCWWCCK.',
    'KCCWWWWCCWWWWCCK',
    'KCCWWWWCCWWWWCCK',
    'KCCCWWCCCCWWCCCK',
    'KCCCCCCCCCCCCCCK',
    'KccCCCCCCCCCCccK',
    '.KKccccccccccKK.',
    '...KEEEEEEEEEK..',
    '..KEEKEEEEKEEK..',
    '..KEEKEEEEKEEK..',
    '..KEEEEEEEEEEK..',
    '...KeeeeeeeeK...',
    '....KKKKKKKK....',
    '................',
  ];

  const BLASTER_ITEM = [
    '....KKKKKKKK....',
    '..KKMMMMMMMMKK..',
    '.KMMCCCCCCCCMMK.',
    'KMMCCWWWWWWCCMMK',
    'KMCCWWKKKKWWCCMK',
    'KMMCCWWWWWWCCMMK',
    '.KMMCCCCCCCCMMK.',
    '..KKMMMMMMMMKK..',
    '......KMMK......',
    '...KK.KMMK.KK...',
    '..KMMKKMMKKMMK..',
    '...KMMMMMMMMK...',
    '....KKKMMKKK....',
    '......KMMK......',
    '......KKKK......',
    '................',
  ];

  const STAR_ITEM = [
    '.......KK.......',
    '......KYYK......',
    '......KYYK......',
    '.....KYWWYK.....',
    '.KKKKYYYYYYKKKK.',
    'KYYYYYKYYKYYYYYK',
    '.KYYYYKYYKYYYYK.',
    '..KYYYYYYYYYYK..',
    '...KYYYYYYYYK...',
    '..KYYYYYYYYYYK..',
    '..KYYYKKKKYYYK..',
    '.KYYYK....KYYYK.',
    '.KKKK......KKKK.',
    '................',
    '................',
    '................',
  ];

  const MELON_LPG = [
    '.....KKKKKK.....',
    '....KHHHHHHK....',
    '....KHKKKKHK....',
    '.....KKYYKK.....',
    '...KKHHHHHHKK...',
    '..KHHWWHHHHHHK..',
    '.KHHWWHHHHHHHHK.',
    '.KHHHHHHHHHHHHK.',
    '.KHHKKKKKKKKHHK.',
    '.KHHKRRRRRRKHHK.',
    '.KHHHHHHHHHHHHK.',
    '.KHHhHHHHHHhHHK.',
    '..KHHhhhhhhHHK..',
    '...KKhhhhhhKK...',
    '...KHHHHHHHHK...',
    '...KKKKKKKKKK...',
  ];

  const PACKET_SHOT = [
    '..KKKK..',
    '.KCMMCK.',
    'KCWWWWCK',
    'KMWWWWCK',
    'KCWWWWCK',
    '.KCMMCK.',
    '..KKKK..',
    '........',
  ];

  const BOSS_ORB = [
    '..KKKK..',
    '.KRRYYK.',
    'KRWWWWYK',
    'KYWWWRYK',
    'KRWWWWYK',
    '.KRRYYK.',
    '..KKKK..',
    '........',
  ];

  // Optimum Hollow Infinity Sky Logo (32x16 authentic hollow peanut/infinity contour)
  const OPTIMUM_LOGO = [
    '................................',
    '....KKKKKKKK........KKKKKKKK....',
    '..KKCCCCCCCCKK....KKMMMMMMMMKK..',
    '.KCCWWWWWWWWCCKKKKMMWWWWWWWWMMK.',
    'KCCWWCCCCCCCCCCWWCCCCCCCCCCCCMMK',
    'KCWWCCKKKKKKKKWWWWKKKKKKKKCCWWCK',
    'KCWCCK........KKKK........KCCWMK',
    'KCWCCK....................KCCWMK',
    'KCWCCK....................KCCWMK',
    'KCWCCK........KKKK........KCCWMK',
    'KCWWCCKKKKKKKKWWWWKKKKKKKKCCWWCK',
    'KCCWWCCCCCCCCCCWWCCCCCCCCCCCCMMK',
    '.KCCWWWWWWWWCCKKKKMMWWWWWWWWMMK.',
    '..KKCCCCCCCCKK....KKMMMMMMMMKK..',
    '....KKKKKKKK........KKKKKKKK....',
    '................................',
  ];

  // ==========================================================================
  // 16x16 TILE GENERATOR
  // ==========================================================================
  function makeGrassTile(topCol, topHi, soilCol, soilDark, pebbleCol) {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.fillStyle = soilCol;
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = soilDark;
    ctx.fillRect(0, 6, 16, 2);
    ctx.fillRect(2, 10, 4, 3);
    ctx.fillRect(10, 8, 5, 4);
    ctx.fillRect(6, 14, 4, 2);
    ctx.fillStyle = pebbleCol;
    ctx.fillRect(3, 11, 2, 1);
    ctx.fillRect(11, 9, 2, 2);
    ctx.fillRect(1, 14, 2, 1);
    ctx.fillStyle = '#141322';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillStyle = topHi;
    ctx.fillRect(0, 1, 16, 2);
    ctx.fillStyle = topCol;
    ctx.fillRect(0, 3, 16, 3);
    ctx.fillRect(1, 6, 3, 2);
    ctx.fillRect(7, 6, 3, 1);
    ctx.fillRect(12, 6, 3, 2);
    ctx.fillStyle = '#141322';
    ctx.fillRect(1, 8, 3, 1);
    ctx.fillRect(12, 8, 3, 1);
    return c;
  }

  function makeSoilTile(soilCol, soilDark, pebbleCol) {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.fillStyle = soilCol;
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = soilDark;
    ctx.fillRect(1, 2, 5, 4);
    ctx.fillRect(9, 1, 6, 3);
    ctx.fillRect(4, 9, 6, 5);
    ctx.fillRect(12, 10, 3, 4);
    ctx.fillStyle = pebbleCol;
    ctx.fillRect(2, 3, 2, 2);
    ctx.fillRect(10, 2, 2, 1);
    ctx.fillRect(6, 10, 2, 2);
    return c;
  }

  function makeBrickTile(mainCol, hiCol, darkCol) {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.fillStyle = '#141322';
    ctx.fillRect(0, 0, 16, 16);
    const drawBrick = (x, y, w, h) => {
      ctx.fillStyle = mainCol;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = hiCol;
      ctx.fillRect(x, y, w, 1);
      ctx.fillRect(x, y, 1, h);
      ctx.fillStyle = darkCol;
      ctx.fillRect(x, y + h - 1, w, 1);
      ctx.fillRect(x + w - 1, y, 1, h);
    };
    drawBrick(1, 1, 6, 6);
    drawBrick(8, 1, 7, 6);
    drawBrick(1, 8, 3, 7);
    drawBrick(5, 8, 7, 7);
    drawBrick(13, 8, 2, 7);
    return c;
  }

  function makeQuestionTile(frame) {
    const { c, ctx } = makeCanvas(16, 16);
    const bg = frame === 0 ? '#f7b71d' : frame === 1 ? '#ffd84d' : '#e09612';
    ctx.fillStyle = '#141322';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = bg;
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#fff3a6';
    ctx.fillRect(1, 1, 14, 1);
    ctx.fillRect(1, 1, 1, 14);
    ctx.fillStyle = '#9c5600';
    ctx.fillRect(1, 14, 14, 1);
    ctx.fillRect(14, 1, 1, 14);
    ctx.fillStyle = '#141322';
    ctx.fillRect(2, 2, 1, 1);
    ctx.fillRect(13, 2, 1, 1);
    ctx.fillRect(2, 13, 1, 1);
    ctx.fillRect(13, 13, 1, 1);
    const drawQ = (ox, oy, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(5 + ox, 3 + oy, 6, 2);
      ctx.fillRect(4 + ox, 4 + oy, 2, 2);
      ctx.fillRect(10 + ox, 4 + oy, 2, 3);
      ctx.fillRect(7 + ox, 7 + oy, 4, 2);
      ctx.fillRect(7 + ox, 9 + oy, 2, 1);
      ctx.fillRect(7 + ox, 11 + oy, 2, 2);
    };
    drawQ(1, 1, '#7a3e00');
    drawQ(0, 0, '#ffffff');
    return c;
  }

  function makeUsedBlockTile() {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.fillStyle = '#141322';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#73657d';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#9a8ca6';
    ctx.fillRect(1, 1, 14, 1);
    ctx.fillRect(1, 1, 1, 14);
    ctx.fillStyle = '#473d52';
    ctx.fillRect(1, 14, 14, 1);
    ctx.fillRect(14, 1, 1, 14);
    ctx.fillStyle = '#141322';
    ctx.fillRect(2, 2, 1, 1);
    ctx.fillRect(13, 2, 1, 1);
    ctx.fillRect(2, 13, 1, 1);
    ctx.fillRect(13, 13, 1, 1);
    return c;
  }

  function makeHardBlockTile(c1, c2, c3) {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.fillStyle = '#141322';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = c1;
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = c2;
    ctx.fillRect(1, 1, 14, 2);
    ctx.fillRect(1, 1, 2, 14);
    ctx.fillStyle = c3;
    ctx.fillRect(1, 13, 14, 2);
    ctx.fillRect(13, 1, 2, 14);
    ctx.fillStyle = '#141322';
    ctx.fillRect(4, 4, 8, 8);
    ctx.fillStyle = c2;
    ctx.fillRect(5, 5, 6, 6);
    ctx.fillStyle = c1;
    ctx.fillRect(6, 6, 4, 4);
    return c;
  }

  function makePipeTop(isLeft, main, hi, dark) {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.fillStyle = '#141322';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = main;
    if (isLeft) {
      ctx.fillRect(1, 1, 15, 13);
      ctx.fillStyle = hi;
      ctx.fillRect(3, 1, 3, 13);
      ctx.fillRect(7, 1, 1, 13);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, 2, 1, 11);
    } else {
      ctx.fillRect(0, 1, 15, 13);
      ctx.fillStyle = dark;
      ctx.fillRect(8, 1, 7, 13);
      ctx.fillStyle = '#141322';
      ctx.fillRect(15, 0, 1, 16);
    }
    ctx.fillStyle = '#141322';
    ctx.fillRect(0, 14, 16, 2);
    return c;
  }

  function makePipeBody(isLeft, main, hi, dark) {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.fillStyle = '#141322';
    if (isLeft) {
      ctx.fillRect(2, 0, 14, 16);
      ctx.fillStyle = main;
      ctx.fillRect(3, 0, 13, 16);
      ctx.fillStyle = hi;
      ctx.fillRect(5, 0, 3, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(6, 0, 1, 16);
    } else {
      ctx.fillRect(0, 0, 14, 16);
      ctx.fillStyle = main;
      ctx.fillRect(0, 0, 13, 16);
      ctx.fillStyle = dark;
      ctx.fillRect(6, 0, 7, 16);
    }
    return c;
  }

  function makeBridgeTile() {
    const { c, ctx } = makeCanvas(16, 16);
    ctx.fillStyle = '#141322';
    ctx.fillRect(0, 0, 16, 9);
    ctx.fillStyle = '#d4823b';
    ctx.fillRect(1, 1, 6, 6);
    ctx.fillRect(9, 1, 6, 6);
    ctx.fillStyle = '#f5b76b';
    ctx.fillRect(1, 1, 6, 2);
    ctx.fillRect(9, 1, 6, 2);
    ctx.fillStyle = '#8a481a';
    ctx.fillRect(1, 6, 6, 1);
    ctx.fillRect(9, 6, 6, 1);
    ctx.fillStyle = '#6b3e26';
    ctx.fillRect(2, 9, 2, 7);
    ctx.fillRect(12, 9, 2, 7);
    return c;
  }

  // ==========================================================================
  // HERO PALETTE BANK BUILDER (Normal / Super / Blaster / Star for every hero!)
  // ==========================================================================
  function buildHeroBank(frames, normalPal, superOverride, blasterOverride) {
    const bakeSet = (pal) => {
      const out = {};
      for (const pose of ['idle', 'walk1', 'walk2', 'jump', 'skid']) {
        const r = bakeGrid(frames[pose], pal, 1);
        out[pose] = { r, l: flipH(r) };
      }
      return out;
    };
    const starPals = [
      { ...normalPal, N: '#ff4275', D: '#ff4275', V: '#ff4275', O: '#ffe44d', C: '#ffe44d', M: '#00f5ff' },
      { ...normalPal, N: '#00e5ff', D: '#00e5ff', V: '#00e5ff', O: '#00e5ff', C: '#a6ff2e', M: '#ff5286' },
      { ...normalPal, N: '#ffe44d', D: '#ffe44d', V: '#ffe44d', O: '#a6ff2e', C: '#ff4275', M: '#8f4bff' },
    ];
    return {
      normal: bakeSet(normalPal),
      super: bakeSet({ ...normalPal, ...superOverride }),
      blaster: bakeSet({ ...normalPal, ...blasterOverride }),
      star: starPals.map((p) => bakeSet(p)),
      portrait: bakeGrid(frames.idle, normalPal, 3), // Crisp 3x portrait for Character Select!
    };
  }

  function initSprites() {
    const bakePair = (grid, pal = PAL) => {
      const r = bakeGrid(grid, pal, 1);
      return { r, l: flipH(r) };
    };

    // Full Playable Roster (5 Heroes!)
    CACHE.heroes = {
      opti: buildHeroBank(
        OPTI_FRAMES,
        PAL,
        { N: '#0068b8', n: '#004282', C: '#a6ff2e', M: '#00f0ff' },
        { N: '#ff4275', n: '#b81a4a', C: '#ffe44d', M: '#00f5ff' }
      ),
      sunday: buildHeroBank(
        SUNDAY_FRAMES,
        PAL,
        { N: '#007ea7', C: '#a6ff2e', B: '#ffe44d' },
        { N: '#c92a54', C: '#ffe44d', B: '#00e5ff' }
      ),
      flash: buildHeroBank(
        FLASH_FRAMES,
        PAL,
        { V: '#00a8e8', v: '#005b96', C: '#ffe44d', M: '#a6ff2e' },
        { V: '#ff3b7f', v: '#9e134b', C: '#ffe44d', M: '#00f5ff' }
      ),
      jultoshi: buildHeroBank(
        JULTOSHI_FRAMES,
        PAL,
        { D: '#1d3b5c', V: '#00e5ff' },
        { D: '#4a1830', V: '#ffe44d' }
      ),
      cat: buildHeroBank(
        CAT_FRAMES,
        PAL,
        { N: '#0099c6', Y: '#a6ff2e' },
        { N: '#ff3b4e', Y: '#00f5ff' }
      ),
    };

    // Convenient NPC shortcuts
    CACHE.opti = CACHE.heroes.opti;
    CACHE.cat = { idle: CACHE.heroes.cat.normal.idle, cheer: CACHE.heroes.cat.normal.jump };
    CACHE.sunday = CACHE.heroes.sunday.normal.idle;
    CACHE.jultoshi = CACHE.heroes.jultoshi.normal.idle;
    CACHE.flash = CACHE.heroes.flash.normal.idle;

    // Enemies + Mini Boss (Titan) + Final Boss (Void Emperor)
    const EMPEROR_PAL = { ...PAL, V: '#1e1640', v: '#0d0924', R: '#00e5ff', Y: '#a6ff2e' };
    CACHE.enemies = {
      blob1: bakePair(BLOB_1),
      blob2: bakePair(BLOB_2),
      blobFlat: bakeGrid(BLOB_FLAT, PAL, 1),
      shell1: bakePair(SHELL_WALK1),
      shell2: bakePair(SHELL_WALK2),
      shellItem: bakeGrid(SHELL_ITEM, PAL, 1),
      spiky1: bakePair(SPIKY_1),
      flyer1: bakePair(FLYER_1),
      flyer2: bakePair(FLYER_2),
      boss: bakePair(BOSS_1),
      bossHurt: bakePair(BOSS_1, { ...PAL, V: '#ffffff', v: '#ffccd5', R: '#ffe44d' }),
      emperor: bakePair(BOSS_1, EMPEROR_PAL),
      emperorHurt: bakePair(BOSS_1, { ...EMPEROR_PAL, V: '#ffffff', R: '#ff5286', Y: '#ffffff' }),
    };

    CACHE.items = {
      crystal1: bakeGrid(CRYSTAL_1, PAL, 1),
      crystal2: bakeGrid(CRYSTAL_2, PAL, 1),
      deram: bakeGrid(DERAM_CORE, PAL, 1),
      blaster: bakeGrid(BLASTER_ITEM, PAL, 1),
      star: bakeGrid(STAR_ITEM, PAL, 1),
      melon: bakeGrid(MELON_LPG, PAL, 1),
      packet: bakeGrid(PACKET_SHOT, PAL, 1),
      bossOrb: bakeGrid(BOSS_ORB, PAL, 1),
    };

    // Optimum Sky Emblem Variants across all 6 worlds!
    CACHE.skyLogo = {
      meadow: bakeGrid(OPTIMUM_LOGO, { K: '#2a78c8', C: '#ffffff', M: '#e3f9ff', W: '#ffffff' }, 2),
      coral: bakeGrid(OPTIMUM_LOGO, { K: '#07243b', C: '#00e5ff', M: '#a6ff2e', W: '#d9ffff' }, 2),
      lighthouse: bakeGrid(OPTIMUM_LOGO, { K: '#592347', C: '#ffe44d', M: '#ff9e7d', W: '#fff9d6' }, 2),
      kyoto: bakeGrid(OPTIMUM_LOGO, { K: '#4f1e3f', C: '#ffb7d5', M: '#ffe49e', W: '#fff0f7' }, 2),
      paris: bakeGrid(OPTIMUM_LOGO, { K: '#182b4d', C: '#82d9ff', M: '#ffe484', W: '#edf8ff' }, 2),
      space: bakeGrid(OPTIMUM_LOGO, { K: '#100c2e', C: '#00f0ff', M: '#a6ff2e', W: '#ffffff' }, 2),
    };

    // 6 World Tile Sets!
    CACHE.tiles = {
      0: {
        ground: makeGrassTile('#36c453', '#8bf25e', '#b56733', '#87451f', '#d99352'),
        soil: makeSoilTile('#b56733', '#87451f', '#d99352'),
        brick: makeBrickTile('#cc5e2d', '#f5985b', '#7d3011'),
        hard: makeHardBlockTile('#7c879e', '#b5c1d9', '#495266'),
        pipeTL: makePipeTop(true, '#1fd46b', '#8effa7', '#0e8541'),
        pipeTR: makePipeTop(false, '#1fd46b', '#8effa7', '#0e8541'),
        pipeBL: makePipeBody(true, '#1fd46b', '#8effa7', '#0e8541'),
        pipeBR: makePipeBody(false, '#1fd46b', '#8effa7', '#0e8541'),
      },
      1: {
        ground: makeGrassTile('#ff5e8e', '#ff9ec2', '#1b4965', '#102e42', '#35799e'),
        soil: makeSoilTile('#1b4965', '#102e42', '#35799e'),
        brick: makeBrickTile('#26809c', '#63c5e0', '#124a5e'),
        hard: makeHardBlockTile('#3f6e8c', '#7ec4e6', '#1e3e54'),
        pipeTL: makePipeTop(true, '#00c4d4', '#82f7ff', '#007185'),
        pipeTR: makePipeTop(false, '#00c4d4', '#82f7ff', '#007185'),
        pipeBL: makePipeBody(true, '#00c4d4', '#82f7ff', '#007185'),
        pipeBR: makePipeBody(false, '#00c4d4', '#82f7ff', '#007185'),
      },
      2: {
        ground: makeGrassTile('#d95b43', '#ff9e7d', '#4c465c', '#2e293b', '#756d8a'),
        soil: makeSoilTile('#4c465c', '#2e293b', '#756d8a'),
        brick: makeBrickTile('#964b4b', '#d98477', '#592529'),
        hard: makeHardBlockTile('#686680', '#a4a3bd', '#3c3a4f'),
        pipeTL: makePipeTop(true, '#e89b2d', '#ffe07d', '#9e5d0c'),
        pipeTR: makePipeTop(false, '#e89b2d', '#ffe07d', '#9e5d0c'),
        pipeBL: makePipeBody(true, '#e89b2d', '#ffe07d', '#9e5d0c'),
        pipeBR: makePipeBody(false, '#e89b2d', '#ffe07d', '#9e5d0c'),
      },
      3: { // World 1-4: Kyoto Sakura Arcade
        ground: makeGrassTile('#f06292', '#ffc1e3', '#4a304d', '#2b182e', '#754e7a'),
        soil: makeSoilTile('#4a304d', '#2b182e', '#754e7a'),
        brick: makeBrickTile('#b83b5e', '#f08a5d', '#6a1936'),
        hard: makeHardBlockTile('#6c567b', '#a88cb8', '#3c2d47'),
        pipeTL: makePipeTop(true, '#d93848', '#ff8a95', '#871824'),
        pipeTR: makePipeTop(false, '#d93848', '#ff8a95', '#871824'),
        pipeBL: makePipeBody(true, '#d93848', '#ff8a95', '#871824'),
        pipeBR: makePipeBody(false, '#d93848', '#ff8a95', '#871824'),
      },
      4: { // World 1-5: Paris Rainy Rooftops
        ground: makeGrassTile('#456280', '#8bb4db', '#343c4d', '#202633', '#566278'),
        soil: makeSoilTile('#343c4d', '#202633', '#566278'),
        brick: makeBrickTile('#73584c', '#b3907d', '#47342b'),
        hard: makeHardBlockTile('#5c6c82', '#9db3cf', '#344052'),
        pipeTL: makePipeTop(true, '#3c998b', '#87f0de', '#1e5c52'),
        pipeTR: makePipeTop(false, '#3c998b', '#87f0de', '#1e5c52'),
        pipeBL: makePipeBody(true, '#3c998b', '#87f0de', '#1e5c52'),
        pipeBR: makePipeBody(false, '#3c998b', '#87f0de', '#1e5c52'),
      },
      5: { // World 1-6: Orbital RLNC Station (Space + Final Boss!)
        ground: makeGrassTile('#00c8e8', '#a6ff2e', '#1c2445', '#10152b', '#394b82'),
        soil: makeSoilTile('#1c2445', '#10152b', '#394b82'),
        brick: makeBrickTile('#433880', '#8d7dff', '#231b4d'),
        hard: makeHardBlockTile('#2e456e', '#69a6e8', '#172642'),
        pipeTL: makePipeTop(true, '#7b4dff', '#d0b8ff', '#4520ab'),
        pipeTR: makePipeTop(false, '#7b4dff', '#d0b8ff', '#4520ab'),
        pipeBL: makePipeBody(true, '#7b4dff', '#d0b8ff', '#4520ab'),
        pipeBR: makePipeBody(false, '#7b4dff', '#d0b8ff', '#4520ab'),
      },
      q: [makeQuestionTile(0), makeQuestionTile(1), makeQuestionTile(2)],
      used: makeUsedBlockTile(),
      bridge: makeBridgeTile(),
    };
  }

  initSprites();
  window.SPRITES = CACHE;
})();
