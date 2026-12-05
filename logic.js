/* Логика подсчёта. Никакого DOM: только данные -> числа.
   Всё (проценты, часы, стрики, отчёты) считается из списка записей (entries),
   вручную ничего не хранится. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Logic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- язык: названия месяцев, дней недели и единиц (ru / uk / en) ---------- */
  var LANGS = {
    ru: {
      months: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
      short: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
      wd: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], min: 'мин', hour: 'ч', all: 'За всё время'
    },
    uk: {
      months: ['січень', 'лютий', 'березень', 'квітень', 'травень', 'червень', 'липень', 'серпень', 'вересень', 'жовтень', 'листопад', 'грудень'],
      short: ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру'],
      wd: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'], min: 'хв', hour: 'год', all: 'За весь час'
    },
    en: {
      months: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'],
      short: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      wd: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], min: 'min', hour: 'h', all: 'All time'
    }
  };
  var MONTHS = [], MONTHS_S = [], WEEKDAYS = [], U = LANGS.ru, curLang = 'ru';
  // массивы меняются «на месте», чтобы ссылки на них в других файлах оставались верными
  function setLang(l) {
    if (!LANGS[l]) l = 'ru';
    curLang = l; U = LANGS[l];
    [[MONTHS, U.months], [MONTHS_S, U.short], [WEEKDAYS, U.wd]].forEach(function (p) {
      p[0].length = 0;
      for (var i = 0; i < p[1].length; i++) p[0].push(p[1][i]);
    });
  }
  setLang('ru');

  /* ---------- даты (ключ дня: "2026-11-09", местное время) ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function today() { return dateKey(new Date()); }
  function addDays(k, n) { var d = parseKey(k); d.setDate(d.getDate() + n); return dateKey(d); }
  function weekStart(k) { var d = parseKey(k); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dateKey(d); }
  function monthStart(k) { return k.slice(0, 7) + '-01'; }
  function monthEnd(k) { var d = parseKey(k); return dateKey(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
  function range(from, to) {
    var out = [], k = from, guard = 0;
    while (k <= to && guard++ < 4000) { out.push(k); k = addDays(k, 1); }
    return out;
  }
  function maxKey(a, b) { return a > b ? a : b; }
  function minKey(a, b) { return a < b ? a : b; }

  /* ---------- форматирование ---------- */
  function fmtMin(m) {
    m = Math.round(m);
    var h = Math.floor(m / 60), r = m % 60;
    if (h === 0) return r + ' ' + U.min;
    return h + ' ' + U.hour + ' ' + pad(r) + ' ' + U.min;
  }
  function fmtPct(p) { return Math.round(p) + '%'; }
  function dayLabel(k) {
    var d = parseKey(k);
    return WEEKDAYS[(d.getDay() + 6) % 7] + ', ' + d.getDate() + ' ' + MONTHS_S[d.getMonth()];
  }

  /* ---------- индекс записей: день -> активность -> {n, m, tags} ---------- */
  function index(entries) {
    var idx = {};
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      var day = idx[e.d] || (idx[e.d] = {});
      var rec = day[e.a] || (day[e.a] = { n: 0, m: 0, tags: {} });
      rec.n += e.n;
      rec.m += e.m;
      var tg = e.tag || '';
      var t = rec.tags[tg] || (rec.tags[tg] = { n: 0, m: 0 });
      t.n += e.n;
      t.m += e.m;
    }
    return idx;
  }
  function rec(idx, day, actId) {
    var d = idx[day];
    return (d && d[actId]) || { n: 0, m: 0, tags: {} };
  }

  /* ---------- один день ---------- */
  // выходной: state.off[день] = { all: true } (весь день) и/или { acts: [id, ...] } (только эти пункты)
  function isOff(state, day, actId) {
    var o = state.off && state.off[day];
    return !!o && (o.all === true || (Array.isArray(o.acts) && o.acts.indexOf(actId) >= 0));
  }

  function isRequired(a, day) {
    return a.period === 'day' && a.required !== false && !a.archived && a.from <= day;
  }

  // 'ok' — весь обязательный минимум выполнен; 'miss' — нет; 'off' — все обязательные пункты в выходной;
  // 'none' — в этот день обязательных пунктов не существовало
  function dayState(state, idx, day) {
    var total = 0, req = 0, done = 0;
    for (var i = 0; i < state.activities.length; i++) {
      var a = state.activities[i];
      if (!isRequired(a, day)) continue;
      total++;
      if (isOff(state, day, a.id)) continue;
      req++;
      if (rec(idx, day, a.id).n >= a.goal) done++;
    }
    if (total === 0) return 'none';
    if (req === 0) return 'off';
    return done === req ? 'ok' : 'miss';
  }

  // true — минимум выполнен, false — нет, null — день без требований (нет пунктов или выходной)
  function dayComplete(state, idx, day) {
    var st = dayState(state, idx, day);
    return st === 'ok' ? true : st === 'miss' ? false : null;
  }

  function weekCount(idx, act, day) {
    var s = weekStart(day), n = 0;
    for (var i = 0; i < 7; i++) n += rec(idx, addDays(s, i), act.id).n;
    return n;
  }

  function dayInfo(state, idx, day) {
    var rows = [], reqTotal = 0, reqDone = 0, minutes = 0;
    for (var i = 0; i < state.activities.length; i++) {
      var a = state.activities[i];
      var r = rec(idx, day, a.id);
      minutes += r.m;
      var skipped = isOff(state, day, a.id);
      if (isRequired(a, day) && !skipped) { reqTotal++; if (r.n >= a.goal) reqDone++; }
      if (a.archived && !r.n && !r.m) continue;
      if (a.from > day && !r.n && !r.m) continue; // активность ещё не существовала
      rows.push({
        act: a, n: r.n, m: r.m, tags: r.tags, skipped: skipped,
        pct: a.goal > 0 ? (r.n / a.goal) * 100 : 0,
        weekN: a.period === 'week' ? weekCount(idx, a, day) : null
      });
    }
    return { rows: rows, reqTotal: reqTotal, reqDone: reqDone, minutes: minutes, complete: reqTotal === 0 ? null : reqDone === reqTotal,
      off: dayState(state, idx, day) === 'off', offAll: !!(state.off && state.off[day] && state.off[day].all) };
  }

  /* ---------- стрики ---------- */
  function earliest(state, idx) {
    var e = null, i;
    for (i = 0; i < state.activities.length; i++) { var f = state.activities[i].from; if (f && (e === null || f < e)) e = f; }
    for (var d in idx) if (e === null || d < e) e = d;
    return e;
  }

  // Выходной замораживает серию: она не обрывается и не растёт. Сегодняшний ещё не выполненный день серию не рвёт.
  function streaks(state, idx, todayKey) {
    var cur = 0, d = todayKey, guard = 0;
    var t = dayState(state, idx, d);
    if (t !== 'ok' && t !== 'off') d = addDays(d, -1);
    while (guard++ < 4000) {
      var st = dayState(state, idx, d);
      if (st === 'ok') cur++;
      else if (st !== 'off') break;
      d = addDays(d, -1);
    }
    var best = 0, run = 0, start = earliest(state, idx);
    if (start) {
      var all = range(start, todayKey);
      for (var i = 0; i < all.length; i++) {
        var r = dayState(state, idx, all[i]);
        if (r === 'ok') { run++; if (run > best) best = run; }
        else if (r === 'off') { /* заморожено */ }
        else if (all[i] === todayKey && r === 'miss') { /* сегодня не закончен */ }
        else run = 0;
      }
    }
    if (cur > best) best = cur;
    return { current: cur, best: best };
  }

  /* ---------- отчёт за период ---------- */
  function emptyAgg() { return { minutes: 0, pctSum: 0, capped: 0, expected: 0 }; }

  function report(state, idx, from, to, todayKey) {
    var end = minKey(to, todayKey);
    var days = from <= end ? range(from, end) : [];
    var singleDay = from === to;
    var acts = [];
    var kinds = { study: emptyAgg(), habit: emptyAgg(), all: emptyAgg() };

    for (var i = 0; i < state.activities.length; i++) {
      var a = state.activities[i];
      var n = 0, m = 0, tags = {}, daysDone = 0, applicable = 0, capped = 0, expected = 0;
      var lvl = { 2: 0, 3: 0, 5: 0 }, weeks = [];

      for (var j = 0; j < days.length; j++) {
        var d = days[j], r = rec(idx, d, a.id);
        n += r.n; m += r.m;
        for (var tg in r.tags) {
          var t = tags[tg] || (tags[tg] = { n: 0, m: 0 });
          t.n += r.tags[tg].n; t.m += r.tags[tg].m;
        }
        if (a.period === 'day' && d >= a.from && !isOff(state, d, a.id)) {
          applicable++;
          expected += a.goal;
          capped += Math.min(r.n, a.goal);
          if (r.n >= a.goal) daysDone++;
          [2, 3, 5].forEach(function (L) { if (r.n >= a.goal * L) lvl[L]++; });
        }
      }

      if (a.period === 'week' && !singleDay && days.length) {
        var ws = weekStart(from);
        while (ws <= end) {
          var we = addDays(ws, 6), wn = 0;
          for (var k = 0; k < 7; k++) wn += rec(idx, addDays(ws, k), a.id).n;
          if (we >= a.from) {
            weeks.push({ start: ws, n: wn, goal: a.goal, done: wn >= a.goal });
            expected += a.goal;
            capped += Math.min(wn, a.goal);
          }
          ws = addDays(ws, 7);
        }
      }

      if (a.archived && !n && !m) continue;
      if (a.from > end && !n && !m) continue;

      var pctSum = a.goal > 0 ? (n / a.goal) * 100 : 0;
      var item = {
        act: a, n: n, m: m, tags: tags,
        pctSum: pctSum,                                   // «суммарно %»: 21 блок при цели 1 = 2100%
        completion: expected > 0 ? (capped / expected) * 100 : null, // выполнение нормы, максимум 100%
        avgPct: applicable > 0 ? pctSum / applicable : null,         // средний процент в день
        daysDone: daysDone, applicable: applicable, levels: lvl, weeks: weeks,
        weekN: (a.period === 'week' && singleDay) ? weekCount(idx, a, from) : null
      };
      acts.push(item);

      [a.kind, 'all'].forEach(function (key) {
        var g = kinds[key];
        g.minutes += m; g.pctSum += pctSum; g.capped += capped; g.expected += expected;
      });
    }

    for (var key in kinds) kinds[key].completion = kinds[key].expected > 0 ? (kinds[key].capped / kinds[key].expected) * 100 : null;

    // дни, когда выполнен весь минимум
    var okDays = 0, reqDays = 0, offDays = 0;
    for (var q = 0; q < days.length; q++) {
      var ds = dayState(state, idx, days[q]);
      if (ds === 'off') { offDays++; continue; }
      if (ds === 'none') continue;
      reqDays++;
      if (ds === 'ok') okDays++;
    }

    return { from: from, to: to, end: end, days: days.length, acts: acts, kinds: kinds, okDays: okDays, reqDays: reqDays, offDays: offDays };
  }

  /* ---------- календарь ---------- */
  // сетка месяца: недели с понедельника, 6 строк (или 5, если последняя пустая)
  function monthGrid(k) {
    var first = monthStart(k), s = weekStart(first), out = [];
    for (var i = 0; i < 42; i++) {
      var key = addDays(s, i);
      out.push({ key: key, inMonth: key.slice(0, 7) === first.slice(0, 7) });
    }
    var tail = out.slice(35).some(function (c) { return c.inMonth; });
    return tail ? out : out.slice(0, 35);
  }

  // '' — нет обязательных пунктов или день в будущем; 'ok' — минимум выполнен; 'off' — выходной;
  // 'miss' — день прошёл без минимума; 'open' — сегодня ещё не выполнен
  function dayStatus(state, idx, day, todayKey) {
    if (day > todayKey) return '';
    var st = dayState(state, idx, day);
    if (st === 'none') return '';
    if (st === 'ok' || st === 'off') return st;
    return day < todayKey ? 'miss' : 'open';
  }

  function fmtDate(k) { var d = parseKey(k); return d.getDate() + ' ' + MONTHS_S[d.getMonth()] + ' ' + d.getFullYear(); }

  /* ---------- построчная разбивка периода (текстом, вместо графика) ---------- */
  function breakdown(state, idx, from, to, kind, unit, todayKey) {
    var end = minKey(to, todayKey), rows = [];
    if (from > end) return rows;
    var buckets = [], s;
    if (unit === 'day') {
      range(from, end).forEach(function (d) { buckets.push({ from: d, to: d }); });
    } else {
      s = weekStart(from);
      while (s <= end) { buckets.push({ from: maxKey(s, from), to: minKey(addDays(s, 6), end) }); s = addDays(s, 7); }
    }
    buckets.forEach(function (b) {
      var r = report(state, idx, b.from, b.to, todayKey), g = r.kinds[kind];
      rows.push({
        from: b.from, to: b.to, minutes: g.minutes, pctSum: g.pctSum, okDays: r.okDays, reqDays: r.reqDays,
        status: unit === 'day' ? dayStatus(state, idx, b.from, todayKey) : ''
      });
    });
    return rows;
  }

  /* ---------- навигация по периодам ---------- */
  function periodRange(type, anchor, state, idx, todayKey) {
    if (type === 'day') return { from: anchor, to: anchor };
    if (type === 'week') { var s = weekStart(anchor); return { from: s, to: addDays(s, 6) }; }
    if (type === 'month') return { from: monthStart(anchor), to: monthEnd(anchor) };
    return { from: earliest(state, idx) || todayKey, to: todayKey };
  }
  function shiftAnchor(type, anchor, dir) {
    if (type === 'day') return addDays(anchor, dir);
    if (type === 'week') return addDays(anchor, 7 * dir);
    if (type === 'month') { var d = parseKey(monthStart(anchor)); d.setMonth(d.getMonth() + dir); return dateKey(d); }
    return anchor;
  }
  function periodLabel(type, anchor, from, to) {
    if (type === 'day') return dayLabel(anchor);
    if (type === 'week') {
      var a = parseKey(from), b = parseKey(to);
      return a.getDate() + (a.getMonth() !== b.getMonth() ? ' ' + MONTHS_S[a.getMonth()] : '') + ' – ' + b.getDate() + ' ' + MONTHS_S[b.getMonth()];
    }
    if (type === 'month') { var m = parseKey(anchor); return MONTHS[m.getMonth()] + ' ' + m.getFullYear(); }
    return U.all;
  }

  return {
    MONTHS: MONTHS, MONTHS_S: MONTHS_S, WEEKDAYS: WEEKDAYS, setLang: setLang, getLang: function () { return curLang; },
    pad: pad, dateKey: dateKey, parseKey: parseKey, today: today, addDays: addDays,
    weekStart: weekStart, monthStart: monthStart, monthEnd: monthEnd, range: range,
    fmtMin: fmtMin, fmtPct: fmtPct, dayLabel: dayLabel,
    index: index, rec: rec, dayComplete: dayComplete, dayState: dayState, isOff: isOff, dayInfo: dayInfo, weekCount: weekCount,
    streaks: streaks, report: report, breakdown: breakdown,
    monthGrid: monthGrid, dayStatus: dayStatus, fmtDate: fmtDate,
    periodRange: periodRange, shiftAnchor: shiftAnchor, periodLabel: periodLabel
  };
});
