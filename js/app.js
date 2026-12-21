/* 插花小筑 —— 主逻辑 */
(function () {
  'use strict';
  const { W, H, BGS } = window.Scenes;
  const S = 1.5;                       // 画布内部分辨率倍数
  const VASE_CX = 450, VASE_BASE_Y = 1024, VASE_MAX_H = 420, VASE_MAX_W = 390;
  const FONT = '"KaiTi","STKaiti","Kaiti SC","楷体","Songti SC",serif';

  /* 真实植物相对比例基准高度（按花瓶高 ~420px 参照） */
  const TARGET_H = {
    delphinium_blue: 560, gladiolus_peach: 550, bird_of_paradise: 540, sunflower_hq: 525, orchid_pink: 520,
    lily_white: 515, protea_king: 505, iris_blue: 495, hydrangea_blue: 485, peony_pink: 475,
    rose_pink_hq: 475, anthurium_red: 475, rose_red_hq: 470, babys_breath: 475, dahlia_magenta: 465,
    lisianthus_purple: 455, tulip_pink: 445, tulip_white: 445, poppy_orange: 445, daffodil_yellow: 445,
    gerbera_orange: 440, statice_purple: 440, carnation_pink: 435, ranunculus_yellow: 425, anemone_white: 420,
    cosmos_pink: 365, daisy_white: 345, lily_of_valley: 355,
    palm_frond: 510, eucalyptus_hq: 505, olive_branch: 495, asparagus_fern: 475, ivy: 470,
    maple_green: 465, oak_leaf: 465, monstera: 460, ginkgo: 455, fiddle_leaf: 455,
    calathea: 450, aralia: 445, maidenhair_fern: 440, caladium: 440, pilea: 415
  };

  /* ---------- 素材清单 ---------- */
  const CATS = {
    vase: { dir: 'vases', list: [
      ['celadon_vase_hq', '青瓷瓶'], ['celadon_classic', '经典青瓷'], ['celadon_fluted', '竖纹青瓷'], ['white_round', '白瓷圆瓶'],
      ['white_bud', '白瓷细颈'], ['white_fluted', '竖纹白瓷'], ['white_flared', '喇叭口瓶'], ['white_ribbed', '罗纹白瓷'],
      ['white_faceted', '菱格白瓷'], ['white_cylinder', '白瓷圆筒'], ['white_square', '白瓷方柱'], ['white_square_jar', '白瓷方罐'],
      ['white_gourd', '葫芦瓶'], ['cream_scalloped', '花边奶白'], ['cream_pitcher', '奶油水壶'], ['blush_ceramic', '粉瓷瓶'],
      ['blue_porcelain', '青花瓷'], ['turquoise_jar', '湖蓝釉罐'], ['emerald_bottle', '翡翠绿瓶'], ['stoneware_oat', '燕麦陶罐'],
      ['black_matte', '哑黑陶瓶'], ['dark_ribbed_pot', '黑陶罗纹'], ['concrete_cone', '水泥锥瓶'], ['wood_square', '原木方瓶'],
      ['rattan_cylinder', '藤编花筒']
    ] },
    wrap: { dir: 'wraps', list: [
      ['wrap_kraft', '经典牛皮纸'], ['wrap_pink_lace', '韩式粉蕾丝'], ['wrap_french_floral', '法式碎花纸'], ['wrap_velvet_wine', '酒红丝绒边'],
      ['wrap_avocado_grid', '牛油果格纹'], ['wrap_white_lace', '纯白蕾丝'], ['wrap_calligraphy', '国风书法纸'], ['wrap_blue_gold', '雾蓝金边'],
      ['wrap_peach_ruffle', '蜜桃雪纺褶'], ['wrap_lavender', '香芋紫韩式'], ['wrap_slate_gold', '雾蓝烫金纸'], ['wrap_shell_pink', '法式贝壳褶'],
      ['wrap_origami_star', '折纸星芒蓝'], ['wrap_cream_pleat', '奶油百褶扇'], ['wrap_sage_oval', '森系牛皮兜'], ['wrap_kraft_bag', '牛皮手提袋'],
      ['wrap_boat_bag', '船形花艺篮']
    ] },
    flower: { dir: 'flowers', list: [
      ['rose_red_hq', '红玫瑰'], ['rose_pink_hq', '粉玫瑰'], ['sunflower_hq', '向日葵'], ['tulip_pink', '粉郁金香'], ['tulip_white', '白郁金香'],
      ['lily_white', '白百合'], ['peony_pink', '粉芍药'], ['hydrangea_blue', '蓝绣球'], ['carnation_pink', '康乃馨'], ['daisy_white', '白雏菊'],
      ['cosmos_pink', '波斯菊'], ['gerbera_orange', '非洲菊'], ['dahlia_magenta', '大丽花'], ['ranunculus_yellow', '洋牡丹'], ['poppy_orange', '虞美人'],
      ['anemone_white', '银莲花'], ['lisianthus_purple', '洋桔梗'], ['iris_blue', '鸢尾'], ['daffodil_yellow', '水仙'], ['gladiolus_peach', '唐菖蒲'],
      ['delphinium_blue', '飞燕草'], ['statice_purple', '情人草'], ['babys_breath', '满天星'], ['lily_of_valley', '铃兰'], ['orchid_pink', '蝴蝶兰'],
      ['anthurium_red', '红掌'], ['bird_of_paradise', '天堂鸟'], ['protea_king', '帝王花']
    ] },
    green: { dir: 'greens', list: [
      ['eucalyptus_hq', '尤加利'], ['maidenhair_fern', '铁线蕨'], ['asparagus_fern', '文竹'], ['olive_branch', '橄榄枝'], ['ivy', '常春藤'],
      ['monstera', '龟背竹'], ['ginkgo', '银杏叶'], ['fiddle_leaf', '琴叶榕'], ['aralia', '八角金盘'], ['calathea', '竹芋'],
      ['palm_frond', '棕榈叶'], ['pilea', '镜面草'], ['maple_green', '青枫'], ['oak_leaf', '橡树叶'], ['caladium', '彩叶芋']
    ] }
  };
  const BOWS = [['champagne', '香槟', null], ['blush', '粉', [246, 178, 192]], ['sage', '鼠尾草', [182, 206, 176]],
                ['mist', '雾蓝', [172, 198, 224]], ['wine', '酒红', [150, 52, 70]]];
  const RIM = { wood_square: 0.075, white_square: 0.065, white_square_jar: 0.06, white_cylinder: 0.055, rattan_cylinder: 0.06, white_round: 0.055 };
  /* 纸包装/花艺袋的双层前后遮罩参数：sideY=两侧前折纸高, dipY=中间V/U凹口高, anchor=花茎落点, mouthW=口袋宽度比 */
  const WRAP_DEFAULT = { sideY: 0.42, dipY: 0.56, anchor: 0.68, neck: 0.66, mouthW: 0.28, maxH: 640, maxW: 540, curve: 'v' };
  const WRAP_CFG = {
    wrap_peach_ruffle: { sideY: 0.48, dipY: 0.57, anchor: 0.68, neck: 0.66, mouthW: 0.26, maxH: 615, maxW: 530, curve: 'u' },
    wrap_slate_gold: { sideY: 0.43, dipY: 0.58, anchor: 0.69, neck: 0.68, mouthW: 0.26, maxH: 630, maxW: 500, curve: 'v' },
    wrap_lavender: { sideY: 0.42, dipY: 0.56, anchor: 0.68, neck: 0.66, mouthW: 0.28, maxH: 640, maxW: 540, curve: 'v' },
    wrap_shell_pink: { sideY: 0.49, dipY: 0.58, anchor: 0.69, neck: 0.69, mouthW: 0.28, maxH: 610, maxW: 545, curve: 'u' },
    wrap_origami_star: { sideY: 0.44, dipY: 0.57, anchor: 0.68, neck: 0.66, mouthW: 0.26, maxH: 610, maxW: 530, curve: 'v' },
    wrap_cream_pleat: { sideY: 0.46, dipY: 0.56, anchor: 0.68, neck: 0.68, mouthW: 0.28, maxH: 605, maxW: 540, curve: 'u' },
    wrap_sage_oval: { sideY: 0.51, dipY: 0.64, anchor: 0.74, neck: 0.74, mouthW: 0.32, maxH: 590, maxW: 495, curve: 'v' },
    wrap_kraft_bag: { sideY: 0.31, dipY: 0.34, anchor: 0.48, neck: 0.52, mouthW: 0.46, maxH: 465, maxW: 440, curve: 'u' },
    wrap_boat_bag: { sideY: 0.35, dipY: 0.43, anchor: 0.56, neck: 0.58, mouthW: 0.56, maxH: 430, maxW: 490, curve: 'u' }
  };
  const isWrapKey = (k) => typeof k === 'string' && k.startsWith('wraps/');

  /* ---------- DOM ---------- */
  const $ = (id) => document.getElementById(id);
  const canvas = $('stage'), ctx = canvas.getContext('2d');
  canvas.width = W * S; canvas.height = H * S;
  const wrap = $('stageWrap'), tray = $('tray');

  /* ---------- 状态 ---------- */
  let vaseKey = null, vaseMeta = null, layout = null, bgKey = 'cream';
  let items = [], selId = null, uid = 0, tab = 'flower';
  const hist = [];
  const bgCanvas = document.createElement('canvas'); bgCanvas.width = W * S; bgCanvas.height = H * S;
  const bouquetCanvas = document.createElement('canvas'); bouquetCanvas.width = W * S; bouquetCanvas.height = H * S;
  const bqCtx = bouquetCanvas.getContext('2d');
  const SH_S = 0.5;
  const shadowCanvas = document.createElement('canvas'); shadowCanvas.width = W * SH_S; shadowCanvas.height = H * SH_S;
  const shCtx = shadowCanvas.getContext('2d');
  const vaseLitCanvas = document.createElement('canvas');
  let vaseLitTag = '';

  /* 极细胶片颗粒纹理，用于把不同来源的素材揉进同一光影质感 */
  const grainCanvas = document.createElement('canvas'); grainCanvas.width = 128; grainCanvas.height = 128;
  (function initGrain() {
    const gx = grainCanvas.getContext('2d'), gd = gx.createImageData(128, 128), gp = gd.data;
    let seed = 4219;
    for (let i = 0; i < gp.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const v = 108 + ((seed >>> 24) & 31);
      gp[i] = gp[i + 1] = gp[i + 2] = v; gp[i + 3] = 255;
    }
    gx.putImageData(gd, 0, 0);
  })();

  /* ---------- 素材加载 ---------- */
  const srcOf = (key) => (window.ASSET_DATA && window.ASSET_DATA[key]) || ('assets/' + key + '.png');
  const imgCache = new Map(), metaCache = new Map(), cardMetas = new Map();
  function loadImage(key) {
    if (!imgCache.has(key)) imgCache.set(key, new Promise((res, rej) => {
      const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('加载失败 ' + key)); im.src = srcOf(key);
    }));
    return imgCache.get(key);
  }
  function tintCanvas(img, [tr, tg, tb]) {
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { p[i] = p[i] * tr / 255; p[i + 1] = p[i + 1] * tg / 255; p[i + 2] = p[i + 2] * tb / 255; }
    x.putImageData(d, 0, 0); return c;
  }
  function buildMeta(src, kind, key) {
    const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height;
    const canvasEl = document.createElement('canvas'); canvasEl.width = w; canvasEl.height = h;
    const cx = canvasEl.getContext('2d', { willReadFrequently: true }); cx.drawImage(src, 0, 0);
    const m = { kind, w, h, canvas: canvasEl, alpha: null, px: w / 2, py: h / 2, top: 0, lx: 0, rx: w, defS: 1 };
    try {
      const d = cx.getImageData(0, 0, w, h).data;
      m.alpha = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) m.alpha[i] = d[i * 4 + 3];
    } catch (e) { console.warn('无法读取像素（请确认不是跨域图片）', e); }
    if (m.alpha && (kind === 'vase' || kind === 'flower' || kind === 'green')) {
      const rl = new Int16Array(h).fill(-1), rr = new Int16Array(h).fill(-1);
      let top = -1, bottom = -1, lx = w, rx = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) if (m.alpha[y * w + x] > 128) { rl[y] = x; break; }
        if (rl[y] < 0) continue;
        for (let x = w - 1; x >= 0; x--) if (m.alpha[y * w + x] > 128) { rr[y] = x; break; }
        if (top < 0) top = y; bottom = y; lx = Math.min(lx, rl[y]); rx = Math.max(rx, rr[y]);
      }
      m.top = top; m.lx = lx; m.rx = rx; m.py = bottom + 1;
      if (kind === 'vase') {
        const yb = Math.max(top, bottom - 3);
        m.px = (rl[yb] + rr[yb]) / 2;
        const vh = bottom - top, ym = Math.min(bottom, top + Math.round(vh * 0.03));
        m.mouthCx = (rl[ym] + rr[ym]) / 2; m.mouthW = (rr[ym] - rl[ym]) * 0.8;
      } else {
        let sum = 0, n = 0;
        for (let y = Math.max(top, bottom - 5); y <= bottom; y++) if (rl[y] >= 0) { sum += (rl[y] + rr[y]) / 2; n++; }
        m.px = n ? sum / n : w / 2;
        const baseName = key ? key.split('/')[1] : '';
        const targetH = TARGET_H[baseName] || (kind === 'flower' ? 465 : 455);
        m.defS = targetH / Math.max(40, bottom + 1 - top);
      }
    } else if (kind === 'vase') {
      m.py = h; m.mouthCx = w / 2; m.mouthW = w * 0.5;
    } else if (kind === 'flower' || kind === 'green') {
      m.px = w / 2; m.py = h; m.defS = 520 / h;
    }
    return m;
  }
  const kindOf = (key) => (key.startsWith('vases/') || key.startsWith('wraps/')) ? 'vase' : key.startsWith('flowers/') ? 'flower' : key.startsWith('greens/') ? 'green' : 'deco';
  async function getAssetMeta(key) {
    if (metaCache.has(key)) return metaCache.get(key);
    let m;
    if (key.startsWith('bow:')) {
      const base = await loadImage('decos/ribbon_bow_champagne');
      const tint = BOWS.find((b) => b[0] === key.slice(4))[2];
      m = buildMeta(tint ? tintCanvas(base, tint) : base, 'deco', key); m.defS = 230 / m.w;
    } else {
      m = buildMeta(await loadImage(key), kindOf(key), key);
    }
    metaCache.set(key, m); return m;
  }
  function roundRect(x, px, py, w, h, r) {
    x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r);
    x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath();
  }
  function wrapText(x, text, maxW) {
    const lines = [];
    String(text).split('\n').forEach((para) => {
      let line = '';
      for (const ch of para) {
        if (x.measureText(line + ch).width > maxW && line) { lines.push(line); line = ch; } else line += ch;
      }
      lines.push(line);
    });
    return lines;
  }
  function makeCardMeta(text) {
    const cw = 620, ch = 440, pad = 40, pw = cw - pad * 2, ph = ch - pad * 2;
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const x = c.getContext('2d');
    x.save(); x.shadowColor = 'rgba(60,40,20,.32)'; x.shadowBlur = 22; x.shadowOffsetY = 8;
    x.fillStyle = '#fcf7ec'; roundRect(x, pad, pad, pw, ph, 10); x.fill(); x.restore();
    x.strokeStyle = 'rgba(190,160,120,.35)'; x.lineWidth = 2; roundRect(x, pad + 12, pad + 12, pw - 24, ph - 24, 6); x.stroke();
    x.save(); x.translate(cw / 2, pad + 4); x.rotate(-0.04); x.fillStyle = 'rgba(230,200,150,.8)'; x.fillRect(-62, -18, 124, 36); x.restore();
    let size = 64, lines = [];
    for (; size >= 26; size -= 4) {
      x.font = size + 'px ' + FONT; lines = wrapText(x, text, pw - 90);
      if (lines.length * size * 1.35 <= ph - 100) break;
    }
    x.fillStyle = '#5a4636'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const lh = size * 1.35, y0 = pad + ph / 2 + 6 - (lines.length - 1) * lh / 2;
    lines.forEach((l, i) => x.fillText(l, cw / 2, y0 + i * lh));
    const m = buildMeta(c, 'card'); m.defS = 0.43; return m;
  }
  function getMeta(it) {
    if (it.cat === 'card') {
      if (!cardMetas.has(it.text)) cardMetas.set(it.text, makeCardMeta(it.text));
      return cardMetas.get(it.text);
    }
    return metaCache.get(it.key);
  }

  /* ---------- 花瓶 / 包装布局 ---------- */
  function computeLayout(m, key) {
    const vh = m.py - m.top, vw = m.rx - m.lx;
    const isWrap = isWrapKey(key);
    const wcfg = isWrap ? (WRAP_CFG[key.split('/')[1]] || WRAP_DEFAULT) : null;
    const maxH = isWrap ? wcfg.maxH : VASE_MAX_H;
    const maxW = isWrap ? wcfg.maxW : VASE_MAX_W;
    const s = Math.min(maxH / vh, maxW / vw);
    const x0 = VASE_CX - m.px * s, y0 = VASE_BASE_Y - m.py * s;
    const leftX = x0 + m.lx * s, rightX = x0 + m.rx * s, width = vw * s, height = vh * s;
    if (isWrap) {
      const sideY = y0 + (m.top + wcfg.sideY * vh) * s;
      const dipY = y0 + (m.top + wcfg.dipY * vh) * s;
      const mouthX = (leftX + rightX) / 2;
      const mouthW = width * wcfg.mouthW;
      const frontYAt = (x) => {
        const t = Math.min(1, Math.abs(x - mouthX) / Math.max(1, width * 0.5));
        const ease = wcfg.curve === 'u' ? (t * t) : t;
        return dipY + (sideY - dipY) * ease;
      };
      return {
        isWrap: true, curve: wcfg.curve, s, x0, y0, leftX, rightX, width, height,
        rimImg: m.top + wcfg.dipY * vh, rimY: dipY, sideY, dipY, mouthX, mouthW, frontYAt,
        anchorY: y0 + (m.top + wcfg.anchor * vh) * s,
        neckY: y0 + (m.top + wcfg.neck * vh) * s
      };
    }
    const rimImg = m.top + m.rim * vh;
    const rimY = y0 + rimImg * s;
    return {
      isWrap: false, s, x0, y0, leftX, rightX, width, height,
      rimImg, rimY, sideY: rimY, dipY: rimY,
      mouthX: x0 + m.mouthCx * s, mouthW: m.mouthW * s,
      frontYAt: () => rimY,
      anchorY: y0 + (m.top + 0.17 * vh) * s,
      neckY: y0 + (m.top + 0.22 * vh) * s
    };
  }
  async function setVase(key, silent) {
    const m = await getAssetMeta(key);
    m.rim = RIM[key.split('/')[1]] || 0.05;
    const old = layout;
    vaseKey = key; vaseMeta = m; layout = computeLayout(m, key);
    if (old) items.forEach((it) => {
      if (it.cat === 'flower' || it.cat === 'green') { it.x += layout.mouthX - old.mouthX; it.y += layout.anchorY - old.anchorY; clampPos(it); }
    });
    if (!silent) { commit(); renderTray(); }
    requestRender();
  }
  let bgReq = 0;
  async function rebuildBg() {
    bgKey = window.Scenes.normalizeKey(bgKey);
    const req = ++bgReq;
    const c = bgCanvas.getContext('2d');
    c.setTransform(S, 0, 0, S, 0, 0); c.clearRect(0, 0, W, H);
    window.Scenes.drawSync(c, bgKey, null);
    try {
      const im = await window.Scenes.loadBg(bgKey);
      if (req !== bgReq) return;
      c.setTransform(S, 0, 0, S, 0, 0); c.clearRect(0, 0, W, H);
      window.Scenes.drawSync(c, bgKey, im);
      requestRender();
    } catch (e) { console.warn(e); }
  }
  function getLitVase(m, cfg) {
    const tag = vaseKey + '|' + bgKey;
    if (vaseLitTag === tag && vaseLitCanvas.width === m.w && vaseLitCanvas.height === m.h) return vaseLitCanvas;
    vaseLitTag = tag;
    vaseLitCanvas.width = m.w; vaseLitCanvas.height = m.h;
    const vx = vaseLitCanvas.getContext('2d');
    vx.clearRect(0, 0, m.w, m.h);
    vx.save();
    if ('filter' in vx && cfg.roomBri !== 1) vx.filter = 'brightness(' + cfg.roomBri + ')';
    vx.drawImage(m.canvas, 0, 0);
    vx.restore();
    // 顺应左上窗光的柔和圆柱明暗（左微亮、右微暗，贴合房间光照）
    vx.save();
    vx.globalCompositeOperation = 'source-atop';
    const g = vx.createLinearGradient(m.lx, 0, m.rx, 0);
    g.addColorStop(0, 'rgba(255,248,236,' + (cfg.vaseShade * 0.45) + ')');
    g.addColorStop(0.42, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(20,14,8,' + cfg.vaseShade + ')');
    vx.fillStyle = g;
    vx.fillRect(0, 0, m.w, m.h);
    vx.restore();
    return vaseLitCanvas;
  }

  /* ---------- 绘制 ---------- */
  const isDeco = (it) => it.cat === 'deco' || it.cat === 'card';
  function drawItem(c, it) {
    const m = getMeta(it); if (!m) return;
    c.save(); c.translate(it.x, it.y); c.rotate(it.rot); c.scale(it.s * it.flip, it.s);
    c.drawImage(m.canvas, -m.px, -m.py); c.restore();
  }
  function boxOf(it, m) {
    const s = it.s, x0 = -m.px * s, x1 = (m.w - m.px) * s, y0 = -m.py * s, y1 = (m.h - m.py) * s;
    return { x0, x1, y0, y1, hx: (x0 + x1) / 2, hy: y0 - 50 };
  }
  function drawSelection(c, it) {
    const m = getMeta(it), b = boxOf(it, m);
    c.save(); c.translate(it.x, it.y); c.rotate(it.rot); c.scale(it.flip, 1);
    c.lineWidth = 3; c.setLineDash([12, 9]); c.strokeStyle = 'rgba(255,255,255,.95)';
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 5;
    c.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
    c.setLineDash([]); c.beginPath(); c.moveTo(b.hx, b.y0); c.lineTo(b.hx, b.hy); c.stroke();
    c.beginPath(); c.arc(b.hx, b.hy, 30, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
    c.shadowBlur = 0; c.lineWidth = 4; c.strokeStyle = '#c98b78'; c.stroke();
    c.scale(it.flip, 1); c.fillStyle = '#b87562'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('↻', it.flip * b.hx, b.hy + 1);
    c.scale(it.flip, 1);
    c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#c98b78'; c.stroke();
    c.restore();
  }
  function renderScene(c, ui) {
    const cfg = window.Scenes.getConfig(bgKey);
    const sc = (c.getTransform && c.getTransform().a) || S;
    const scRatio = sc / S;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(bgCanvas, 0, 0, W * S, H * S, 0, 0, W, H);
    if (!vaseMeta) return;
    const L = layout, m = vaseMeta;
    const litVase = getLitVase(m, cfg);
    const stems = items.filter((i) => !isDeco(i));
    const decos = items.filter(isDeco);

    // 1. 离屏绘制花束层：按前后景深微调明暗 + 层间柔和投影 + 入瓶口渐变暗影
    bqCtx.setTransform(S, 0, 0, S, 0, 0);
    bqCtx.clearRect(0, 0, W, H);
    bqCtx.imageSmoothingEnabled = true; bqCtx.imageSmoothingQuality = 'high';
    const nStems = stems.length;
    stems.forEach((it, idx) => {
      const im = getMeta(it); if (!im) return;
      const depth = nStems > 1 ? idx / (nStems - 1) : 1;
      const bri = (cfg.roomBri * (0.85 + 0.15 * depth)).toFixed(3);
      const sat = (0.93 + 0.07 * depth).toFixed(3);
      bqCtx.save();
      if ('filter' in bqCtx) bqCtx.filter = 'brightness(' + bri + ') saturate(' + sat + ')';
      bqCtx.shadowColor = 'rgba(32, 18, 8, 0.22)';
      bqCtx.shadowBlur = 14 * S;
      bqCtx.shadowOffsetX = 6 * S;
      bqCtx.shadowOffsetY = 9 * S;
      bqCtx.translate(it.x, it.y); bqCtx.rotate(it.rot); bqCtx.scale(it.s * it.flip, it.s);
      bqCtx.drawImage(im.canvas, -im.px, -im.py);
      bqCtx.restore();
    });
    // 裁切花枝：花瓶沿瓶口水平裁切；纸包装沿 V/U 形前折纸口袋裁切（防细腰穿帮），并叠加进深暗影
    bqCtx.save();
    bqCtx.globalCompositeOperation = 'destination-in';
    bqCtx.fillStyle = '#000';
    bqCtx.beginPath();
    if (L.isWrap) {
      // 上方完全放开，下方顺着前折纸 V/U 曲线微往下探 18px（被前片包装纸稳稳盖住，绝不穿出腰部）
      const pad = 18;
      bqCtx.moveTo(0, 0); bqCtx.lineTo(W, 0);
      bqCtx.lineTo(W, L.sideY + pad);
      bqCtx.lineTo(L.rightX, L.sideY + pad);
      if (L.curve === 'u') {
        bqCtx.quadraticCurveTo(L.mouthX, L.dipY + pad + (L.dipY - L.sideY) * 0.75, L.leftX, L.sideY + pad);
      } else {
        bqCtx.lineTo(L.mouthX, L.dipY + pad);
        bqCtx.lineTo(L.leftX, L.sideY + pad);
      }
      bqCtx.lineTo(0, L.sideY + pad);
      bqCtx.closePath();
      bqCtx.fill();
    } else {
      bqCtx.fillRect(0, 0, W, L.rimY);
    }
    bqCtx.globalCompositeOperation = 'source-atop';
    const aoH = L.isWrap ? 95 : 78;
    const aoTop = (L.isWrap ? L.sideY : L.rimY) - aoH * 0.55;
    const aoBot = L.rimY + (L.isWrap ? 14 : 0);
    const aoG = bqCtx.createLinearGradient(0, aoTop, 0, aoBot);
    aoG.addColorStop(0, 'rgba(18, 12, 6, 0)');
    aoG.addColorStop(0.55, 'rgba(18, 12, 6, 0.14)');
    aoG.addColorStop(1, 'rgba(14, 9, 4, 0.44)');
    bqCtx.fillStyle = aoG;
    bqCtx.fillRect(0, aoTop, W, aoBot - aoTop + 6);
    bqCtx.restore();

    // 2. 生成“整束花 + 花瓶”的统一剪影，投射到墙面（上方）与桌面（下方）
    shCtx.setTransform(SH_S, 0, 0, SH_S, 0, 0);
    shCtx.clearRect(0, 0, W, H);
    shCtx.globalCompositeOperation = 'source-over';
    shCtx.drawImage(bouquetCanvas, 0, 0, W * S, H * S, 0, 0, W, H);
    shCtx.drawImage(m.canvas, 0, 0, m.w, m.h, L.x0, L.y0, m.w * L.s, m.h * L.s);
    shCtx.globalCompositeOperation = 'source-in';
    shCtx.fillStyle = cfg.shadowColor;
    shCtx.fillRect(0, 0, W, H);

    // 2a. 墙面柔和斜向投影（严格裁切在桌面地平线之上）
    c.save();
    c.beginPath(); c.rect(0, 0, W, cfg.tableY); c.clip();
    c.globalAlpha = cfg.wallShadowAlpha;
    if ('filter' in c) c.filter = 'blur(' + (26 * scRatio).toFixed(1) + 'px)';
    c.drawImage(shadowCanvas, 0, 0, W * SH_S, H * SH_S, cfg.wallOffset[0], cfg.wallOffset[1], W, H);
    c.restore();

    // 2b. 桌面斜向拉伸投影（锚定瓶底，随左上窗光往右后方铺开，严格裁切在桌面上）
    c.save();
    c.beginPath(); c.rect(0, cfg.tableY, W, H - cfg.tableY); c.clip();
    c.globalAlpha = cfg.tableShadowAlpha;
    if ('filter' in c) c.filter = 'blur(' + (12 * scRatio).toFixed(1) + 'px)';
    c.translate(0, VASE_BASE_Y - 2);
    c.transform(1, 0, -cfg.tableSkew * 0.72, 0.16, 0, 0);
    c.translate(0, -(VASE_BASE_Y - 2));
    c.drawImage(shadowCanvas, 0, 0, W * SH_S, H * SH_S, 0, 0, W, H);
    c.restore();

    // 2c. 瓶底紧贴桌面的环境遮蔽（Contact AO）阴影，让花瓶真正“坐稳”在桌上
    c.save();
    c.translate(VASE_CX + 6, VASE_BASE_Y - 2); c.scale(1, 0.16);
    const rOuter = L.width * 0.62, gOuter = c.createRadialGradient(0, 0, rOuter * 0.08, 0, 0, rOuter);
    gOuter.addColorStop(0, 'rgba(20, 12, 6, ' + cfg.contactAlpha + ')');
    gOuter.addColorStop(0.55, 'rgba(20, 12, 6, ' + (cfg.contactAlpha * 0.42) + ')');
    gOuter.addColorStop(1, 'rgba(20, 12, 6, 0)');
    c.fillStyle = gOuter; c.beginPath(); c.arc(0, 0, rOuter, 0, Math.PI * 2); c.fill();
    c.restore();

    // 3. 合成：器皿/包装后层 → 离屏花束层 → 器皿/包装前层遮挡花茎
    c.drawImage(litVase, 0, 0, m.w, m.h, L.x0, L.y0, m.w * L.s, m.h * L.s);
    c.drawImage(bouquetCanvas, 0, 0, W * S, H * S, 0, 0, W, H);
    if (L.isWrap) {
      // 纸包装前片：沿 V/U 形折纸线裁出前胸包裹部分盖在花茎前（并带极柔边缘防硬切）
      c.save();
      c.beginPath();
      c.moveTo(L.leftX - 10, L.sideY);
      if (L.curve === 'u') {
        c.quadraticCurveTo(L.mouthX, L.dipY + (L.dipY - L.sideY) * 0.75, L.rightX + 10, L.sideY);
      } else {
        c.lineTo(L.mouthX, L.dipY);
        c.lineTo(L.rightX + 10, L.sideY);
      }
      c.lineTo(L.rightX + 10, H);
      c.lineTo(L.leftX - 10, H);
      c.closePath();
      c.clip();
      c.drawImage(litVase, 0, 0, m.w, m.h, L.x0, L.y0, m.w * L.s, m.h * L.s);
      c.restore();
    } else {
      const ry = Math.floor(L.rimImg);
      c.drawImage(litVase, 0, ry, m.w, m.h - ry, L.x0, L.y0 + ry * L.s, m.w * L.s, (m.h - ry) * L.s);
    }

    // 4. 点缀（丝带蝴蝶结带瓶身贴合阴影，小卡片保持自身阴影）
    decos.forEach((it) => {
      const im = getMeta(it); if (!im) return;
      c.save();
      if (it.cat === 'deco') {
        if ('filter' in c && cfg.roomBri !== 1) c.filter = 'brightness(' + cfg.roomBri + ')';
        c.shadowColor = 'rgba(28, 16, 8, 0.30)';
        c.shadowBlur = 12 * sc;
        c.shadowOffsetX = 4 * sc;
        c.shadowOffsetY = 7 * sc;
      }
      c.translate(it.x, it.y); c.rotate(it.rot); c.scale(it.s * it.flip, it.s);
      c.drawImage(im.canvas, -im.px, -im.py);
      c.restore();
    });

    // 5. 全局统一环境光融合 + 色温调和 + 极细摄影颗粒 + 柔和暗角（消除不同素材拼贴感）
    c.save();
    c.globalCompositeOperation = 'screen';
    const sunG = c.createRadialGradient(W * 0.10, H * 0.08, 20, W * 0.14, H * 0.14, W * 1.15);
    sunG.addColorStop(0, cfg.sunGlow); sunG.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = sunG; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'soft-light';
    c.fillStyle = cfg.ambientTint; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'overlay';
    c.globalAlpha = 0.032;
    c.fillStyle = c.createPattern(grainCanvas, 'repeat');
    c.fillRect(0, 0, W, H);
    c.restore();

    c.save();
    const vigG = c.createRadialGradient(W * 0.5, H * 0.46, H * 0.28, W * 0.5, H * 0.5, H * 0.82);
    vigG.addColorStop(0, 'rgba(0,0,0,0)');
    vigG.addColorStop(1, 'rgba(18,12,8,' + cfg.vignette + ')');
    c.fillStyle = vigG; c.fillRect(0, 0, W, H);
    c.restore();

    if (ui) { const s = getSel(); if (s) drawSelection(c, s); }
  }
  let raf = 0;
  function requestRender() {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0; ctx.setTransform(S, 0, 0, S, 0, 0); ctx.clearRect(0, 0, W, H); renderScene(ctx, true);
    });
  }

  /* ---------- 选中 / 命中 ---------- */
  const getSel = () => items.find((i) => i.id === selId) || null;
  function hitItem(it, p) {
    const m = getMeta(it); if (!m) return false;
    if (!isDeco(it) && p.y > layout.frontYAt(p.x)) return false;      // 瓶口/前折纸以下的花枝看不见，不可选
    const dx = p.x - it.x, dy = p.y - it.y, c = Math.cos(it.rot), sn = Math.sin(it.rot);
    const lx = (dx * c + dy * sn) * it.flip, ly = -dx * sn + dy * c;
    const ix = Math.round(lx / it.s + m.px), iy = Math.round(ly / it.s + m.py);
    if (ix < -10 || iy < -10 || ix > m.w + 10 || iy > m.h + 10) return false;
    if (!m.alpha) return ix >= 0 && iy >= 0 && ix < m.w && iy < m.h;
    const r = Math.max(2, Math.round(8 / it.s)), st = Math.max(1, Math.floor(r / 2));
    for (let y = iy - r; y <= iy + r; y += st) for (let x = ix - r; x <= ix + r; x += st)
      if (x >= 0 && y >= 0 && x < m.w && y < m.h && m.alpha[y * m.w + x] > 40) return true;
    return false;
  }
  function hitTest(p) {
    const order = items.filter((i) => !isDeco(i)).concat(items.filter(isDeco));
    for (let k = order.length - 1; k >= 0; k--) if (hitItem(order[k], p)) return order[k];
    return null;
  }
  function handlePos(it) {
    const b = boxOf(it, getMeta(it)), c = Math.cos(it.rot), s = Math.sin(it.rot), lx = it.flip * b.hx;
    return { x: it.x + lx * c - b.hy * s, y: it.y + lx * s + b.hy * c, a0: Math.atan2(lx, -b.hy) };
  }
  // 鼠标是否停在白色虚线框的边缘上（用于拖拽缩放）
  function hitBorder(it, p) {
    const r = canvas.getBoundingClientRect(), t = 14 / (r.width / W);
    const m = getMeta(it), b = boxOf(it, m);
    const dx = p.x - it.x, dy = p.y - it.y, c = Math.cos(it.rot), sn = Math.sin(it.rot);
    const lx = (dx * c + dy * sn) * it.flip, ly = -dx * sn + dy * c;
    const outer = lx >= b.x0 - t && lx <= b.x1 + t && ly >= b.y0 - t && ly <= b.y1 + t;
    const inner = lx > b.x0 + t && lx < b.x1 - t && ly > b.y0 + t && ly < b.y1 - t;
    return outer && !inner;
  }
  function clampPos(it) {
    if (it.cat !== 'flower' && it.cat !== 'green') return;
    const L = layout;
    it.x = Math.min(L.mouthX + L.mouthW * 0.55, Math.max(L.mouthX - L.mouthW * 0.55, it.x));
    it.y = Math.min(VASE_BASE_Y - 30, Math.max(L.rimY + 8, it.y));
  }
  function select(id) { selId = id; syncSel(); requestRender(); }

  /* ---------- 指针交互 ---------- */
  const pts = new Map(); let drag = null;
  function toStage(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  }
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    const p = toStage(e); pts.set(e.pointerId, p);
    const sel = getSel();
    if (pts.size === 2 && sel) {
      const [a, b] = [...pts.values()];
      drag = { mode: 'pinch', d0: Math.hypot(b.x - a.x, b.y - a.y) || 1, a0: Math.atan2(b.y - a.y, b.x - a.x), s0: sel.s, r0: sel.rot, changed: false };
      return;
    }
    if (pts.size > 1) return;
    if (sel) { const h = handlePos(sel); if (Math.hypot(p.x - h.x, p.y - h.y) < 62) { drag = { mode: 'rotate', changed: false }; return; } }
    if (sel && hitBorder(sel, p)) { drag = { mode: 'resize', d0: Math.max(60, Math.hypot(p.x - sel.x, p.y - sel.y)), s0: sel.s, changed: false }; return; }
    const hit = hitTest(p);
    if (hit) { select(hit.id); drag = { mode: 'move', dx: hit.x - p.x, dy: hit.y - p.y, changed: false }; }
    else { select(null); drag = null; }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = toStage(e);
    if (!pts.has(e.pointerId)) { const s0 = getSel(); canvas.style.cursor = s0 && hitBorder(s0, p) ? 'nwse-resize' : (hitTest(p) ? 'grab' : 'default'); return; }
    pts.set(e.pointerId, p);
    const it = getSel(); if (!it || !drag) return;
    if (drag.mode === 'pinch' && pts.size >= 2) {
      const [a, b] = [...pts.values()], m = getMeta(it);
      it.s = Math.min(m.defS * 3, Math.max(m.defS * 0.3, drag.s0 * Math.hypot(b.x - a.x, b.y - a.y) / drag.d0));
      it.rot = drag.r0 + (Math.atan2(b.y - a.y, b.x - a.x) - drag.a0);
    } else if (pts.size === 1 && drag.mode === 'move') {
      it.x = p.x + drag.dx; it.y = p.y + drag.dy; clampPos(it);
    } else if (pts.size === 1 && drag.mode === 'rotate') {
      it.rot = Math.atan2(p.x - it.x, -(p.y - it.y)) - handlePos(it).a0;
    } else if (pts.size === 1 && drag.mode === 'resize') {
      const m = getMeta(it);
      it.s = clamp(drag.s0 * Math.hypot(p.x - it.x, p.y - it.y) / drag.d0, m.defS * 0.3, m.defS * 3);
    } else return;
    drag.changed = true; syncSel(true); requestRender();
  });
  function endPtr(e) {
    pts.delete(e.pointerId);
    if (drag && drag.mode === 'pinch') { if (drag.changed) commit(); drag = null; return; }
    if (pts.size === 0 && drag) { if (drag.changed) commit(); drag = null; }
  }
  canvas.addEventListener('pointerup', endPtr);
  canvas.addEventListener('pointercancel', endPtr);
  let wheelT = 0;
  canvas.addEventListener('wheel', (e) => {
    const it = getSel(); if (!it) return; e.preventDefault();
    const m = getMeta(it); it.s = Math.min(m.defS * 3, Math.max(m.defS * 0.3, it.s * Math.exp(-e.deltaY * 0.0012)));
    syncSel(true); requestRender(); clearTimeout(wheelT); wheelT = setTimeout(commit, 400);
  }, { passive: false });

  /* ---------- 添加 / 编辑 ---------- */
  function newItem(cat, key, x, y, rot, s, extra) { return Object.assign({ id: ++uid, cat, key, x, y, rot, s, flip: 1 }, extra); }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  async function addAsset(key, drop) {
    const m = await getAssetMeta(key), L = layout;
    let it;
    if (m.kind === 'flower' || m.kind === 'green') {
      const off = Math.random() * 2 - 1;
      it = newItem(m.kind, key, L.mouthX + off * L.mouthW * 0.28, L.anchorY + Math.random() * 14,
        off * 0.55 + (Math.random() - 0.5) * 0.25, m.defS * (0.92 + Math.random() * 0.16));
      if (drop) {   // 拖拽放下：茎插在瓶口，花头朝向放下的位置
        const px = clamp(drop.x, L.mouthX - L.mouthW * 0.5, L.mouthX + L.mouthW * 0.5), py = L.anchorY;
        const dx = drop.x - px, dy = drop.y - py;
        it.x = px; it.y = py;
        if (dy < -80) {
          it.rot = clamp(Math.atan2(dx, -dy), -1.15, 1.15);
          it.s = clamp(Math.hypot(dx, dy) / (0.85 * (m.py - m.top)), m.defS * 0.5, m.defS * 1.5);
        } else { it.rot = clamp(dx / 200, -1, 1) * 0.6; it.s = m.defS; }
      }
      if (m.kind === 'green') {
        const idx = items.findIndex((i) => i.cat === 'flower');
        if (idx < 0) items.push(it); else items.splice(idx, 0, it);
      } else items.push(it);
    } else {   // 蝴蝶结
      const s = Math.max(120, L.width * 0.62) / m.w;
      it = newItem('deco', key, drop ? drop.x : VASE_CX, drop ? drop.y : L.neckY, 0, s); items.push(it);
    }
    $('emptyTip').classList.add('hidden');
    select(it.id); commit();
  }
  function addCard(drop) {
    const text = '送给你';
    const it = newItem('card', 'card', drop ? drop.x : 640, drop ? drop.y : 1108, -0.08, 0.43, { text });
    items.push(it); $('emptyTip').classList.add('hidden'); select(it.id); commit();
  }
  function delSel() {
    const it = getSel(); if (!it) return;
    items = items.filter((i) => i !== it); selId = null; syncSel(); requestRender(); commit();
  }
  function moveLayer(it, dir) {
    const g = isDeco(it); let i = items.indexOf(it), j = i + dir;
    while (j >= 0 && j < items.length && isDeco(items[j]) !== g) j += dir;
    if (j < 0 || j >= items.length) return;
    [items[i], items[j]] = [items[j], items[i]]; requestRender(); commit();
  }

  /* ---------- 选中工具条 ---------- */
  const rotRange = $('rotRange'), sizeRange = $('sizeRange'), cardText = $('cardText');
  function syncSel(fromDrag) {
    const it = getSel();
    $('selHint').classList.toggle('hidden', !!it); $('selCtrls').classList.toggle('hidden', !it);
    if (!it) return;
    const m = getMeta(it);
    let deg = it.rot * 180 / Math.PI; deg = ((deg + 180) % 360 + 360) % 360 - 180;
    rotRange.value = Math.round(deg); sizeRange.value = Math.round(it.s / m.defS * 100);
    cardText.classList.toggle('hidden', it.cat !== 'card');
    if (it.cat === 'card' && !fromDrag && document.activeElement !== cardText) cardText.value = it.text;
  }
  rotRange.addEventListener('input', () => { const it = getSel(); if (!it) return; it.rot = rotRange.value * Math.PI / 180; requestRender(); });
  sizeRange.addEventListener('input', () => { const it = getSel(); if (!it) return; it.s = getMeta(it).defS * sizeRange.value / 100; requestRender(); });
  [rotRange, sizeRange].forEach((r) => r.addEventListener('change', commit));
  cardText.addEventListener('input', () => { const it = getSel(); if (!it) return; it.text = cardText.value || ' '; requestRender(); });
  cardText.addEventListener('change', commit);
  $('bBack').onclick = () => { const it = getSel(); if (it) moveLayer(it, -1); };
  $('bFwd').onclick = () => { const it = getSel(); if (it) moveLayer(it, 1); };
  $('bFlip').onclick = () => { const it = getSel(); if (it) { it.flip *= -1; requestRender(); commit(); } };
  $('bDup').onclick = () => {
    const it = getSel(); if (!it) return;
    const c = Object.assign({}, it, { id: ++uid, x: it.x + 36, y: it.y + (isDeco(it) ? 30 : 0) }); clampPos(c);
    items.splice(items.indexOf(it) + 1, 0, c); select(c.id); commit();
  };
  $('bDel').onclick = delSel;
  window.addEventListener('keydown', (e) => {
    if (/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
    if (e.key === 'Delete' || e.key === 'Backspace') delSel();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
  });

  /* ---------- 撤销 ---------- */
  const snap = () => JSON.stringify({ vase: vaseKey, bg: bgKey, items });
  function commit() {
    const s = snap(); if (hist[hist.length - 1] !== s) { hist.push(s); if (hist.length > 60) hist.shift(); dirty = true; saveDraft(); }
    $('btnUndo').disabled = hist.length < 2;
    $('emptyTip').classList.toggle('hidden', items.length > 0);
  }
  function undo() {
    if (hist.length < 2) return; hist.pop();
    const st = JSON.parse(hist[hist.length - 1]);
    items = st.items; uid = Math.max(uid, ...items.map((i) => i.id), 0);
    if (st.bg !== bgKey) { bgKey = st.bg; rebuildBg(); }
    if (st.vase !== vaseKey) { vaseKey = st.vase; vaseMeta = metaCache.get(vaseKey); layout = computeLayout(vaseMeta, vaseKey); }
    if (!items.some((i) => i.id === selId)) selId = null;
    syncSel(); renderTray(); requestRender(); commit();
    // commit 会重复 push 相同快照，所以被忽略；这里只刷新按钮/提示
  }
  $('btnUndo').onclick = undo;
  const confirmModal = $('confirmModal');
  let cfAction = null;
  function askConfirm(text, yes, fn) { $('cfText').textContent = text; $('cfYes').textContent = yes; cfAction = fn; confirmModal.classList.remove('hidden'); }
  $('btnClear').onclick = () => {
    if (items.length) askConfirm('确定清空所有花材和点缀吗？', '清空', () => { items = []; selId = null; syncSel(); requestRender(); commit(); });
  };
  $('cfNo').onclick = () => confirmModal.classList.add('hidden');
  confirmModal.addEventListener('click', (e) => { if (e.target === confirmModal) confirmModal.classList.add('hidden'); });
  $('cfYes').onclick = () => { confirmModal.classList.add('hidden'); const f = cfAction; cfAction = null; if (f) f(); };

  /* ---------- 底部素材栏 ---------- */
  function makeBtn(label, on, onclick) {
    const b = document.createElement('button'); b.className = 'it' + (on ? ' on' : ''); b.type = 'button';
    const sp = document.createElement('span'); sp.textContent = label; b.append(sp); b.onclick = onclick; return b;
  }
  /* 从素材栏拖到画布 */
  let ghost = null, suppressClick = false;
  const overCanvas = (ev) => { const r = canvas.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; };
  function attachDrag(btn, onDrop) {
    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const sx = e.clientX, sy = e.clientY, touch = e.pointerType === 'touch'; let dragging = false;
      const move = (ev) => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!dragging) {
          if (touch ? !(dy < -12 && Math.abs(dy) > Math.abs(dx)) : Math.hypot(dx, dy) < 6) return;
          dragging = true; ghost = document.createElement('img'); ghost.className = 'drag-ghost';
          const el = btn.querySelector('img,canvas'); ghost.src = el.tagName === 'CANVAS' ? el.toDataURL() : el.src;
          document.body.append(ghost);
        }
        ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
        canvas.classList.toggle('drop', overCanvas(ev)); ev.preventDefault();
      };
      const up = (ev) => {
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        if (!dragging) return;
        suppressClick = true; setTimeout(() => { suppressClick = false; }, 0);
        ghost.remove(); ghost = null; canvas.classList.remove('drop');
        if (ev.type === 'pointerup' && overCanvas(ev)) onDrop(toStage(ev));
      };
      window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
    btn.addEventListener('click', (e) => { if (suppressClick) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }
  function renderTray() {
    tray.innerHTML = '';
    document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    if (tab === 'bg') {
      BGS.forEach(([k, l]) => {
        const b = makeBtn(l, k === bgKey, () => { bgKey = k; rebuildBg(); requestRender(); renderTray(); commit(); });
        const im = new Image(); im.alt = l; im.src = window.Scenes.bgSrc(k);
        b.prepend(im); b.classList.add('bgsw'); tray.append(b);
      });
    } else if (tab === 'deco') {
      BOWS.forEach(([k, l]) => {
        const b = makeBtn('丝带·' + l, false, () => addAsset('bow:' + k)); tray.append(b);
        attachDrag(b, (pt) => addAsset('bow:' + k, pt));
        getAssetMeta('bow:' + k).then((m) => {
          const c = document.createElement('canvas'); c.width = 120; c.height = Math.round(120 * m.h / m.w);
          c.getContext('2d').drawImage(m.canvas, 0, 0, c.width, c.height); b.prepend(c);
        });
      });
      const cb = makeBtn('小卡片', false, () => addCard()); cb.classList.add('card-btn'); cb.prepend('📝'); tray.append(cb);
      cb.dataset.noghost = '1';
    } else {
      const cat = CATS[tab];
      cat.list.forEach(([f, l]) => {
        const key = cat.dir + '/' + f, isContainer = tab === 'vase' || tab === 'wrap';
        const b = makeBtn(l, isContainer && key === vaseKey, () => (isContainer ? setVase(key) : addAsset(key)));
        const im = new Image(); im.loading = 'lazy'; im.decoding = 'async'; im.alt = l; im.src = srcOf(key); b.prepend(im); tray.append(b);
        attachDrag(b, (pt) => (isContainer ? setVase(key) : addAsset(key, pt)));
      });
    }
    tray.scrollLeft = 0;
  }
  $('tabs').addEventListener('click', (e) => { const t = e.target.dataset.tab; if (t) { tab = t; renderTray(); } });

  /* ---------- 保存作品 ---------- */
  function makeExport(caption) {
    const mg = 56, bottom = 170, cw = W + mg * 2, ch = H + mg + bottom;
    const c = document.createElement('canvas'); c.width = cw * S; c.height = ch * S;
    const x = c.getContext('2d'); x.setTransform(S, 0, 0, S, 0, 0);
    x.fillStyle = '#fffdf8'; x.fillRect(0, 0, cw, ch);
    x.save(); x.translate(mg, mg); x.beginPath(); x.rect(0, 0, W, H); x.clip(); renderScene(x, false); x.restore();
    x.strokeStyle = 'rgba(120,90,60,.18)'; x.lineWidth = 2; x.strokeRect(mg, mg, W, H);
    const d = new Date(), ds = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#5b4a3f'; x.font = '56px ' + FONT; x.fillText(caption || '我的插花作品', cw / 2, mg + H + 76);
    x.fillStyle = '#b3a395'; x.font = '28px Georgia,serif'; x.fillText(ds + '  ·  插花小筑', cw / 2, mg + H + 132);
    return c;
  }
  let dlUrl = null, capTimer = 0;
  function refreshPreview() {
    const c = makeExport($('captionInput').value.trim());
    c.toBlob((blob) => {
      if (dlUrl) URL.revokeObjectURL(dlUrl);
      dlUrl = URL.createObjectURL(blob); $('preview').src = dlUrl; $('dlBtn').href = dlUrl;
    }, 'image/png');
  }
  $('btnSave').onclick = () => { select(null); refreshSaveBtns(); $('modal').classList.remove('hidden'); setTimeout(refreshPreview, 30); };
  $('captionInput').addEventListener('input', () => { clearTimeout(capTimer); capTimer = setTimeout(refreshPreview, 250); });
  $('closeModal').onclick = () => $('modal').classList.add('hidden');
  $('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') $('modal').classList.add('hidden'); });

  /* ---------- 作品集（localStorage）+ 自动草稿 + 内置范例作品 ---------- */
  const WKEY = 'flower-works-v1', DKEY = 'flower-draft-v1', PKEY = 'flower-presets-v1', DEFAULT_VASE = 'vases/celadon_vase_hq';
  const PRESET_SPECS = [
    {
      id: 'preset_afternoon_rose',
      name: '午后玫瑰与雏菊',
      vase: 'vases/celadon_vase_hq',
      bg: 'cream',
      stems: [
        ['greens/eucalyptus_hq', -26, 2, -0.50, 1.04, 1],
        ['greens/eucalyptus_hq', 28, 4, 0.52, 1.02, -1],
        ['greens/maidenhair_fern', -16, 10, -0.28, 1.00, 1],
        ['greens/maidenhair_fern', 18, 10, 0.30, 0.98, -1],
        ['flowers/babys_breath', -20, 4, -0.35, 1.02, 1],
        ['flowers/babys_breath', 22, 6, 0.37, 1.00, -1],
        ['flowers/hydrangea_blue', 16, 18, 0.14, 0.96, 1],
        ['flowers/tulip_white', 2, -4, 0.03, 1.04, 1],
        ['flowers/rose_pink_hq', -18, 8, -0.18, 1.04, 1],
        ['flowers/rose_red_hq', 16, 14, 0.21, 1.02, 1],
        ['flowers/daisy_white', -28, 18, -0.40, 1.02, 1],
        ['flowers/daisy_white', 30, 20, 0.38, 0.98, -1]
      ],
      bow: ['bow:champagne', 0, 0, 0, 0.96]
    },
    {
      id: 'preset_sunflower_forest',
      name: '向日葵与森系暖阳',
      vase: 'vases/stoneware_oat',
      bg: 'green',
      stems: [
        ['greens/olive_branch', -34, 6, -0.54, 1.05, 1],
        ['greens/olive_branch', 34, 8, 0.52, 1.04, -1],
        ['greens/eucalyptus_hq', -16, 2, -0.22, 1.02, 1],
        ['greens/asparagus_fern', 24, 6, 0.36, 1.02, 1],
        ['flowers/babys_breath', -12, 8, -0.14, 0.96, 1],
        ['flowers/daffodil_yellow', 28, 12, 0.42, 0.96, 1],
        ['flowers/sunflower_hq', -14, -4, -0.12, 1.05, 1],
        ['flowers/sunflower_hq', 20, 18, 0.24, 0.92, -1],
        ['flowers/ranunculus_yellow', -26, 20, -0.34, 0.98, 1],
        ['flowers/daisy_white', 6, 24, 0.08, 1.02, 1]
      ],
      card: { x: 655, y: 1098, rot: -0.07, s: 0.41, text: '向阳而生\n万事胜意' }
    },
    {
      id: 'preset_parisian_spring',
      name: '法式春日粉白花束',
      vase: 'vases/cream_pitcher',
      bg: 'blush',
      stems: [
        ['greens/eucalyptus_hq', -24, 4, -0.48, 1.02, 1],
        ['greens/eucalyptus_hq', 24, 6, 0.46, 1.00, -1],
        ['greens/ivy', 28, 12, 0.56, 0.96, 1],
        ['flowers/babys_breath', -10, 0, -0.20, 1.02, 1],
        ['flowers/lily_white', -16, -2, -0.17, 1.02, 1],
        ['flowers/tulip_pink', 14, 0, 0.15, 1.06, 1],
        ['flowers/tulip_white', -26, 10, -0.35, 1.00, 1],
        ['flowers/peony_pink', -4, 18, -0.05, 1.02, 1],
        ['flowers/rose_pink_hq', 22, 18, 0.27, 0.98, 1],
        ['flowers/lily_of_valley', -28, 22, -0.44, 1.04, 1]
      ],
      bow: ['bow:blush', -8, 18, -0.03, 0.86],
      card: { x: 660, y: 1102, rot: -0.06, s: 0.41, text: '愿你每天\n都有花开好心情' }
    }
  ];
  let dirty = false, currentWorkId = null, draftT = 0, toastT = 0;
  const loadWorks = () => { try { return JSON.parse(localStorage.getItem(WKEY)) || []; } catch (e) { return []; } };
  function storeWorks(list) {
    try { localStorage.setItem(WKEY, JSON.stringify(list)); return true; }
    catch (e) { toast('存储空间不足，请先删除一些旧作品'); return false; }
  }
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), 1800);
  }
  function saveDraft() {
    clearTimeout(draftT);
    draftT = setTimeout(() => {
      try { localStorage.setItem(DKEY, JSON.stringify({ state: JSON.parse(snap()), workId: currentWorkId, name: $('captionInput').value })); } catch (e) { /* ignore */ }
    }, 300);
  }
  function updateWorkName() {
    const w = currentWorkId && loadWorks().find((x) => x.id === currentWorkId);
    $('workName').textContent = w ? '· 编辑中：' + w.name : '';
  }
  async function loadState(st) {
    const keys = [...new Set([st.vase, ...st.items.filter((i) => i.cat !== 'card').map((i) => i.key)])];
    await Promise.all(keys.map(getAssetMeta));
    vaseKey = st.vase; vaseMeta = metaCache.get(vaseKey); vaseMeta.rim = RIM[vaseKey.split('/')[1]] || 0.05;
    layout = computeLayout(vaseMeta, vaseKey); bgKey = window.Scenes.normalizeKey(st.bg); await rebuildBg();
    items = st.items; uid = Math.max(uid, 0, ...items.map((i) => i.id)); selId = null;
    hist.length = 0; commit(); syncSel(); renderTray(); requestRender();
  }
  async function restoreDraft() {
    try {
      const d = JSON.parse(localStorage.getItem(DKEY)); if (!d || !d.state) return;
      await loadState(d.state);
      currentWorkId = d.workId && loadWorks().some((w) => w.id === d.workId) ? d.workId : null;
      const saved = currentWorkId && loadWorks().find((w) => w.id === currentWorkId);
      dirty = saved ? JSON.stringify(saved.state) !== JSON.stringify(d.state) : items.length > 0;
      if (d.name) $('captionInput').value = d.name;
      updateWorkName();
    } catch (e) { console.warn('草稿恢复失败', e); }
  }
  function makeThumb() {
    const c = document.createElement('canvas'); c.width = 300; c.height = 400;
    const x = c.getContext('2d'); x.setTransform(300 / W, 0, 0, 400 / H, 0, 0); renderScene(x, false);
    return c.toDataURL('image/jpeg', 0.82);
  }
  async function renderThumbForState(st) {
    const prev = { vaseKey, vaseMeta, layout, bgKey, items, selId };
    try {
      const keys = [...new Set([st.vase, ...st.items.filter((i) => i.cat !== 'card').map((i) => i.key)])];
      await Promise.all(keys.map(getAssetMeta));
      const vm = metaCache.get(st.vase);
      vm.rim = RIM[st.vase.split('/')[1]] || 0.05;
      vaseKey = st.vase; vaseMeta = vm; layout = computeLayout(vm, st.vase);
      bgKey = window.Scenes.normalizeKey(st.bg); await rebuildBg();
      items = st.items; selId = null;
      return makeThumb();
    } finally {
      const bgChanged = bgKey !== prev.bgKey;
      vaseKey = prev.vaseKey; vaseMeta = prev.vaseMeta; layout = prev.layout;
      bgKey = prev.bgKey; items = prev.items; selId = prev.selId;
      if (bgChanged) await rebuildBg();
    }
  }
  function saveWork(asNew) {
    const name = $('captionInput').value.trim() || '未命名作品', works = loadWorks(), now = Date.now();
    const state = JSON.parse(snap()), thumb = makeThumb();
    let w = !asNew && currentWorkId && works.find((x) => x.id === currentWorkId);
    if (w) Object.assign(w, { name, state, thumb, updated: now });
    else { w = { id: 'w' + now.toString(36) + Math.random().toString(36).slice(2, 6), name, state, thumb, created: now, updated: now }; works.push(w); }
    if (!storeWorks(works)) return;
    currentWorkId = w.id; dirty = false; updateWorkName(); saveDraft(); refreshSaveBtns();
    toast(asNew ? '已另存为新作品' : '已存入作品集');
  }
  function refreshSaveBtns() {
    $('saveWork').textContent = currentWorkId ? '更新这件作品' : '存入作品集';
    $('saveAsNew').classList.toggle('hidden', !currentWorkId);
  }
  $('saveWork').onclick = () => saveWork(false);
  $('saveAsNew').onclick = () => saveWork(true);
  const guardDirty = (fn) => (dirty && items.length ? askConfirm('当前作品有改动还没存入作品集，继续会丢失这些改动。', '继续', fn) : fn());
  async function openWork(w, copy) {
    await loadState(JSON.parse(JSON.stringify(w.state)));
    currentWorkId = copy ? null : w.id; dirty = false;
    $('captionInput').value = copy ? w.name + ' 副本' : w.name;
    updateWorkName(); saveDraft(); $('galleryModal').classList.add('hidden');
    toast(copy ? '已复制，可在此基础上创作' : '已打开：' + w.name);
  }
  const fmtDate = (t) => { const d = new Date(t); return d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  function renderGallery() {
    const grid = $('gGrid'), works = loadWorks().sort((a, b) => b.updated - a.updated);
    grid.innerHTML = ''; $('gEmpty').classList.toggle('hidden', works.length > 0);
    works.forEach((w) => {
      const card = document.createElement('div'); card.className = 'g-card' + (w.id === currentWorkId ? ' cur' : '');
      const im = new Image(); im.src = w.thumb; im.alt = w.name; im.onclick = () => guardDirty(() => openWork(w, false));
      const nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = w.name;
      const dt = document.createElement('div'); dt.className = 'dt'; dt.textContent = fmtDate(w.updated);
      const gb = document.createElement('div'); gb.className = 'gb';
      const b1 = document.createElement('button'); b1.textContent = '继续编辑'; b1.onclick = im.onclick;
      const b2 = document.createElement('button'); b2.textContent = '做个副本'; b2.onclick = () => guardDirty(() => openWork(w, true));
      const b3 = document.createElement('button'); b3.textContent = '删除'; b3.className = 'del';
      b3.onclick = () => askConfirm('确定删除「' + w.name + '」吗？删除后无法恢复。', '删除', () => {
        storeWorks(loadWorks().filter((x) => x.id !== w.id));
        if (currentWorkId === w.id) { currentWorkId = null; updateWorkName(); saveDraft(); }
        renderGallery();
      });
      gb.append(b1, b2, b3); card.append(im, nm, dt, gb);
      if (w.id === currentWorkId) { const tg = document.createElement('span'); tg.className = 'tag'; tg.textContent = '编辑中'; card.append(tg); }
      grid.append(card);
    });
  }
  $('btnGallery').onclick = () => { renderGallery(); $('galleryModal').classList.remove('hidden'); };
  $('gClose').onclick = () => $('galleryModal').classList.add('hidden');
  $('galleryModal').addEventListener('click', (e) => { if (e.target.id === 'galleryModal') $('galleryModal').classList.add('hidden'); });
  $('gNew').onclick = () => guardDirty(async () => {
    await loadState({ vase: DEFAULT_VASE, bg: 'cream', items: [] });
    currentWorkId = null; dirty = false; $('captionInput').value = '我的插花作品'; updateWorkName(); saveDraft();
    $('galleryModal').classList.add('hidden');
  });
  $('gExport').onclick = () => {
    const works = loadWorks();
    if (!works.length) { toast('作品集里还没有作品可导出'); return; }
    const payload = {
      app: 'flower-diy',
      version: 1,
      exportedAt: new Date().toISOString(),
      works: works.map((w) => ({ id: w.id, name: w.name, state: w.state, created: w.created, updated: w.updated }))
    };
    const d = new Date(), ds = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = '插花小筑作品集-' + ds + '.json';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('已导出 ' + works.length + ' 件作品');
  };
  $('gImport').onclick = () => $('gFile').click();
  $('gFile').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text());
      const arr = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.works) ? raw.works : null);
      if (!arr) throw new Error('格式无效');
      const valid = arr.filter((w) => w && w.state && typeof w.state.vase === 'string' && Array.isArray(w.state.items));
      if (!valid.length) throw new Error('没有找到有效作品');

      const existing = loadWorks();
      let addedCount = 0, skippedCount = 0;
      for (const src of valid) {
        const cleanState = {
          vase: src.state.vase,
          bg: window.Scenes.normalizeKey(src.state.bg),
          items: JSON.parse(JSON.stringify(src.state.items))
        };
        const name = String(src.name || '导入作品').slice(0, 32);
        const dup = existing.find((x) => x.id === src.id);
        if (dup && JSON.stringify(dup.state) === JSON.stringify(cleanState) && dup.name === name) {
          skippedCount++;
          continue;
        }
        const thumb = await renderThumbForState(cleanState);
        const now = Date.now();
        if (dup && dup.id.startsWith('preset_') && dup.created === dup.updated) {
          Object.assign(dup, { name, state: cleanState, thumb, updated: src.updated || now });
        } else {
          const id = dup || !src.id
            ? 'w' + now.toString(36) + Math.random().toString(36).slice(2, 6)
            : String(src.id);
          existing.push({ id, name, state: cleanState, thumb, created: src.created || now, updated: src.updated || now });
        }
        addedCount++;
      }
      if (!storeWorks(existing)) return;
      renderGallery();
      requestRender();
      toast(addedCount ? ('已导入 ' + addedCount + ' 件作品' + (skippedCount ? '（跳过 ' + skippedCount + ' 件重复）' : '')) : '作品已全部存在，无需重复导入');
    } catch (err) {
      console.warn('导入失败', err);
      toast('导入失败：请选择本页面导出的作品集 JSON 文件');
    }
  });

  async function seedPresetsIfNeeded() {
    try {
      if (localStorage.getItem(PKEY)) return;
      const existing = loadWorks();
      const now = Date.now();
      const added = [];
      for (let pi = 0; pi < PRESET_SPECS.length; pi++) {
        const spec = PRESET_SPECS[pi];
        if (existing.some((w) => w.id === spec.id)) continue;
        const keys = [spec.vase, ...spec.stems.map((s) => s[0])];
        if (spec.bow) keys.push(spec.bow[0]);
        await Promise.all([...new Set(keys)].map(getAssetMeta));
        const vm = metaCache.get(spec.vase);
        vm.rim = RIM[spec.vase.split('/')[1]] || 0.05;
        const L = computeLayout(vm, spec.vase);
        const built = [];
        let nid = 1;
        spec.stems.forEach(([key, dx, dy, rot, sm, flip]) => {
          const fm = metaCache.get(key);
          built.push({ id: nid++, cat: kindOf(key), key, x: L.mouthX + dx, y: L.anchorY + dy, rot, s: fm.defS * sm, flip });
        });
        if (spec.bow) {
          const [bkey, bdx, bdy, brot, bsm] = spec.bow;
          const bm = metaCache.get(bkey);
          const bs = (Math.max(120, L.width * 0.62) / bm.w) * bsm;
          built.push({ id: nid++, cat: 'deco', key: bkey, x: VASE_CX + bdx, y: L.neckY + bdy, rot: brot, s: bs, flip: 1 });
        }
        if (spec.card) {
          built.push({ id: nid++, cat: 'card', key: 'card', x: spec.card.x, y: spec.card.y, rot: spec.card.rot, s: spec.card.s, flip: 1, text: spec.card.text });
        }
        // 临时渲染生成真实缩略图
        vaseKey = spec.vase; vaseMeta = vm; layout = L;
        bgKey = spec.bg; await rebuildBg();
        items = built; selId = null;
        const thumb = makeThumb();
        const ts = now - (PRESET_SPECS.length - pi) * 60000;
        added.push({ id: spec.id, name: spec.name, state: { vase: spec.vase, bg: spec.bg, items: built }, thumb, created: ts, updated: ts });
      }
      if (added.length) storeWorks([...existing, ...added]);
      localStorage.setItem(PKEY, '1');
    } catch (e) { console.warn('内置范例初始化失败', e); }
  }

  /* ---------- 自适应尺寸 / 启动 ---------- */
  function fit() {
    const r = wrap.getBoundingClientRect(), aw = r.width - 20, ah = r.height - 8;
    const sc = Math.min(aw / W, ah / H); if (sc <= 0) return;
    canvas.style.width = W * sc + 'px'; canvas.style.height = H * sc + 'px';
  }
  new ResizeObserver(fit).observe(wrap); window.addEventListener('resize', fit);

  (async function init() {
    try {
      await seedPresetsIfNeeded();
      bgKey = 'cream'; items = []; selId = null;
      await rebuildBg();
      await setVase(DEFAULT_VASE, true);
      hist.length = 0; commit(); renderTray(); fit(); syncSel(); requestRender();
      dirty = false; await restoreDraft();
    } catch (err) {
      $('loading').textContent = '素材加载失败：' + err.message; console.error(err); return;
    }
    $('loading').classList.add('hidden');
    fit();
    window.__flower = { addAsset, setVase, setBg: async (k) => { bgKey = k; await rebuildBg(); requestRender(); }, items: () => items };   // 方便调试
  })();
})();
