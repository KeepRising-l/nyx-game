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

  /* ---------- 素材筛选：花材角色/色系、绿叶形态、花瓶材质 ---------- */
  const FLOWER_TAGS = {
    rose_red_hq: '主花 红粉', rose_pink_hq: '主花 红粉', sunflower_hq: '主花 黄橙', tulip_pink: '主花 红粉', tulip_white: '主花 白',
    lily_white: '主花 白', peony_pink: '主花 红粉', hydrangea_blue: '主花 蓝紫', carnation_pink: '配花 红粉', daisy_white: '配花 白',
    cosmos_pink: '配花 红粉', gerbera_orange: '主花 黄橙', dahlia_magenta: '主花 红粉', ranunculus_yellow: '主花 黄橙', poppy_orange: '配花 黄橙',
    anemone_white: '配花 白', lisianthus_purple: '配花 蓝紫', iris_blue: '线形 蓝紫', daffodil_yellow: '配花 黄橙', gladiolus_peach: '线形 黄橙',
    delphinium_blue: '线形 蓝紫', statice_purple: '配花 蓝紫', babys_breath: '配花 白', lily_of_valley: '配花 白', orchid_pink: '主花 红粉',
    anthurium_red: '主花 红粉', bird_of_paradise: '线形 黄橙', protea_king: '主花 红粉'
  };
  const GREEN_GROUP = {
    monstera: '大叶', fiddle_leaf: '大叶', aralia: '大叶', calathea: '大叶', caladium: '大叶', palm_frond: '大叶', pilea: '大叶',
    eucalyptus_hq: '枝叶', olive_branch: '枝叶', ivy: '枝叶', maple_green: '枝叶', oak_leaf: '枝叶', ginkgo: '枝叶',
    maidenhair_fern: '细叶', asparagus_fern: '细叶'
  };
  const vaseGroup = (f) => (/^(white|cream)_/.test(f) ? '白瓷' : /stoneware|black|dark|concrete|wood|rattan/.test(f) ? '陶·木·藤' : '彩釉');
  const FILTERS = {
    flower: ['全部', '主花', '配花', '线形', '红粉', '黄橙', '白', '蓝紫'],
    green: ['全部', '大叶', '枝叶', '细叶'],
    vase: ['全部', '白瓷', '彩釉', '陶·木·藤']
  };
  const filt = {};   // 每个分类当前选中的筛选标签
  function passFilter(t, f) {
    const v = filt[t];
    if (!v || v === '全部') return true;
    if (t === 'flower') return (FLOWER_TAGS[f] || '').split(' ').includes(v);
    if (t === 'green') return GREEN_GROUP[f] === v;
    if (t === 'vase') return vaseGroup(f) === v;
    return true;
  }
  /* 小卡片的 4 种样式 */
  const CARD_STYLES = [['cream', '奶油便签'], ['kraft', '牛皮吊牌'], ['wax', '火漆信笺'], ['forest', '墨绿金字']];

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
  /* 墙面/桌面投影：先在半分辨率画布上模糊再放大贴回，比整幅大画布做 blur 省得多 */
  const wallSh = document.createElement('canvas'); wallSh.width = W * SH_S; wallSh.height = H * SH_S;
  const tableSh = document.createElement('canvas'); tableSh.width = W * SH_S; tableSh.height = H * SH_S;
  const wallCtx = wallSh.getContext('2d'), tableCtx = tableSh.getContext('2d');
  const canFilter = 'filter' in wallCtx;

  /* ---------- 动效状态（只影响画面，不进存档、不进撤销） ---------- */
  const anims = new Map();          // 物件 id -> { t0, drop, pop, wob, lean }
  let fading = [];                  // 删除时“拔出 + 淡出”的残影
  let frameNow = 0, liveFrame = false, fastMode = false, breezePaused = false;

  /* ---------- 偏好：音效 / 微风（存 localStorage） ---------- */
  const PREFS_KEY = 'flower-prefs-v1';
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const prefs = Object.assign({ sound: true, breeze: !reduceMotion }, (() => {
    try { return JSON.parse(localStorage.getItem(PREFS_KEY)) || {}; } catch (e) { return {}; }
  })());
  const savePrefs = () => { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) { /* ignore */ } };

  /* ---------- 音效：Web Audio 实时合成，不需要任何音频文件 ---------- */
  const Sfx = (() => {
    let ac = null, master = null, noiseBuf = null;
    function getCtx() {
      if (!prefs.sound) return null;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      if (!ac) {
        ac = new AC(); master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.6), ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }
    // 单个音：频率 freq（可滑到 freqEnd），快速起音 + 指数衰减
    function tone(a, t, freq, dur, vol, type, freqEnd) {
      const o = a.createOscillator(), g = a.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
      if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
    }
    // 一小段滤波白噪声：纸张、叶子、剪刀都靠它
    function noise(a, t, dur, vol, ftype, freq, q) {
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = noiseBuf; f.type = ftype; f.frequency.value = freq; f.Q.value = q || 1;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.3); s.stop(t + dur + 0.03);
    }
    const P = {
      ceramic(a, t) { tone(a, t, 2350, 0.55, 0.14); tone(a, t, 3720, 0.32, 0.06); tone(a, t, 1175, 0.25, 0.05); noise(a, t, 0.03, 0.06, 'highpass', 5000); },
      paper(a, t) { for (let i = 0; i < 5; i++) noise(a, t + i * 0.035 + Math.random() * 0.02, 0.06 + Math.random() * 0.05, 0.11, 'bandpass', 2200 + Math.random() * 2600, 0.8); },
      insert(a, t) { noise(a, t, 0.12, 0.09, 'bandpass', 1400, 0.7); tone(a, t + 0.02, 260, 0.15, 0.11, 'sine', 120); },
      leaf(a, t) { noise(a, t, 0.16, 0.08, 'bandpass', 3200, 0.6); noise(a, t + 0.05, 0.12, 0.06, 'bandpass', 4300, 0.6); },
      pop(a, t) { tone(a, t, 520, 0.13, 0.11, 'triangle', 900); },
      card(a, t) { noise(a, t, 0.13, 0.09, 'bandpass', 1800, 0.9); tone(a, t + 0.03, 760, 0.08, 0.05, 'triangle'); },
      snip(a, t) { noise(a, t, 0.025, 0.2, 'highpass', 3500); tone(a, t, 3000, 0.04, 0.04, 'square'); noise(a, t + 0.07, 0.03, 0.16, 'highpass', 4200); },
      tick(a, t) { tone(a, t, 1400, 0.05, 0.05, 'triangle'); },
      swish(a, t) { noise(a, t, 0.28, 0.08, 'lowpass', 900, 0.7); },
      shutter(a, t) { noise(a, t, 0.04, 0.22, 'highpass', 2500); noise(a, t + 0.09, 0.06, 0.16, 'bandpass', 1800); tone(a, t + 0.09, 180, 0.05, 0.07, 'square'); }
    };
    return {
      play(name) {
        const a = getCtx(); if (!a || !P[name]) return;
        try { P[name](a, a.currentTime + 0.005); } catch (e) { /* 个别浏览器不支持时静默 */ }
      }
    };
  })();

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
  const CARD_LOOK = {
    cream: { paper: '#fcf7ec', ink: '#5a4636' },
    kraft: { paper: '#c9a47c', ink: '#4a3322' },
    wax: { paper: '#fffdf7', ink: '#6e2c2c' },
    forest: { paper: '#2f4b3d', ink: '#ecd9a6' }
  };
  function makeCardMeta(text, style) {
    const look = CARD_LOOK[style] || CARD_LOOK.cream;
    const cw = 620, ch = 440, pad = 40, pw = cw - pad * 2, ph = ch - pad * 2;
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const x = c.getContext('2d');
    const shape = () => {
      if (style === 'kraft') {   // 吊牌：左侧切角
        x.beginPath(); x.moveTo(pad + 70, pad); x.lineTo(pad + pw, pad); x.lineTo(pad + pw, pad + ph); x.lineTo(pad + 70, pad + ph);
        x.lineTo(pad, pad + ph - 80); x.lineTo(pad, pad + 80); x.closePath();
      } else roundRect(x, pad, pad, pw, ph, style === 'forest' ? 6 : 10);
    };
    x.save(); x.shadowColor = 'rgba(60,40,20,.32)'; x.shadowBlur = 22; x.shadowOffsetY = 8;
    x.fillStyle = look.paper; shape(); x.fill(); x.restore();
    let tx = cw / 2, maxW = pw - 90;
    if (style === 'kraft') {
      x.save(); shape(); x.clip(); x.globalAlpha = 0.1; x.strokeStyle = '#6b4a2c'; x.lineWidth = 1;   // 纸纤维细纹
      for (let i = 0; i < 60; i++) { const yy = pad + ((i * 53) % ph); x.beginPath(); x.moveTo(pad, yy); x.lineTo(pad + pw, yy + ((i * 17) % 9) - 4); x.stroke(); }
      x.restore();
      const hx = pad + 46, hy = pad + ph / 2;   // 穿绳孔 + 麻绳
      x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(hx, hy, 13, 0, Math.PI * 2); x.fill(); x.restore();
      x.strokeStyle = '#e9d6b8'; x.lineWidth = 5; x.beginPath(); x.arc(hx, hy, 16, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = '#8a6a48'; x.lineWidth = 4; x.lineCap = 'round';
      x.beginPath(); x.moveTo(hx, hy - 13); x.quadraticCurveTo(hx - 30, hy - 80, 8, pad + 4); x.stroke();
      tx = cw / 2 + 32; maxW = pw - 150;
    } else if (style === 'wax') {
      x.strokeStyle = 'rgba(150,50,50,.55)'; x.lineWidth = 2; roundRect(x, pad + 14, pad + 14, pw - 28, ph - 28, 4); x.stroke();
      x.lineWidth = 1; roundRect(x, pad + 22, pad + 22, pw - 44, ph - 44, 3); x.stroke();
      const sx = pad + pw - 74, sy = pad + ph - 66;   // 火漆印
      x.save(); x.shadowColor = 'rgba(80,10,10,.35)'; x.shadowBlur = 8; x.shadowOffsetY = 3;
      const g = x.createRadialGradient(sx - 10, sy - 12, 4, sx, sy, 44); g.addColorStop(0, '#c8484a'); g.addColorStop(1, '#7d1c22');
      x.fillStyle = g; x.beginPath();
      for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = 40 + (i % 2 ? 3 : -2); x.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); }
      x.closePath(); x.fill(); x.restore();
      x.strokeStyle = 'rgba(255,210,200,.35)'; x.lineWidth = 2; x.beginPath(); x.arc(sx, sy, 27, 0, Math.PI * 2); x.stroke();
      x.fillStyle = 'rgba(60,5,8,.55)'; x.font = '34px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('❀', sx, sy + 2);
      tx = cw / 2 - 20; maxW = pw - 170;
    } else if (style === 'forest') {
      x.strokeStyle = '#c9a55f'; x.lineWidth = 3; roundRect(x, pad + 14, pad + 14, pw - 28, ph - 28, 4); x.stroke();
      x.lineWidth = 1; roundRect(x, pad + 22, pad + 22, pw - 44, ph - 44, 3); x.stroke();
      x.fillStyle = '#c9a55f';
      [[pad + 14, pad + 14], [pad + pw - 14, pad + 14], [pad + 14, pad + ph - 14], [pad + pw - 14, pad + ph - 14]].forEach(([qx, qy]) => {
        x.save(); x.translate(qx, qy); x.rotate(Math.PI / 4); x.fillRect(-6, -6, 12, 12); x.restore();
      });
    } else {   // 奶油便签：内框 + 和纸胶带
      x.strokeStyle = 'rgba(190,160,120,.35)'; x.lineWidth = 2; roundRect(x, pad + 12, pad + 12, pw - 24, ph - 24, 6); x.stroke();
      x.save(); x.translate(cw / 2, pad + 4); x.rotate(-0.04); x.fillStyle = 'rgba(230,200,150,.8)'; x.fillRect(-62, -18, 124, 36); x.restore();
    }
    let size = 64, lines = [];
    for (; size >= 26; size -= 4) {
      x.font = size + 'px ' + FONT; lines = wrapText(x, text, maxW);
      if (lines.length * size * 1.35 <= ph - 100) break;
    }
    x.fillStyle = look.ink; x.textAlign = 'center'; x.textBaseline = 'middle';
    const lh = size * 1.35, y0 = pad + ph / 2 + 6 - (lines.length - 1) * lh / 2;
    lines.forEach((l, i) => x.fillText(l, tx, y0 + i * lh));
    const m = buildMeta(c, 'card'); m.defS = 0.43; return m;
  }
  /* 卡片图按“样式|文字”缓存，最多留 24 张（以前每打一个字就多一张大画布且永不释放） */
  function getMeta(it) {
    if (it.cat === 'card') {
      const k = (it.style || 'cream') + '|' + it.text;
      let m = cardMetas.get(k);
      if (m) { cardMetas.delete(k); cardMetas.set(k, m); return m; }
      m = makeCardMeta(it.text, it.style || 'cream'); cardMetas.set(k, m);
      if (cardMetas.size > 24) cardMetas.delete(cardMetas.keys().next().value);
      return m;
    }
    return metaCache.get(it.key);
  }
  /* 色调：按 SVG hueRotate 矩阵逐像素改色，结果缓存（不依赖 ctx.filter，Safari 也能用） */
  const hueCache = new Map();
  function hueCanvas(m, key, hue) {
    const k = key + '|' + hue;
    let c = hueCache.get(k);
    if (c) { hueCache.delete(k); hueCache.set(k, c); return c; }
    c = document.createElement('canvas'); c.width = m.w; c.height = m.h;
    const x = c.getContext('2d'); x.drawImage(m.canvas, 0, 0);
    try {
      const d = x.getImageData(0, 0, m.w, m.h), p = d.data;
      const a = hue * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a);
      const M = [
        0.213 + cs * 0.787 - sn * 0.213, 0.715 - cs * 0.715 - sn * 0.715, 0.072 - cs * 0.072 + sn * 0.928,
        0.213 - cs * 0.213 + sn * 0.143, 0.715 + cs * 0.285 + sn * 0.140, 0.072 - cs * 0.072 - sn * 0.283,
        0.213 - cs * 0.213 - sn * 0.787, 0.715 - cs * 0.715 + sn * 0.715, 0.072 + cs * 0.928 + sn * 0.072
      ];
      for (let i = 0; i < p.length; i += 4) {
        if (!p[i + 3]) continue;
        const r = p[i], g = p[i + 1], b = p[i + 2];
        p[i] = M[0] * r + M[1] * g + M[2] * b; p[i + 1] = M[3] * r + M[4] * g + M[5] * b; p[i + 2] = M[6] * r + M[7] * g + M[8] * b;
      }
      x.putImageData(d, 0, 0);
    } catch (e) { /* 读不到像素时保持原色 */ }
    hueCache.set(k, c);
    if (hueCache.size > 24) hueCache.delete(hueCache.keys().next().value);
    return c;
  }
  const srcCanvas = (it, m) => { const h = Math.round(it.hue || 0); return h && !isDeco(it) ? hueCanvas(m, it.key, h) : m.canvas; };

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
      else if (it.cat === 'deco') {   // 丝带跟着新瓶颈走，并按瓶宽等比缩放，不再悬空
        it.y += layout.neckY - old.neckY;
        it.s *= Math.max(120, layout.width * 0.62) / Math.max(120, old.width * 0.62);
      }
    });
    if (!silent) {
      const now = performance.now();   // 换容器时花枝依次轻晃一下
      items.forEach((it, i) => { if (!isDeco(it)) anims.set(it.id, { t0: now + i * 18, wob: (i % 2 ? 1 : -1) * 0.05 }); });
      Sfx.play(isWrapKey(key) ? 'paper' : 'ceramic');
      commit(); renderTray();
    }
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
  function boxOf(it, m) {
    const s = it.s, x0 = -m.px * s, x1 = (m.w - m.px) * s, y0 = -m.py * s, y1 = (m.h - m.py) * s;
    return { x0, x1, y0, y1, hx: (x0 + x1) / 2, hy: y0 - 50 };
  }
  /* 前片区域：花瓶口以下 / 纸包装 V·U 形前折纸以下（前片遮挡 + 拖动时的花茎虚影共用） */
  function frontPath(c, L) {
    c.beginPath();
    if (!L.isWrap) { c.rect(0, L.rimY, W, H - L.rimY); return; }
    c.moveTo(L.leftX - 10, L.sideY);
    if (L.curve === 'u') c.quadraticCurveTo(L.mouthX, L.dipY + (L.dipY - L.sideY) * 0.75, L.rightX + 10, L.sideY);
    else { c.lineTo(L.mouthX, L.dipY); c.lineTo(L.rightX + 10, L.sideY); }
    c.lineTo(L.rightX + 10, H); c.lineTo(L.leftX - 10, H); c.closePath();
  }

  /* ---------- 动效：插入下落 / 弹出 / 阻尼回弹 / 拖动惯性 / 微风 ---------- */
  const easeOutBack = (k) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const breezeOn = () => prefs.breeze && !breezePaused;
  const hasStems = () => items.some((i) => !isDeco(i));
  function animate(id, a) { anims.set(id, Object.assign({ t0: performance.now() }, a)); requestRender(); }
  // 把存档里的静止坐标换算成“这一帧画面上”的坐标；导出图 / 缩略图（ui=false）永远用静止原值
  function visual(it, ui) {
    if (!ui) return it;
    let x = it.x, y = it.y, rot = it.rot, s = it.s;
    if (!isDeco(it) && breezeOn()) {
      const t = frameNow / 1000, ph = (it.id * 2.39996) % 6.2832, m = getMeta(it);
      const hf = m ? Math.min(1.5, (m.py - m.top) * it.s / 460) : 1;   // 越高的花枝摆幅越大
      rot += 0.016 * hf * (Math.sin(t * 1.6 + ph) * 0.7 + Math.sin(t * 0.57 + ph * 1.7) * 0.45 + Math.sin(t * 3.3 + ph * 0.4) * 0.1);
    }
    const a = anims.get(it.id);
    if (a && frameNow >= a.t0) {
      const t = (frameNow - a.t0) / 1000;
      if (a.drop) y -= a.drop * Math.pow(Math.max(0, 1 - t / 0.34), 3);          // 从上方滑进瓶口
      if (a.pop && t < 0.32) s *= 0.6 + 0.4 * easeOutBack(t / 0.32);              // 弹出（带一点过冲）
      if (a.wob) rot += a.wob * Math.exp(-t / 0.24) * Math.cos(t * Math.PI * 2 * 2.4);   // 阻尼弹簧摇摆
    }
    if (a && a.lean) rot += a.lean;                                              // 拖动时花头“拖后”
    return Object.assign({}, it, { x, y, rot, s, alpha: 1 });
  }
  function fadeVisual(f) {   // 删除：花枝往上拔出并淡出，点缀缩小淡出
    const k = Math.min(1, (frameNow - f.t0) / 240);
    return Object.assign({}, f.it, { y: f.it.y - (isDeco(f.it) ? 0 : 46 * k), s: f.it.s * (1 - 0.18 * k), alpha: 1 - k });
  }
  function drawSelection(c, it) {
    const m = getMeta(it); if (!m) return;
    const b = boxOf(it, m);
    c.save(); c.translate(it.x, it.y); c.rotate(it.rot); c.scale(it.flip, 1);
    c.lineWidth = 3; c.setLineDash([12, 9]); c.strokeStyle = 'rgba(255,255,255,.95)';
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 5;
    c.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
    c.setLineDash([]); c.beginPath(); c.moveTo(b.hx, b.y0); c.lineTo(b.hx, b.hy); c.stroke();
    // 四角缩放手柄：让“拖边框缩放”一眼能看出来
    [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].forEach(([qx, qy]) => {
      c.beginPath(); c.arc(qx, qy, 12, 0, Math.PI * 2); c.fillStyle = '#fff'; c.shadowBlur = 5; c.fill();
      c.shadowBlur = 0; c.lineWidth = 3; c.strokeStyle = '#c98b78'; c.stroke();
    });
    c.shadowBlur = 5;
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
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(bgCanvas, 0, 0, W * S, H * S, 0, 0, W, H);
    if (!vaseMeta) return;
    const L = layout, m = vaseMeta;
    const litVase = getLitVase(m, cfg);
    const fast = ui && liveFrame && fastMode;   // 吃力的设备：动画帧里跳过逐枝滤镜和投影，静止后自动补一帧高质量画面
    const stems = items.filter((i) => !isDeco(i)).map((i) => visual(i, ui));
    const decos = items.filter(isDeco).map((i) => visual(i, ui));
    if (ui) fading.forEach((f) => (isDeco(f.it) ? decos : stems).push(fadeVisual(f)));

    // 1. 离屏绘制花束层：按前后景深微调明暗 + 层间柔和投影 + 入瓶口渐变暗影
    bqCtx.setTransform(S, 0, 0, S, 0, 0);
    bqCtx.clearRect(0, 0, W, H);
    bqCtx.imageSmoothingEnabled = true; bqCtx.imageSmoothingQuality = 'high';
    const nStems = stems.length;
    stems.forEach((it, idx) => {
      const im = getMeta(it); if (!im) return;
      bqCtx.save();
      if (!fast) {
        const depth = nStems > 1 ? idx / (nStems - 1) : 1;
        const bri = (cfg.roomBri * (0.85 + 0.15 * depth)).toFixed(3);
        const sat = (0.93 + 0.07 * depth).toFixed(3);
        if ('filter' in bqCtx) bqCtx.filter = 'brightness(' + bri + ') saturate(' + sat + ')';
        bqCtx.shadowColor = 'rgba(32, 18, 8, 0.22)';
        bqCtx.shadowBlur = 14 * S;
        bqCtx.shadowOffsetX = 6 * S;
        bqCtx.shadowOffsetY = 9 * S;
      }
      bqCtx.globalAlpha = it.alpha == null ? 1 : it.alpha;
      bqCtx.translate(it.x, it.y); bqCtx.rotate(it.rot); bqCtx.scale(it.s * it.flip, it.s);
      bqCtx.drawImage(srcCanvas(it, im), -im.px, -im.py);
      bqCtx.restore();
    });
    // 裁切花枝：纸包装沿 V/U 形前折纸口袋裁切；花瓶仅裁切瓶口以内入瓶花茎，瓶口外侧允许垂叶自然舒展（消灭半空水平一刀切）
    bqCtx.save();
    bqCtx.globalCompositeOperation = 'destination-in';
    bqCtx.fillStyle = '#000';
    bqCtx.beginPath();
    if (L.isWrap) {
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
      const mL = L.mouthX - L.mouthW * 0.56, mR = L.mouthX + L.mouthW * 0.56;
      const drapeH = 115, cutY = L.rimY + drapeH;
      // 1) 单次 destination-in：瓶口以上 100% 保留，瓶口以下外侧垂叶柔和过渡（消灭半空水平一刀切）
      const maskG = bqCtx.createLinearGradient(0, L.rimY, 0, cutY);
      maskG.addColorStop(0, 'rgba(0,0,0,1)');
      maskG.addColorStop(0.5, 'rgba(0,0,0,0.95)');
      maskG.addColorStop(1, 'rgba(0,0,0,0)');
      bqCtx.fillStyle = maskG;
      bqCtx.fillRect(0, 0, W, cutY);
      // 2) 再用 destination-out 仅裁掉瓶口正下方入瓶花茎区域，防止细颈瓶/底口穿帮
      bqCtx.globalCompositeOperation = 'destination-out';
      bqCtx.fillStyle = '#000';
      bqCtx.fillRect(mL, L.rimY + 10, mR - mL, H - (L.rimY + 10));
    }
    bqCtx.globalCompositeOperation = 'source-atop';
    // 贴合瓶口/袋口的局部进深暗影（椭圆形聚焦在开口处，不再把外侧垂叶一并涂黑）
    bqCtx.save();
    const aoRx = Math.max(L.mouthW * (L.isWrap ? 1.15 : 1.05), 115);
    const aoRy = L.isWrap ? 105 : 86;
    bqCtx.translate(L.mouthX, L.rimY + (L.isWrap ? 14 : 6));
    bqCtx.scale(aoRx / aoRy, 1);
    const aoG = bqCtx.createRadialGradient(0, 0, aoRy * 0.08, 0, 0, aoRy);
    aoG.addColorStop(0, 'rgba(14, 9, 4, 0.44)');
    aoG.addColorStop(0.5, 'rgba(18, 12, 6, 0.16)');
    aoG.addColorStop(1, 'rgba(18, 12, 6, 0)');
    bqCtx.fillStyle = aoG;
    bqCtx.beginPath(); bqCtx.arc(0, 0, aoRy, 0, Math.PI * 2); bqCtx.fill();
    bqCtx.restore();
    // 顺应左上窗光的整体花束体积光影（让不同素材融进同一束自然光里）
    if (!fast) {
      const bLit = bqCtx.createLinearGradient(W * 0.22, 120, W * 0.78, L.rimY);
      bLit.addColorStop(0, 'rgba(255, 248, 236, ' + (cfg.vaseShade * 0.55) + ')');
      bLit.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
      bLit.addColorStop(1, 'rgba(22, 14, 8, ' + (cfg.vaseShade * 0.85) + ')');
      bqCtx.fillStyle = bLit;
      bqCtx.fillRect(0, 0, W, L.rimY + 120);
    }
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

    // 2a. 墙面柔和斜向投影：半分辨率上模糊（等效原 26 设备像素），再放大贴回，裁切在地平线之上
    wallCtx.setTransform(1, 0, 0, 1, 0, 0); wallCtx.clearRect(0, 0, wallSh.width, wallSh.height);
    if (canFilter) wallCtx.filter = 'blur(8.7px)';
    wallCtx.drawImage(shadowCanvas, cfg.wallOffset[0] * SH_S, cfg.wallOffset[1] * SH_S);
    if (canFilter) wallCtx.filter = 'none';
    c.save();
    c.beginPath(); c.rect(0, 0, W, cfg.tableY); c.clip();
    c.globalAlpha = cfg.wallShadowAlpha;
    c.drawImage(wallSh, 0, 0, wallSh.width, wallSh.height, 0, 0, W, H);
    c.restore();

    // 2b. 桌面斜向拉伸投影（锚定瓶底，先斜切压扁再模糊，模糊不会被压扁）
    tableCtx.setTransform(SH_S, 0, 0, SH_S, 0, 0); tableCtx.clearRect(0, 0, W, H);
    if (canFilter) tableCtx.filter = 'blur(4px)';
    tableCtx.translate(0, VASE_BASE_Y - 2);
    tableCtx.transform(1, 0, -cfg.tableSkew * 0.72, 0.16, 0, 0);
    tableCtx.translate(0, -(VASE_BASE_Y - 2));
    tableCtx.drawImage(shadowCanvas, 0, 0, W * SH_S, H * SH_S, 0, 0, W, H);
    if (canFilter) tableCtx.filter = 'none';
    c.save();
    c.beginPath(); c.rect(0, cfg.tableY, W, H - cfg.tableY); c.clip();
    c.globalAlpha = cfg.tableShadowAlpha;
    c.drawImage(tableSh, 0, 0, tableSh.width, tableSh.height, 0, 0, W, H);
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
      c.save(); frontPath(c, L); c.clip();
      c.drawImage(litVase, 0, 0, m.w, m.h, L.x0, L.y0, m.w * L.s, m.h * L.s);
      c.restore();
    } else {
      const ry = Math.floor(L.rimImg);
      c.drawImage(litVase, 0, ry, m.w, m.h - ry, L.x0, L.y0 + ry * L.s, m.w * L.s, (m.h - ry) * L.s);
    }

    // 3b. 拖动花枝时，用半透明虚影透视瓶口以下的花茎，看得见插多深
    if (ui && drag) {
      const gs = getSel(), gv = gs && !isDeco(gs) ? stems.find((v) => v.id === gs.id) : null, gm = gv && getMeta(gv);
      if (gm) {
        c.save(); frontPath(c, L); c.clip(); c.globalAlpha = 0.3;
        c.translate(gv.x, gv.y); c.rotate(gv.rot); c.scale(gv.s * gv.flip, gv.s);
        c.drawImage(srcCanvas(gv, gm), -gm.px, -gm.py);
        c.restore();
      }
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
      c.globalAlpha = it.alpha == null ? 1 : it.alpha;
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

    if (ui) { const s = getSel(); if (s) drawSelection(c, visual(s, true)); }
  }

  /* ---------- 渲染循环：有动画/拖动/微风时持续出帧，否则按需出帧 ---------- */
  let raf = 0, wantFrame = false, lastTs = 0, cpuEma = 8, gapEma = 16.7;
  const modalOpen = () => !$('modal').classList.contains('hidden') || !$('galleryModal').classList.contains('hidden');
  const needsLive = () => anims.size > 0 || fading.length > 0 || !!drag ||
    (breezeOn() && hasStems() && !document.hidden && !modalOpen());
  function requestRender() { wantFrame = true; if (!raf) raf = requestAnimationFrame(frame); }
  function pruneAnims(now) {
    anims.forEach((a, id) => {
      if (a.lean && (!drag || now - (drag.lt || 0) > 50)) { a.lean *= 0.82; if (Math.abs(a.lean) < 0.002) a.lean = 0; }
      if (!a.lean && now - a.t0 > 1400) anims.delete(id);
    });
    if (fading.length) fading = fading.filter((f) => now - f.t0 < 240);
  }
  // 自适应画质：动画帧太慢就进入“快速模式”；还是慢就暂停微风
  function tunePerf(ms) {
    cpuEma = cpuEma * 0.9 + ms * 0.1;
    if (!fastMode && (cpuEma > 18 || gapEma > 30)) { fastMode = true; cpuEma = 8; gapEma = 16.7; return; }
    if (fastMode && cpuEma > 26 && breezeOn() && !drag) {
      breezePaused = true; syncToggles(); toast('设备有点吃力，已暂停微风摇曳');
    }
  }
  function frame(ts) {
    raf = 0;
    const busy = anims.size > 0 || fading.length > 0 || !!drag;
    const live = needsLive();
    if (!wantFrame && !busy && ts - lastTs < 32) { raf = requestAnimationFrame(frame); return; }   // 只有微风时 30fps，省电
    if (busy && lastTs && ts - lastTs < 100) gapEma = gapEma * 0.9 + (ts - lastTs) * 0.1;
    lastTs = ts; wantFrame = false;
    const now = performance.now();
    pruneAnims(now);
    frameNow = now; liveFrame = live;
    ctx.setTransform(S, 0, 0, S, 0, 0); ctx.clearRect(0, 0, W, H); renderScene(ctx, true);
    if (live) tunePerf(performance.now() - now);
    if (needsLive()) raf = requestAnimationFrame(frame);
    else if (live && fastMode) requestRender();   // 动画刚结束：补一帧高质量画面
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestRender(); });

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
  // 鼠标/手指是否停在白色虚线框边缘或四角手柄上（用于拖拽缩放）
  function hitBorder(it, p) {
    const r = canvas.getBoundingClientRect(), t = 14 / (r.width / W);
    const m = getMeta(it), b = boxOf(it, m);
    const dx = p.x - it.x, dy = p.y - it.y, c = Math.cos(it.rot), sn = Math.sin(it.rot);
    const lx = (dx * c + dy * sn) * it.flip, ly = -dx * sn + dy * c;
    const corner = [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].some(([qx, qy]) => Math.hypot(lx - qx, ly - qy) < Math.max(22, t * 1.8));
    const outer = lx >= b.x0 - t && lx <= b.x1 + t && ly >= b.y0 - t && ly <= b.y1 + t;
    const inner = lx > b.x0 + t && lx < b.x1 - t && ly > b.y0 + t && ly < b.y1 - t;
    return corner || (outer && !inner);
  }
  /* 真实螺旋入瓶几何：给定花茎穿过瓶口的位置 xRim，反推瓶内茎底 x（让每支花茎严丝合缝从瓶口长出） */
  function stemXForRim(L, xRim, y, rot) {
    const depth = Math.max(0, y - L.rimY);
    return xRim - depth * Math.tan(clamp(rot, -1.02, 1.02));
  }
  function clampPos(it) {
    if (it.cat !== 'flower' && it.cat !== 'green') return;
    const L = layout;
    it.y = clamp(it.y, L.rimY + 8, VASE_BASE_Y - 30);
    const depth = Math.max(0, it.y - L.rimY), shift = depth * Math.tan(clamp(it.rot, -1.02, 1.02));
    const maxRim = L.mouthW * 0.44;
    const xRim = clamp(it.x + shift, L.mouthX - maxRim, L.mouthX + maxRim);
    it.x = xRim - shift;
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
    if (hit) {
      if (hit.id !== selId) animate(hit.id, { wob: 0.035 });   // 被“拎起”时轻晃一下，作为触感反馈
      select(hit.id);
      drag = { mode: 'move', dx: hit.x - p.x, dy: hit.y - p.y, changed: false, vx: 0, lt: performance.now() };
    } else { select(null); drag = null; }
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
      const now = performance.now(), ox = it.x;
      it.x = p.x + drag.dx; it.y = p.y + drag.dy; clampPos(it);
      if (!isDeco(it)) {   // 拖动惯性：花头朝移动的反方向“拖后”，松手后回弹
        const vx = (it.x - ox) / Math.max(8, now - drag.lt);
        drag.vx = drag.vx * 0.55 + vx * 0.45; drag.lt = now;
        const a = anims.get(it.id) || { t0: now - 5000 };
        a.lean = clamp(-drag.vx * 0.1, -0.17, 0.17); anims.set(it.id, a);
      }
    } else if (pts.size === 1 && drag.mode === 'rotate') {
      it.rot = Math.atan2(p.x - it.x, -(p.y - it.y)) - handlePos(it).a0;
    } else if (pts.size === 1 && drag.mode === 'resize') {
      const m = getMeta(it);
      it.s = clamp(drag.s0 * Math.hypot(p.x - it.x, p.y - it.y) / drag.d0, m.defS * 0.3, m.defS * 3);
    } else return;
    drag.changed = true; syncSel(true); requestRender();
  });
  // 松手回弹：把拖动时的“惯性倾斜”无缝转成一段衰减摇摆
  function settle(it) {
    const a = anims.get(it.id), lean = a ? a.lean || 0 : 0;
    anims.set(it.id, { t0: performance.now(), wob: Math.abs(lean) > 0.01 ? lean : 0.025 });
  }
  function endPtr(e) {
    pts.delete(e.pointerId);
    if (!drag) return;
    if (drag.mode === 'pinch' || pts.size === 0) {
      const it = getSel();
      if (drag.changed) { if (it && !isDeco(it)) settle(it); commit(); }
      drag = null; requestRender();
    }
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
      const rot0 = off * 0.46 + (Math.random() - 0.5) * 0.2;
      const y0 = L.anchorY + Math.random() * 16;
      const xRim0 = L.mouthX + off * L.mouthW * 0.28;
      it = newItem(m.kind, key, stemXForRim(L, xRim0, y0, rot0), y0, rot0, m.defS * (0.92 + Math.random() * 0.14));
      if (drop) {   // 拖拽放下：花茎穿过瓶口，花头朝向放下的位置
        const xRim = clamp(drop.x, L.mouthX - L.mouthW * 0.4, L.mouthX + L.mouthW * 0.4), py = L.anchorY;
        const dx = drop.x - xRim, dy = drop.y - L.rimY;
        it.y = py;
        if (dy < -60) {
          it.rot = clamp(Math.atan2(dx, -dy), -0.95, 0.95);
          it.s = clamp(Math.hypot(dx, drop.y - py) / (0.85 * (m.py - m.top)), m.defS * 0.5, m.defS * 1.45);
        } else { it.rot = clamp(dx / 220, -0.85, 0.85) * 0.55; it.s = m.defS; }
        it.x = stemXForRim(L, xRim, it.y, it.rot);
      }
      clampPos(it);
      it.flip = Math.random() < 0.5 ? -1 : 1;   // 随机镜像：同一种花连插几支也不会千篇一律
      if (m.kind === 'green') {
        const idx = items.findIndex((i) => i.cat === 'flower');
        if (idx < 0) items.push(it); else items.splice(idx, 0, it);
      } else items.push(it);
      anims.set(it.id, { t0: performance.now(), drop: 60, wob: (Math.random() < 0.5 ? -1 : 1) * 0.06 });
      Sfx.play(m.kind === 'green' ? 'leaf' : 'insert');
    } else {   // 蝴蝶结
      const s = Math.max(120, L.width * 0.62) / m.w;
      it = newItem('deco', key, drop ? drop.x : VASE_CX, drop ? drop.y : L.neckY, 0, s); items.push(it);
      anims.set(it.id, { t0: performance.now(), pop: 1, wob: 0.05 });
      Sfx.play('pop');
    }
    $('emptyTip').classList.add('hidden');
    select(it.id); commit();
  }
  function addCard(style, drop) {
    const it = newItem('card', 'card', drop ? drop.x : 640, drop ? drop.y : 1108, -0.08, 0.43, { text: '送给你', style: style || 'cream' });
    items.push(it); $('emptyTip').classList.add('hidden');
    anims.set(it.id, { t0: performance.now(), pop: 1, wob: 0.06 }); Sfx.play('card');
    select(it.id); commit();
  }
  function delSel() {
    const it = getSel(); if (!it) return;
    fading.push({ it: Object.assign({}, it), t0: performance.now() }); anims.delete(it.id);
    items = items.filter((i) => i !== it); selId = null; syncSel(); requestRender(); commit(); Sfx.play('snip');
  }
  // dir=-1 往后 / +1 往前；toEnd=true 直接置底 / 置顶（只在同一组内：花枝组、点缀组）
  function moveLayer(it, dir, toEnd) {
    const g = isDeco(it);
    if (toEnd) {
      const grp = items.filter((x) => isDeco(x) === g && x !== it), rest = items.filter((x) => isDeco(x) !== g);
      if (dir < 0) grp.unshift(it); else grp.push(it);
      items = g ? rest.concat(grp) : grp.concat(rest);
    } else {
      let i = items.indexOf(it), j = i + dir;
      while (j >= 0 && j < items.length && isDeco(items[j]) !== g) j += dir;
      if (j < 0 || j >= items.length) return;
      [items[i], items[j]] = [items[j], items[i]];
    }
    animate(it.id, { wob: dir * 0.03 }); Sfx.play('tick'); commit();
  }

  /* ---------- 选中工具条 ---------- */
  const rotRange = $('rotRange'), sizeRange = $('sizeRange'), hueRange = $('hueRange'), cardText = $('cardText'), cardStyles = $('cardStyles');
  CARD_STYLES.forEach(([st, label]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.st = st; b.textContent = label;
    b.onclick = () => {
      const it = getSel(); if (!it || it.cat !== 'card' || (it.style || 'cream') === st) return;
      it.style = st; animate(it.id, { wob: 0.06 }); Sfx.play('card'); syncSel(); commit();
    };
    cardStyles.append(b);
  });
  function syncSel(fromDrag) {
    const it = getSel();
    $('selHint').classList.toggle('hidden', !!it); $('selCtrls').classList.toggle('hidden', !it);
    if (!it) return;
    const m = getMeta(it), isCard = it.cat === 'card';
    let deg = it.rot * 180 / Math.PI; deg = ((deg + 180) % 360 + 360) % 360 - 180;
    rotRange.value = Math.round(deg); sizeRange.value = Math.round(it.s / m.defS * 100);
    $('hueWrap').classList.toggle('hidden', isDeco(it)); hueRange.value = Math.round(it.hue || 0);
    cardText.classList.toggle('hidden', !isCard); cardStyles.classList.toggle('hidden', !isCard);
    if (isCard) cardStyles.querySelectorAll('.chip').forEach((b) => b.classList.toggle('on', b.dataset.st === (it.style || 'cream')));
    if (isCard && !fromDrag && document.activeElement !== cardText) cardText.value = it.text;
  }
  rotRange.addEventListener('input', () => { const it = getSel(); if (!it) return; it.rot = rotRange.value * Math.PI / 180; requestRender(); });
  sizeRange.addEventListener('input', () => { const it = getSel(); if (!it) return; it.s = getMeta(it).defS * sizeRange.value / 100; requestRender(); });
  hueRange.addEventListener('input', () => { const it = getSel(); if (!it || isDeco(it)) return; it.hue = +hueRange.value; requestRender(); });
  [rotRange, sizeRange, hueRange].forEach((r) => r.addEventListener('change', commit));
  cardText.addEventListener('input', () => { const it = getSel(); if (!it) return; it.text = cardText.value || ' '; requestRender(); });
  cardText.addEventListener('change', commit);
  $('bBottom').onclick = () => { const it = getSel(); if (it) moveLayer(it, -1, true); };
  $('bBack').onclick = () => { const it = getSel(); if (it) moveLayer(it, -1); };
  $('bFwd').onclick = () => { const it = getSel(); if (it) moveLayer(it, 1); };
  $('bTop').onclick = () => { const it = getSel(); if (it) moveLayer(it, 1, true); };
  $('bFlip').onclick = () => { const it = getSel(); if (it) { it.flip *= -1; animate(it.id, { wob: 0.04 }); commit(); } };
  $('bDup').onclick = () => {
    const it = getSel(); if (!it) return;
    const c = Object.assign({}, it, { id: ++uid, x: it.x + 36, y: it.y + (isDeco(it) ? 30 : 0) }); clampPos(c);
    items.splice(items.indexOf(it) + 1, 0, c);
    anims.set(c.id, { t0: performance.now(), pop: 1, wob: 0.05 }); Sfx.play(isDeco(it) ? 'pop' : 'insert');
    select(c.id); commit();
  };
  $('bDel').onclick = delSel;
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('confirmModal').classList.contains('hidden')) { $('confirmModal').classList.add('hidden'); return; }
      if (!$('modal').classList.contains('hidden')) { hideModal('modal'); return; }
      if (!$('galleryModal').classList.contains('hidden')) { hideModal('galleryModal'); return; }
      if (!$('recipeCard').classList.contains('hidden')) { $('recipeCard').classList.add('hidden'); return; }
    }
    const el = document.activeElement;   // 文字输入框里屏蔽快捷键；滑块上保留撤销/重做，屏蔽删除键防误删
    if (el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && el.type !== 'range'))) return;
    const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if ((e.key === 'Delete' || e.key === 'Backspace') && !(el && el.tagName === 'INPUT')) delSel();
    else if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
    else if (mod && k === 'y') { e.preventDefault(); redo(); }
  });

  /* ---------- 撤销 ---------- */
  const snap = () => JSON.stringify({ vase: vaseKey, bg: bgKey, items });
  const future = [];   // 重做栈：撤销掉的快照
  function refreshHistBtns() { $('btnUndo').disabled = hist.length < 2; $('btnRedo').disabled = !future.length; }
  function commit() {
    const s = snap();
    if (hist[hist.length - 1] !== s) { hist.push(s); if (hist.length > 60) hist.shift(); future.length = 0; dirty = true; saveDraft(); }
    refreshHistBtns();
    $('emptyTip').classList.toggle('hidden', items.length > 0);
  }
  function applySnap(str) {
    const st = JSON.parse(str);
    items = st.items; uid = Math.max(uid, 0, ...items.map((i) => i.id)); anims.clear();
    if (st.bg !== bgKey) { bgKey = st.bg; rebuildBg(); }
    if (st.vase !== vaseKey) { vaseKey = st.vase; vaseMeta = metaCache.get(vaseKey); layout = computeLayout(vaseMeta, vaseKey); }
    if (!items.some((i) => i.id === selId)) selId = null;
    $('recipeCard').classList.add('hidden');
    dirty = true; saveDraft();   // 撤销/重做后同步草稿：刷新页面不会“回到撤销之前”
    syncSel(); renderTray(); requestRender(); refreshHistBtns();
    $('emptyTip').classList.toggle('hidden', items.length > 0);
  }
  function undo() { if (hist.length < 2) return; future.push(hist.pop()); applySnap(hist[hist.length - 1]); Sfx.play('tick'); }
  function redo() { if (!future.length) return; const s = future.pop(); hist.push(s); applySnap(s); Sfx.play('tick'); }
  $('btnUndo').onclick = undo;
  $('btnRedo').onclick = redo;
  const confirmModal = $('confirmModal');
  let cfAction = null;
  function askConfirm(text, yes, fn) { $('cfText').textContent = text; $('cfYes').textContent = yes; cfAction = fn; confirmModal.classList.remove('hidden'); }
  $('btnClear').onclick = () => {
    if (items.length) askConfirm('确定清空所有花材和点缀吗？', '清空', () => {
      const now = performance.now(); items.forEach((it) => fading.push({ it: Object.assign({}, it), t0: now }));
      items = []; selId = null; anims.clear(); $('recipeCard').classList.add('hidden'); syncSel(); requestRender(); commit(); Sfx.play('snip');
    });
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
          const el = btn.querySelector('img,canvas'); if (el) ghost.src = el.tagName === 'CANVAS' ? el.toDataURL() : el.src;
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
  function renderFilters() {
    const box = $('filters'), list = FILTERS[tab];
    box.innerHTML = ''; box.classList.toggle('hidden', !list);
    if (!list) return;
    list.forEach((name) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = name;
      b.className = 'chip' + ((filt[tab] || '全部') === name ? ' on' : '');
      b.onclick = () => { filt[tab] = name; trayTab = null; renderTray(); };
      box.append(b);
    });
  }
  let trayTab = null;   // 只有切换分类/筛选时才把素材栏滚回开头（以前选个花瓶就跳回第一个）
  function renderTray() {
    const keepX = tray.scrollLeft, keepY = tray.scrollTop, sameTab = trayTab === tab;
    tray.innerHTML = '';
    document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    renderFilters();
    if (tab === 'bg') {
      BGS.forEach(([k, l]) => {
        const b = makeBtn(l, k === bgKey, () => { if (k === bgKey) return; bgKey = k; rebuildBg(); requestRender(); renderTray(); commit(); Sfx.play('swish'); });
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
      CARD_STYLES.forEach(([st, l]) => {   // 4 种小卡片，和花材一样可以直接拖到画面任意位置
        const b = makeBtn(l, false, () => addCard(st)); b.classList.add('cardsw');
        const m = getMeta({ cat: 'card', text: '送给你', style: st }), cv = document.createElement('canvas');
        cv.width = 124; cv.height = 88; cv.getContext('2d').drawImage(m.canvas, 0, 0, cv.width, cv.height);
        b.prepend(cv); tray.append(b);
        attachDrag(b, (pt) => addCard(st, pt));
      });
    } else {
      const cat = CATS[tab];
      cat.list.filter(([f]) => passFilter(tab, f)).forEach(([f, l]) => {
        const key = cat.dir + '/' + f, isContainer = tab === 'vase' || tab === 'wrap';
        const b = makeBtn(l, isContainer && key === vaseKey, () => (isContainer ? (key !== vaseKey && setVase(key)) : addAsset(key)));
        const im = new Image(); im.loading = 'lazy'; im.decoding = 'async'; im.alt = l; im.src = srcOf(key); b.prepend(im); tray.append(b);
        attachDrag(b, (pt) => (isContainer ? (key !== vaseKey && setVase(key)) : addAsset(key, pt)));
      });
    }
    if (sameTab) { tray.scrollLeft = keepX; tray.scrollTop = keepY; } else { tray.scrollLeft = 0; tray.scrollTop = 0; }
    trayTab = tab;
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
    const cap = $('captionInput').value.trim();
    $('dlBtn').download = (cap || '我的插花作品').replace(/[\\/:*?"<>|]/g, '_') + '.png';   // 下载文件名跟着作品名走
    const c = makeExport(cap);
    c.toBlob((blob) => {
      if (dlUrl) URL.revokeObjectURL(dlUrl);
      dlUrl = URL.createObjectURL(blob); $('preview').src = dlUrl; $('dlBtn').href = dlUrl;
    }, 'image/png');
  }
  function hideModal(id) { $(id).classList.add('hidden'); requestRender(); }   // 关弹窗后恢复微风等动画
  $('btnSave').onclick = () => {
    select(null); refreshSaveBtns(); Sfx.play('shutter');
    const fl = $('flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');   // 快门闪光
    $('modal').classList.remove('hidden'); setTimeout(refreshPreview, 30);
  };
  $('captionInput').addEventListener('input', () => { clearTimeout(capTimer); capTimer = setTimeout(refreshPreview, 250); });
  $('closeModal').onclick = () => hideModal('modal');
  $('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') hideModal('modal'); });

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
    anims.clear(); fading.length = 0; $('recipeCard').classList.add('hidden');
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
    updateWorkName(); saveDraft(); hideModal('galleryModal');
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
  $('gClose').onclick = () => hideModal('galleryModal');
  $('galleryModal').addEventListener('click', (e) => { if (e.target.id === 'galleryModal') hideModal('galleryModal'); });
  $('gNew').onclick = () => guardDirty(async () => {
    await loadState({ vase: DEFAULT_VASE, bg: 'cream', items: [] });
    currentWorkId = null; dirty = false; $('captionInput').value = '我的插花作品'; updateWorkName(); saveDraft();
    hideModal('galleryModal');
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

  /* ---------- 随机花单：给不会设计的玩家一键生成可微调的花艺搭配 ---------- */
  const NAME_OF = new Map();
  Object.values(CATS).forEach((cat) => cat.list.forEach(([f, l]) => NAME_OF.set(cat.dir + '/' + f, l)));
  const RECIPE_THEMES = [
    {
      title: '法式粉白午后',
      mood: '尤加利与蕨叶铺开轮廓，粉白主花错落居中，温柔又耐看',
      style: 'lush',
      bgs: ['blush', 'linen'],
      containers: ['vases/cream_pitcher', 'vases/blush_ceramic', 'vases/white_round', 'wraps/wrap_pink_lace', 'wraps/wrap_shell_pink', 'wraps/wrap_french_floral', 'wraps/wrap_peach_ruffle'],
      greens: ['greens/eucalyptus_hq', 'greens/maidenhair_fern', 'greens/ivy'],
      lines: ['flowers/babys_breath', 'flowers/lily_white'],
      focals: ['flowers/peony_pink', 'flowers/rose_pink_hq', 'flowers/tulip_pink', 'flowers/tulip_white'],
      fillers: ['flowers/lily_of_valley', 'flowers/daisy_white', 'flowers/cosmos_pink', 'flowers/carnation_pink'],
      bows: ['bow:blush', 'bow:champagne'],
      cardStyle: 'cream',
      notes: ['愿你每天\n都有花开好心情', '把春天的温柔\n束成一捧送给你', '慢下来\n闻一闻午后花香']
    },
    {
      title: '向阳暖橘森系',
      mood: '橄榄枝与陶罐/牛皮纸打底，明黄暖橘点亮整个桌面',
      style: 'fan',
      bgs: ['cream', 'green'],
      containers: ['vases/stoneware_oat', 'vases/rattan_cylinder', 'vases/wood_square', 'wraps/wrap_kraft', 'wraps/wrap_kraft_bag', 'wraps/wrap_boat_bag', 'wraps/wrap_sage_oval'],
      greens: ['greens/olive_branch', 'greens/eucalyptus_hq', 'greens/asparagus_fern', 'greens/ginkgo'],
      lines: ['flowers/gladiolus_peach', 'flowers/babys_breath'],
      focals: ['flowers/sunflower_hq', 'flowers/gerbera_orange', 'flowers/ranunculus_yellow'],
      fillers: ['flowers/daffodil_yellow', 'flowers/poppy_orange', 'flowers/daisy_white'],
      bows: ['bow:champagne', 'bow:sage'],
      cardStyle: 'kraft',
      notes: ['向阳而生\n万事胜意', '祝你明朗热烈\n永远有光', '带一束太阳\n住进你房间']
    },
    {
      title: '莫奈蓝紫梦境',
      mood: '飞燕草与鸢尾拉高纵深，蓝绣球与洋桔梗晕出油画层次',
      style: 'lush',
      bgs: ['linen', 'blush'],
      containers: ['vases/white_fluted', 'vases/celadon_vase_hq', 'vases/white_ribbed', 'wraps/wrap_lavender', 'wraps/wrap_blue_gold', 'wraps/wrap_slate_gold', 'wraps/wrap_origami_star'],
      greens: ['greens/eucalyptus_hq', 'greens/maidenhair_fern', 'greens/asparagus_fern'],
      lines: ['flowers/delphinium_blue', 'flowers/iris_blue', 'flowers/babys_breath'],
      focals: ['flowers/hydrangea_blue', 'flowers/lisianthus_purple', 'flowers/anemone_white'],
      fillers: ['flowers/statice_purple', 'flowers/tulip_white', 'flowers/babys_breath'],
      bows: ['bow:mist', 'bow:champagne'],
      cardStyle: 'cream',
      notes: ['把莫奈花园的晚风\n装进这束花里', '浪漫不渝\n星河常伴', '温柔的蓝紫色\n献给温柔的你']
    },
    {
      title: '复古酒红微醺',
      mood: '深色器皿或酒红丝绒纸衬托浓烈红韵，氛围感拉满',
      style: 'lush',
      bgs: ['green', 'cream'],
      containers: ['vases/black_matte', 'vases/dark_ribbed_pot', 'vases/emerald_bottle', 'wraps/wrap_velvet_wine', 'wraps/wrap_kraft'],
      greens: ['greens/eucalyptus_hq', 'greens/olive_branch', 'greens/maple_green', 'greens/oak_leaf'],
      lines: ['flowers/babys_breath', 'flowers/gladiolus_peach'],
      focals: ['flowers/rose_red_hq', 'flowers/dahlia_magenta', 'flowers/anthurium_red', 'flowers/peony_pink'],
      fillers: ['flowers/rose_pink_hq', 'flowers/carnation_pink', 'flowers/babys_breath'],
      bows: ['bow:wine', 'bow:champagne'],
      cardStyle: 'wax',
      notes: ['热烈而笃定\n见花如见我', '偏爱与浪漫\n全都予你', '今夜微醺\n花香正好']
    },
    {
      title: '清雅新中式',
      mood: '少即是多，留白与高低线条撑出东方插花的疏朗意境',
      style: 'zen',
      bgs: ['cream', 'linen'],
      containers: ['vases/celadon_vase_hq', 'vases/celadon_classic', 'vases/celadon_fluted', 'vases/blue_porcelain', 'vases/white_gourd', 'vases/white_bud', 'wraps/wrap_calligraphy'],
      greens: ['greens/ginkgo', 'greens/maple_green', 'greens/asparagus_fern', 'greens/olive_branch'],
      lines: ['flowers/gladiolus_peach', 'flowers/iris_blue', 'flowers/orchid_pink'],
      focals: ['flowers/lily_white', 'flowers/peony_pink', 'flowers/anemone_white'],
      fillers: ['flowers/lily_of_valley', 'flowers/daffodil_yellow'],
      bows: ['bow:champagne', 'bow:sage'],
      cardStyle: 'forest',
      notes: ['清风入室\n一瓶见春山', '浮生半日闲\n插花佐清茶', '花开不急\n自有清欢']
    },
    {
      title: '奶油春日田园',
      mood: '奶白与浅绿打底，小雏菊与洋牡丹像刚从花园采回',
      style: 'fan',
      bgs: ['cream', 'linen'],
      containers: ['vases/cream_scalloped', 'vases/cream_pitcher', 'vases/white_flared', 'wraps/wrap_cream_pleat', 'wraps/wrap_avocado_grid', 'wraps/wrap_white_lace', 'wraps/wrap_boat_bag'],
      greens: ['greens/maidenhair_fern', 'greens/ivy', 'greens/eucalyptus_hq', 'greens/pilea'],
      lines: ['flowers/babys_breath', 'flowers/tulip_white'],
      focals: ['flowers/ranunculus_yellow', 'flowers/tulip_white', 'flowers/rose_pink_hq', 'flowers/carnation_pink'],
      fillers: ['flowers/daisy_white', 'flowers/cosmos_pink', 'flowers/lily_of_valley'],
      bows: ['bow:sage', 'bow:champagne'],
      cardStyle: 'cream',
      notes: ['采一束野趣\n装点平常日子', '日日是好日\n花开常相见', '给生活加一点\n甜甜的奶油色']
    },
    {
      title: '热带雕塑摩登',
      mood: '大叶面做建筑感背景，天堂鸟与帝王花担当视觉主角',
      style: 'zen',
      bgs: ['green', 'cream'],
      containers: ['vases/concrete_cone', 'vases/black_matte', 'vases/wood_square', 'vases/turquoise_jar', 'vases/white_square'],
      greens: ['greens/monstera', 'greens/palm_frond', 'greens/fiddle_leaf', 'greens/calathea', 'greens/aralia', 'greens/caladium'],
      lines: ['flowers/bird_of_paradise', 'flowers/gladiolus_peach', 'flowers/orchid_pink'],
      focals: ['flowers/protea_king', 'flowers/anthurium_red', 'flowers/dahlia_magenta'],
      fillers: ['flowers/gerbera_orange', 'flowers/poppy_orange'],
      bows: ['bow:champagne'],
      cardStyle: 'forest',
      notes: ['自在生长\n不被定义', '盛夏的热烈\n永不落幕', '保持锋芒\n也要盛开']
    },
    {
      title: '月光纯白花礼',
      mood: '纯白系花材配银灰尤加利，清透高级，百搭任何场景',
      style: 'lush',
      bgs: ['linen', 'blush'],
      containers: ['vases/white_round', 'vases/white_faceted', 'vases/white_cylinder', 'wraps/wrap_white_lace', 'wraps/wrap_cream_pleat', 'wraps/wrap_blue_gold'],
      greens: ['greens/eucalyptus_hq', 'greens/olive_branch', 'greens/maidenhair_fern'],
      lines: ['flowers/lily_white', 'flowers/babys_breath'],
      focals: ['flowers/tulip_white', 'flowers/anemone_white', 'flowers/lily_white'],
      fillers: ['flowers/lily_of_valley', 'flowers/daisy_white', 'flowers/babys_breath'],
      bows: ['bow:champagne', 'bow:mist'],
      cardStyle: 'cream',
      notes: ['纯净如初\n岁岁安好', '月光所照\n皆是温柔', '以纯白之名\n祝你顺遂无忧']
    }
  ];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pickDistinct = (arr, n) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, Math.min(n, a.length));
  };
  const rng = (a, b) => a + Math.random() * (b - a);
  let lastThemeIdx = -1, randomBusy = false;

  function showRecipeCard(theme, containerKey, built) {
    const counts = new Map();
    built.forEach((it) => { if (!isDeco(it)) counts.set(it.key, (counts.get(it.key) || 0) + 1); });
    const parts = ['器皿：' + (NAME_OF.get(containerKey) || '花器')];
    counts.forEach((n, k) => parts.push((NAME_OF.get(k) || k.split('/')[1]) + '×' + n));
    $('rcTitle').textContent = '✨ 随机花单 · ' + theme.title;
    $('rcList').textContent = parts.join(' · ');
    $('rcTip').textContent = theme.mood + '（每一支都可以直接拖动微调，不满意点「换一束」或 ↶ 撤销）';
    $('recipeCard').classList.remove('hidden');
  }

  /* 花单生成器里对偏大叶材/盘状主花/精细配花的视觉比例权重，防止喧宾夺主或遮脸 */
  const GEN_SCALE = {
    monstera: 0.78, palm_frond: 0.84, fiddle_leaf: 0.80, aralia: 0.78, calathea: 0.80, caladium: 0.80, pilea: 0.82,
    maidenhair_fern: 0.88, asparagus_fern: 0.90,
    gerbera_orange: 0.86, sunflower_hq: 0.90, protea_king: 0.88,
    lily_of_valley: 0.78, daisy_white: 0.82, cosmos_pink: 0.84
  };

  async function rollRandomRecipe() {
    if (randomBusy) return;
    randomBusy = true;
    try {
      let idx = Math.floor(Math.random() * RECIPE_THEMES.length);
      if (idx === lastThemeIdx) idx = (idx + 1 + Math.floor(Math.random() * (RECIPE_THEMES.length - 1))) % RECIPE_THEMES.length;
      lastThemeIdx = idx;
      const theme = RECIPE_THEMES[idx];
      const containerKey = pick(theme.containers);
      const nextBg = pick(theme.bgs);
      const isZen = theme.style === 'zen' || /white_bud|white_gourd|emerald_bottle/.test(containerKey);

      const gPool = pickDistinct(theme.greens, 3);
      const lPool = pickDistinct(theme.lines, 2);
      const fPool = pickDistinct(theme.focals, 4);
      const sPool = pickDistinct(theme.fillers, 3);
      const useBow = !/wood_square|white_square|concrete_cone|boat_bag|kraft_bag/.test(containerKey) && Math.random() < (isWrapKey(containerKey) ? 0.82 : 0.6);
      const bowKey = useBow ? pick(theme.bows) : null;
      const useCard = Math.random() < 0.55;

      const preload = [containerKey, ...gPool, ...lPool, ...fPool, ...sPool];
      if (bowKey) preload.push(bowKey);
      await Promise.all([...new Set(preload)].map(getAssetMeta));

      const vm = metaCache.get(containerKey);
      vm.rim = RIM[containerKey.split('/')[1]] || 0.05;
      const L = computeLayout(vm, containerKey);
      const narrow = !L.isWrap && L.mouthW < 115;
      const maxRim = Math.min(L.mouthW * (L.isWrap ? 0.36 : 0.34), 48);
      const maxRot = narrow ? 0.38 : (L.isWrap ? 0.54 : 0.48);
      const dir = Math.random() < 0.5 ? 1 : -1;   // 不对称花艺主势方向（左高右低 或 右高左低）
      const built = [];
      const placedHeads = [];                     // 已放花头位置，用来防止主花互相盖脸

      const headOf = (x, y, rot, visH) => ({ x: x + Math.sin(rot) * (0.8 * visH), y: y - Math.cos(rot) * (0.8 * visH) });
      // 在满足“螺旋入瓶 + 顶部留白 + 花头互不挡脸”的前提下放置每一支花
      const placeStem = (key, opts) => {
        const fm = metaCache.get(key), baseName = key.split('/')[1];
        const roleW = GEN_SCALE[baseName] || 1;
        let sm = opts.sm * roleW;
        const rawH = fm.py - fm.top;
        // 顶部安全留白：花尖距画布顶部至少 76px，避免贴顶拥挤
        const tryPose = (rot, dy) => {
          const r = clamp(rot, -maxRot, maxRot);
          const y = clamp(L.anchorY + dy, L.rimY + 12, VASE_BASE_Y - 38);
          let s = fm.defS * sm;
          const tipY = y - Math.cos(r) * (rawH * s);
          if (tipY < 76) s *= Math.max(0.72, (y - 76) / Math.max(1, rawH * s * Math.cos(r)));
          const xRim = L.mouthX + clamp(r / Math.max(0.25, maxRot), -1, 1) * maxRim * (opts.rimBias || 0.85);
          const x = stemXForRim(L, xRim, y, r);
          const h = headOf(x, y, r, rawH * s);
          return { x, y, r, s, h };
        };
        let best = tryPose(opts.rot, opts.dy);
        if (opts.clear && placedHeads.length) {
          let bestScore = -1e9;
          const candidates = [
            [0, 0], [0.09, 8], [-0.09, 8], [0.14, -10], [-0.14, -10],
            [0.06, 22], [-0.06, 22], [0.18, 16], [-0.18, 16]
          ];
          candidates.forEach(([dr, ddy]) => {
            const p = tryPose(opts.rot + dr, opts.dy + ddy);
            let minD = 999;
            placedHeads.forEach((oh) => { minD = Math.min(minD, Math.hypot(p.h.x - oh.x, p.h.y - oh.y)); });
            const pen = Math.abs(dr) * 60 + Math.abs(ddy) * 0.4;
            const score = Math.min(minD, opts.clear + 26) - pen;
            if (score > bestScore) { bestScore = score; best = p; }
          });
        }
        const flip = opts.flip || (best.r < 0 ? 1 : -1);
        built.push(newItem(kindOf(key), key, best.x, best.y, best.r, best.s, { flip }));
        if (opts.record) placedHeads.push(best.h);
      };

      // 1. 绿叶打底：左右错开高度与叶种，绝不变成两只机械对称的“大耳朵”
      const gMain = gPool[0], gAlt = gPool[1] || gPool[0], gSub = gPool[2] || gAlt;
      const gHighTilt = narrow ? rng(0.28, 0.36) : rng(0.36, 0.46);
      const gLowTilt = narrow ? rng(0.24, 0.33) : rng(0.32, 0.42);
      placeStem(gMain, { rot: dir * gHighTilt, dy: rng(-8, 2), sm: rng(0.95, 1.03), flip: dir > 0 ? -1 : 1, rimBias: 0.78 });
      placeStem(gAlt, { rot: -dir * gLowTilt, dy: rng(8, 20), sm: rng(0.86, 0.94), flip: dir > 0 ? 1 : -1, rimBias: 0.78 });
      if (!isZen) {
        placeStem(gSub, { rot: -dir * rng(0.12, 0.22), dy: rng(-4, 8), sm: rng(0.90, 0.98), flip: dir > 0 ? 1 : -1, rimBias: 0.55 });
        if (L.isWrap) placeStem(gMain, { rot: dir * rng(0.18, 0.28), dy: rng(10, 22), sm: rng(0.86, 0.94), flip: dir > 0 ? -1 : 1, rimBias: 0.65 });
      }

      // 2. 线形花 / 轻盈天际线：在主势侧拉出优雅制高点，给整束花留出呼吸感
      placeStem(lPool[0], { rot: dir * rng(0.12, 0.24), dy: rng(-16, -6), sm: rng(0.95, 1.02), flip: dir > 0 ? -1 : 1, clear: 72, record: true });
      if (!isZen || Math.random() < 0.45) {
        const l2 = lPool[1] || lPool[0];
        placeStem(l2, { rot: -dir * rng(0.26, 0.36), dy: rng(4, 16), sm: rng(0.88, 0.96), flip: dir > 0 ? 1 : -1, clear: 75, record: true });
      }

      // 3. 主花展示层：真正拉开 3 档高度阶梯 + 花头防重叠避让，每一朵都能清晰展示花型
      const focalPlan = isZen
        ? [
            { rot: -dir * rng(0.10, 0.18), dy: rng(4, 14), sm: rng(0.94, 1.00) },
            { rot: dir * rng(0.22, 0.30), dy: rng(38, 52), sm: rng(0.85, 0.92) },
            { rot: -dir * rng(0.26, 0.34), dy: rng(56, 70), sm: rng(0.80, 0.87) }
          ]
        : [
            { rot: dir * rng(0.16, 0.25), dy: rng(0, 10), sm: rng(0.94, 1.01) },      // 高位主花
            { rot: -dir * rng(0.22, 0.32), dy: rng(20, 32), sm: rng(0.90, 0.97) },    // 另一侧中位主花
            { rot: -dir * rng(0.01, 0.08), dy: rng(42, 56), sm: rng(0.86, 0.93) },    // 居中前排低位主花（错开不挡后排）
            { rot: dir * rng(0.32, 0.42), dy: rng(38, 52), sm: rng(0.82, 0.89) }      // 外侧收口主花
          ];
      const focalCount = isZen ? (Math.random() < 0.55 ? 3 : 2) : (L.isWrap || !narrow ? 4 : 3);
      for (let i = 0; i < focalCount; i++) {
        const p = focalPlan[i], k = fPool[i % fPool.length];
        placeStem(k, { rot: p.rot, dy: p.dy, sm: p.sm, flip: Math.random() < 0.5 ? 1 : -1, clear: 92, record: true });
      }

      // 4. 前景轻盈配花：缩小体量并放在左右低位收口，修饰瓶口但不遮主花
      const fillerPlan = isZen
        ? [{ rot: dir * rng(0.06, 0.16), dy: rng(58, 72), sm: rng(0.76, 0.84) }]
        : [
            { rot: -dir * rng(0.30, 0.40), dy: rng(48, 62), sm: rng(0.78, 0.86) },
            { rot: dir * rng(0.26, 0.36), dy: rng(56, 70), sm: rng(0.76, 0.84) }
          ];
      fillerPlan.forEach((p, i) => {
        placeStem(sPool[i % sPool.length], { rot: p.rot, dy: p.dy, sm: p.sm, flip: p.rot < 0 ? 1 : -1, clear: 72, record: true });
      });

      // 5. 丝带 & 小卡片点缀（贺卡略微抬高，与底部配方卡互不打架）
      if (bowKey) {
        const bm = metaCache.get(bowKey);
        const bs = (Math.max(115, L.width * 0.58) / bm.w) * rng(0.86, 0.96);
        built.push(newItem('deco', bowKey, VASE_CX + rng(-4, 4), L.neckY + rng(-4, 8), rng(-0.03, 0.03), bs));
      }
      if (useCard) {
        built.push(newItem('card', 'card', 665, 1046, -0.06, 0.37, { text: pick(theme.notes), style: theme.cardStyle }));
      }

      vaseKey = containerKey; vaseMeta = vm; layout = L;
      bgKey = nextBg; await rebuildBg();
      items = built; selId = null;
      currentWorkId = null; $('captionInput').value = theme.title; updateWorkName();
      anims.clear(); fading.length = 0;
      const now = performance.now();
      built.forEach((it, i) => {
        if (isDeco(it)) anims.set(it.id, { t0: now + built.length * 24, pop: 1, wob: 0.05 });
        else anims.set(it.id, { t0: now + i * 28, drop: 54, wob: (i % 2 ? 1 : -1) * 0.055 });
      });
      Sfx.play(isWrapKey(containerKey) ? 'paper' : 'ceramic');
      setTimeout(() => Sfx.play('leaf'), 90);
      showRecipeCard(theme, containerKey, built);
      syncSel(); renderTray(); commit(); requestRender();
    } catch (e) {
      console.warn('随机花单生成失败', e);
      toast('花单生成失败，请重试');
    } finally {
      randomBusy = false;
    }
  }
  $('btnRandom').onclick = rollRandomRecipe;
  $('rcNext').onclick = rollRandomRecipe;
  $('rcClose').onclick = () => $('recipeCard').classList.add('hidden');

  /* ---------- 画布左上角浮动工具：微风 / 音效开关 ---------- */
  function syncToggles() {
    const bb = $('btnBreeze'), sb = $('btnSound');
    bb.classList.toggle('on', breezeOn()); bb.title = breezeOn() ? '微风摇曳：开' : '微风摇曳：关';
    sb.classList.toggle('on', !!prefs.sound); sb.textContent = prefs.sound ? '🔊' : '🔇'; sb.title = prefs.sound ? '音效：开' : '音效：关';
  }
  $('btnBreeze').onclick = () => {
    if (breezePaused) { breezePaused = false; prefs.breeze = true; } else prefs.breeze = !prefs.breeze;
    savePrefs(); syncToggles(); toast(prefs.breeze ? '微风摇曳已开启' : '微风摇曳已关闭'); requestRender();
  };
  $('btnSound').onclick = () => {
    prefs.sound = !prefs.sound; savePrefs(); syncToggles();
    if (prefs.sound) Sfx.play('tick');
    toast(prefs.sound ? '音效已开启' : '音效已关闭');
  };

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
    syncToggles(); fit(); requestRender();
    window.__flower = {   // 方便调试
      addAsset, addCard, setVase, rollRandomRecipe, undo, redo, items: () => items,
      setBg: async (k) => { bgKey = k; await rebuildBg(); requestRender(); },
      perf: () => ({ fastMode, cpuEma, gapEma, breezePaused, anims: anims.size })
    };
  })();
})();
