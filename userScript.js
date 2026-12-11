var __tkBanner = (function () {
  var b = document.createElement('div');
  b.style.cssText = 'position:fixed;bottom:10px;left:10px;max-width:90vw;z-index:2147483647;' +
    'padding:6px 12px;background:#060;color:#fff;font:22px sans-serif;border-radius:8px;display:none;';
  b.textContent = 'TubeKids 0.4.0: script loaded';
  (document.body || document.documentElement).appendChild(b);
  return b;
})();

// Report only errors of this script (errors of the YouTube page are ignored)
function __tkReport(err) {
  window.__tkFailed = true;
  __tkBanner.style.background = '#c00';
  __tkBanner.style.display = 'block';
  __tkBanner.textContent = 'TubeKids ERROR: ' + (err && err.message) +
    ' | ' + (err && err.stack ? String(err.stack).split('\n')[1] : '');
  if (!__tkBanner.parentNode) document.documentElement.appendChild(__tkBanner);
}

try {
(function () {
  'use strict';
  if (window.__tubeKids) return;

  // ===== DEFAULTS (limits can be changed on the TV in the parent settings) =====
  var DEFAULT_LIMIT_MIN = 30;       // daily limit, minutes
  var DEFAULT_BONUS_MIN = 15;       // minutes added by the unlock code
  var CODE = 'UDUDLR';              // default unlock code (changeable in the settings): U up, D down, L left, R right
  var CODE_MIN = 4, CODE_MAX = 8;   // allowed length of a new unlock code
  var SETTINGS_GESTURE = 'UUDDLR';  // fallback: arrow sequence that opens the parent settings
  var GESTURE_GAP_MS = 3000;        // max pause between two keys of that sequence
  var DEBUG = false;                // true: show debug overlays
  // =============================================================================

  var STATE_KEY = 'tubeKids.v1';
  var SETTINGS_KEY = 'tubeKids.settings.v1';
  var MARKS = [300, 60];            // warnings 5 and 1 minute before the end
  var KEYS = { 38: 'U', 40: 'D', 37: 'L', 39: 'R' };
  var KEY_BACK = 10009, KEY_BACKSPACE = 8, KEY_ENTER = 13;
  var LANGS = ['auto', 'ru', 'en', 'pl', 'uk'];
  var LANG_NAMES = { ru: 'Русский', en: 'English', pl: 'Polski', uk: 'Українська' };

  // ---------- texts ----------
  // To add a language: add a block here, its code to LANGS and its name to LANG_NAMES.
  var I18N = {
    en: {
      lockTitle: 'Time is up', lockSub: 'Time for a screen break',
      authTitle: 'Enter the parent code', authSub: 'Back: cancel',
      left: '{n} min left', left1: '1 minute left', min: 'min', edit: 'Edit', entryTitle: 'Screen time limit (TizenTubeKids)',
      code: 'Unlock code', newCodeTitle: 'Enter a new code', newCodeSub: 'Arrows, 4 to 8 keys, then OK  |  Back: erase / cancel',
      confirmTitle: 'Repeat the new code', confirmSub: 'The same keys again, then OK',
      codeShort: 'The code is too short (4 keys minimum)', codeMismatch: 'The codes do not match, try again',
      settingsTitle: 'Parent settings', limit: 'Daily limit', bonus: 'Bonus per code',
      language: 'Language', auto: 'Auto', reset: "Reset today's time", done: 'done', close: 'Close',
      hint: 'Up/Down: select  |  Left/Right: change  |  Back: exit'
    },
    ru: {
      lockTitle: 'Время вышло', lockSub: 'Пора отдохнуть от экрана',
      authTitle: 'Введите код родителя', authSub: 'Назад: отмена',
      left: 'Осталось: {n} мин', left1: 'Осталась 1 минута', min: 'мин', edit: 'Изменить', entryTitle: 'Лимит времени (TizenTubeKids)',
      code: 'Код разблокировки', newCodeTitle: 'Введите новый код', newCodeSub: 'Стрелками, от 4 до 8 нажатий, затем OK  |  Назад: стереть / отмена',
      confirmTitle: 'Повторите новый код', confirmSub: 'Те же стрелки ещё раз, затем OK',
      codeShort: 'Код слишком короткий (минимум 4 нажатия)', codeMismatch: 'Коды не совпадают, попробуйте снова',
      settingsTitle: 'Настройки для родителей', limit: 'Лимит в день', bonus: 'Бонус за код',
      language: 'Язык', auto: 'Авто', reset: 'Сбросить время за сегодня', done: 'готово', close: 'Закрыть',
      hint: 'Вверх/Вниз: выбор  |  Влево/Вправо: изменить  |  Назад: выход'
    },
    pl: {
      lockTitle: 'Czas minął', lockSub: 'Czas odpocząć od ekranu',
      authTitle: 'Wpisz kod rodzica', authSub: 'Wstecz: anuluj',
      left: 'Zostało: {n} min', left1: 'Została 1 minuta', min: 'min', edit: 'Zmień', entryTitle: 'Limit czasu (TizenTubeKids)',
      code: 'Kod odblokowania', newCodeTitle: 'Wpisz nowy kod', newCodeSub: 'Strzałkami, od 4 do 8 klawiszy, potem OK  |  Wstecz: usuń / anuluj',
      confirmTitle: 'Powtórz nowy kod', confirmSub: 'Te same klawisze jeszcze raz, potem OK',
      codeShort: 'Kod jest za krótki (minimum 4 klawisze)', codeMismatch: 'Kody nie pasują, spróbuj ponownie',
      settingsTitle: 'Ustawienia rodzica', limit: 'Dzienny limit', bonus: 'Bonus za kod',
      language: 'Język', auto: 'Auto', reset: 'Zresetuj dzisiejszy czas', done: 'gotowe', close: 'Zamknij',
      hint: 'Góra/Dół: wybierz  |  Lewo/Prawo: zmień  |  Wstecz: wyjście'
    },
    uk: {
      lockTitle: 'Час вийшов', lockSub: 'Час відпочити від екрана',
      authTitle: 'Введіть код для батьків', authSub: 'Назад: скасувати',
      left: 'Залишилось: {n} хв', left1: 'Залишилась 1 хвилина', min: 'хв', edit: 'Змінити', entryTitle: 'Ліміт часу (TizenTubeKids)',
      code: 'Код розблокування', newCodeTitle: 'Введіть новий код', newCodeSub: 'Стрілками, від 4 до 8 натискань, потім OK  |  Назад: стерти / скасувати',
      confirmTitle: 'Повторіть новий код', confirmSub: 'Ті самі стрілки ще раз, потім OK',
      codeShort: 'Код занадто короткий (мінімум 4 натискання)', codeMismatch: 'Коди не збігаються, спробуйте ще раз',
      settingsTitle: 'Налаштування для батьків', limit: 'Ліміт на день', bonus: 'Бонус за код',
      language: 'Мова', auto: 'Авто', reset: 'Скинути час за сьогодні', done: 'готово', close: 'Закрити',
      hint: 'Вгору/Вниз: вибір  |  Вліво/Вправо: змінити  |  Назад: вихід'
    }
  };

  // ---------- storage ----------
  function dayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function freshState() { return { day: dayKey(), used: 0, bonus: 0, warned: {} }; }
  function loadState() {
    try {
      var s = JSON.parse(localStorage.getItem(STATE_KEY));
      if (s && s.day === dayKey()) { s.warned = s.warned || {}; return s; }
    } catch (e) {}
    return freshState();
  }
  function saveState() {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function inRange(v, lo, hi) { return typeof v === 'number' && v >= lo && v <= hi; }
  function loadSettings() {
    var d = { limit: DEFAULT_LIMIT_MIN, bonus: DEFAULT_BONUS_MIN, lang: 'auto', code: '' };
    try {
      var s = JSON.parse(localStorage.getItem(SETTINGS_KEY));
      if (s) {
        if (inRange(s.limit, 5, 240)) d.limit = s.limit;
        if (inRange(s.bonus, 5, 120)) d.bonus = s.bonus;
        if (LANGS.indexOf(s.lang) !== -1) d.lang = s.lang;
        if (typeof s.code === 'string' && /^[UDLR]+$/.test(s.code) && s.code.length >= CODE_MIN && s.code.length <= CODE_MAX) d.code = s.code;
      }
    } catch (e) {}
    return d;
  }
  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {}
  }

  var state = loadState();
  var settings = loadSettings();

  // ---------- language ----------
  function detectLang() {
    var l = 'en';
    try { l = navigator.language || (navigator.languages && navigator.languages[0]) || 'en'; } catch (e) {}
    l = String(l).toLowerCase().split(/[-_]/)[0];
    return I18N[l] ? l : 'en';
  }
  function currentCode() { return settings.code || CODE; }
  function currentLang() { return settings.lang === 'auto' ? detectLang() : settings.lang; }
  function t(key, n) {
    var table = I18N[currentLang()] || I18N.en;
    var s = table[key] || I18N.en[key] || key;
    return n === undefined ? s : s.replace('{n}', n);
  }

  // ---------- state helpers ----------
  var mode = 'none';   // none | locked | auth | settings | codeedit
  var typed = '';
  var gestureBuf = '';
  var gestureLast = 0;
  var sel = 0;
  var resetFlash = false;
  var codeFlash = false;
  var codeStep = 'new';   // new | confirm (while changing the unlock code)
  var newCode = '';
  var codeMsg = '';
  var lastTick = Date.now();
  var lastSave = 0;
  var toastTimer = null;
  var wasPlaying = false;
  var idleFor = 999; // seconds without playback (large at start so the first video shows the time)

  function remaining() { return settings.limit * 60 + state.bonus - state.used; }
  function fmt(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  // ---------- UI (plain DOM calls only: innerHTML can be blocked on YouTube pages) ----------
  function box(css) {
    var d = document.createElement('div');
    d.style.cssText = css;
    return d;
  }

  var plate = box('position:fixed;top:10px;left:10px;max-width:90vw;word-break:break-all;' +
    'z-index:2147483646;padding:8px 14px;background:rgba(0,0,0,.75);color:#fff;' +
    'font:22px sans-serif;border-radius:8px;');
  var toast = box('position:fixed;top:60px;left:50%;transform:translateX(-50%);' +
    'z-index:2147483646;padding:16px 32px;background:rgba(0,0,0,.85);color:#fff;' +
    'font:36px sans-serif;border-radius:12px;display:none;');

  var lockEl = box('position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483647;' +
    'background:#000;color:#fff;font-family:sans-serif;text-align:center;display:none;');
  function addTo(parent, text, css) {
    var d = box(css);
    d.textContent = text;
    parent.appendChild(d);
    return d;
  }
  var titleEl = addTo(lockEl, '', 'margin-top:20%;font-size:72px;');
  var subEl = addTo(lockEl, '', 'margin-top:24px;font-size:36px;color:#aaa;');
  var dots = addTo(lockEl, '', 'margin-top:60px;font-size:56px;letter-spacing:12px;min-height:70px;');

  var settingsEl = box('position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483647;' +
    'background:#000;color:#fff;font-family:sans-serif;text-align:center;display:none;');
  var settingsTitle = addTo(settingsEl, '', 'margin-top:8%;font-size:56px;');
  var ITEMS = ['limit', 'bonus', 'language', 'code', 'reset', 'close'];
  var rows = [];
  (function () {
    var wrap = box('margin:40px auto 0 auto;width:70%;');
    settingsEl.appendChild(wrap);
    for (var i = 0; i < ITEMS.length; i++) {
      rows.push(addTo(wrap, '', 'margin:8px 0;padding:14px 30px;font-size:38px;border-radius:12px;'));
    }
  })();
  var settingsHint = addTo(settingsEl, '', 'margin-top:40px;font-size:26px;color:#aaa;');

  var dumpEl = box('position:fixed;bottom:10px;right:10px;width:46vw;max-height:60vh;overflow:hidden;' +
    'white-space:pre;z-index:2147483646;padding:6px 10px;background:rgba(0,0,0,.85);color:#9f9;' +
    'font:14px monospace;border-radius:8px;display:none;');

  function attach() {
    var root = document.body || document.documentElement;
    if (!root) return;
    var nodes = [plate, toast, lockEl, settingsEl, dumpEl];
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].parentNode !== root) root.appendChild(nodes[i]);
    }
    plate.style.display = DEBUG ? 'block' : 'none';
    dumpEl.style.display = (DEBUG && lastDump) ? 'block' : 'none';
  }

  function showToast(text) {
    toast.textContent = text;
    toast.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.style.display = 'none'; }, 6000);
  }

  function renderDots() { dots.textContent = new Array(typed.length + 1).join('\u2022'); }

  function rowText(id) {
    if (id === 'limit') return t('limit') + ':   <  ' + settings.limit + ' ' + t('min') + '  >';
    if (id === 'bonus') return t('bonus') + ':   <  ' + settings.bonus + ' ' + t('min') + '  >';
    if (id === 'language') {
      var name = settings.lang === 'auto' ? t('auto') : LANG_NAMES[settings.lang];
      return t('language') + ':   <  ' + name + '  >';
    }
    if (id === 'code') {
      return t('code') + ':   ' + new Array(currentCode().length + 1).join('\u2022') +
        (codeFlash ? '   (' + t('done') + ')' : '');
    }
    if (id === 'reset') return t('reset') + (resetFlash ? '   (' + t('done') + ')' : '');
    return t('close');
  }

  function renderSettings() {
    settingsTitle.textContent = t('settingsTitle');
    for (var i = 0; i < ITEMS.length; i++) {
      rows[i].textContent = rowText(ITEMS[i]);
      rows[i].style.background = i === sel ? 'rgba(255,255,255,.22)' : 'transparent';
    }
    settingsHint.textContent = t('hint');
  }

  function refreshTexts() {
    if (mode === 'auth') {
      titleEl.textContent = t('authTitle');
      subEl.textContent = t('authSub');
    } else if (mode === 'codeedit') {
      titleEl.textContent = codeStep === 'new' ? t('newCodeTitle') : t('confirmTitle');
      subEl.textContent = codeMsg || (codeStep === 'new' ? t('newCodeSub') : t('confirmSub'));
    } else {
      titleEl.textContent = t('lockTitle');
      subEl.textContent = t('lockSub');
    }
    renderSettings();
  }

  function setMode(m) {
    mode = m;
    typed = '';
    sel = 0;
    resetFlash = false;
    codeFlash = false;
    renderDots();
    lockEl.style.display = (m === 'locked' || m === 'auth' || m === 'codeedit') ? 'block' : 'none';
    settingsEl.style.display = m === 'settings' ? 'block' : 'none';
    refreshTexts();
  }

  // ---------- counting ----------
  // Only a video that is really playing in the big player counts (home screen previews are smaller)
  function counted() {
    var vs = document.querySelectorAll('video');
    for (var i = 0; i < vs.length; i++) {
      var v = vs[i];
      if (!v.paused && !v.ended && v.readyState > 2) {
        var r = v.getBoundingClientRect();
        if (r.width >= window.innerWidth * 0.7) return true;
      }
    }
    return false;
  }

  function pauseAll() {
    var vs = document.querySelectorAll('video');
    for (var i = 0; i < vs.length; i++) {
      try { if (!vs[i].paused) vs[i].pause(); } catch (e) {}
    }
  }

  function warn(left) {
    var hit = 0, i;
    for (i = 0; i < MARKS.length; i++) {
      if (left <= MARKS[i] && (hit === 0 || MARKS[i] < hit)) hit = MARKS[i];
    }
    if (hit && left > 0 && !state.warned[hit]) {
      for (i = 0; i < MARKS.length; i++) {
        if (MARKS[i] >= hit) state.warned[MARKS[i]] = true;
      }
      saveState();
      showToast(hit === 60 ? t('left1') : t('left', hit / 60));
    }
  }

  // "N minutes left" text for the toast shown when a video starts
  function showRemaining() {
    var left = remaining();
    if (left <= 0) return;
    var n = Math.max(1, Math.ceil(left / 60));
    showToast(n === 1 ? t('left1') : t('left', n));
  }

  // ---------- entry in the YouTube settings menu (experimental) ----------
  // Idea (same as TizenTube): watch parsed JSON for the settings page, add our own item at the top
  // and handle its custom command by wrapping YouTube's command resolver. The exact data layout of
  // YouTube is not documented, so the entry is built by cloning an existing one; with DEBUG = true
  // the debug overlay shows what was found.
  var ENTRY_ACTION = 'TK_SETTINGS_SHOW';
  var origParse = JSON.parse;
  var entryAdded = false;
  var resolverPatched = false;
  var seenLog = [];
  var lastDump = '';

  function rendererKey(o) {
    if (!o || typeof o !== 'object') return null;
    var ks = Object.keys(o);
    return (ks.length === 1 && /Renderer$/.test(ks[0])) ? ks[0] : null;
  }
  function textLike(proto, text) {
    return (proto && proto.simpleText !== undefined) ? { simpleText: text } : { runs: [{ text: text }] };
  }
  function isSetting(item, wantItems) {
    var k = rendererKey(item);
    if (!k || !/^setting/i.test(k) || !item[k]) return false;
    return wantItems ? Array.isArray(item[k].items) : true;
  }

  function isTextObj(o) {
    return !!o && typeof o === 'object' && (typeof o.simpleText === 'string' || Array.isArray(o.runs));
  }
  var COMMAND_KEY = /(endpoint|command|ontap|action)s?$/i;

  // The cloned item brings along texts and commands of the original item (for example the text of
  // its detail panel and the command of its button). Replace every command with ours and every
  // text except the title and the button labels.
  function rewriteNode(o, path, ctx) {
    var ks = Object.keys(o), i, startIdx = ctx.blanked.length, cmdHere = false;
    for (i = 0; i < ks.length; i++) {
      var k = ks[i], v = o[k], p = path.concat(k);
      if (!v || typeof v !== 'object') continue;
      if (COMMAND_KEY.test(k) && !isTextObj(v)) {
        o[k] = Array.isArray(v) ? [ctx.cmd] : ctx.cmd;
        ctx.cmdCount++;
        cmdHere = true;
      } else if (isTextObj(v)) {
        if (path.length === 0 && k === 'title') continue;
        if (/button/i.test(p.join('.'))) continue;
        if (ctx.summaryUsed) {
          ctx.blanked.push({ o: o, k: k, proto: v, nearCmd: false });
          o[k] = textLike(v, '');
        } else {
          o[k] = textLike(v, ctx.summary);
          ctx.summaryUsed = true;
        }
      } else {
        rewriteNode(v, p, ctx);
      }
    }
    if (cmdHere) {
      for (i = startIdx; i < ctx.blanked.length; i++) ctx.blanked[i].nearCmd = true;
    }
  }

  // The button of the copied item lost its label together with the other blanked texts.
  // Give the label back to the blanked text that sits next to a command (otherwise to the last one).
  function restoreButtonLabel(ctx) {
    var list = [], i;
    for (i = 0; i < ctx.blanked.length; i++) {
      if (ctx.blanked[i].nearCmd) list.push(ctx.blanked[i]);
    }
    if (!list.length) list = ctx.blanked;
    if (!list.length) return;
    var b = list[list.length - 1];
    b.o[b.k] = textLike(b.proto, t('edit'));
  }

  function summaryText() {
    return t('limit') + ': ' + settings.limit + ' ' + t('min') + ',  ' +
      t('bonus') + ': ' + settings.bonus + ' ' + t('min');
  }

  // Short text tree of an object (debug overlay only)
  function dumpTree(o, depth, budget) {
    var out = '', ks = Object.keys(o), i;
    for (i = 0; i < ks.length && out.length < budget; i++) {
      var v = o[ks[i]], pad = new Array(depth + 1).join(' ');
      if (v && typeof v === 'object') {
        if (Array.isArray(v)) {
          out += pad + ks[i] + '[' + v.length + ']\n';
          if (v[0] && typeof v[0] === 'object' && depth < 4) out += dumpTree(v[0], depth + 1, budget - out.length);
        } else {
          out += pad + ks[i] + '\n';
          if (depth < 4) out += dumpTree(v, depth + 1, budget - out.length);
        }
      } else {
        out += pad + ks[i] + ': ' + String(v).slice(0, 18) + '\n';
      }
    }
    return out;
  }

  function patchSettingsObject(r) {
    var i, ci = -1;
    for (i = 0; i < r.items.length; i++) {
      if (isSetting(r.items[i], true)) { ci = i; break; }
    }
    if (ci < 0) return;
    // already contains our entry (for example the object was serialized and parsed again)
    if (JSON.stringify(r.items[0]).indexOf(ENTRY_ACTION) !== -1) return;
    var cat = origParse(JSON.stringify(r.items[ci]));
    var c = cat[rendererKey(cat)];
    var leaf = null;
    for (i = 0; i < c.items.length; i++) {
      if (isSetting(c.items[i], false)) { leaf = c.items[i]; break; }
    }
    if (!leaf) return;
    var title = t('entryTitle');
    var l = leaf[rendererKey(leaf)];
    var ctx = { cmd: { customAction: { action: ENTRY_ACTION, parameters: [] } },
                summary: summaryText(), summaryUsed: false, cmdCount: 0, blanked: [] };
    if (DEBUG) lastDump = rendererKey(leaf) + '\n' + dumpTree(l, 1, 700);
    l.title = textLike(l.title, title);
    rewriteNode(l, [], ctx);
    restoreButtonLabel(ctx);
    if (ctx.cmdCount === 0) l.actions = [ctx.cmd];
    c.items = [leaf];
    c.title = textLike(c.title, title);
    if (c.categoryId !== undefined) c.categoryId = 'tubekids_category';
    r.items.unshift(cat);
    try { Object.defineProperty(r, '__tkPatched', { value: true, enumerable: false }); } catch (e) {}
    entryAdded = true;
  }

  function inspectParsed(r) {
    if (!r || typeof r !== 'object' || !Array.isArray(r.items) || r.items.length < 2) return;
    if (!r.title || r.__tkPatched) return;
    if (DEBUG && seenLog.length < 3) {
      var sig = Object.keys(r).join(',') + ' / ' + (rendererKey(r.items[0]) || '?');
      if (seenLog.indexOf(sig) === -1) seenLog.push(sig.slice(0, 110));
    }
    patchSettingsObject(r);
  }

  function installJsonHook() {
    JSON.parse = function () {
      var r = origParse.apply(this, arguments);
      try { inspectParsed(r); } catch (e) {}
      return r;
    };
  }

  function isEntryCommand(cmd, depth) {
    if (!cmd || typeof cmd !== 'object' || depth > 3) return false;
    if (cmd.customAction && cmd.customAction.action === ENTRY_ACTION) return true;
    var ks = Object.keys(cmd), i;
    for (i = 0; i < ks.length && i < 25; i++) {
      var v = cmd[ks[i]];
      if (v && typeof v === 'object' && isEntryCommand(v, depth + 1)) return true;
    }
    return false;
  }

  function wrapResolver(inst) {
    var og = inst.resolveCommand;
    var wrapped = function (cmd, extra) {
      try {
        if (isEntryCommand(cmd, 0)) { setMode('auth'); return true; }
      } catch (e) {}
      return og.call(this, cmd, extra);
    };
    wrapped.__tk = true;
    inst.resolveCommand = wrapped;
  }

  function patchResolver() {
    if (resolverPatched || !window._yttv) return;
    var keys = Object.keys(window._yttv);
    for (var i = 0; i < keys.length; i++) {
      var o = window._yttv[keys[i]];
      var inst = o && o.instance;
      if (inst && typeof inst.resolveCommand === 'function' && !inst.resolveCommand.__tk) {
        wrapResolver(inst);
        resolverPatched = true;
      }
    }
  }

  function tickInner() {
    attach();
    var now = Date.now();
    var dt = (now - lastTick) / 1000;
    lastTick = now;
    if (dt < 0 || dt > 5) dt = 0; // clock jump or TV sleep: do not count

    if (state.day !== dayKey()) {
      state = freshState();
      if (mode === 'locked') setMode('none');
      saveState();
    }

    if (!resolverPatched) patchResolver();

    var playing = counted();
    if (mode === 'none' && playing) state.used += dt;
    if (!playing) idleFor += dt;
    if (playing && !wasPlaying) {
      if (mode === 'none' && idleFor >= 5) showRemaining(); // a video has just started
      idleFor = 0;
    }
    wasPlaying = playing;

    var left = remaining();
    if (mode === 'none' && left <= 0) setMode('locked');
    if (mode !== 'none') pauseAll(); else warn(left);

    if (now - lastSave > 5000) { saveState(); lastSave = now; }

    if (DEBUG) {
      if (lastDump && dumpEl.textContent !== lastDump) dumpEl.textContent = lastDump;
      plate.textContent = 'TubeKids | left ' + fmt(left) + ' | ' +
        (playing ? 'counting' : 'idle') + (mode !== 'none' ? ' | ' + mode.toUpperCase() : '') +
        ' | ' + settings.limit + '/' + settings.bonus + ' min | ' + currentLang() +
        ' | entry ' + (entryAdded ? 'added' : 'not added') + ' | resolver ' + (resolverPatched ? 'ok' : 'wait') +
        (seenLog.length ? ' | seen: ' + seenLog.join(' ; ') : '') +
        ' | ' + location.href;
    }
  }

  // ---------- keys ----------
  function watchGesture(e) {
    var c = KEYS[e.keyCode];
    var now = Date.now();
    if (!c) { gestureBuf = ''; return; }
    if (now - gestureLast > GESTURE_GAP_MS) gestureBuf = '';
    gestureLast = now;
    gestureBuf += c;
    if (gestureBuf.length > SETTINGS_GESTURE.length) {
      gestureBuf = gestureBuf.slice(-SETTINGS_GESTURE.length);
    }
    if (gestureBuf === SETTINGS_GESTURE) {
      gestureBuf = '';
      setMode('auth');
    }
  }

  function isBack(e) { return e.keyCode === KEY_BACK || e.keyCode === KEY_BACKSPACE; }

  function handleCodeKey(e, onOk) {
    var c = KEYS[e.keyCode];
    if (c) {
      typed += c;
      renderDots();
      if (typed.length >= currentCode().length) {
        var ok = typed === currentCode();
        typed = '';
        renderDots();
        if (ok) onOk();
      }
    } else if (isBack(e)) { // Back erases the last key
      typed = typed.slice(0, -1);
      renderDots();
    }
  }

  // ---------- changing the unlock code ----------
  var savedSel = 0;

  function startCodeEdit() {
    savedSel = sel;
    codeStep = 'new';
    newCode = '';
    codeMsg = '';
    setMode('codeedit');
  }

  function leaveCodeEdit(saved) {
    setMode('settings');
    sel = savedSel;
    codeFlash = saved;
    renderSettings();
  }

  function handleCodeEditKey(e) {
    var c = KEYS[e.keyCode];
    if (c) {
      if (typed.length < CODE_MAX) typed += c;
      codeMsg = '';
      renderDots();
      refreshTexts();
    } else if (isBack(e)) {
      if (typed.length) { typed = typed.slice(0, -1); renderDots(); } else { leaveCodeEdit(false); }
    } else if (e.keyCode === KEY_ENTER) {
      if (typed.length < CODE_MIN) {
        codeMsg = t('codeShort');
      } else if (codeStep === 'new') {
        newCode = typed;
        codeStep = 'confirm';
        codeMsg = '';
      } else if (typed === newCode) {
        settings.code = newCode;
        saveSettings();
        leaveCodeEdit(true);
        return;
      } else {
        codeMsg = t('codeMismatch');
        codeStep = 'new';
        newCode = '';
      }
      typed = '';
      renderDots();
      refreshTexts();
    }
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function changeItem(id, dir) {
    if (id === 'limit') settings.limit = clamp(settings.limit + dir * 5, 5, 240);
    else if (id === 'bonus') settings.bonus = clamp(settings.bonus + dir * 5, 5, 120);
    else if (id === 'language') {
      var i = LANGS.indexOf(settings.lang);
      settings.lang = LANGS[(i + dir + LANGS.length) % LANGS.length];
    } else return;
    saveSettings();
  }

  function activateItem(id) {
    if (id === 'reset') {
      state.used = 0;
      state.bonus = 0;
      state.warned = {};
      saveState();
      resetFlash = true;
    } else if (id === 'code') {
      startCodeEdit();
    } else if (id === 'close') {
      setMode('none');
    }
  }

  function handleSettingsKey(e) {
    var k = e.keyCode;
    resetFlash = false;
    codeFlash = false;
    if (isBack(e)) { setMode('none'); return; }
    if (k === 38) sel = (sel + ITEMS.length - 1) % ITEMS.length;
    else if (k === 40) sel = (sel + 1) % ITEMS.length;
    else if (k === 37) changeItem(ITEMS[sel], -1);
    else if (k === 39) changeItem(ITEMS[sel], 1);
    else if (k === KEY_ENTER) activateItem(ITEMS[sel]);
    if (mode === 'settings') renderSettings();
  }

  function onKeyInner(e) {
    if (mode === 'none') {
      if (e.type === 'keydown') watchGesture(e);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    if (e.type !== 'keydown') return;

    if (mode === 'locked') {
      handleCodeKey(e, function () {
        state.bonus += settings.bonus * 60;
        state.warned = {};
        saveState();
        setMode('none');
      });
    } else if (mode === 'auth') {
      if (isBack(e) && typed.length === 0) { setMode('none'); return; }
      handleCodeKey(e, function () { setMode('settings'); });
    } else if (mode === 'settings') {
      handleSettingsKey(e);
    } else if (mode === 'codeedit') {
      handleCodeEditKey(e);
    }
  }

  function tick() {
    try { tickInner(); } catch (e) { __tkReport(e); }
  }

  function onKey(e) {
    try { onKeyInner(e); } catch (err) { __tkReport(err); }
  }

  window.addEventListener('keydown', onKey, true);
  window.addEventListener('keyup', onKey, true);
  window.addEventListener('keypress', onKey, true);
  window.addEventListener('beforeunload', saveState);
  window.addEventListener('pagehide', saveState);

  installJsonHook();
  refreshTexts();
  window.__tubeKids = true;
  if (DEBUG) __tkBanner.style.display = 'block';
  setInterval(tick, 1000);
  tick();
})();
setTimeout(function () {
  if (!window.__tkFailed && __tkBanner.parentNode) {
    __tkBanner.parentNode.removeChild(__tkBanner);
  }
}, 15000);
} catch (err) {
  __tkReport(err);
}