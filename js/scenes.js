/* 摄影级实拍桌面与墙面场景配置（附带每套场景的光照与阴影参数） */
(function () {
  'use strict';
  const W = 900, H = 1200, TABLE_Y = 935;

  const CONFIGS = {
    cream: {
      label: '暖阳原木桌',
      tableY: 950,
      roomBri: 0.99,
      wallShadowAlpha: 0.11,
      tableShadowAlpha: 0.28,
      contactAlpha: 0.48,
      shadowColor: 'rgb(52, 34, 18)',
      wallOffset: [42, 22],
      tableSkew: 0.58,
      sunGlow: 'rgba(255, 244, 220, 0.12)',
      ambientTint: 'rgba(255, 232, 198, 0.14)',
      vignette: 0.07,
      vaseShade: 0.11,
      fallbackWall: '#efe4d4',
      fallbackTable: '#cfa97e'
    },
    linen: {
      label: '亚麻桌布',
      tableY: 935,
      roomBri: 0.99,
      wallShadowAlpha: 0.09,
      tableShadowAlpha: 0.24,
      contactAlpha: 0.44,
      shadowColor: 'rgb(50, 44, 36)',
      wallOffset: [34, 18],
      tableSkew: 0.50,
      sunGlow: 'rgba(255, 250, 240, 0.10)',
      ambientTint: 'rgba(244, 236, 222, 0.12)',
      vignette: 0.06,
      vaseShade: 0.09,
      fallbackWall: '#eae6df',
      fallbackTable: '#d8d0c4'
    },
    blush: {
      label: '法式大理石',
      tableY: 900,
      roomBri: 0.99,
      wallShadowAlpha: 0.09,
      tableShadowAlpha: 0.20,
      contactAlpha: 0.40,
      shadowColor: 'rgb(64, 48, 44)',
      wallOffset: [38, 20],
      tableSkew: 0.52,
      sunGlow: 'rgba(255, 245, 240, 0.11)',
      ambientTint: 'rgba(250, 226, 220, 0.13)',
      vignette: 0.06,
      vaseShade: 0.09,
      fallbackWall: '#eadad5',
      fallbackTable: '#eeebe7'
    },
    green: {
      label: '森系胡桃木',
      tableY: 900,
      roomBri: 0.91,
      wallShadowAlpha: 0.22,
      tableShadowAlpha: 0.40,
      contactAlpha: 0.58,
      shadowColor: 'rgb(14, 18, 12)',
      wallOffset: [46, 26],
      tableSkew: 0.62,
      sunGlow: 'rgba(235, 242, 225, 0.08)',
      ambientTint: 'rgba(155, 178, 160, 0.16)',
      vignette: 0.16,
      vaseShade: 0.18,
      fallbackWall: '#43554c',
      fallbackTable: '#593b28'
    }
  };

  const BGS = Object.keys(CONFIGS).map((k) => [k, CONFIGS[k].label]);
  const bgCache = new Map();

  function normalizeKey(key) {
    return CONFIGS[key] ? key : 'cream';
  }

  function bgSrc(key) {
    const k = normalizeKey(key);
    return (window.ASSET_DATA && window.ASSET_DATA['bgs/' + k]) || ('assets/bgs/' + k + '.jpg');
  }

  function loadBg(key) {
    const k = normalizeKey(key);
    if (!bgCache.has(k)) {
      bgCache.set(k, new Promise((res, rej) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = () => rej(new Error('背景加载失败 ' + k));
        im.src = bgSrc(k);
      }));
    }
    return bgCache.get(k);
  }

  function drawFallback(ctx, key) {
    const cfg = CONFIGS[normalizeKey(key)];
    ctx.fillStyle = cfg.fallbackWall;
    ctx.fillRect(0, 0, W, cfg.tableY);
    ctx.fillStyle = cfg.fallbackTable;
    ctx.fillRect(0, cfg.tableY, W, H - cfg.tableY);
  }

  function drawSync(ctx, key, img) {
    if (img && img.complete && img.naturalWidth) {
      ctx.drawImage(img, 0, 0, W, H);
    } else {
      drawFallback(ctx, key);
    }
  }

  window.Scenes = {
    W,
    H,
    TABLE_Y,
    BGS,
    normalizeKey,
    getConfig(key) { return CONFIGS[normalizeKey(key)]; },
    bgSrc,
    loadBg,
    drawSync
  };
})();
