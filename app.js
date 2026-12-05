/* Интерфейс. Данные хранятся на телефоне (localStorage), сервера нет.
   Вся математика живёт в logic.js, здесь только показ и ввод. */
(function () {
  'use strict';
  const L = window.Logic;
  const KEY = 'habitstudy.v1';
  const LANGS = [['en', 'English'], ['uk', 'Українська'], ['ru', 'Русский']];
  const I18N = window.I18N || { uk: {}, en: {} };
  let LANG = 'en';
  // перевод: ключ — русская фраза; в {фигурных} скобках подставляются значения
  function tr(ru, p) {
    let s = (LANG !== 'ru' && I18N[LANG] && I18N[LANG][ru]) || ru;
    if (p) s = s.replace(/\{(\w+)\}/g, (m, k) => (p[k] !== undefined ? p[k] : m));
    return s;
  }
  const TKEY = 'habitstudy.timer.v1';
  const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6', '#ef4444', '#14b8a6', '#84cc16', '#f97316'];
  const KIND = { study: 'Учёба', habit: 'Привычки' };

  // premium: true — тема будет закрыта до покупки (пока все бесплатные).
  const THEMES = [
    { id: 'auto', name: 'Авто', pv: ['#f4f4f8', '#ffffff', '#4f46e5'], premium: false },
    { id: 'light', name: 'Светлая', pv: ['#f4f4f8', '#ffffff', '#4f46e5'], premium: false },
    { id: 'dark', name: 'Тёмная', pv: ['#0e1016', '#181b24', '#7c75ff'], premium: false },
    { id: 'cyber', name: 'Киберпанк', pv: ['#07070f', '#0e1022', '#00e5ff'], premium: false },
    { id: 'space', name: 'Космос', pv: ['#050816', '#171c46', '#9b8cff'], premium: false }
  ];
  const themeIds = THEMES.map((t) => t.id);

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const pct = (p) => L.fmtPct(p);
  const label = (a) => (a.icon ? a.icon + ' ' : '') + a.name;

  // Значки: обычные эмодзи. Любой другой можно вставить с клавиатуры телефона.
  const EMOJI = [
    ['Учёба и работа', ['📚', '📖', '📝', '✏️', '💻', '🖥️', '⌨️', '🧮', '🔢', '➕', '➖', '✖️', '➗', '🔬', '🧪', '🧬', '🌍', '🗺️', '🎓', '📐', '📏', '🔭', '💡', '🧠', '🗂️', '📊']],
    ['Языки, звук, хобби', ['🌐', '🔤', '🈂️', '🗣️', '💬', '🎧', '🎬', '📺', '📰', '🎮', '🧩', '♟️', '🎵', '🎹', '🎸', '🎻', '🎨', '📷']],
    ['Цифры', ['0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟']],
    ['Здоровье и спорт', ['🦷', '🧼', '🚿', '🛁', '💧', '🥛', '🍎', '🥗', '😴', '🛌', '⏰', '🌅', '🌙', '🧘', '🏃', '🚶', '🏋️', '🚴', '🏊', '🤸', '👁️', '❤️', '💊', '🩺', '🌿']],
    ['День и дом', ['🧹', '🧺', '🍳', '🛒', '💰', '📅', '⏱️', '📵', '🙏', '✍️', '📓', '☕', '🔥', '🎯', '✅', '⭐', '🚀', '🏆', '🌈', '🐱', '🌸', '☀️']]
  ];

  // первый «знак» строки целиком (эмодзи может состоять из нескольких символов)
  function firstGlyph(str) {
    str = String(str || '').trim();
    if (!str) return '';
    try {
      if (window.Intl && Intl.Segmenter) {
        const it = new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(str)[Symbol.iterator]().next();
        return it.value ? it.value.segment : '';
      }
    } catch (e) { /* ниже запасной вариант */ }
    return Array.from(str)[0] || '';
  }

  /* ---------------- данные ---------------- */
  function seed() {
    const t = L.today();
    const A = (name, kind, block, goal, period, color, tags, icon) => ({
      id: uid(), name, kind, block, goal, period, tags: tags || [], color, from: t, required: period === 'day', archived: false, icon: icon || ''
    });
    const st = {
      v: 1,
      activities: [
        A('English', 'study', 40, 1, 'day', COLORS[0], ['Reading (comics)', 'Watching a series', 'Active output', 'Grammar', 'Mini-game', 'Word cards'], '🌐'),
        A('Programming', 'study', 40, 1, 'day', COLORS[4], ['freeCodeCamp', 'Codewars', 'Theory', 'Documentation'], '💻'),
        A('Body workout', 'habit', 20, 1, 'day', COLORS[3], null, '🏃'),
        A('Eye exercises', 'habit', 3, 1, 'day', COLORS[5], null, '👁️'),
        A('Quiet time', 'habit', 20, 1, 'day', COLORS[2], null, '🧘'),
        A('Brushing teeth', 'habit', 3, 2, 'day', COLORS[6], null, '🦷'),
        A('Strength training', 'habit', 40, 3, 'week', COLORS[1], null, '🏋️')
      ],
      entries: [],
      settings: { theme: 'auto', lang: 'en', lastTag: {} },
      off: {}
    };
    return st;
  }

  function valid(s) {
    return s && Array.isArray(s.activities) && Array.isArray(s.entries) &&
      s.activities.every((a) => a && a.id && a.name && a.block > 0 && a.goal > 0 && (a.period === 'day' || a.period === 'week')) &&
      s.entries.every((e) => e && e.a && /^\d{4}-\d{2}-\d{2}$/.test(e.d) && typeof e.n === 'number' && typeof e.m === 'number');
  }

  function normalize(s) {
    s.settings = s.settings || {};
    if (themeIds.indexOf(s.settings.theme) < 0) s.settings.theme = 'auto';
    if (!LANGS.some((l) => l[0] === s.settings.lang)) s.settings.lang = 'en';
    s.settings.lastTag = s.settings.lastTag || {};
    s.off = (s.off && typeof s.off === 'object' && !Array.isArray(s.off)) ? s.off : {};
    s.activities.forEach((a) => {
      a.icon = typeof a.icon === 'string' ? a.icon : '';
      a.tags = Array.isArray(a.tags) ? a.tags : [];
      a.from = a.from || L.today();
      a.kind = a.kind === 'habit' ? 'habit' : 'study';
      a.color = a.color || COLORS[0];
    });
    s.entries.forEach((e) => { e.tag = e.tag || ''; e.t = e.t || 0; e.id = e.id || uid(); });
    return s;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (valid(s)) {
          // данные из версии до перевода: интерфейс был русским, его и оставляем
          if (!s.settings || !s.settings.lang) { s.settings = s.settings || {}; s.settings.lang = 'ru'; }
          return normalize(s);
        }
      }
    } catch (e) { /* ниже создадим новые данные */ }
    return normalize(seed());
  }

  let state = load();
  LANG = state.settings.lang;
  L.setLang(LANG);
  function applyLang() {
    LANG = state.settings.lang;
    L.setLang(LANG);
    document.documentElement.lang = LANG;
    document.title = tr('Привычки и учёба');
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { toast(tr('Не удалось сохранить данные! Сделай копию в настройках.')); }
  }
  if (!localStorage.getItem(KEY)) save();

  const actById = (id) => state.activities.find((a) => a.id === id);

  // sheet — нижняя шторка (форма, выбор темы, заполнение); dialog — окно поверх (календарь, вопрос)
  const ui = { tab: 'today', day: L.today(), period: 'week', anchor: L.today(), kind: 'all', sheet: null, dialog: null };

  /* ---------------- действия с записями ---------------- */
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 15); } catch (e) { /* не страшно */ } }

  function addEntry(actId, tag, n, minutes, day) {
    const a = actById(actId);
    if (!a) return;
    const t = day === L.today() ? Date.now() : L.parseKey(day).getTime() + 12 * 3600 * 1000;
    state.entries.push({ id: uid(), a: actId, d: day, t: t, n: n, m: minutes != null ? minutes : n * a.block, tag: tag || '' });
    if (tag) state.settings.lastTag[actId] = tag;
    save(); buzz(); render();
  }

  // нажатие «+»: если у активности есть темы, сначала спросим тему
  function startAdd(actId, n, day) {
    const a = actById(actId);
    if (a.tags.length) { ui.sheet = { type: 'tag', id: actId, n: n, day: day }; render(); }
    else addEntry(actId, '', n, null, day);
  }

  function undoLast(actId) {
    const list = state.entries.filter((e) => e.a === actId && e.d === ui.day).sort((x, y) => y.t - x.t);
    if (list.length) deleteEntry(list[0].id);
  }

  function deleteEntry(id) {
    const i = state.entries.findIndex((e) => e.id === id);
    if (i < 0) return;
    const gone = state.entries.splice(i, 1)[0];
    save(); render();
    toast(tr('Запись удалена'), tr('Вернуть'), () => { state.entries.push(gone); save(); render(); });
  }

  /* ---------------- таймер ---------------- */
  let tickId = null, buzzedFor = null;
  function getTimer() { try { const t = JSON.parse(localStorage.getItem(TKEY)); return t && t.a && t.start ? t : null; } catch (e) { return null; } }
  function setTimer(t) { try { if (t) localStorage.setItem(TKEY, JSON.stringify(t)); else localStorage.removeItem(TKEY); } catch (e) { /* не страшно */ } }

  function renderTimer() {
    const el = $('timerbar'), t = getTimer(), a = t && actById(t.a);
    if (!t || !a) {
      if (t && !a) setTimer(null);
      el.innerHTML = ''; el.className = '';
      if (tickId) { clearInterval(tickId); tickId = null; }
      document.title = tr('Привычки и учёба');
      return;
    }
    el.className = 'on';
    el.innerHTML = `<div class="tb" id="tb">
      <div class="txt"><b>${esc(label(a))}</b><small id="tsub"></small></div>
      <div class="tt" id="tt"></div>
      <button class="btn" data-a="timer-done">${tr('Готово')}</button>
      <button class="x" data-a="timer-cancel" aria-label="${tr('Отменить таймер')}">✕</button></div>`;
    tick();
    if (!tickId) tickId = setInterval(tick, 1000);
  }

  function tick() {
    const t = getTimer(), a = t && actById(t.a), tt = $('tt');
    if (!t || !a || !tt) return;
    const s = Math.floor((Date.now() - t.start) / 1000), total = a.block * 60, rem = total - s;
    const mm = (x) => L.pad(Math.floor(x / 60)) + ':' + L.pad(x % 60);
    if (rem > 0) {
      tt.textContent = mm(rem);
      $('tsub').textContent = tr('до подхода ({n} мин)', { n: a.block });
      $('tb').classList.remove('ready');
    } else {
      tt.textContent = '+' + mm(-rem);
      $('tsub').textContent = tr('подход набран — жми «Готово»');
      $('tb').classList.add('ready');
      if (buzzedFor !== t.start) { buzzedFor = t.start; buzz(400); }
    }
    document.title = (rem > 0 ? mm(rem) : '✓') + ' · ' + label(a);
  }

  function startTimer(actId) {
    if (getTimer()) { toast(tr('Таймер уже запущен')); return; }
    setTimer({ a: actId, start: Date.now(), day: ui.day });
    renderTimer();
  }

  function finishTimer() {
    const t = getTimer(), a = t && actById(t.a);
    if (!t || !a) { setTimer(null); renderTimer(); return; }
    const minutes = Math.floor((Date.now() - t.start) / 60000);
    const blocks = Math.floor(minutes / a.block);
    if (blocks >= 1) { setTimer(null); renderTimer(); startAdd(a.id, blocks, t.day); }
    else { ui.sheet = { type: 'early', id: a.id, min: minutes, day: t.day }; render(); }
  }

  /* ---------------- общие куски разметки ---------------- */
  function bar(val, goal, color) {
    const main = Math.min(val / goal, 1) * 100;
    const over = val > goal ? Math.min((val - goal) / goal, 1) * 100 : 0;
    return `<div class="bar ${val >= goal ? 'done' : ''}" style="--c:${color}"><i style="width:${main}%"></i></div>` +
      (over > 0 ? `<div class="bar thin"><i style="width:${over}%"></i></div>` : '');
  }

  // одна клетка дня: кружок с цифрой. ok — зелёный (минимум выполнен), miss — красный контур
  function dayCell(key, idx, opts) {
    const tk = L.today(), d = L.parseKey(key), fut = key > tk;
    const st = opts.mark ? L.dayStatus(state, idx, key, tk) : '';
    const cls = ['cd', st, key === tk ? 'today' : '', key === opts.sel ? 'sel' : '', fut ? 'fut' : '', opts.out ? 'out' : ''].filter(Boolean).join(' ');
    const small = opts.wd ? `<small>${L.WEEKDAYS[(d.getDay() + 6) % 7]}</small>` : '';
    return `<button class="${cls}" data-a="${opts.action}" data-v="${key}" ${fut ? 'disabled' : ''} aria-label="${L.dayLabel(key)}">${small}<span class="cn">${d.getDate()}</span></button>`;
  }

  /* ---------------- экран «Сегодня» ---------------- */
  function actCard(r) {
    const a = r.act;
    const daily = a.period === 'day';
    const val = daily ? r.n : r.weekN;
    const done = val >= a.goal;
    const meta = daily ? `${r.n} / ${a.goal} · ${pct(r.pct)}` : `${tr('неделя')} ${r.weekN} / ${a.goal}`;
    let sub = r.m > 0 ? L.fmtMin(r.m) : '—';
    if (!daily) sub = tr('сегодня: {n}', { n: r.n }) + (r.m > 0 ? ' · ' + L.fmtMin(r.m) : '');
    if (val > a.goal) {
      const extra = val - a.goal;
      sub += ` · ${tr('сверх нормы')} +${pct((extra / a.goal) * 100)} (+${L.fmtMin(extra * a.block)})`;
    }
    if (r.skipped) sub = tr('в этот день не обязательно') + (r.m > 0 ? ' · ' + sub : '');
    const timer = getTimer();
    const running = timer && timer.a === a.id;
    return `<div class="card act" style="--c:${a.color}" data-k="${a.id}" data-d="${ui.day}" data-done="${done ? 1 : 0}" data-n="${val}">
      <div class="act-top"><b>${esc(label(a))}</b><span class="meta ${done ? 'done' : ''}">${meta}${done ? ' ✓' : ''}</span></div>
      ${bar(val, a.goal, a.color)}
      <div class="act-sub">${sub}</div>
      <div class="act-btns">
        <button class="btn big" data-a="add" data-id="${a.id}">+ ${a.block} ${tr('мин')}</button>
        <button class="icon" data-a="timer" data-id="${a.id}" aria-label="${tr('Таймер')}" ${timer ? 'disabled' : ''}>${running ? '⏱' : '▶'}</button>
        <button class="icon" data-a="undo" data-id="${a.id}" aria-label="${tr('Отменить последнее')}" ${r.n === 0 && r.m === 0 ? 'disabled' : ''}>↶</button>
      </div></div>`;
  }

  function viewToday() {
    const idx = L.index(state.entries), tk = L.today(), day = ui.day;
    const info = L.dayInfo(state, idx, day);
    const st = L.streaks(state, idx, tk);
    const isToday = day === tk;
    const ws = L.weekStart(day);

    let strip = '';
    for (let i = 0; i < 7; i++) strip += dayCell(L.addDays(ws, i), idx, { mark: true, sel: day, wd: true, action: 'day-set' });

    const isOffDay = !!(info.off || state.off[day]);
    const streakDone = !info.off && info.reqTotal > 0 && info.complete;
    let html = `<div class="toprow">
      <div class="streakbox" data-k="streak" data-d="${day}" data-done="${streakDone ? 1 : 0}"><span class="sf">🔥</span><span class="sn">${st.current}</span><span class="sl">${tr('дн.')}<br>${tr('серия')}</span></div>
      <button class="offbtn" data-a="open-off"><span>🌙 ${tr('Выходной')}</span>${isOffDay ? `<small>${tr('изменить')}</small>` : ''}</button></div>
      <div class="daynav">
      <button class="arrow" data-a="week-prev" aria-label="${tr('Прошлая неделя')}">‹</button>
      <button class="daytitle" data-a="open-cal">📅 ${L.dayLabel(day)}${isToday ? ' · ' + tr('сегодня') : ''}</button>
      <button class="arrow" data-a="week-next" aria-label="${tr('Следующая неделя')}" ${L.addDays(ws, 7) > tk ? 'disabled' : ''}>›</button></div>
      <div class="strip">${strip}</div>
      ${isToday ? '' : `<div class="chips"><button class="chip" data-a="day-today">↩ ${tr('К сегодня')}</button></div>`}`;

    if (info.off) {
      html += `<div class="card daybox"><div class="row"><b>🌙 ${tr('Выходной')}</b><span>${tr('серия заморожена')}</span></div>
        <div class="small muted" style="margin-top:6px">${tr('Обязательные пункты сегодня не нужны. Серия не обрывается и не растёт. Если что-то сделаешь, запишется как обычно.')}</div></div>`;
    } else if (info.reqTotal > 0) {
      html += `<div class="card daybox" data-k="day" data-d="${day}"><div class="row"><b>${tr('Минимум дня')}</b><span>${tr('{a} из {b}', { a: info.reqDone, b: info.reqTotal })}${info.complete ? ' ✓' : ''}</span></div>
        ${bar(info.reqDone, info.reqTotal, 'var(--accent)')}
        <div class="small muted" style="margin-top:6px">${info.complete ? tr('Всё обязательное выполнено — серия идёт.') : tr('Закрой все обязательные пункты, чтобы день засчитался в серию.')}</div></div>`;
    }

    ['study', 'habit'].forEach((kind) => {
      const rows = info.rows.filter((r) => r.act.kind === kind && !r.act.archived);
      if (!rows.length) return;
      html += `<h2>${tr(KIND[kind])}</h2>` + rows.map(actCard).join('');
    });
    if (!info.rows.length) html += `<div class="empty">${tr('Пока нет активностей. Добавь их в настройках.')}</div>`;

    const list = state.entries.filter((e) => e.d === day).sort((x, y) => y.t - x.t);
    if (list.length) {
      html += `<h2>${tr('Журнал дня')}</h2><div class="card">` + list.map((e) => {
        const a = actById(e.a);
        const time = e.t && !e.auto ? new Date(e.t).toTimeString().slice(0, 5) : '';
        const what = a ? esc(label(a)) : tr('Удалённая активность');
        const plus = e.n > 0 ? `+${L.fmtMin(e.m)}` : `${L.fmtMin(e.m)} ${tr('без %')}`;
        const sub = [e.tag ? esc(e.tag) : '', e.auto ? tr('автозаполнение') : ''].filter(Boolean).join(' · ');
        return `<div class="log"><time>${time}</time><div class="what">${what}${sub ? `<small>${sub}</small>` : ''}</div><span>${plus}</span><button class="del" data-a="del" data-id="${e.id}" aria-label="${tr('Удалить')}">✕</button></div>`;
      }).join('') + `</div>`;
    }
    return html;
  }

  /* ---------------- экран «Статистика» (всё текстом) ---------------- */
  function balanceBlock(rep) {
    const items = rep.acts.filter((x) => (ui.kind === 'all' || x.act.kind === ui.kind) && x.m > 0).sort((a, b) => b.m - a.m);
    const total = items.reduce((s, x) => s + x.m, 0);
    if (!total) return '';
    return `<h2>${tr('Баланс времени')}</h2><div class="card">` +
      items.map((x) => `<div class="share"><span><span class="dot" style="--c:${x.act.color}"></span>${esc(label(x.act))}</span><span>${L.fmtMin(x.m)} · ${Math.round((x.m / total) * 100)}%</span></div>`).join('') + `</div>`;
  }

  function detailCard(x) {
    const a = x.act;
    const daily = a.period === 'day';
    let rows = '';
    rows += `<div class="kv"><span>${tr('Подходов')}</span><span>${Math.round(x.n * 100) / 100}</span></div>`;
    rows += `<div class="kv"><span>${tr('Время')}</span><span>${L.fmtMin(x.m)}</span></div>`;
    rows += `<div class="kv"><span>${tr('Суммарно, %')}</span><span>${pct(x.pctSum)}</span></div>`;
    if (x.completion !== null) rows += `<div class="kv"><span>${tr('Выполнение нормы')}</span><span>${pct(x.completion)}</span></div>`;
    if (daily && x.applicable > 0) {
      rows += `<div class="kv"><span>${tr('Дней с выполненной нормой')}</span><span>${x.daysDone} / ${x.applicable}</span></div>`;
      rows += `<div class="kv"><span>${tr('В среднем за день')}</span><span>${pct(x.avgPct)}</span></div>`;
    }
    if (x.weeks.length) {
      rows += `<div class="sub">${tr('По неделям')}</div>` + x.weeks.map((w) => {
        const d = L.parseKey(w.start);
        return `<div class="kv"><span>${tr('с {d}', { d: d.getDate() + ' ' + L.MONTHS_S[d.getMonth()] })}</span><span>${w.n} / ${w.goal}${w.done ? ' ✓' : ''}</span></div>`;
      }).join('');
    }
    const tags = Object.keys(x.tags).filter((t) => x.tags[t].m > 0 || x.tags[t].n > 0).sort((p, q) => x.tags[q].m - x.tags[p].m);
    if (tags.length > 1 || (tags.length === 1 && tags[0] !== '')) {
      rows += `<div class="sub">${tr('По темам')}</div>` + tags.map((t) =>
        `<div class="kv"><span>${t ? esc(t) : tr('без темы')}</span><span>${L.fmtMin(x.tags[t].m)}</span></div>`).join('');
    }
    return `<details class="card"><summary><span class="dot" style="--c:${a.color}"></span><span class="nm">${esc(label(a))}</span>
      <span class="vals"><b>${L.fmtMin(x.m)}</b>${pct(x.pctSum)}</span></summary><div class="body">${rows}</div></details>`;
  }

  function rowsCard(pr, idx, tk) {
    if (ui.period === 'day') return '';
    const unit = ui.period === 'all' ? 'week' : 'day';
    let rows = L.breakdown(state, idx, pr.from, pr.to, ui.kind, unit, tk);
    if (!rows.length) return '';
    if (ui.period === 'all') rows = rows.slice().reverse();
    const body = rows.map((r) => {
      let left, right = r.minutes > 0 ? `${L.fmtMin(r.minutes)} · ${pct(r.pctSum)}` : '—';
      if (unit === 'day') {
        const mark = r.status === 'ok' ? ' <span class="okm">✓</span>' : r.status === 'miss' ? ' <span class="missm">✗</span>' : r.status === 'off' ? ` <span class="offm">${tr('выходной')}</span>` : '';
        left = L.dayLabel(r.from) + mark;
      } else {
        left = L.periodLabel('week', null, r.from, r.to);
        if (r.reqDays) right += ` · ${tr('дн.')} ${r.okDays}/${r.reqDays}`;
      }
      return `<div class="kv"><span>${left}</span><span>${right}</span></div>`;
    }).join('');
    return `<details class="card" ${ui.period === 'week' ? 'open' : ''}><summary><span class="nm">${unit === 'day' ? tr('По дням') : tr('По неделям')}</span><span class="vals">${rows.length}</span></summary><div class="body">${body}</div></details>`;
  }

  function viewStats() {
    const idx = L.index(state.entries), tk = L.today();
    const pr = L.periodRange(ui.period, ui.anchor, state, idx, tk);
    const rep = L.report(state, idx, pr.from, pr.to, tk);
    const st = L.streaks(state, idx, tk);
    const P = [['day', tr('День')], ['week', tr('Неделя')], ['month', tr('Месяц')], ['all', tr('Всё время')]];

    let html = `<div class="seg">${P.map((p) => `<button class="${ui.period === p[0] ? 'on' : ''}" data-a="period" data-v="${p[0]}">${p[1]}</button>`).join('')}</div>`;
    if (ui.period !== 'all') {
      const nextDisabled = L.shiftAnchor(ui.period, ui.anchor, 1) > tk && pr.to >= tk;
      html += `<div class="daynav" style="margin-bottom:12px"><button class="arrow" data-a="p-prev" aria-label="${tr('Назад')}">‹</button>
        <button class="daytitle" data-a="p-pick">📅 ${esc(cap(L.periodLabel(ui.period, ui.anchor, pr.from, pr.to)))}</button>
        <button class="arrow" data-a="p-next" aria-label="${tr('Вперёд')}" ${nextDisabled ? 'disabled' : ''}>›</button></div>`;
    } else {
      html += `<div class="muted small" style="margin:0 2px 10px">${L.fmtDate(pr.from)} — ${L.fmtDate(pr.to)}</div>`;
    }

    if (rep.days === 0) return html + `<div class="empty">${tr('За этот период данных нет')}</div>`;

    const K = rep.kinds;
    const grp = (name, g, all) => `<div class="grp ${all ? 'all' : ''}"><div class="gt"><span>${name}</span><b>${L.fmtMin(g.minutes)}</b></div>
      <div class="gs">${pct(g.pctSum)} ${tr('суммарно')} · ${tr('норма')} ${g.completion === null ? '—' : pct(g.completion)}</div></div>`;
    html += `<div class="card">${grp(tr('Учёба'), K.study)}${grp(tr('Привычки'), K.habit)}${grp(tr('Вместе'), K.all, true)}</div>`;

    const info = [];
    if (rep.days > 1) info.push([tr('Прошло дней'), rep.days], [tr('В среднем в день'), L.fmtMin(K.all.minutes / rep.days)]);
    info.push([tr('Дней с полным минимумом'), rep.reqDays ? tr('{a} из {b}', { a: rep.okDays, b: rep.reqDays }) : '—']);
    if (rep.offDays > 0) info.push([tr('Выходных дней (серия заморожена)'), rep.offDays]);
    info.push([tr('Серия сейчас / рекорд'), `${st.current} / ${st.best} ${tr('дн.')}`]);
    html += `<div class="card">${info.map((r) => `<div class="kv"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}</div>`;
    html += `<div class="muted small" style="margin:0 4px 6px">${tr('«Суммарно» — все подходы в процентах (100% = один подход, сверх нормы тоже считается). «Норма» — выполнение плана, не больше 100%.')}</div>`;

    const KT = [['all', tr('Вместе')], ['study', tr('Учёба')], ['habit', tr('Привычки')]];
    html += `<h2>${tr('Подробнее')}</h2><div class="seg">${KT.map((p) => `<button class="${ui.kind === p[0] ? 'on' : ''}" data-a="ckind" data-v="${p[0]}">${p[1]}</button>`).join('')}</div>`;

    html += balanceBlock(rep);
    html += rowsCard(pr, idx, tk);
    const items = rep.acts.filter((x) => ui.kind === 'all' || x.act.kind === ui.kind);
    if (items.length) html += `<h2>${tr('По активностям')}</h2>` + items.map(detailCard).join('');
    return html;
  }

  /* ---------------- экран «Настройки» ---------------- */
  function viewSettings() {
    const act = state.activities;
    const row = (a, i) => `<div class="setrow ${a.archived ? 'arch' : ''}"><span class="dot" style="--c:${a.color}"></span>
      <div class="nm">${esc(label(a))}<small>${tr(KIND[a.kind])} · ${a.block} ${tr('мин')} × ${a.goal} ${a.period === 'day' ? tr('в день') : tr('в неделю')}${a.archived ? ' · ' + tr('в архиве') : ''}</small></div>
      <button class="mini" data-a="up" data-id="${a.id}" ${i === 0 ? 'disabled' : ''} aria-label="${tr('Выше')}">↑</button>
      <button class="mini" data-a="down" data-id="${a.id}" ${i === act.length - 1 ? 'disabled' : ''} aria-label="${tr('Ниже')}">↓</button>
      <button class="mini" data-a="edit" data-id="${a.id}" aria-label="${tr('Изменить')}">✎</button></div>`;
    const th = state.settings.theme;
    const themes = THEMES.map((t) => `<button class="theme ${th === t.id ? 'on' : ''}" data-a="theme" data-v="${t.id}" style="--pb:${t.pv[0]};--pc:${t.pv[1]};--pa:${t.pv[2]}">
      <span class="pv"></span>${tr(t.name)}${t.premium && !state.settings.pro ? ' 🔒' : ''}</button>`).join('');
    const last = state.settings.lastExport ? L.fmtDate(state.settings.lastExport) : tr('ещё не делалась');
    const langs = LANGS.map((l) => `<button class="theme ${LANG === l[0] ? 'on' : ''}" data-a="lang" data-v="${l[0]}">${l[1]}</button>`).join('');
    return `<h2>${tr('Активности')}</h2><div class="card">${act.map(row).join('') || `<div class="empty">${tr('Пусто')}</div>`}
      <button class="btn ghost full" data-a="new">+ ${tr('Новая активность')}</button></div>
      <h2>${tr('Язык')}</h2><div class="themes">${langs}</div>
      <h2>${tr('Тема оформления')}</h2><div class="themes">${themes}</div>
      <h2>${tr('Данные')}</h2><div class="card">
        <div class="small muted">${tr('Всё хранится только на этом телефоне. Если очистишь данные браузера — история пропадёт, поэтому иногда делай копию.')}</div>
        <button class="btn ghost full" data-a="export">${tr('Скачать копию (JSON)')}</button>
        <button class="btn ghost full" data-a="import">${tr('Загрузить копию')}</button>
        <button class="btn danger full" data-a="reset">${tr('Стереть всё')}</button>
        <div class="small muted" style="margin-top:10px">${tr('Записей: {n} · последняя копия: {d}', { n: state.entries.length, d: last })}</div></div>`;
  }

  /* ---------------- шторки ---------------- */
  function sheetTag(s) {
    const a = actById(s.id);
    const last = state.settings.lastTag[a.id];
    return `<h3>${esc(label(a))}</h3><p class="hint">${tr('Что именно делал(а)?')}${s.n > 1 ? ' ' + tr('Подходов: {n}', { n: s.n }) : ''}</p>
      <div class="chipgrid">${a.tags.map((t, i) => `<button class="${t === last ? 'on' : ''}" data-a="pick-tag" data-i="${i}">${esc(t)}</button>`).join('')}
      <button data-a="pick-tag" data-i="-1">${tr('Без темы')}</button><button data-a="tag-new-pick">+ ${tr('Новая тема')}</button></div>
      <div class="actions"><button class="btn ghost" data-a="sheet-close">${tr('Отмена')}</button></div>`;
  }

  function sheetEarly(s) {
    const a = actById(s.id);
    return `<h3>${tr('Подход ещё не набран')}</h3><p class="hint">${tr('Прошло {m} мин из {b}. Минимум не достигнут — как записать?', { m: s.min, b: a.block })}</p>
      <div class="actions" style="flex-direction:column">
        <button class="btn" data-a="early-block">${tr('Засчитать как подход')} (+${pct(100 / a.goal)})</button>
        <button class="btn ghost" data-a="early-minutes">${tr('Записать только {m} мин, без процентов', { m: s.min })}</button>
        <button class="btn ghost" data-a="sheet-close">${tr('Продолжить таймер')}</button>
        <button class="btn danger" data-a="early-cancel">${tr('Сбросить таймер')}</button></div>`;
  }

  function dateBtn(field, value) {
    return `<button class="datebtn" data-a="pick-date" data-field="${field}">📅 ${L.fmtDate(value)}</button>`;
  }

  function sheetEdit(s) {
    const d = s.draft, isNew = !s.id;
    const sw = COLORS.map((c) => `<label style="--c:${c}"><input type="radio" name="color" data-f="color" value="${c}" ${c === d.color ? 'checked' : ''}><span></span></label>`).join('');
    const tags = d.tags.map((t, i) => `<span class="tg">${esc(t)}<button data-a="tag-del" data-i="${i}" aria-label="${tr('Убрать тему')}">✕</button></span>`).join('');
    return `<h3>${isNew ? tr('Новая активность') : tr('Изменить активность')}</h3>
      <label class="f">${tr('Значок и название')}</label>
      <div class="namerow"><button class="iconbtn ${d.icon ? '' : 'empty'}" data-a="pick-icon" aria-label="${tr('Выбрать значок')}">${d.icon ? esc(d.icon) : '＋'}</button>
      <input type="text" data-f="name" value="${esc(d.name)}" maxlength="40"></div>
      <div class="two"><div><label class="f">${tr('Тип')}</label><select data-f="kind"><option value="study" ${d.kind === 'study' ? 'selected' : ''}>${tr('Учёба')}</option><option value="habit" ${d.kind === 'habit' ? 'selected' : ''}>${tr('Привычка')}</option></select></div>
      <div><label class="f">${tr('Один подход, мин')}</label><input type="number" data-f="block" min="1" max="600" value="${esc(d.block)}" inputmode="numeric"></div></div>
      <div class="two"><div><label class="f">${tr('Норма (подходов)')}</label><input type="number" data-f="goal" min="1" max="50" value="${esc(d.goal)}" inputmode="numeric"></div>
      <div><label class="f">${tr('Период нормы')}</label><select data-f="period"><option value="day" ${d.period === 'day' ? 'selected' : ''}>${tr('в день')}</option><option value="week" ${d.period === 'week' ? 'selected' : ''}>${tr('в неделю')}</option></select></div></div>
      <label class="f">${tr('Темы (необязательно)')}</label>
      <div class="tagbox">${tags}<button class="tg add" data-a="tag-add">+ ${tr('Тема')}</button></div>
      <label class="f">${isNew ? tr('С какого дня считать') : tr('Считать с даты')}</label>${dateBtn('from', d.from)}
      ${isNew ? `<p class="hint" style="margin:6px 0 0">${tr('Если выбрать прошедшую дату, приложение предложит заполнить прошедшие дни автоматически.')}</p>` : ''}
      <label class="f">${tr('Цвет')}</label><div class="swatches">${sw}</div>
      ${d.period === 'day' ? `<label class="check"><input type="checkbox" data-f="required" ${d.required ? 'checked' : ''}> ${tr('Нужна для серии (дневная норма обязательна)')}</label>` : ''}
      <p class="hint" style="margin-top:10px">${tr('Длина подхода влияет только на новые записи — старые не меняются.')}</p>
      <div class="actions"><button class="btn" data-a="save-act" data-id="${s.id || ''}">${tr('Сохранить')}</button><button class="btn ghost" data-a="sheet-close">${tr('Отмена')}</button></div>
      ${isNew ? '' : `<div class="actions"><button class="btn ghost" data-a="open-fill" data-id="${s.id}">${tr('Заполнить задним числом')}</button></div>
      <div class="actions"><button class="btn ghost" data-a="archive" data-id="${s.id}">${actById(s.id).archived ? tr('Вернуть из архива') : tr('В архив')}</button><button class="btn danger" data-a="delete-act" data-id="${s.id}">${tr('Удалить')}</button></div>`}`;
  }

  function sheetFill(s) {
    const a = actById(s.id), d = s.draft;
    const chips = L.WEEKDAYS.map((w, i) => `<button class="${d.days[i] ? 'on' : ''}" data-a="fill-wd" data-i="${i}">${w}</button>`).join('');
    const tagSel = a.tags.length
      ? `<div><label class="f">${tr('Тема')}</label><select data-f="tag"><option value="">${tr('Без темы')}</option>${a.tags.map((t) => `<option value="${esc(t)}" ${d.tag === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`
      : '<div></div>';
    return `<h3>${tr('Заполнить задним числом')}</h3>
      <p class="hint">«${esc(label(a))}»: ${tr('приложение отметит выполненные подходы за выбранные дни, чтобы статистика не начиналась с нуля. Потом всё можно отменить.')}${a.period === 'day' && a.required !== false ? ' ' + tr('Если не заполнять, дни с даты начала без отметок будут считаться невыполненными, и серия обнулится.') : ''}</p>
      <div class="two"><div><label class="f">${tr('С даты')}</label>${dateBtn('from', d.from)}</div><div><label class="f">${tr('По дату')}</label>${dateBtn('to', d.to)}</div></div>
      <div class="two"><div><label class="f">${tr('Подходов в день (по {b} мин)', { b: a.block })}</label><input type="number" data-f="per" min="1" max="50" value="${esc(d.per)}" inputmode="numeric"></div>${tagSel}</div>
      <label class="f">${tr('В какие дни недели')}</label><div class="wdchips">${chips}</div>
      <label class="check"><input type="checkbox" data-f="skip" ${d.skip ? 'checked' : ''}> ${tr('Не трогать дни, где уже есть записи')}</label>
      <div class="preview" id="fill-preview"></div>
      <div class="actions"><button class="btn" data-a="fill-go">${tr('Заполнить')}</button><button class="btn ghost" data-a="sheet-close">${tr('Не нужно')}</button></div>`;
  }

  function sheetOff(s) {
    const o = state.off[s.day] || {}, all = o.all === true, acts = o.acts || [];
    const cand = state.activities.filter((a) => a.period === 'day' && a.required !== false && !a.archived && a.from <= s.day);
    const list = cand.map((a) => `<label class="check"><input type="checkbox" data-a="off-act" data-id="${a.id}" ${acts.indexOf(a.id) >= 0 ? 'checked' : ''} ${all ? 'disabled' : ''}> ${esc(label(a))}</label>`).join('');
    return `<h3>🌙 ${tr('Выходной')} · ${L.dayLabel(s.day)}</h3>
      <p class="hint">${tr('В выходной серия замораживается: не обрывается и не растёт. Подходит для болезни и отдыха. Если что-то сделаешь, запишется как обычно.')}</p>
      <button class="btn ${all ? 'ghost' : ''} full" data-a="off-all">${all ? tr('Отменить выходной') : tr('Сделать весь день выходным')}</button>
      ${cand.length ? `<label class="f">${tr('Или отключить только часть пунктов на этот день')}</label>${list}` : ''}
      <div class="actions"><button class="btn ghost" data-a="sheet-close">${tr('Готово')}</button></div>`;
  }

  function renderSheet() {
    const s = ui.sheet, el = $('sheet');
    if (!s) { el.innerHTML = ''; el.className = ''; return; }
    const old = el.querySelector('.sheet'), top = old ? old.scrollTop : 0;
    const body = s.type === 'tag' ? sheetTag(s) : s.type === 'early' ? sheetEarly(s) : s.type === 'fill' ? sheetFill(s) : s.type === 'off' ? sheetOff(s) : sheetEdit(s);
    el.className = 'open';
    el.innerHTML = `<div class="backdrop" data-a="sheet-close"></div><div class="sheet" role="dialog" aria-modal="true">${body}</div>`;
    const n = el.querySelector('.sheet');
    if (n && top) n.scrollTop = top;
    if (s.type === 'fill') updateFillPreview();
  }

  /* ---------------- окна поверх: календарь и вопрос ---------------- */
  function calHtml(c) {
    const idx = L.index(state.entries), tk = L.today();
    const y = +c.month.slice(0, 4), m = +c.month.slice(5, 7) - 1;
    if (c.view === 'months') {
      const cells = L.MONTHS.map((nm, i) => {
        const key = y + '-' + L.pad(i + 1);
        const fut = key > tk.slice(0, 7);
        return `<button class="${key === c.month.slice(0, 7) ? 'cur' : ''}" data-a="cal-month" data-v="${i}" ${fut ? 'disabled' : ''}>${cap(nm)}</button>`;
      }).join('');
      return `<div class="daynav"><button class="arrow" data-a="cal-prev" aria-label="${tr('Прошлый год')}">‹</button><div class="daytitle static">${y}</div>
        <button class="arrow" data-a="cal-next" aria-label="${tr('Следующий год')}" ${y >= +tk.slice(0, 4) ? 'disabled' : ''}>›</button></div>
        <div class="mgrid">${cells}</div>
        <div class="actions"><button class="btn ghost" data-a="dialog-close">${tr('Закрыть')}</button></div>`;
    }
    const grid = L.monthGrid(c.month).map((cell) => dayCell(cell.key, idx, { mark: c.mark, sel: c.sel, out: !cell.inMonth, action: 'cal-day' })).join('');
    let extra = '';
    if (c.mark) {
      const r = L.report(state, idx, c.month, L.monthEnd(c.month), tk);
      extra = `<div class="legend"><span><i class="mk ok"></i>${tr('минимум выполнен')}</span><span><i class="mk miss"></i>${tr('не выполнен')}</span>${Object.keys(state.off).length ? `<span><i class="mk off"></i>${tr('выходной')}</span>` : ''}</div>` +
        (r.reqDays ? `<div class="monthsum">${tr('{m}: минимум выполнен {a} из {b} дн.', { m: cap(L.MONTHS[m]), a: r.okDays, b: r.reqDays })}</div>` : '');
    }
    return `<div class="daynav"><button class="arrow" data-a="cal-prev" aria-label="${tr('Прошлый месяц')}">‹</button>
      <button class="daytitle" data-a="cal-title">${cap(L.MONTHS[m])} ${y} ▾</button>
      <button class="arrow" data-a="cal-next" aria-label="${tr('Следующий месяц')}" ${c.month.slice(0, 7) >= tk.slice(0, 7) ? 'disabled' : ''}>›</button></div>
      <div class="wdays">${L.WEEKDAYS.map((w) => `<span>${w}</span>`).join('')}</div>
      <div class="calgrid">${grid}</div>${extra}
      <div class="actions"><button class="btn ghost" data-a="cal-today">${tr('Сегодня')}</button><button class="btn ghost" data-a="dialog-close">${tr('Закрыть')}</button></div>`;
  }

  function promptHtml(c) {
    return `<h3>${esc(c.title)}</h3>
      <div class="namerow"><button class="iconbtn ${c.icon ? '' : 'empty'}" data-a="tag-icon" aria-label="${tr('Выбрать значок')}">${c.icon ? esc(c.icon) : '＋'}</button>
      <input type="text" id="dlg-input" maxlength="40" placeholder="${esc(c.placeholder || '')}" value="${esc(c.value || '')}" autocomplete="off"></div>
      <p class="hint" style="margin:8px 0 0">${tr('Значок необязательный.')}</p>
      <div class="actions"><button class="btn" data-a="prompt-ok">${tr('Добавить')}</button><button class="btn ghost" data-a="dialog-close">${tr('Отмена')}</button></div>`;
  }

  function emojiHtml() {
    const cats = EMOJI.map((c) => `<div class="sub">${tr(c[0])}</div><div class="emgrid">${c[1].map((e) => `<button data-a="emoji-pick" data-v="${e}">${e}</button>`).join('')}</div>`).join('');
    return `<h3>${tr('Значок')}</h3><div class="emscroll">${cats}</div>
      <label class="f">${tr('Свой значок: вставь любой с клавиатуры телефона')}</label>
      <div class="namerow"><input type="text" id="emoji-input" maxlength="16" placeholder="😀" autocomplete="off"><button class="btn" data-a="emoji-own">OK</button></div>
      <div class="actions"><button class="btn ghost" data-a="emoji-none">${tr('Без значка')}</button><button class="btn ghost" data-a="dialog-close">${tr('Назад')}</button></div>`;
  }

  function applyIcon(v) {
    const c = ui.dialog;
    if (c.purpose === 'activity') { ui.sheet.draft.icon = v; ui.dialog = null; }
    else { c.back.icon = v; ui.dialog = c.back; }
    render();
  }

  function renderDialog() {
    const c = ui.dialog, el = $('dialog');
    if (!c) { el.innerHTML = ''; el.className = ''; return; }
    el.className = 'open';
    el.innerHTML = `<div class="backdrop" data-a="dialog-close"></div><div class="dlg" role="dialog" aria-modal="true">${c.type === 'cal' ? calHtml(c) : c.type === 'emoji' ? emojiHtml() : promptHtml(c)}</div>`;
    if (c.type === 'prompt') { const i = $('dlg-input'); if (i) setTimeout(() => { try { i.focus(); } catch (e) { /* не страшно */ } }, 30); }
  }

  function openCal(purpose, sel, opts) {
    opts = opts || {};
    ui.dialog = { type: 'cal', purpose, sel: sel || null, month: L.monthStart(sel || L.today()), view: opts.view || 'days', mark: !!opts.mark, field: opts.field };
    render();
  }

  function pickDate(key) {
    const c = ui.dialog;
    ui.dialog = null;
    if (c.purpose === 'day') ui.day = key;
    else if (c.purpose === 'anchor') ui.anchor = key;
    else if (c.purpose === 'field' && ui.sheet && ui.sheet.draft) {
      const dr = ui.sheet.draft;
      dr[c.field] = key;
      if (ui.sheet.type === 'fill') {
        if (c.field === 'from' && dr.to < dr.from) dr.to = dr.from;
        if (c.field === 'to' && dr.to < dr.from) dr.from = dr.to;
      }
    }
    render();
  }

  function askTag(purpose) {
    ui.dialog = { type: 'prompt', purpose, title: tr('Новая тема'), placeholder: tr('Например: Грамматика'), value: '', icon: '' };
    render();
  }

  /* ---------------- общий рендер ---------------- */
  function applyTheme() {
    const th = state.settings.theme, root = document.documentElement;
    if (th === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', th);
    try {
      const bg = getComputedStyle(root).getPropertyValue('--bg').trim(), m = document.querySelector('meta[name="theme-color"]');
      if (m && bg) m.setAttribute('content', bg);
    } catch (e) { /* не страшно */ }
  }

  // снимок полосок и «выполнено» до перерисовки, чтобы после неё полоска доехала плавно, а выполненное мягко подсветилось
  function readSnap() {
    const m = {};
    document.querySelectorAll('#app [data-k]').forEach((el) => {
      const i = el.querySelector('.bar > i');
      m[el.dataset.d + ':' + el.dataset.k] = { w: i ? i.style.width : null, done: el.dataset.done, n: el.dataset.n };
    });
    return m;
  }
  function playFx(snap) {
    document.querySelectorAll('#app [data-k]').forEach((el) => {
      const o = snap[el.dataset.d + ':' + el.dataset.k];
      if (!o) return;
      const i = el.querySelector('.bar > i');
      if (i && o.w && o.w !== i.style.width) {
        const to = i.style.width;
        i.style.width = o.w; // сначала старая ширина, через два кадра новая: полоска доедет плавно
        requestAnimationFrame(() => requestAnimationFrame(() => { i.style.width = to; }));
      }
      if (el.dataset.k === 'streak') {
        if (o.done === '0' && el.dataset.done === '1') el.classList.add('glow-gold');
      } else if (el.dataset.done === '1' && o.n !== undefined && Number(el.dataset.n) > Number(o.n)) {
        el.classList.add('glow-ok'); // отметка в уже выполненной (или только что выполненной) активности
      }
    });
  }

  function render() {
    applyTheme();
    const snap = ui.tab === 'today' ? readSnap() : null;
    $('app').innerHTML = ui.tab === 'today' ? viewToday() : ui.tab === 'stats' ? viewStats() : viewSettings();
    if (snap) playFx(snap);
    const N = [['today', '✅', tr('Сегодня')], ['stats', '📊', tr('Статистика')], ['settings', '⚙️', tr('Настройки')]];
    $('nav').innerHTML = N.map((n) => `<button class="${ui.tab === n[0] ? 'on' : ''}" data-a="tab" data-v="${n[0]}"><span>${n[1]}</span>${n[2]}</button>`).join('');
    renderSheet();
    renderDialog();
    renderTimer();
  }

  let toastTimer = null;
  function toast(msg, actionLabel, action) {
    const el = $('toast');
    el.innerHTML = `<span>${esc(msg)}</span>${actionLabel ? `<button id="toastBtn">${esc(actionLabel)}</button>` : ''}`;
    el.className = 'on';
    if (actionLabel) $('toastBtn').onclick = () => { el.className = ''; action(); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = ''; }, actionLabel ? 8000 : 4000);
  }

  /* ---------------- форма активности ---------------- */
  function openEdit(id) {
    const a = id && actById(id);
    const draft = a
      ? { icon: a.icon || '', name: a.name, kind: a.kind, block: String(a.block), goal: String(a.goal), period: a.period, tags: a.tags.slice(), color: a.color, from: a.from, required: a.required !== false }
      : { icon: '', name: '', kind: 'study', block: '40', goal: '1', period: 'day', tags: [], color: COLORS[state.activities.length % COLORS.length], from: L.today(), required: true };
    ui.sheet = { type: 'edit', id: id || null, draft };
    render();
  }

  // проверяет форму и записывает активность; возвращает её или null
  function commitDraft(id) {
    const d = ui.sheet.draft;
    const name = String(d.name || '').trim();
    const block = Math.round(Number(d.block)), goal = Math.round(Number(d.goal));
    if (!name) { toast(tr('Введи название')); return null; }
    if (!(block >= 1)) { toast(tr('Длина подхода — минимум 1 минута')); return null; }
    if (!(goal >= 1)) { toast(tr('Норма — минимум 1 подход')); return null; }
    const data = { icon: d.icon || '', name, block, goal, tags: d.tags.slice(), kind: d.kind, period: d.period, color: d.color, from: d.from || L.today(), required: !!d.required };
    let a;
    if (id) { a = actById(id); Object.assign(a, data); }
    else { a = Object.assign({ id: uid(), archived: false }, data); state.activities.push(a); }
    save();
    return a;
  }

  /* ---------------- автозаполнение прошлого ---------------- */
  function openFill(actId) {
    const a = actById(actId), yest = L.addDays(L.today(), -1);
    const days = [false, false, false, false, false, false, false];
    if (a.period === 'day') days.fill(true);
    else { const g = Math.min(a.goal, 7); for (let i = 0; i < g; i++) days[Math.floor((i * 7) / g)] = true; }
    ui.sheet = { type: 'fill', id: actId, draft: { from: a.from < yest ? a.from : yest, to: yest, per: String(a.period === 'day' ? a.goal : 1), days, skip: true, tag: '' } };
    render();
  }

  function fillPlan() {
    const s = ui.sheet, dr = s.draft, a = actById(s.id);
    const per = Math.round(Number(dr.per));
    if (!(per >= 1)) return { err: tr('Укажи, сколько подходов в день') };
    if (dr.from > dr.to) return { err: tr('Начальная дата позже конечной') };
    if (!dr.days.some(Boolean)) return { err: tr('Выбери хотя бы один день недели') };
    const all = L.range(dr.from, dr.to);
    if (all.length > 3660) return { err: tr('Слишком большой период (максимум 10 лет)') };
    const idx = L.index(state.entries), days = [];
    all.forEach((k) => {
      if (!dr.days[(L.parseKey(k).getDay() + 6) % 7]) return;
      if (dr.skip) { const r = L.rec(idx, k, a.id); if (r.n > 0 || r.m > 0) return; }
      days.push(k);
    });
    return { days, per, block: a.block };
  }

  function updateFillPreview() {
    const el = $('fill-preview');
    if (!el || !ui.sheet || ui.sheet.type !== 'fill') return;
    const p = fillPlan();
    if (p.err) { el.className = 'preview err'; el.textContent = p.err; return; }
    el.className = 'preview';
    const total = p.days.length * p.per;
    el.textContent = p.days.length
      ? tr('Будет добавлено: {d} дн. × {p} подх. = {t} подх. ({m})', { d: p.days.length, p: p.per, t: total, m: L.fmtMin(total * p.block) })
      : tr('Подходящих дней нет');
  }

  function doFill() {
    const s = ui.sheet, a = actById(s.id), p = fillPlan();
    if (p.err) { toast(p.err); return; }
    if (!p.days.length) { toast(tr('Нет подходящих дней: везде уже есть записи')); return; }
    const ids = [], tag = s.draft.tag || '', oldFrom = a.from;
    p.days.forEach((k) => {
      const id = uid(); ids.push(id);
      state.entries.push({ id, a: a.id, d: k, t: L.parseKey(k).getTime() + 12 * 3600 * 1000, n: p.per, m: p.per * a.block, tag, auto: true });
    });
    if (s.draft.from < a.from) a.from = s.draft.from;
    ui.sheet = null; save(); render();
    toast(tr('Заполнено дней: {n}', { n: p.days.length }), tr('Отменить'), () => {
      state.entries = state.entries.filter((e) => ids.indexOf(e.id) < 0);
      a.from = oldFrom; save(); render();
    });
  }

  /* ---------------- экспорт / импорт ---------------- */
  function exportData() {
    state.settings.lastExport = L.today(); save();
    const blob = new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'habit-study-' + L.today() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    render();
  }

  function importData(file) {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const s = JSON.parse(rd.result);
        if (!valid(s)) throw new Error('bad');
        if (!confirm(tr('Заменить все текущие данные данными из файла? (Записей в файле: {n})', { n: s.entries.length }))) return;
        if (!s.settings || !s.settings.lang) { s.settings = s.settings || {}; s.settings.lang = state.settings.lang; }
        state = normalize(s); applyLang(); save(); ui.day = L.today(); render(); toast(tr('Данные загружены'));
      } catch (e) { toast(tr('Файл не похож на копию этого приложения')); }
    };
    rd.readAsText(file);
  }

  /* ---------------- обработка нажатий ---------------- */
  function move(id, dir) {
    const i = state.activities.findIndex((a) => a.id === id), j = i + dir;
    if (i < 0 || j < 0 || j >= state.activities.length) return;
    const t = state.activities[i]; state.activities[i] = state.activities[j]; state.activities[j] = t;
    save(); render();
  }

  function saveOff(day, o) {
    o.all = !!o.all;
    if (!o.all && (!o.acts || !o.acts.length)) delete state.off[day]; else state.off[day] = o;
    save(); render();
  }

  const H = {
    'tab': (el) => { ui.tab = el.dataset.v; window.scrollTo(0, 0); render(); },

    // день
    'week-prev': () => { ui.day = L.addDays(ui.day, -7); render(); },
    'week-next': () => { const n = L.addDays(ui.day, 7), tk = L.today(); ui.day = n > tk ? tk : n; render(); },
    'day-set': (el) => { ui.day = el.dataset.v; render(); },
    'day-today': () => { ui.day = L.today(); render(); },
    'open-cal': () => openCal('day', ui.day, { mark: true }),

    // подходы и таймер
    'add': (el) => startAdd(el.dataset.id, 1, ui.day),
    'undo': (el) => undoLast(el.dataset.id),
    'del': (el) => deleteEntry(el.dataset.id),
    'timer': (el) => startTimer(el.dataset.id),
    'timer-done': () => finishTimer(),
    'timer-cancel': () => { if (confirm(tr('Сбросить таймер? Время не будет записано.'))) { setTimer(null); render(); } },
    'pick-tag': (el) => {
      const s = ui.sheet, a = actById(s.id), i = Number(el.dataset.i);
      ui.sheet = null;
      addEntry(s.id, i >= 0 ? a.tags[i] : '', s.n, null, s.day);
    },
    'tag-new-pick': () => askTag('tag-pick'),
    'early-block': () => { const s = ui.sheet; setTimer(null); ui.sheet = null; startAdd(s.id, 1, s.day); },
    'early-minutes': () => { const s = ui.sheet; setTimer(null); ui.sheet = null; addEntry(s.id, '', 0, Math.max(1, s.min), s.day); },
    'early-cancel': () => { setTimer(null); ui.sheet = null; render(); },
    'sheet-close': () => { ui.sheet = null; render(); },

    // календарь и окна
    'dialog-close': () => { const c = ui.dialog; ui.dialog = (c && c.type === 'emoji' && c.back) ? c.back : null; render(); },
    'cal-prev': () => {
      const c = ui.dialog;
      c.month = c.view === 'months' ? (+c.month.slice(0, 4) - 1) + c.month.slice(4) : L.shiftAnchor('month', c.month, -1);
      render();
    },
    'cal-next': () => {
      const c = ui.dialog;
      c.month = c.view === 'months' ? (+c.month.slice(0, 4) + 1) + c.month.slice(4) : L.shiftAnchor('month', c.month, 1);
      render();
    },
    'cal-title': () => { ui.dialog.view = 'months'; render(); },
    'cal-month': (el) => {
      const c = ui.dialog, mk = c.month.slice(0, 4) + '-' + L.pad(+el.dataset.v + 1) + '-01';
      if (c.purpose === 'anchor' && ui.period === 'month') { pickDate(mk); return; }
      c.month = mk; c.view = 'days'; render();
    },
    'cal-day': (el) => pickDate(el.dataset.v),
    'cal-today': () => pickDate(L.today()),
    'prompt-ok': () => {
      const dg = ui.dialog, name = String(dg.value || '').trim().replace(/\s+/g, ' ');
      if (!name) { toast(tr('Напиши название темы')); return; }
      const full = dg.icon ? dg.icon + ' ' + name : name;
      if (dg.purpose === 'tag-draft') {
        const tags = ui.sheet.draft.tags;
        if (tags.some((t) => t.toLowerCase() === full.toLowerCase())) { toast(tr('Такая тема уже есть')); return; }
        tags.push(full); ui.dialog = null; render();
      } else if (dg.purpose === 'tag-pick') {
        const s = ui.sheet, a = actById(s.id);
        const ex = a.tags.find((t) => t.toLowerCase() === full.toLowerCase());
        if (!ex) a.tags.push(full);
        ui.dialog = null; ui.sheet = null;
        addEntry(a.id, ex || full, s.n, null, s.day);
      }
    },

    // значки
    'pick-icon': () => { ui.dialog = { type: 'emoji', purpose: 'activity', back: null }; render(); },
    'tag-icon': () => { ui.dialog = { type: 'emoji', purpose: 'tag', back: ui.dialog }; render(); },
    'emoji-pick': (el) => applyIcon(el.dataset.v),
    'emoji-own': () => {
      const v = firstGlyph($('emoji-input').value);
      if (!v) { toast(tr('Вставь значок в поле')); return; }
      applyIcon(v);
    },
    'emoji-none': () => applyIcon(''),

    // выходные
    'open-off': () => { ui.sheet = { type: 'off', day: ui.day }; render(); },
    'off-all': () => { const o = state.off[ui.sheet.day] || {}; o.all = !o.all; saveOff(ui.sheet.day, o); },
    'off-act': (el) => {
      const o = state.off[ui.sheet.day] || {}, acts = o.acts || [], i = acts.indexOf(el.dataset.id);
      if (i >= 0) acts.splice(i, 1); else acts.push(el.dataset.id);
      o.acts = acts; saveOff(ui.sheet.day, o);
    },

    // статистика
    'period': (el) => { ui.period = el.dataset.v; ui.anchor = L.today(); render(); },
    'p-prev': () => { ui.anchor = L.shiftAnchor(ui.period, ui.anchor, -1); render(); },
    'p-next': () => { ui.anchor = L.shiftAnchor(ui.period, ui.anchor, 1); render(); },
    'p-pick': () => openCal('anchor', ui.anchor, { mark: true, view: ui.period === 'month' ? 'months' : 'days' }),
    'ckind': (el) => { ui.kind = el.dataset.v; render(); },

    // настройки
    'theme': (el) => {
      const t = THEMES.find((x) => x.id === el.dataset.v);
      if (!t) return;
      if (t.premium && !state.settings.pro) { toast(tr('Эта тема будет доступна позже')); return; }
      state.settings.theme = t.id; save(); render();
    },
    'lang': (el) => { state.settings.lang = el.dataset.v; applyLang(); save(); render(); },
    'up': (el) => move(el.dataset.id, -1),
    'down': (el) => move(el.dataset.id, 1),
    'new': () => openEdit(null),
    'edit': (el) => openEdit(el.dataset.id),
    'pick-date': (el) => openCal('field', ui.sheet.draft[el.dataset.field], { field: el.dataset.field }),
    'tag-add': () => askTag('tag-draft'),
    'tag-del': (el) => { ui.sheet.draft.tags.splice(Number(el.dataset.i), 1); render(); },
    'save-act': (el) => {
      const id = el.dataset.id || null;
      const a = commitDraft(id);
      if (!a) return;
      ui.sheet = null;
      if (!id && a.from < L.today()) openFill(a.id); else render();
    },
    'open-fill': (el) => { const a = commitDraft(el.dataset.id); if (a) openFill(a.id); },
    'fill-wd': (el) => { const d = ui.sheet.draft.days, i = Number(el.dataset.i); d[i] = !d[i]; render(); },
    'fill-go': () => doFill(),
    'archive': (el) => { const a = actById(el.dataset.id); a.archived = !a.archived; ui.sheet = null; save(); render(); },
    'delete-act': (el) => {
      const a = actById(el.dataset.id), n = state.entries.filter((e) => e.a === a.id).length;
      if (!confirm(tr('Удалить «{name}» вместе со всеми записями ({n})? Это нельзя отменить. Если хочешь сохранить историю — лучше отправь в архив.', { name: a.name, n: n }))) return;
      state.activities = state.activities.filter((x) => x.id !== a.id);
      state.entries = state.entries.filter((e) => e.a !== a.id);
      ui.sheet = null; save(); render();
    },
    'export': exportData,
    'import': () => $('importFile').click(),
    'reset': () => {
      if (!confirm(tr('Стереть ВСЕ данные на этом устройстве? Сначала лучше сделать копию.'))) return;
      if (!confirm(tr('Точно стереть? Это необратимо.'))) return;
      const keepLang = state.settings.lang;
      setTimer(null); state = normalize(seed()); state.settings.lang = keepLang; applyLang(); save(); ui.day = L.today(); render();
    }
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest ? e.target.closest('[data-a]') : null;
    if (!el || el.disabled) return;
    const fn = H[el.dataset.a];
    if (fn) fn(el);
  });

  // поля форм сразу пишутся в черновик, поэтому перерисовка (например, после добавления темы) ничего не стирает
  function onField(e) {
    const el = e.target;
    if (!el || !el.dataset) return;
    if (el.id === 'dlg-input' && ui.dialog) { ui.dialog.value = el.value; return; }
    const f = el.dataset.f;
    if (!f || !ui.sheet || !ui.sheet.draft) return;
    const dr = ui.sheet.draft;
    if (el.type === 'checkbox') dr[f] = el.checked;
    else if (el.type === 'radio') { if (el.checked) dr[f] = el.value; }
    else dr[f] = el.value;
    if (ui.sheet.type === 'fill') updateFillPreview();
    if (f === 'period' && ui.sheet.type === 'edit') renderSheet();
  }
  document.addEventListener('input', onField);
  document.addEventListener('change', onField);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (ui.dialog) H['dialog-close'](); else if (ui.sheet) { ui.sheet = null; render(); }
    } else if (e.key === 'Enter' && ui.dialog && ui.dialog.type === 'prompt') {
      e.preventDefault(); H['prompt-ok']();
    } else if (e.key === 'Enter' && ui.dialog && ui.dialog.type === 'emoji') {
      e.preventDefault(); H['emoji-own']();
    }
  });
  $('importFile').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) importData(f); e.target.value = ''; });

  // если приложение открыто после полуночи — перейти на новый «сегодня»
  let lastDay = L.today();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    const now = L.today();
    if (now !== lastDay) { if (ui.day === lastDay) ui.day = now; if (ui.anchor === lastDay) ui.anchor = now; lastDay = now; }
    if (!ui.dialog) render();
  });

  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* не страшно */ }

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }

  applyLang();
  render();
})();
