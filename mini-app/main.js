import { services } from './gateway.js';
import { navPages, icons, labels, firstGuide, firstRu } from './content.js';
import { createMarathon, validateMarathonBank } from '../assets/mini-v7/marathon.js?v=1';
import { correctOptionForQuestion } from '../assets/mini-v7/answer-keys-open1.js?v=1';

export function mount(tg, CONFIG) {
  'use strict';
  const $ = (sel) => document.querySelector(sel);
  const main = $('main'),
    modal = $('dialog');
  const qp = new URLSearchParams(location.search);
  const langs = ['ru', 'uz', 'uz_cyrl'];
  const preference = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  let lang = [preference('pdd_uz_lang'), qp.get('lang')].find((v) => langs.includes(v)) || 'ru',
    light = preference('pdd_uz_theme') === 'light',
    pro = false;
  let page,
    arg,
    c,
    voice,
    noticeTimer,
    plan = 2,
    filter = 0,
    fromLesson = 'lessons',
    quiz,
    marathon,
    previous;
  const range = (n, start = 1) => Array.from({ length: n }, (_, i) => i + start);
  const pad = (n) => String(n).padStart(2, 0);
  const esc = (s) =>
    String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const account = String(tg.initDataUnsafe?.user?.id || '');
  const displayName =
    [tg.initDataUnsafe?.user?.first_name, tg.initDataUnsafe?.user?.last_name].filter(Boolean).join(' ') ||
    tg.initDataUnsafe?.user?.username ||
    'TurboTest';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((a) => Array.from(a)[0] || '')
    .join('')
    .toUpperCase();
  const store = services(tg, CONFIG);
  const { request, file, bank, explanations, get, put, read } = store;
  const progressKey = 'pdd_uz_progress_v2',
    draftKey = 'turbotest.mini.ticket-draft',
    lessonKey = 'turbotest.lesson-progress.' + (account || 'guest'),
    lastKey = 'turbotest.result.' + account;
  const data = read(progressKey);
  const progress = data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  for (const key of ['tickets', 'answers'])
    if (!progress[key] || typeof progress[key] !== 'object' || Array.isArray(progress[key]))
      progress[key] = {};
  const idsOnly = (a, limit = 1287) =>
    Array.isArray(a) ? a.filter((id) => Number.isInteger(id) && id >= 1 && id <= limit) : [];
  const lessonsData = read(lessonKey) || {};
  const missed = new Set(idsOnly(progress.wrongNumbers)),
    saved = new Set(idsOnly(lessonsData.difficult, 550)),
    watched = new Set(idsOnly(lessonsData.watched, 550)),
    lessonErrors = new Set(idsOnly(lessonsData.errors, 550));
  const completed = new Map();
  const record = {};
  const ticketIds = (n) => range(n === 65 ? 7 : 20, (n - 1) * 20 + 1);
  const languageCode = () => ['r', 'u', 'c'][langs.indexOf(lang)];
  function gradeLanguage(session, id) {
    return { r: 'ru', u: 'uz', c: 'uz_cyrl' }[session?.languages?.[id]] || lang;
  }
  const correct = (id, session = quiz) =>
    correctOptionForQuestion(questionFor(session, id), gradeLanguage(session, id)) - 1;
  function countProgress() {
    const records = Object.values(progress.answers).filter((a) => Number.isInteger(a?.selected));
    record.total = records.length;
    record.correct = records.filter((a) => a.correct).length;
    completed.clear();
    for (const [key, t] of Object.entries(progress.tickets).sort(
      (a, b) => a[1]?.updatedAt - b[1]?.updatedAt,
    )) {
      const n = Number(key) + 1;
      if (n <= 65 && n >= 1 && t?.answeredCount === ticketIds(n).length) completed.set(n, t.correctCount);
    }
  }
  countProgress();
  function keepLessons() {
    put(
      lessonKey,
      JSON.stringify({ watched: [...watched], difficult: [...saved], errors: [...lessonErrors] }),
    );
  }
  function markAnswers(s, ids) {
    if (s.mode === 'marathon') return;
    const updated = new Set();
    for (const id of ids) {
      const selected = s.answers[id] ?? -1;
      const ok = selected === correct(id, s);
      if (s.mode === 'block') {
        if (ok) lessonErrors.delete(id);
        else lessonErrors.add(id);
        continue;
      }
      progress.answers[id] = { selected, correct: ok };
      if (ok) missed.delete(id);
      else missed.add(id);
      updated.add(Math.floor((id - 1) / 20));
    }
    if (s.mode === 'block') return keepLessons();
    for (const index of updated) {
      const list = ticketIds(index + 1).map((n) => progress.answers[n]);
      progress.tickets[index] = {
        correctCount: list.filter((r) => r?.correct).length,
        answeredCount: list.filter((r) => Number.isInteger(r?.selected)).length,
        total: list.length,
        updatedAt: Date.now(),
      };
    }
    progress.wrongNumbers = [...missed].sort((a, b) => a - b);
    put(progressKey, JSON.stringify(progress));
    countProgress();
  }
  const marStore = createMarathon({
    account,
    cloud: tg.isVersionAtLeast?.('6.9') ? tg.CloudStorage : null,
    getLocal: get,
    setLocal: put,
    onChange: () => {},
  });
  const restore = (session, raw) => {
    session.index = Number.isInteger(raw.index) && session.ids[raw.index] ? raw.index : 0;
    session.languages = {};
    session.ids.forEach((id, i) => {
      const a = raw.answers?.[i];
      if (Number.isInteger(a) && a >= 0 && a < 9) {
        session.answers[id] = a;
        session.languages[id] = raw.answerLangs?.[i] || languageCode();
      }
    });
    return session;
  };
  function loadDraft() {
    const raw = read(draftKey);
    if (!Number.isInteger(raw?.ticketIndex) || raw.ticketIndex < 0 || raw.ticketIndex > 64 || !raw.answers)
      return null;
    const n = raw.ticketIndex + 1;
    return {
      ...restore(fresh('ticket', n, ticketIds(n)), raw),
      elapsedMs: Math.max(0, Number(raw.elapsedMs) || 0),
    };
  }
  function checkpoint() {
    if (!quiz || quiz.finished || !['ticket', 'marathon'].includes(quiz.mode)) return;
    const state = {
      answers: {},
      answerLangs: {},
      index: quiz.index,
      startedAt: quiz.started,
      ticketIndex: quiz.n - 1,
      elapsedMs: Date.now() - quiz.started,
    };
    quiz.ids.forEach((id, i) => {
      if (quiz.answers[id] != null) {
        state.answers[i] = quiz.answers[id];
        state.answerLangs[i] = quiz.languages[id] || languageCode();
      }
    });
    if (quiz.mode === 'marathon') marStore.checkpoint(state);
    else {
      quiz.elapsedMs = state.elapsedMs;
      draft = quiz;
      put(draftKey, JSON.stringify(state));
    }
  }
  function loadLast() {
    const q = read(lastKey);
    return q?.finished &&
      q.answers &&
      q.ids?.length > 0 &&
      q.ids.length === idsOnly(q.ids).length &&
      ['ticket', 'marathon', 'exam', 'single', 'block', 'errors'].includes(q.mode)
      ? q
      : null;
  }
  let entitledUntil = 0,
    status = 'checking',
    referral,
    accessTask,
    gate = false,
    accessExpiry,
    generation = 0;
  let publicGuide = { ...firstGuide },
    guides = [publicGuide],
    guideRu = [firstRu],
    road;
  let activeIntent = 0;
  function track(event) {
    request('/api/analytics', { event }).catch(() => {});
  }
  function revoke() {
    pro = false;
    entitledUntil = 0;
    generation++;
    store.clearPaid();
    forgetLessons();
    guides.length = guideRu.length = 1;
    stopVoice();
    clearMedia();
  }
  function gateDialog() {
    dialog(
      L('Подпишитесь на канал TurboTest', 'TurboTest kanaliga obuna bo‘ling'),
      B('channel', L('Подписаться', 'Obuna bo‘lish'), 'primary wide') +
        B('refresh', L('Проверить подписку', 'Obunani tekshirish'), 'secondary wide'),
    );
  }
  function refreshAccess() {
    if (accessTask) return accessTask;
    accessTask = (async () => {
      try {
        const result = await request('/access');
        if (typeof result.active !== 'boolean' && !['pro', 'pending', 'free'].includes(result.status))
          throw Error('Invalid access');
        const was = pro;
        if (gate) {
          gate = false;
          modal.close();
        }
        referral = result.referral;
        const until = Date.parse(result.until);
        clearTimeout(accessExpiry);
        if ((result.active === true || result.status === 'pro') && until > Date.now()) {
          status = 'pro';
          entitledUntil = until;
          pro = true;
          function expire() {
            if (!pro) return;
            const remaining = entitledUntil - Date.now();
            if (remaining > 0) {
              accessExpiry = setTimeout(expire, Math.min(remaining, 2147483000));
              return;
            }
            revoke();
            status = 'free';
            render(false);
          }
          expire();
        } else {
          if (pro) revoke();
          status = result.status === 'pending' ? 'pending' : 'free';
        }
        if (pro && ['sent', 'receipt', 'payment'].includes(page)) go('active');
        else if (status === 'pending' && ['receipt', 'payment'].includes(page)) go('sent');
        else if (was !== pro || ['pro', 'invite', 'sent'].includes(page)) {
          if (page === 'home' || page === 'quiz' || page === 'tickets') {
            header();
            if (!driving && !modal.open && page !== 'tickets') render(false);
          } else if (!modal.open) render(false);
        }
        return true;
      } catch (e) {
        if (e.reason === 'channel_subscription_required') {
          gate = true;
          if (pro) revoke();
          status = 'free';
          gateDialog();
        } else {
          if (!pro) status = 'error';
          if (gate) gateDialog();
        }
        return false;
      } finally {
        accessTask = null;
      }
    })();
    return accessTask;
  }
  function flashError() {
    notify(L('Не удалось загрузить. Попробуйте ещё раз.', 'Yuklab bo‘lmadi. Qayta urinib ko‘ring.'));
  }
  async function proceed(work, ready) {
    const intent = ++activeIntent;
    const fallback = setTimeout(() => {
      if (intent === activeIntent) notify(L('Загрузка…', 'Yuklanmoqda…'));
    }, 350);
    try {
      await work();
      if (intent === activeIntent && !gate) {
        $('#notice').classList.remove('show');
        ready();
      }
    } catch {
      if (intent === activeIntent) flashError();
    } finally {
      clearTimeout(fallback);
    }
  }
  function available() {
    if (pro && entitledUntil <= Date.now()) {
      revoke();
      status = 'free';
    }
    return pro;
  }
  function enterQuiz(mode, n = 1, custom, reset = false) {
    return proceed(
      async () => {
        if (!['ticket', 'single', 'exam', 'marathon', 'errors', 'block'].includes(mode))
          throw Error('Invalid mode');
        if (mode === 'errors' || (mode === 'block' && n > 13)) await accessTask;
        if (!available() && (mode === 'errors' || (mode === 'block' && n > 13))) {
          go('pro');
          return;
        }
        if (mode === 'marathon') await marStore.load();
        if (mode === 'ticket' || mode === 'single') {
          const paper = mode === 'single' ? Math.ceil(n / 20) : n;
          if (pro) await store.questions(true).catch(() => store.ticket(paper));
          else await store.ticket(paper);
        } else if (mode === 'block') {
          await loadPractice(n);
        } else await store.questions(pro);
        if (mode === 'marathon') validateMarathonBank(bank);
      },
      () => {
        if (!available() && (mode === 'errors' || (mode === 'block' && n > 13))) return go('pro');
        if (mode === 'marathon') {
          const state = marStore.restore(bank, reset || marStore.data.run?.done, languageCode());
          marathon = restore(fresh('marathon', 1, range(1287)), state);
          marathon.started = state.startedAt;
        }
        if (mode === 'ticket' && draft?.n === n) draft.started = Date.now() - (draft.elapsedMs || 0);
        start(mode, n, custom);
        checkpoint();
      },
    );
  }
  const practice = new Map();
  function questionFor(session, id) {
    return session?.mode === 'block' && practice.has(id) ? practice.get(id) : bank[id - 1];
  }
  async function loadPractice(n) {
    const [catalogData] = await Promise.all([
      n <= 13 ? file('video-lessons/catalog.json?v=course-3') : catalog(),
      store.ticket(Math.ceil(n / 2)),
    ]);
    const rows = n <= 13 ? catalogData.practice : catalogData.rows;
    for (const id of range(10, n * 10 - 9)) {
      const original = bank[id - 1],
        item = rows.find((row) => row.number === id);
      if (!item || item.sourceId !== original.source_global_id || item.block !== n)
        throw Error('Practice mismatch');
      practice.set(
        id,
        id === 320 || id === 444
          ? original
          : { ...item, source_global_id: original.source_global_id, image: original.image },
      );
    }
  }
  function storeResult() {
    if (!quiz || quiz.finished) return;
    checkpoint();
    const s = quiz;
    markAnswers(s, s.ids);
    s.finished = true;
    s.elapsed = Math.max(0, Math.round((Date.now() - s.started) / 1000));
    if (s.mode === 'ticket') {
      draft = null;
      put(draftKey, '');
      if (!pro) track('free_ticket_completed');
    }
    if (s.mode === 'marathon') marStore.finish({ startedAt: s.started }, s.ids.length - wrong(s).length);
    last = s;
    put(lastKey, JSON.stringify(s));
    go('result');
  }

  const fresh = (mode, n, ids) => ({
    mode,
    n,
    ids,
    answers: {},
    languages: {},
    index: 0,
    started: Date.now(),
    end: Date.now() + 1500000,
  });
  let last = loadLast();
  let draft = loadDraft();
  const navIcons = ['house', 'tickets', 'circle-play', 'book-open', 'user-round'];
  function cyr(s) {
    const dict = {
      sh: 'ш',
      ch: 'ч',
      yo: 'ё',
      yu: 'ю',
      ya: 'я',
      ye: 'е',
      ts: 'ц',
      a: 'а',
      b: 'б',
      d: 'д',
      e: 'е',
      f: 'ф',
      g: 'г',
      h: 'ҳ',
      i: 'и',
      j: 'ж',
      k: 'к',
      l: 'л',
      m: 'м',
      n: 'н',
      o: 'о',
      p: 'п',
      q: 'қ',
      r: 'р',
      s: 'с',
      t: 'т',
      u: 'у',
      v: 'в',
      x: 'х',
      y: 'й',
      z: 'з',
    };
    return s.replace(
      /PRO|TurboTest|Telegram|Manrope|UZS|MPa|N[123]|M[123]|O[1234]|[og][‘’ʻʼ']|sh|ch|yo(?![‘’ʻʼ'])|yu|ya|ye|ts|[a-z]|[‘’ʻʼ']/gi,
      (m, i) => {
        if (m.length > 2 || /\d/.test(m)) return m;
        const v = m.toLowerCase();
        let a = /^[og]./.test(v)
          ? v[0] === 'g'
            ? 'ғ'
            : 'ў'
          : v === 'e' && !/[a-z]/i.test(s[i - 1] || '')
            ? 'э'
            : dict[v] || 'ъ';
        return m[0] === m[0].toUpperCase() ? a.toUpperCase() : a;
      },
    );
  }
  const L = (ru, uz, cy) => (lang === 'ru' ? ru : lang === 'uz' ? uz : cy || cyr(uz));
  const localized = (q, k) => q[k + (lang === 'ru' ? '' : '_' + lang)] || q[k];
  const lessonName = (n) => road?.l[n - 1]?.[2 + langs.indexOf(lang)] || video(n);
  const I = (name, size = 20) =>
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
    (icons[name] || icons['credit-card']) +
    '</svg>';
  const B = (action, html, cl = '', aria = '') =>
    '<button type="button" data-do="' +
    esc(action) +
    '" class="' +
    cl +
    '"' +
    (aria ? ' aria-label="' + esc(aria) + '" title="' + esc(aria) + '"' : '') +
    '>' +
    html +
    '</button>';
  const goBtn = (p, title, cl = 'primary') => B('go:' + p, title, cl);
  const icon = (name, sz = 24) => '<span class="symbol">' + I(name, sz) + '</span>';
  const badge = (s, cl = '') => '<span class="tag ' + cl + '">' + s + '</span>';
  const access = (free) => (free ? badge(c.free, 'green') : pro ? '' : badge(I('lock-keyhole', 12) + 'PRO'));
  const arrow = () => I('chevron-right', 18);
  const row = (a, i, t, d = '', after = '', cl = '') =>
    B(
      a,
      (i ? icon(i) : '') +
        '<span class="copy"><b>' +
        t +
        '</b>' +
        (d ? '<small>' + d + '</small>' : '') +
        '</span>' +
        after +
        arrow(),
      'row ' + cl,
    );
  const title = (t, d = '', extra = '') =>
    '<div class="heading"><div><h1>' +
    t +
    '</h1>' +
    (d ? '<p>' + d + '</p>' : '') +
    '</div>' +
    extra +
    '</div>';
  const section = (t, extra = '') => '<div class="section"><h2>' + t + '</h2>' + extra + '</div>';
  const back = (p) => goBtn(p, I('arrow-left', 18) + c.back, 'link back');
  const box = (html, cl = '') => '<div class="box ' + cl + '">' + html + '</div>';
  const group = (html) => '<div class="group">' + html + '</div>';
  const narrow = (html) => '<div class="narrow">' + html + '</div>';
  const bar = (p) => '<div class="track"><i style="width:' + Math.min(p, 100) + '%"></i></div>';
  const ring = (p, t, inside = '') =>
    '<div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="53"/><circle cx="60" cy="60" r="53" pathLength="100" stroke-dasharray="' +
    p +
    ' 100"/></svg><b>' +
    t +
    '</b>' +
    inside +
    '</div>';
  const ticket = (n) => L('Билет ' + pad(n), pad(n) + '-bilet');
  const block = (n) => L('Блок ' + pad(n), pad(n) + '-blok');
  const qnum = (n) => L('Вопрос ' + n, n + '-savol');
  const video = (n) => L('Урок ' + pad(n), pad(n) + '-dars');
  const tabs = (values, idx, key) =>
    '<div class="tabs">' +
    values.map((v, i) => B(key + ':' + i, v, idx === i ? 'on' : '')).join('') +
    '</div>';
  const freeNote = () =>
    L('Все билеты и пробный экзамен бесплатны.', 'Barcha biletlar va sinov imtihoni bepul.');
  function navIndex() {
    if (page === 'quiz' || page === 'result') return quiz?.mode === 'block' ? 2 : 1;
    if (['lesson', 'blocks', 'block', 'topic', 'saved', 'review'].includes(page)) return 2;
    if (page === 'guide') return 3;
    if (
      ['stats', 'invite', 'errors', 'licenses', 'pro', 'payment', 'receipt', 'sent', 'active'].includes(page)
    )
      return 4;
    return Math.max(0, navPages.indexOf(page));
  }
  function header() {
    const nav = navPages
      .map(
        (k, i) =>
          '<a href="#' +
          k +
          '" ' +
          (i === navIndex() ? 'aria-current="page"' : '') +
          '>' +
          I(navIcons[i]) +
          c.nav[i] +
          '</a>',
      )
      .join('');
    $('header').innerHTML =
      '<div class="container top">' +
      (page === 'pro'
        ? '<div class="proBrand">' + B('go:' + (previous || 'home'), I('arrow-left', 20), 'square', c.back)
        : '') +
      '<a class="brand" href="#home"><img alt="" src="assets/mini-v8/logo.svg">Turbo<span>Test</span></a>' +
      (page === 'pro' ? '</div>' : '') +
      '<nav>' +
      nav +
      '</nav><div class="actions">' +
      (page === 'pro' ? '' : goBtn('pro', I('crown', 17) + 'PRO' + (pro ? I('check', 14) : ''), 'prochip')) +
      B('lang', ['RU', 'UZ', 'ЎЗ'][langs.indexOf(lang)] + I('chevron-down', 14), 'switch', L('Язык', 'Til')) +
      B(
        'theme',
        I(light ? 'moon' : 'sun'),
        'square',
        light ? L('Тёмная тема', 'Tungi rejim') : L('Светлая тема', 'Kunduzgi rejim'),
      ) +
      '</div></div>';
  }
  function metrics() {
    const pct = Math.round((100 * record.correct) / (record.total || 1));
    return B(
      'go:stats',
      '<span class="between"><b>' +
        L('Мой прогресс', 'Natijalarim') +
        '</b>' +
        I('arrow-up-right', 19) +
        '</span><span class="metricbody">' +
        ring(pct, pct + '%', '<small>' + L('Точность', 'Aniqlik') + '</small>') +
        '<span class="details">' +
        [
          [c.nav[1], completed.size + ' / 65'],
          [L('Вопросы', 'Savollar'), record.total],
          [L('Ошибки', 'Xatolar'), missed.size],
        ]
          .map(([s, n]) => '<span><small>' + s + '</small><b>' + n + '</b></span>')
          .join('') +
        '</span></span>' +
        bar((completed.size / 65) * 100),
      'box metrics',
    );
  }
  function illustratedCard(action, kind, name, description) {
    return B(
      action,
      '<span class="benefitArt ' +
        kind +
        '" aria-hidden="true"></span>' +
        '<span class="benefitLink">' +
        I('arrow-up-right', 17) +
        '</span>' +
        '<b>' +
        name +
        '</b><small>' +
        description +
        '</small>',
      'benefitTile',
    );
  }
  const ticketScenery = `
  <div class="driveFrame" aria-hidden="true">
    <div class="driveRoad"></div>
    <div class="malibu">
      <picture><source type="image/avif" srcset="assets/mini-v8/malibu-rear.avif"><img src="assets/mini-v8/malibu-rear.webp" alt="" width="1536" height="1024" fetchpriority="high"></picture>
      <svg class="rearPlate" viewBox="0 0 180 62" xmlns="http://www.w3.org/2000/svg">
        <rect x="1" y="1" width="178" height="60" rx="6" fill="#eef2f7" stroke="#151822" stroke-width="4"/>
        <text x="90" y="48" text-anchor="middle" font-family="Arial,sans-serif" font-size="47"
          font-weight="bold" fill="#0b0c12" textLength="158" lengthAdjust="spacingAndGlyphs">EVK 404</text>
      </svg>
    </div>
    <div class="driveShade"></div>
  </div>`;

  // Wheel measurements are in the mirrored 1536 x 1024 car artwork.
  function alloyWheel(car, cx, cy, rx, ry, slant) {
    const node = document.createElement('canvas');
    node.width = 160;
    node.height = 288;
    Object.assign(node.style, {
      position: 'absolute',
      width: (160 / 1536) * 100 + '%',
      height: (288 / 1024) * 100 + '%',
      left: ((cx - 80) / 1536) * 100 + '%',
      top: ((cy - 144) / 1024) * 100 + '%',
    });
    car.append(node);
    const g = node.getContext('2d');
    if (!g) return () => {};
    // Project the spinning spokes onto the rim, keeping the recessed hub and reflections fixed.
    g.setTransform(rx, 0, slant, ry, 80, 144);
    const circle = (x, r, color) => {
      g.fillStyle = color;
      g.beginPath();
      g.arc(x, 0, r, 0, Math.PI * 2);
      g.fill();
    };
    const silver = g.createLinearGradient(-0.65, -0.94, 0.8, 1);
    ['#384552', '#f3f9ff', '#819bb9', '#2e3e50', '#d8e6f6', '#718499'].forEach((s, i) =>
      silver.addColorStop(i / 5, s),
    );
    const spoke = (a, r, first) => {
      const x = (1 - r) * 0.2 + Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (first) g.moveTo(x, y);
      else g.lineTo(x, y);
    };
    return (angle, speed) => {
      circle(0, 1, '#778396');
      circle(0, 0.967, '#09101a');
      circle(0.06, 0.696, '#222d39');
      circle(0.06, 0.6, '#101823');
      for (let i = 0; i < 10; i++) {
        const a = angle + (i * Math.PI) / 5 + (i % 2) * 0.1;
        g.fillStyle = silver;
        g.beginPath();
        spoke(a - 0.2, 0.16, true);
        spoke(a - 0.088, 0.96);
        spoke(a + 0.22, 0.97);
        spoke(a + 0.15, 0.6);
        spoke(a + 0.1, 0.17);
        g.fill();
        g.fillStyle = 'rgba(2,8,19,.53)';
        g.beginPath();
        spoke(a - 0.2, 0.16, true);
        spoke(a - 0.088, 0.96);
        spoke(a + 0.018, 0.965);
        spoke(a + 0.02, 0.28);
        g.fill();
      }
      g.globalAlpha = Math.min(0.46, speed * 0.46);
      circle(0, 0.96, silver);
      g.globalAlpha = 1;
      circle(0.2, 0.182, '#444f63');
      circle(0.2, 0.106, '#101620');
      g.fillStyle = '#f4bd62';
      g.fillRect(0.12, -0.023, 0.16, 0.046);
      g.fillRect(0.165, -0.047, 0.07, 0.094);
    };
  }

  // A repeatable, soft-edged turbulent density field for the tyre smoke.
  let vapourMap;
  function smokeTexture(random) {
    const canvas = document.createElement('canvas');
    const n = (canvas.width = canvas.height = 192);
    const g = canvas.getContext('2d');
    const fog = g.createImageData(n, n);
    const field = Float32Array.from({ length: 65536 }, random);
    function noise(x, y) {
      const i = x | 0,
        j = y | 0;
      let u = x - i,
        v = y - j;
      u *= u * (3 - 2 * u);
      v *= v * (3 - 2 * v);
      const k = i + 256 * j;
      return (
        (1 - v) * (field[k] * (1 - u) + field[k + 1] * u) +
        v * (field[k + 256] * (1 - u) + field[k + 257] * u)
      );
    }
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const u = x / n,
          v = y / n;
        const edge = 1 - 4 * ((u - 0.5) ** 2 + (v - 0.5) ** 2);
        if (edge <= 0) continue;
        const a = u + noise(u * 5 + 80, v * 5 + 50) * 0.14;
        const b = v + noise(u * 6 + 22, v * 6 + 31) * 0.14;
        let d = 0;
        for (let f = 4, gain = 0.48; f <= 128; f *= 2, gain *= 0.55)
          d += gain * noise(a * f + 11, b * f + 15);
        const k = (x + y * n) * 4;
        const light = 45 + d * 195;
        fog.data[k] = light * 0.91;
        fog.data[k + 1] = light;
        fog.data[k + 2] = light * 1.08 + 9;
        fog.data[k + 3] = Math.max(0, (d - 0.31) * 2.1) * edge * edge * 255;
      }
    g.putImageData(fog, 0, 0);
    return canvas;
  }

  function tyreEffects(overlay, car, motion, duration, path, width) {
    const front = alloyWheel(car, 88.5, 476, 41.3, 109, 10);
    const rear = alloyWheel(car, 564, 795, 59.8, 136.5, 16);
    let seed = 52;
    const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    const surface = document.createElement('canvas');
    surface.className = 'tyreSmoke';
    const w = overlay.clientWidth,
      h = overlay.clientHeight;
    const ratio = Math.min(1.5, 1152 / Math.max(w, h));
    surface.width = Math.ceil(w * ratio);
    surface.height = Math.ceil(h * ratio);
    const g = surface.getContext('2d');
    if (!g) return;
    overlay.append(surface);
    const particles = [];
    for (let i = 0; i < 98; i++) {
      const born = 0.254 + (0.522 * i) / 98;
      const [x, y, size] = path(born);
      const spread = i % 3 === 0 && born > 0.35;
      const jet = (spread ? 0.355 : 0.065) + random() * 0.05;
      particles.push({
        born,
        x: x + (jet - 0.5) * size * width,
        y: y + (spread ? 0.287 : 0.061) * width * size,
        originY: y,
        originX: x,
        drift: born < 0.4 ? 0.04 : 0.5 + 0.38 * random(),
        life: 0.26 + random() * 0.29,
        vx: (random() - 0.24) * 0.48 + 0.24,
        lift: 0.04 + random() * 0.26,
        spin: (random() - 0.5) * 3.55,
        angle: random() * 6.28,
        radius: 0.45 + random() * 0.55,
        squash: 0.66 + random() * 0.5,
        opacity: (born > 0.405 ? 0.55 : 0.36) + random() * 0.43,
      });
    }
    const update = () => {
      if (!overlay.isConnected || motion.playState === 'idle' || motion.playState === 'finished') return;
      const t = motion.currentTime / duration;
      if (t >= 0.095 && t < 0.82) {
        const slip = Math.max(0, t - 0.095);
        const roll = Math.max(0, t - 0.355);
        front(-44 * slip * slip - 5 * slip, slip * 3.8);
        rear(-61 * roll * roll - 3 * roll, roll * 3.1);
      }
      if (t >= 0.24) {
        g.setTransform(ratio, 0, 0, ratio, 0, 0);
        g.clearRect(0, 0, w, h);
        const [carX, carY] = path(t);
        for (const p of particles) {
          const age = (t - p.born) / p.life;
          if (age <= 0 || age >= 1) continue;
          const size = width * (0.06 + p.radius * Math.pow(age, 0.72));
          const follow = p.drift * Math.min(1, age * 5);
          const x = p.x + width * p.vx * age + (carX - p.originX) * follow + width * 0.23 * follow;
          const y =
            p.y +
            width * (0.056 * age - p.lift * age * age) +
            (carY - p.originY) * follow -
            Math.min(1, age * 2.8) * follow * width * 0.16;
          g.save();
          g.translate(x, y);
          g.rotate(p.angle + age * p.spin);
          g.scale(1, p.squash);
          g.globalAlpha = p.opacity * Math.min(1, age * 9, (1 - age) * 2.1);
          g.drawImage(vapourMap, -size / 2, -size / 2, size, size);
          g.restore();
        }
      }
      requestAnimationFrame(update);
    };
    if (!vapourMap) vapourMap = smokeTexture(random);
    requestAnimationFrame(update);
  }

  let driving = false;
  const launchSound = new Audio();
  launchSound.preload = 'none';
  launchSound.src = 'assets/mini-v8/malibu-launch.mp3';

  function stopLaunchSound() {
    launchSound.pause();
    launchSound.currentTime = 0;
  }

  async function resumeWithMalibu(button) {
    if (driving) return;
    const action = button.dataset.do;
    const paper = Number(action.split(':')[1]);
    if (available()) void store.questions(true).catch(() => {});
    else void store.ticket(paper).catch(() => {});
    const source = button.closest('.hero').querySelector('.driveFrame');
    if (
      !source?.animate ||
      !source.querySelector('img').naturalWidth ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      handle(action);
      return;
    }

    driving = true;
    const originalCar = source.querySelector('.malibu');
    const overlay = document.createElement('div');
    overlay.className = 'driveOverlay';
    overlay.setAttribute('aria-hidden', 'true');
    const dusk = document.createElement('div');
    dusk.className = 'driveDusk';
    const car = originalCar.cloneNode(true);
    const start = originalCar.getBoundingClientRect();
    const scene = source.getBoundingClientRect();
    const fullWidth = Math.min(innerWidth * 0.8, innerHeight * 0.64, 580);
    car.style.width = fullWidth + 'px';
    overlay.append(dusk, car);
    document.body.append(overlay);
    const url = location.href;
    let opened = false;
    const stillHere = () => !opened && button.isConnected && location.href === url;
    const cancel = () => overlay.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    window.addEventListener('hashchange', cancel, { once: true });
    try {
      const w = overlay.clientWidth;
      const h = overlay.clientHeight;
      const x = w * 0.515;
      const y = h * 0.49;
      const arc = Math.max(0, Math.min(scene.width * 1.3, 565) - (x - scene.left) * 0.1);
      // The 2:1 road is right-aligned and cropped to fill the stationary ticket.
      const roadWidth = Math.max(scene.width, scene.height * 2);
      const anchorY = w <= 680 ? 0.5 : 0.44;
      const bendX = scene.right - 0.563 * roadWidth;
      const bendY = scene.top + scene.height * anchorY + ((0.417 - anchorY) * roadWidth) / 2;
      const pose = (cx, cy, scale) =>
        'translate3d(' + (cx - fullWidth / 2) + 'px,' + (cy - fullWidth / 3) + 'px,0) scale(' + scale + ')';
      const frames = [
        {
          transform: pose(
            start.left + start.width / 2,
            start.top + start.height / 2,
            start.width / fullWidth,
          ),
          easing: 'cubic-bezier(.24,.68,.28,1)',
          opacity: 1,
        },
      ];
      // Ease away from the camera and follow the curve to the vanishing point.
      const path = (elapsed) => {
        const t = Math.min(1, Math.max(0, (elapsed - 0.36) / 0.57));
        const distance = t * t * (3 - 2 * t);
        const depth = 1 - distance;
        return [
          x + (bendX - x) * distance + arc * distance * distance * depth,
          bendY + (y - bendY) * depth,
          0.018 + 0.982 * depth,
        ];
      };
      for (let i = 0; i <= 48; i++) {
        const offset = 0.24 + (0.76 * i) / 48;
        frames.push({
          offset,
          transform: pose(...path(offset)),
          opacity: Math.min(1, Math.max(0, (0.79 - offset) / 0.105)),
        });
      }
      originalCar.style.visibility = 'hidden';
      const timing = { duration: 1380, fill: 'both' };
      const motion = car.animate(frames, timing);
      // Keep playback in the tap event so mobile browsers can start it immediately.
      document.addEventListener('visibilitychange', stopLaunchSound, { once: true });
      launchSound.play().catch(() => {});
      tyreEffects(overlay, car, motion, timing.duration, path, fullWidth);
      for (const child of source.parentElement.children) {
        if (child !== source)
          child.animate([{ opacity: 1 }, { offset: 0.24, opacity: 0 }, { opacity: 0 }], timing);
      }
      const blackout = dusk.animate(
        [
          { opacity: 0, easing: 'ease-out' },
          { offset: 0.24, opacity: 0.84, easing: 'ease-in-out' },
          { offset: 0.68, opacity: 0.71, easing: 'ease-in-out' },
          { opacity: 1 },
        ],
        timing,
      );
      await blackout.finished;
      stopLaunchSound();
      window.removeEventListener('hashchange', cancel);
      if (stillHere()) {
        opened = true;
        handle(action);
        await overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 110,
          easing: 'ease-out',
          fill: 'forwards',
        }).finished;
      }
    } catch {
      // A route change or disabled animation must never block the ticket.
    } finally {
      document.removeEventListener('visibilitychange', stopLaunchSound);
      if (!launchSound.paused) stopLaunchSound();
      window.removeEventListener('hashchange', cancel);
      originalCar.style.visibility = '';
      overlay.remove();
      driving = false;
      if (stillHere()) handle(action);
    }
  }

  function home() {
    const n = draft?.n || range(65).find((x) => !completed.has(x)) || 1;
    const q = draft?.index || 0;
    const info = [
      L('20 вопросов · 25 мин', '20 savol · 25 daqiqa'),
      L('Любой из 65', '65 biletdan biri'),
      L('1 287 вопросов', '1 287 ta savol'),
      L('550 уроков', '550 ta dars'),
      L('Повторить вопросы', 'Qayta yechish'),
      L('9 тем по ПДД', 'YHQ bo‘yicha 9 mavzu'),
    ];
    return (
      '<div class="dashboard"><section class="hero">' +
      ticketScenery +
      '<div class="eyebrow">' +
      I('route', 17) +
      L('Мой маршрут', 'Mening yo‘lim') +
      '</div><h1>' +
      ticket(n) +
      '</h1><p>' +
      qnum(q + 1) +
      L(' из ', ' / ') +
      ticketIds(n).length +
      '</p>' +
      B(
        'ticket:' + n,
        (draft ? L('Продолжить', 'Davom etish') : L('Начать', 'Boshlash')) + I('arrow-right', 19),
        'primary',
      ) +
      '</section>' +
      metrics() +
      '</div>' +
      section(c.practice, goBtn('tickets', c.ticket + I('arrow-right', 17), 'link')) +
      '<div class="benefitGallery practice">' +
      ['go:exam', 'random', 'go:marathon', 'go:lessons', 'go:errors', 'go:guides']
        .map((a, i) =>
          illustratedCard(
            a,
            ['stopwatch', 'dice', 'finish', 'clapper', 'target', 'cards'][i],
            i === 4 ? L('Мои ошибки', 'Xatolarim') : c.names[i],
            info[i],
          ),
        )
        .join('') +
      '</div>' +
      B(
        'go:pro',
        '<span class="crest">' +
          I('crown', 34) +
          '</span><span class="copy"><b>TurboTest <em>PRO</em></b><small>' +
          (pro
            ? L('Подписка активна', 'Obuna faol')
            : L('Видео, разборы и работа над ошибками', 'Video, izohlar va xatolar ustida ishlash')) +
          '</small></span><span class="learn">' +
          L('Подробнее', 'Batafsil') +
          I('arrow-right', 18) +
          '</span>',
        'banner',
      )
    );
  }
  function tickets() {
    let ids = range(65).filter((n) => filter === 0 || completed.has(n) === (filter === 2));
    return (
      title(
        c.nav[1],
        c.ticketInfo,
        B('qfind', I('search', 18) + L('Найти вопрос', 'Savolni topish'), 'secondary'),
      ) +
      tabs(c.filters, filter, 'filter') +
      '<div class="tickets">' +
      ids
        .map((n) => {
          const done = completed.has(n),
            active = draft?.n === n,
            qty = n === 65 ? 7 : 20;
          return B(
            'ticket:' + n,
            '<span class="between"><b>' +
              ticket(n) +
              '</b>' +
              I(done ? 'circle-check' : active ? 'circle-play' : 'ticket', 18) +
              '</span><small>' +
              (done
                ? completed.get(n) + ' / ' + qty
                : active
                  ? qnum(draft.index + 1)
                  : qty + ' ' + c.ticketQuestions) +
              '</small>' +
              bar(done ? 100 : active ? (draft.index * 100) / qty : 0),
            'stub ' + (active ? 'current' : done ? 'done' : ''),
          );
        })
        .join('') +
      '</div>' +
      (!ids.length ? box(c.empty[filter]) : '')
    );
  }
  function setup(type) {
    const exam = type === 'exam',
      run = marathon && !marathon.finished;
    return narrow(
      back('home') +
        box(
          '<div class="medal">' +
            I(exam ? 'timer' : 'flag', 44) +
            '</div>' +
            title(
              exam ? L('Пробный экзамен', 'Sinov imtihoni') : c.names[2],
              exam
                ? L('Результат увидите после завершения.', 'Natijani sinov oxirida ko‘rasiz.')
                : L(
                    'Можно прерваться и вернуться к тому же вопросу.',
                    'Tanaffusdan so‘ng shu savoldan davom eting.',
                  ),
            ) +
            '<div class="facts">' +
            (exam
              ? [
                  [20, L('вопросов', 'savol')],
                  [25, L('минут', 'daqiqa')],
                  [2, L('ошибки допустимы', 'xatoga ruxsat')],
                ]
              : [
                  ['1 287', L('вопросов', 'savol')],
                  [run ? marathon.index : 0, L('пройдено', 'o‘tildi')],
                  ['∞', L('без таймера', 'vaqt cheklanmagan')],
                ]
            )
              .map(([n, s]) => '<div><b>' + n + '</b><small>' + s + '</small></div>')
              .join('') +
            '</div>' +
            B(
              'start:' + type,
              (exam
                ? L('Начать экзамен', 'Imtihonni boshlash')
                : run
                  ? L('Продолжить', 'Davom etish')
                  : L('Начать марафон', 'Marafonni boshlash')) + I('arrow-right'),
              'primary wide',
            ) +
            (!exam && run ? B('restart', c.restart, 'link wide') : ''),
          'center intro',
        ),
    );
  }
  function start(mode, n = 1, custom) {
    stopVoice();
    let ids;
    if (custom) ids = custom;
    else if (mode === 'exam') {
      const bag = range(bank.length);
      for (let i = 0; i < 20; i++) {
        let j = i + Math.floor(Math.random() * (bag.length - i));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      ids = bag.slice(0, 20);
    } else if (mode === 'marathon') ids = range(bank.length);
    else if (mode === 'block') ids = range(10, 10 * n - 9);
    else ids = bank.filter((q) => q.ticket_number === n).map((q) => q.number);
    if (!ids.length) return;
    quiz =
      mode === 'ticket' && draft?.n === n
        ? draft
        : mode === 'marathon' && marathon && !marathon.finished
          ? marathon
          : fresh(mode, n, ids);
    if (mode === 'marathon') marathon = quiz;
    if (mode === 'ticket') draft = quiz;
    go('quiz');
  }
  function quizName(q) {
    return {
      ticket: ticket(q.n),
      block: block(q.n),
      exam: c.names[0],
      errors: c.names[4],
      marathon: c.names[2],
      single: qnum(q.ids[0]),
    }[q.mode];
  }
  const wrong = (q) => q.ids.filter((id) => q.answers[id] !== correct(id, q));
  const clock = (s) => pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  function tick() {
    if (!quiz || quiz.finished || quiz.mode !== 'exam' || page !== 'quiz') return;
    let s = Math.max(0, Math.ceil((quiz.end - Date.now()) / 1000));
    if ($('#clock')) $('#clock').textContent = clock(s);
    if (!s) finish();
  }

  function quizPage() {
    if (!quiz) return tickets();
    if (quiz.finished) return results();
    const { ids, index, answers, mode } = quiz,
      id = ids[index],
      q = questionFor(quiz, id),
      a = answers[id],
      exam = mode === 'exam',
      shown = a !== undefined && !exam;
    const exp =
        mode !== 'block' &&
        (available() || (mode === 'ticket' && quiz.n === 1)) &&
        explanations[id]?.[langs.indexOf(lang)],
      ok = correct(id);
    const opts = localized(q, 'options')
      .map((s, i) => {
        const cl = shown ? (i === ok ? 'good' : a === i ? 'bad' : '') : i === a ? 'selected' : '';
        return B(
          'answer:' + i,
          '<span class="letter">' +
            (cl === 'good' ? I('check', 18) : cl === 'bad' ? I('x', 18) : 'ABCDE'[i]) +
            '</span><span>' +
            esc(s) +
            '</span>',
          'option ' + cl,
        );
      })
      .join('');
    const text = esc(localized(q, 'text'));
    const pic = q.image
      ? B(
          'zoom',
          '<img src="' + q.image + '" alt="' + text + '">' + I('expand', 18),
          'photo',
          L('Увеличить рисунок', 'Rasmni kattalashtirish'),
        )
      : '';
    const counter = qnum(index + 1) + ' / ' + ids.length;
    const help = shown
      ? '<div class="feedback ' +
        (a === ok ? 'right' : 'error') +
        '"><b>' +
        I(a === ok ? 'circle-check' : 'circle-x') +
        (a === ok ? L('Верно', 'To‘g‘ri') : L('Ошибка', 'Xato')) +
        '</b>' +
        (exp
          ? '<p>' +
            esc(exp) +
            '</p>' +
            (id <= 20 && pro
              ? B('expVoice', I('volume-2', 17) + L('Слушать разбор', 'Izohni tinglash'), 'link expVoice')
              : '')
          : !pro
            ? goBtn('pro', L('Разбор с PRO', 'PRO orqali izoh') + arrow(), 'link')
            : '<p>' +
              L('Правильный ответ', 'To‘g‘ri javob') +
              ' · ' +
              esc(localized(q, 'options')[ok]) +
              '</p>') +
        (id <= 550 ? B('lesson:' + id, I('circle-play', 17) + video(id), 'link') : '') +
        '</div>'
      : '';
    return (
      '<div class="test"><div class="between session">' +
      B('leave', I('x'), 'square', L('Выйти из теста', 'Testdan chiqish')) +
      '<b>' +
      quizName(quiz) +
      '</b>' +
      (exam
        ? badge(
            I('timer', 16) +
              '<span role="timer" id="clock">' +
              clock(Math.max(0, Math.ceil((quiz.end - Date.now()) / 1000))) +
              '</span>',
          )
        : B('questions', I('grid-3x3'), 'square', L('Список вопросов', 'Savollar ro‘yxati'))) +
      '</div>' +
      bar(((index + 1) * 100) / ids.length) +
      '<div class="between qline">' +
      B('questions', counter + I('chevron-down', 16), 'link') +
      (!exam
        ? B(
            'voice',
            I(voice ? 'pause' : id > 20 && !pro ? 'lock-keyhole' : 'volume-2', 18) +
              (voice ? L('Остановить', 'To‘xtatish') : L('Слушать · UZ', 'Tinglash')),
            'link voice',
          )
        : '') +
      '</div>' +
      '<div class="qgrid ' +
      (pic ? '' : 'blank') +
      '"><div><h2>' +
      text +
      '</h2>' +
      pic +
      '</div><div class="answers">' +
      opts +
      help +
      '</div></div>' +
      '<div class="foot">' +
      (index ? B('prev', I('arrow-left', 19) + c.back, 'secondary') : '') +
      B(
        index === ids.length - 1 ? 'end' : 'next',
        (index === ids.length - 1 ? L('Завершить', 'Tugatish') : L('Дальше', 'Keyingi')) +
          I('arrow-right', 18),
        'primary',
      ) +
      '</div></div>'
    );
  }
  function finish() {
    storeResult();
  }
  function results() {
    const q = quiz?.finished ? quiz : last,
      bad = wrong(q),
      size = q.ids.length,
      r = size - bad.length;
    const exam = q.mode === 'exam';
    return narrow(
      back('home') +
        box(
          '<div class="eyebrow">' +
            quizName(q) +
            '</div>' +
            ring(Math.round((100 * r) / size), r + '/' + size) +
            '<h1>' +
            (exam
              ? bad.length <= 2
                ? L('Экзамен сдан', 'Imtihondan o‘tdingiz')
                : L('Экзамен не сдан', 'Imtihondan o‘tmadingiz')
              : q.mode === 'marathon'
                ? c.finished
                : L('Результат', 'Natija')) +
            '</h1><p>' +
            L('Ошибок', 'Xatolar') +
            ' · ' +
            bad.length +
            '　 ' +
            L('Время', 'Vaqt') +
            ' · ' +
            clock(q.elapsed) +
            '</p><div class="stack">' +
            (bad.length
              ? B('retry', I('rotate-ccw', 18) + L('Повторить ошибки', 'Xatolarni takrorlash'), 'primary')
              : '') +
            (q.mode === 'block' && q.n < 55
              ? goBtn('block/' + (q.n + 1), L('Следующий блок', 'Keyingi blok') + arrow())
              : '') +
            B('again', L('Пройти заново', 'Qayta yechish'), 'secondary') +
            B('share', I('share-2', 17) + L('Поделиться', 'Ulashish'), 'link') +
            '</div>',
          'center result',
        ) +
        (bad.length
          ? section(L('Разбор ошибок', 'Xatolar tahlili')) +
            group(
              bad
                .map(
                  (id) =>
                    '<details><summary>' +
                    qnum(q.ids.indexOf(id) + 1) +
                    ' ' +
                    I('chevron-down', 17) +
                    '</summary><p>' +
                    esc(localized(questionFor(q, id), 'text')) +
                    '</p><p class="correct">' +
                    esc(localized(questionFor(q, id), 'options')[correct(id, q)]) +
                    '</p>' +
                    (id <= 550 ? B('lesson:' + id, video(id) + arrow(), 'link') : '') +
                    '</details>',
                )
                .join(''),
            )
          : ''),
    );
  }
  const topicIcons = [
    'signpost',
    'route',
    'traffic-cone',
    'split',
    'shuffle',
    'circle-parking-off',
    'gauge',
    'car-front',
    'truck',
    'users-round',
    'cross',
    'file-text',
  ];
  function lessonRow(n) {
    return B(
      'lesson:' + n,
      '<span class="thumb">' +
        preview(n) +
        '</span><span class="copy"><small>' +
        video(n) +
        '</small><b>' +
        esc(lessonName(n)) +
        '</b></span>' +
        (watched.has(n)
          ? I('circle-check', 18)
          : n > 3 && !pro
            ? I('lock-keyhole', 17)
            : I('circle-play', 20)),
      'row media',
    );
  }
  function lessons() {
    const isBlock = page === 'blocks',
      isSaved = page === 'saved',
      isReview = page === 'review';
    let body = '';
    if (isSaved || isReview) {
      const ids = [...(isSaved ? saved : new Set([...lessonErrors, ...missed]))].filter((n) => n <= 550);
      body = ids.length
        ? '<div class="list">' + ids.map(lessonRow).join('') + '</div>'
        : box(L('Здесь пока нет уроков.', 'Hozircha darslar yo‘q.'));
    } else if (isBlock) {
      body =
        '<div class="blocks">' +
        range(55)
          .map((n) => row('go:block/' + n, 'list-video', block(n), video(10 * n - 9) + ' – ' + 10 * n))
          .join('') +
        '</div>';
    } else {
      body =
        '<div class="road">' +
        road.cat
          .map((v, i) =>
            B(
              'go:topic/' + i,
              '<span class="number">' +
                pad(i + 1) +
                '</span>' +
                icon(topicIcons[i]) +
                '<span class="copy"><b>' +
                v[1 + langs.indexOf(lang)] +
                '</b><small>' +
                L('Уроков', 'Darslar') +
                ' · ' +
                v[4].length +
                '</small></span>' +
                arrow(),
              'row',
            ),
          )
          .join('') +
        '</div>';
    }
    return (
      title(
        c.section[0],
        c.sectionMeta[0] + ' · ' + (pro ? L('Каталог PRO', 'PRO katalogi') : c.sectionInfo[0]),
        B('find', I('search', 19) + L('Найти урок', 'Darsni topish'), 'secondary'),
      ) +
      tabs(
        [L('Маршрут', 'Yo‘l'), L('Блоки', 'Bloklar'), L('Сохранено', 'Saqlangan'), L('Ошибки', 'Xatolar')],
        isBlock ? 1 : isSaved ? 2 : isReview ? 3 : 0,
        'catalog',
      ) +
      (!isBlock && !isSaved && !isReview
        ? row(
            'lesson:1',
            'circle-play',
            L('Первый урок', 'Birinchi dars'),
            esc(lessonName(1)),
            access(true),
            'feature',
          )
        : '') +
      body
    );
  }
  function lessonList() {
    const byBlock = page === 'block',
      ids = byBlock ? range(10, 10 * arg - 9) : road.cat[arg][4];
    return (
      back(byBlock ? 'blocks' : 'lessons') +
      title(
        byBlock ? block(arg) : road.cat[arg][1 + langs.indexOf(lang)],
        L('Уроков', 'Darslar') + ' · ' + ids.length,
        byBlock
          ? B('test:' + arg, L('Пройти тест', 'Testni boshlash') + I('arrow-right', 17), 'primary')
          : '',
      ) +
      '<div class="list">' +
      ids.map(lessonRow).join('') +
      '</div>'
    );
  }
  function lesson() {
    const n = arg,
      book = saved.has(n),
      free = n <= 3;
    const player =
      free || pro
        ? '<video controls playsinline preload="metadata" ' +
          (free
            ? 'poster="assets/mini-v8/poster' + n + '.jpg" src="' + clip(n) + '"'
            : 'poster="assets/mini-v8/traffic.webp"') +
          '></video>'
        : '<div class="cover">' +
          preview(n) +
          goBtn('pro', I('lock-keyhole', 17) + 'TurboTest PRO') +
          '</div>';
    return narrow(
      back(fromLesson) +
        title(
          video(n),
          esc(lessonName(n)),
          B(
            'bookmark:' + n,
            I(book ? 'bookmark-check' : 'bookmark'),
            book ? 'square marked' : 'square',
            book ? L('Убрать из сохранённых', 'Saqlanganlardan olish') : L('Сохранить', 'Saqlash'),
          ),
        ) +
        player +
        '<p>' +
        (free
          ? L('Озвучка на узбекском', 'Ovoz o‘zbek tilida')
          : pro
            ? L('Озвучка на узбекском', 'Ovoz o‘zbek tilida')
            : L('Этот урок доступен с PRO.', 'Bu dars PRO bilan ochiladi.')) +
        '</p><div class="foot">' +
        B('single:' + n, L('Решить вопрос', 'Savolni yechish'), 'secondary') +
        (n < 550 ? goBtn('lesson/' + (n + 1), L('Дальше', 'Keyingi') + I('arrow-right', 17)) : '') +
        '</div>' +
        goBtn('block/' + Math.ceil(n / 10), block(Math.ceil(n / 10)) + arrow(), 'link'),
    );
  }
  const guideIcons = [
    'gauge',
    'timer',
    'circle-parking-off',
    'triangle-alert',
    'ruler',
    'boxes',
    'link',
    'disc-3',
    'settings-2',
  ];
  function guideList() {
    return (
      title(
        c.section[1],
        c.sectionMeta[1] + ' · ' + (pro ? L('Все темы открыты', 'Barcha mavzular ochiq') : c.sectionInfo[1]),
      ) +
      '<div class="guideGrid">' +
      c.guides
        .map((s, i) =>
          B(
            'guide:' + i,
            '<span class="between">' +
              icon(guideIcons[i], 26) +
              access(i === 0) +
              '</span><span class="between"><b>' +
              s +
              '</b>' +
              arrow() +
              '</span>',
            'guideCard',
          ),
        )
        .join('') +
      '</div>'
    );
  }
  function guide() {
    if (arg && !pro) return paywall();
    return narrow(
      back('guides') +
        title(c.guides[arg], '', icon(guideIcons[arg])) +
        guides[arg].groups
          .map((g, j) => {
            const ru = guideRu[arg][j];
            return (
              section(L(ru[0], g.title)) +
              group(
                g.rows
                  .map(
                    ([s, v], i) =>
                      '<div class="rule"><span>' +
                      L(ru[i + 1], s) +
                      '</span><strong>' +
                      L(
                        v
                          .replace('8 km/soatdan kam', '< 8 км/ч')
                          .replace('km/soat', 'км/ч')
                          .replace('soniya', 'сек')
                          .replace('DYHXX', 'ГСБДД')
                          .replaceAll('m', 'м')
                          .replace('MPa', 'МПа'),
                        v,
                      ) +
                      '</strong></div>',
                  )
                  .join(''),
              ) +
              (g.note ? '<p>' + L(ru.at(-1), g.note) + '</p>' : '')
            );
          })
          .join('') +
        '<div class="foot">' +
        goBtn('guides', c.section[1], 'secondary') +
        (arg < 8 ? B('guide:' + (arg + 1), L('Дальше', 'Keyingi') + arrow(), 'primary') : '') +
        '</div>',
    );
  }
  function profile() {
    return (
      title(c.section[2]) +
      '<div class="profile"><div>' +
      box(
        '<div class="person"><span class="avatar">' +
          esc(initials) +
          '</span><div><h2>' +
          esc(displayName) +
          '</h2><p>' +
          (pro
            ? L('PRO до ', 'PRO muddati ') + new Date(entitledUntil).toLocaleDateString('ru-RU')
            : 'Telegram') +
          '</p></div>' +
          badge(pro ? 'PRO' : c.free) +
          '</div>',
      ) +
      metrics() +
      '</div><div>' +
      group(
        row('go:pro', 'crown', c.access) +
          row('go:errors', 'rotate-ccw', c.names[4], '', badge(missed.size)) +
          row('go:saved', 'bookmark', c.bookmarks, '', badge(saved.size)) +
          row('last', 'history', L('Последний результат', 'Oxirgi natija'), last ? quizName(last) : '—') +
          row('go:invite', 'gift', L('Пригласить друзей', 'Do‘stlarni taklif qilish')),
      ) +
      section(L('Настройки', 'Sozlamalar')) +
      group(
        row('lang', 'languages', L('Язык', 'Til'), langNames[langs.indexOf(lang)]) +
          row(
            'theme',
            light ? 'moon' : 'sun',
            light ? L('Тёмная тема', 'Tungi rejim') : L('Светлая тема', 'Kunduzgi rejim'),
          ) +
          row('go:licenses', 'file-text', L('Лицензии', 'Litsenziyalar')) +
          row('channel', 'send', L('Канал TurboTest', 'TurboTest kanali')) +
          row('go:autodrom', 'car-front', L('Автодром', 'Avtodrom'), L('Скоро', 'Tez kunda')),
      ) +
      '</div></div>'
    );
  }
  function stats() {
    return narrow(
      back('profile') +
        title(c.stats) +
        metrics() +
        section(L('Пройденные билеты', 'Tugallangan biletlar')) +
        group(
          [...completed]
            .reverse()
            .map(([n, r]) =>
              row('ticket:' + n, 'ticket', ticket(n), '', badge(r + ' / ' + (n === 65 ? 7 : 20), 'green')),
            )
            .join(''),
        ),
    );
  }
  function errors() {
    const ids = [...missed];
    return narrow(
      back('profile') +
        title(c.names[4], L('Вопросов для повтора', 'Takrorlash uchun savollar') + ' · ' + ids.length) +
        (!ids.length
          ? box(L('Ошибок нет', 'Xatolar yo‘q'))
          : !pro
            ? paywall(true)
            : B('repeat', I('rotate-ccw') + L('Повторить все', 'Hammasini takrorlash'), 'primary wide') +
              section(L('Вопросы', 'Savollar')) +
              group(
                ids
                  .map((n) =>
                    row(
                      'single:' + n,
                      'ticket',
                      ticket(bank[n - 1].ticket_number) + ' · ' + qnum(bank[n - 1].ticket_order),
                      esc(localized(bank[n - 1], 'text')),
                    ),
                  )
                  .join(''),
              )),
    );
  }

  function paywall(inline = false) {
    const html = box(
      '<div class="medal">' +
        I('lock-keyhole', 36) +
        '</div>' +
        title(L('Доступно с PRO', 'PRO bilan ochiladi'), freeNote()) +
        '<div class="stack">' +
        goBtn('pro', c.section[3], 'primary') +
        '</div>',
      'center',
    );
    return inline ? html : narrow(back('guides') + html);
  }

  const plans = () => [
    L('7 дней', '7 kun', '7 кун'),
    L('14 дней', '14 kun', '14 кун'),
    L('3 месяца', '3 oy', '3 ой'),
  ];
  const money = (value) => String(value).replace(/(\d)(?=(\d{3})+$)/g, '$1 ') + L(' сум', ' so‘m', ' сўм');
  const price = (n) => money(prices[n]);
  function proStatus() {
    return (
      '<section class="proHero"><div class="proWordmark">TurboTest <span>PRO</span></div>' +
      '<h1>' +
      L('PRO активен', 'PRO faol', 'PRO фаол') +
      '</h1>' +
      goBtn(
        missed.size ? 'errors' : 'lessons',
        (missed.size ? L('К моим ошибкам', 'Xatolarim', 'Хатоларим') : c.nav[2]) + I('arrow-right', 17),
        'proPreview',
      ) +
      '</section>'
    );
  }
  function proChoice() {
    if (pro)
      return box(
        '<div class="accessTitle">' +
          icon('badge-check') +
          '<h2>' +
          L('PRO до ', 'PRO muddati ') +
          new Date(entitledUntil).toLocaleDateString('ru-RU') +
          '</h2></div><p>' +
          L('Все возможности PRO открыты.', 'Barcha PRO imkoniyatlari ochiq.') +
          '</p>' +
          goBtn('guides', c.section[1] + I('arrow-right', 17), 'primary wide'),
        'proAccess',
      );
    if (status === 'pending')
      return box(goBtn('sent', L('Чек на проверке', 'Chek tekshirilmoqda'), 'primary wide'), 'proAccess');
    const term = L('Выберите срок оплаты', 'To‘lov muddatini tanlang', 'Тўлов муддатини танланг');
    const best = L('Выгодно', 'Tejamkor', 'Тежамкор');
    return (
      '<section class="proChoice" aria-labelledby="term"><h2 id="term">' +
      term +
      '</h2>' +
      '<div class="proPlans" role="group" aria-labelledby="term">' +
      plans()
        .map(
          (name, i) =>
            '<button class="proTerm" type="button" data-do="plan:' +
            i +
            '" aria-pressed="' +
            (i === plan) +
            '">' +
            (i === 2 ? '<span class="proBest">' + best + '</span>' : '') +
            '<span class="proRadio">' +
            I('check', 14) +
            '</span><span class="termName">' +
            name +
            '</span><strong>' +
            price(i) +
            '</strong></button>',
        )
        .join('') +
      '</div><div class="proSelected" aria-live="polite">' +
      selectedPrice() +
      '</div>' +
      '<small class="demoNote">' +
      I('shield-check', 16) +
      L('Доступ после проверки чека', 'Chek tekshirilgach, PRO ochiladi') +
      '</small></section>'
    );
  }
  function selectedPrice() {
    const divisor = [7, 14, 3][plan];
    const unitPrice = (prices[plan] % divisor ? '≈ ' : '') + money(Math.round(prices[plan] / divisor));
    const rate =
      plan === 2
        ? L(unitPrice + ' в месяц', 'Oyiga ' + unitPrice, 'Ойига ' + unitPrice)
        : L(unitPrice + ' в день', 'Kuniga ' + unitPrice, 'Кунига ' + unitPrice);
    const line = L('Одним платежом', 'Bir martalik to‘lov', 'Бир марталик тўлов');
    return (
      '<div class="proRate"><span>' +
      line +
      '</span><b>' +
      rate +
      '</b></div>' +
      goBtn(
        'payment',
        L('Подключить PRO', 'PRO olish', 'PRO олиш') + ' · ' + price(plan) + I('arrow-right', 19),
        'primary proBuy',
      )
    );
  }
  function proFeatures() {
    const n = missed.size;
    const countTitle =
      n % 10 === 1 && n % 100 !== 11
        ? 'вопрос'
        : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)
          ? 'вопроса'
          : 'вопросов';
    const benefits = [
      [
        pro ? 'go:errors' : 'proMistakes',
        'target',
        L('Мои ошибки', 'Xatolarim', 'Хатоларим'),
        n
          ? L(
              'Повторите ' + n + ' ' + countTitle + '.',
              'Xato qilgan ' + n + ' ta savolni qayta yeching.',
              'Хато қилган ' + n + ' та саволни қайта ечинг.',
            )
          : L('Все ошибки исправлены.', 'Barcha xatolar tuzatildi.', 'Барча хатолар тузатилди.'),
      ],
      [
        'proExplain',
        'glass',
        L('Разбор ответа', 'Javob izohi', 'Жавоб изоҳи'),
        L(
          'Узнайте, почему ответ верный.',
          'Javobni qoida bilan solishtiring.',
          'Жавобни қоида билан солиштиринг.',
        ),
      ],
      [
        'proListen',
        'phones',
        L('Озвучка', 'Ovozli savollar', 'Савол аудиоси'),
        L(
          'Слушайте вопросы на узбекском.',
          'Savolni o‘zbek tilida tinglang.',
          'Саволни ўзбек тилида тингланг.',
        ),
      ],
      [
        pro ? 'go:guides' : 'proGuide',
        'cards',
        L('9 шпаргалок', '9 ta eslatma', '9 та эслатма'),
        L(
          'Повторите нормы скорости и дистанции.',
          'Tezlik va masofa me’yorlarini eslang.',
          'Тезлик ва масофа меъёрларини эсланг.',
        ),
      ],
    ];
    const lesson = B(
      pro ? 'go:lessons' : 'sample:1',
      '<span class="filmCount">550</span><b>' +
        L('видеоуроков', 'ta videodars', 'та видеодарс') +
        '</b>' +
        '<span class="filmPlay">' +
        I('play', 14) +
        (pro
          ? L('Все уроки', 'Barcha darslar', 'Барча дарслар')
          : L('Смотреть урок', 'Darsni ko‘rish', 'Дарсни кўриш')) +
        '</span>',
      'filmCard',
    );
    const cards = benefits.map((feature) => illustratedCard(...feature)).join('');
    const tag = pro ? 'h2' : 'h1';
    const heading = pro
      ? L('Ваши инструменты', 'PRO imkoniyatlari', 'PRO имкониятлари')
      : L('Попробуйте PRO', 'PRO bilan mashq qiling', 'PRO билан машқ қилинг');
    return (
      '<section class="proFeatures" id="benefits" aria-labelledby="benefitsTitle">' +
      `<${tag} id="benefitsTitle">${heading}</${tag}>` +
      '<div class="benefitGallery">' +
      lesson +
      cards +
      '</div></section>'
    );
  }
  function proPage() {
    if (pro) {
      return (
        '<div class="proPage">' +
        proStatus() +
        '<aside>' +
        proChoice() +
        '</aside>' +
        proFeatures() +
        '</div>'
      );
    }
    return (
      '<div class="proPage proOffer">' +
      proFeatures() +
      proChoice() +
      '<div class="proMore">' +
      B('sample:1', I('eye', 17) + L('Посмотреть бесплатный урок', 'Bepul darsni ko‘rish'), 'link wide') +
      '<details><summary>' +
      L('Что доступно бесплатно?', 'Nimalar bepul?', 'Нималар бепул?') +
      I('chevron-down', 17) +
      '</summary><p>' +
      freeNote() +
      ' ' +
      L(
        'Также открыты три первых видео, первая шпаргалка, озвучка и пояснения первого билета.',
        'Dastlabki uchta video, birinchi eslatma, birinchi biletning audiosi va izohlari ham bepul.',
        'Дастлабки учта видео, биринчи эслатма, биринчи билетнинг аудиоси ва изоҳлари ҳам бепул.',
      ) +
      '</p></details>' +
      '</div>' +
      '</div>'
    );
  }
  function sampleLesson(n) {
    const title = L('Бесплатный урок', 'Bepul videodars', 'Бепул видеодарс');
    dialog(
      title,
      '<div class="proSample"><video controls playsinline preload="metadata" poster="assets/mini-v8/poster' +
        n +
        '.jpg" src="' +
        clip(n) +
        '"></video>' +
        '<b>' +
        esc(lessonName(n)) +
        '</b><div class="sampleTabs">' +
        range(3)
          .map((i) => B('sample:' + i, video(i), i === n ? 'current' : ''))
          .join('') +
        '</div></div>',
    );
    const player = modal.querySelector('video');
    player.onplay = () => watched.add(n);
    player.play().catch(() => {});
  }
  function featurePreview(k) {
    const q = bank[2],
      question = esc(localized(q, 'text'));
    if (k === 'proMistakes') {
      const ids = [...missed];
      dialog(
        c.names[4],
        '<div class="proExample"><p>' +
          L('Вопросов для повтора', 'Takrorlash uchun savollar', 'Такрорлаш учун саволлар') +
          ' · ' +
          ids.length +
          '</p>' +
          ids
            .slice(0, 3)
            .map(
              (n) =>
                '<div class="exampleItem">' +
                I('rotate-ccw', 17) +
                esc(localized(bank[n - 1], 'text')) +
                '</div>',
            )
            .join('') +
          (ids.length
            ? B('repeat', L('Повторить с PRO', 'PRO bilan takrorlash') + I('arrow-right', 18), 'primary wide')
            : goBtn('tickets', c.ticket, 'primary wide')) +
          '</div>',
      );
    } else if (k === 'proGuide') {
      const g = guides[0].groups[0];
      dialog(
        c.guides[0],
        '<div class="proExample"><b>' +
          L(guideRu[0][0][0], g.title) +
          '</b>' +
          group(
            g.rows
              .map(
                ([s, v], i) =>
                  '<div class="rule"><span>' +
                  L(guideRu[0][0][i + 1], s) +
                  '</span><strong>' +
                  L(v.replace('km/soat', 'км/ч'), v) +
                  '</strong></div>',
              )
              .join(''),
          ) +
          goBtn('guide/0', L('Читать целиком', 'To‘liq o‘qish', 'Тўлиқ ўқиш') + arrow(), 'secondary wide') +
          '</div>',
      );
    } else {
      const listen = k === 'proListen';
      dialog(
        listen
          ? L('Озвучка на узбекском', 'Savolni tinglang', 'Саволни тингланг')
          : L('Пример разбора', 'Izoh namunasi', 'Изоҳ намунаси'),
        '<div class="proExample"><img src="' +
          q.image +
          '" alt=""><b>' +
          question +
          '</b>' +
          (listen
            ? '<audio controls></audio>'
            : '<p class="correct">' +
              I('circle-check', 18) +
              ' ' +
              esc(localized(q, 'options')[correct(3)]) +
              '</p><p>' +
              esc(explanations[3][langs.indexOf(lang)]) +
              '</p>') +
          B(
            'sample:3',
            I('circle-play', 18) + L('Посмотреть видео', 'Videoni ko‘rish', 'Видеони кўриш'),
            'secondary wide',
          ) +
          '</div>',
      );
      if (listen) void sampleVoice();
    }
  }
  modal.addEventListener('close', () => {
    if (!modal.open) {
      modal.querySelectorAll('video,audio').forEach((el) => el.pause());
      modal.replaceChildren();
    }
  });
  const tariffs = ['tariff_7', 'tariff_14']
    .map((code) => CONFIG.TARIFFS.find((t) => t.code === code))
    .concat(CONFIG.PRO_PROMO);
  const prices = tariffs.map((item) => item.price);
  const username = String(tg.initDataUnsafe?.user?.username || '');
  let quote = null,
    checkout = null,
    proof = null,
    contact = '',
    sending = false;
  async function checkOffer() {
    const result = await request('/api/promo-quote');
    const promo = CONFIG.PRO_PROMO;
    if (
      !result.quote ||
      result.code !== promo.code ||
      result.price !== promo.price ||
      result.months !== promo.months ||
      result.endsAt !== promo.endsAt ||
      !(result.expiresAt > Date.now())
    )
      throw Error('Offer unavailable');
    return result;
  }
  async function beginCheckout() {
    const selected = plan;
    return proceed(
      async () => {
        if (status === 'error' || status === 'checking') await refreshAccess();
        if (gate || status === 'pending' || available()) return;
        if (status !== 'free' || !account) throw Error('No Telegram access');
        const result = selected === 2 ? await checkOffer() : null;
        if (plan !== selected || page !== 'pro') return;
        quote = result;
        checkout = selected;
        proof = null;
      },
      () => {
        if (available()) return go('active');
        if (status === 'pending') return go('sent');
        if (plan === selected && checkout === plan) {
          track('requisites_shown');
          go('payment');
        }
      },
    );
  }
  function billing() {
    const card = String(CONFIG.CARD_NUMBER || '')
      .replace(/\D/g, '')
      .replace(/(.{4})(?=.)/g, '$1 ');
    const pay = page === 'payment',
      active = page === 'active',
      pending = page === 'sent';
    const heading = active
      ? L('PRO активен', 'PRO faol')
      : pending
        ? L('Чек на проверке', 'Chek tekshirilmoqda')
        : pay
          ? L('Оплата', 'To‘lov')
          : L('Подтверждение', 'Tasdiqlash');
    const total =
      active || pending ? 'TurboTest PRO' : 'TurboTest PRO · ' + plans()[plan] + ' · ' + price(plan);
    const content = active
      ? goBtn('guides', c.nav[3] + arrow(), 'primary wide')
      : pending
        ? '<p>' +
          L(
            'Проверяем ваш чек. Когда оплата подтвердится, откроется PRO.',
            'Chekingiz tekshirilmoqda. To‘lov tasdiqlangach, PRO ochiladi.',
          ) +
          '</p>' +
          B('refresh', I('refresh-cw') + L('Проверить статус', 'Holatni tekshirish'), 'primary wide')
        : pay
          ? '<div class="fakecard"><b>TurboTest</b>' +
            I('credit-card', 25) +
            '<h2>' +
            esc(card) +
            '</h2><span>' +
            esc(CONFIG.CARDHOLDER || '') +
            '</span></div>' +
            B('copyCard', I('copy') + L('Скопировать номер', 'Karta raqamini nusxalash'), 'secondary wide') +
            goBtn('receipt', L('Перейти к чеку', 'Chekka o‘tish'), 'primary wide')
          : (username
              ? '<div class="dummy">@' + esc(username) + '</div>'
              : '<input id="contact" autocomplete="tel" maxlength="120" value="' +
                esc(contact) +
                '" placeholder="' +
                L('Телефон или @username', 'Telefon yoki @username') +
                '">') +
            '<input id="proof" type="file" hidden accept="image/*">' +
            B(
              'attach',
              I(proof ? 'file-check-2' : 'receipt-text') +
                (proof ? esc(proof.name.slice(0, 32)) : L('Прикрепить чек', 'Chekni biriktirish')),
              'secondary wide',
            ) +
            B('send', L('Отправить чек', 'Chekni yuborish'), 'primary wide');
    return narrow(
      back(pay ? 'pro' : active || pending ? 'profile' : 'payment') +
        box(
          '<div class="medal">' +
            I(active ? 'badge-check' : pending ? 'clock-3' : pay ? 'credit-card' : 'receipt-text', 36) +
            '</div>' +
            title(heading, total) +
            content,
          'center billing',
        ),
    );
  }
  async function sendReceipt() {
    if (sending || page !== 'receipt' || gate || pro || status !== 'free' || checkout !== plan) return;
    if (!proof || !proof.type.startsWith('image/') || proof.size > 10 * 1024 * 1024 || !proof.size)
      return notify(L('Выберите фото чека до 10 МБ', 'Chek rasmini tanlang, 10 MB gacha'));
    if (!username && !contact.trim())
      return notify(L('Укажите телефон или @username', 'Telefon yoki @username kiriting'));
    const selected = plan,
      raw = proof;
    sending = true;
    const submit = $('[data-do="send"]');
    if (submit) submit.disabled = true;
    try {
      if (selected === 2 && !(quote?.expiresAt > Date.now() + 10000)) quote = await checkOffer();
      const photo = await compressReceiptImage(raw).catch((e) => {
        if (raw.size <= 5242880 && ['image/jpeg', 'image/png'].includes(raw.type))
          return { blob: raw, name: raw.name };
        throw e;
      });
      if (!photo.blob || page !== 'receipt' || plan !== selected || raw !== proof || gate || available())
        return;
      const form = new FormData();
      form.append('photo', photo.blob, photo.name);
      form.append('tariff_id', tariffs[selected].code);
      if (selected === 2) form.append('promo_quote', quote.quote);
      form.append('username', username || contact.trim());
      form.append('contact', username ? '' : contact.trim());
      form.append('user_id', account);
      form.append('initData', tg.initData);
      const result = await request('/receipt', form, { timeout: 35000 }).catch((e) => {
        if (e.status === 409 && e.reason === 'receipt_pending') return { status: 'pending' };
        throw e;
      });
      if (result.status !== 'pending' && result.pending !== true) throw Error('Receipt not confirmed');
      proof = null;
      contact = '';
      checkout = quote = null;
      status = 'pending';
      if (page === 'receipt') go('sent');
    } catch (e) {
      if (e.status === 410) {
        checkout = quote = null;
        go('pro');
      }
      notify(
        L(
          'Чек не отправлен. Проверьте статус и повторите попытку.',
          'Chek yuborilmadi. Holatni tekshirib, qayta urinib ko‘ring.',
        ),
      );
    } finally {
      sending = false;
      if (submit) submit.disabled = false;
    }
  }
  function invite() {
    const target = Number(referral?.target) || 2,
      days = Number(referral?.rewardDays) || 3;
    const num = Math.max(0, Math.min(Number(referral?.count) || 0, target));
    return narrow(
      back('profile') +
        box(
          '<div class="medal">' +
            I('gift', 39) +
            '</div>' +
            title(
              L('Пригласите друзей', 'Do‘stlarni taklif qiling'),
              L(
                'Пригласите ' + target + ' друзей и получите PRO на ' + days + ' дня.',
                target + ' ta do‘st uchun ' + days + ' kunlik PRO beriladi.',
              ),
            ) +
            (referral
              ? '<div class="between"><b>' +
                L('Приглашения', 'Takliflar') +
                '</b><b>' +
                num +
                ' / ' +
                target +
                '</b></div>' +
                bar((100 * num) / target)
              : '') +
            B('share', I('share-2') + L('Поделиться', 'Ulashish'), 'primary wide') +
            B('refresh', I('refresh-cw', 16) + L('Обновить', 'Yangilash'), 'link wide'),
          'center',
        ),
    );
  }
  function openTelegram(url) {
    if (tg.openTelegramLink) tg.openTelegramLink(url);
    else window.open(url, '_blank', 'noopener,noreferrer');
  }
  function share() {
    const invite = page === 'invite',
      bot = String(CONFIG.BOT_USERNAME).replace(/^@/, '');
    const link = new URL('https://t.me/' + bot);
    if (invite && account) link.searchParams.set('startapp', 'ref_' + account);
    const share = new URL('https://t.me/share/url');
    share.searchParams.set('url', link.href);
    share.searchParams.set(
      'text',
      invite || !last
        ? L('Готовься к экзамену по ПДД вместе со мной.', 'YHQ imtihoniga birga tayyorlanamiz.')
        : quizName(last) + ' · ' + (last.ids.length - wrong(last).length) + ' / ' + last.ids.length,
    );
    openTelegram(share.href);
  }

  async function imageDimensions(file) {
    if (typeof window.createImageBitmap === 'function') {
      try {
        const bitmap = await window.createImageBitmap(file);
        return {
          source: bitmap,
          width: bitmap.width,
          height: bitmap.height,
          cleanup: () => bitmap.close?.(),
        };
      } catch {}
    }
    const url = URL.createObjectURL(file);
    try {
      const image = await new Promise((resolve, reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error('image decode failed'));
        element.src = url;
      });
      return {
        source: image,
        width: image.naturalWidth,
        height: image.naturalHeight,
        cleanup: () => URL.revokeObjectURL(url),
      };
    } catch (error) {
      URL.revokeObjectURL(url);
      throw error;
    }
  }

  async function compressReceiptImage(file) {
    const image = await imageDimensions(file);
    try {
      const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('canvas unavailable');
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image.source, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (value) => (value ? resolve(value) : reject(new Error('image compression failed'))),
          'image/jpeg',
          0.8,
        );
      });
      if (blob.size > 5 * 1024 * 1024) throw new Error('compressed image too large');
      const baseName = String(file.name || 'receipt').replace(/\.[^.]+$/, '') || 'receipt';
      return { blob, name: `${baseName}.jpg` };
    } finally {
      image.cleanup();
    }
  }

  let transient = [],
    voiceObject,
    privateCatalog,
    visualRows,
    catalogLoading;
  const blobs = new Map();
  let observer;
  function clearMedia() {
    observer?.disconnect();
    for (const url of transient) URL.revokeObjectURL(url);
    transient = [];
  }
  function mediaUrl(blob) {
    const uri = URL.createObjectURL(blob);
    transient.push(uri);
    return uri;
  }
  function clip(n) {
    return 'video-lessons/bilet01/q0' + n + '.mp4';
  }
  function preview(n, cls = '') {
    return (
      '<img class="' +
      cls +
      '" loading="lazy" data-still="' +
      n +
      '" src="assets/mini-v8/' +
      (n <= 3 ? 'poster' + n + '.jpg' : 'traffic.webp') +
      '" alt="">'
    );
  }
  async function prepareLessons() {
    if (road) return;
    const result = await file('assets/mini-v8/lessons.json?v=v8-20261223a');
    road = result;
  }
  async function catalog() {
    if (privateCatalog) return privateCatalog;
    const stamp = generation;
    if (!catalogLoading)
      catalogLoading = request('/api/mini-lesson-catalog', { lessonCatalogMax: 550 })
        .then((info) => {
          if (!available() || stamp !== generation || !Array.isArray(info.lessons))
            throw Error('No catalogue');
          const items = new Set(
            info.lessons
              .filter(
                (l) =>
                  l.global > 130 &&
                  l.global <= 550 &&
                  !l.free &&
                  !l.src &&
                  l.sourceId === 't_' + l.ticket + '_q_' + l.question,
              )
              .map((l) => l.global),
          );
          if (!items.size) throw Error('No lessons');
          items.rows = info.practice || [];
          privateCatalog = items;
          return items;
        })
        .finally(() => (catalogLoading = null));
    return catalogLoading;
  }
  function forgetLessons() {
    privateCatalog = null;
    practice.clear();
    visualRows = null;
    blobs.clear();
    if (road) road.l.length = 130;
  }
  async function stills(root) {
    if (!road || (!root.querySelector('img[data-still]') && !(pro && lessonPages.includes(page)))) return;
    const stamp = generation;
    if (!visualRows || visualRows.pro !== pro) {
      const scope = pro;
      const info = await request('/api/mini-lesson-visuals', { kind: 'catalog', pro: scope });
      if (stamp !== generation || !Array.isArray(info.rows) || scope !== pro) return;
      visualRows = { pro: scope, byId: new Map() };
      for (const r of info.rows) {
        if (
          !Array.isArray(r) ||
          r.length !== 8 ||
          r[0] < 1 ||
          r[0] > 550 ||
          !r.slice(2, 5).every((s) => typeof s === 'string' && s.length <= 160)
        )
          continue;
        visualRows.byId.set(r[0], r);
        road.l[r[0] - 1] = r.slice(0, 5);
      }
    }
    async function fill(img) {
      const n = Number(img.dataset.still);
      const r = visualRows?.byId.get(n);
      if (!r || !img.isConnected) return;
      const b = Math.ceil(n / 10);
      if (!blobs.has(b)) {
        if (blobs.size >= 7) blobs.delete(blobs.keys().next().value);
        blobs.set(
          b,
          request('/api/mini-lesson-visuals', { kind: 'block', block: b }, { raw: true }).catch((e) => {
            blobs.delete(b);
            throw e;
          }),
        );
      }
      const part = await blobs.get(b);
      if (stamp !== generation || !img.isConnected || r[5] + r[6] > part.size || r[5] < 0 || r[6] <= 0)
        return;
      img.src = mediaUrl(part.slice(r[5], r[5] + r[6], r[7] ? 'image/svg+xml' : 'image/webp'));
    }
    if ('IntersectionObserver' in window) {
      observer ??= new IntersectionObserver(
        (entries) => {
          for (const { isIntersecting, target } of entries)
            if (isIntersecting) {
              observer.unobserve(target);
              fill(target).catch(() => {});
            }
        },
        { rootMargin: '230px' },
      );
    }
    for (const img of root.querySelectorAll('img[data-still]')) {
      const id = Number(img.dataset.still);
      const label = img.closest('.media')?.querySelector('b');
      if (label) label.textContent = lessonName(id);
      if (observer) observer.observe(img);
      else fill(img).catch(() => {});
    }
  }
  async function openMovie(video, n) {
    const stamp = generation;
    try {
      if (n > 130 && !(await catalog()).has(n)) throw Error('Unavailable');
      if (!video.isConnected || !available()) return;
      const movie = await request(
        '/api/video-lesson',
        { ticket: Math.ceil(n / 20), question: ((n - 1) % 20) + 1 },
        { raw: true, timeout: 60000 },
      );
      if (!video.isConnected || stamp !== generation || !available()) return;
      if (!movie.type.startsWith('video/')) throw Error('Video missing');
      video.src = mediaUrl(movie);
    } catch (e) {
      if (video.isConnected) {
        if (e.status === 403) void refreshAccess();
        flashError();
      }
    }
  }
  function wireMedia() {
    const player = main.querySelector('video');
    if (player && page === 'lesson') {
      const id = arg;
      player.onplay = () => {
        watched.add(id);
        keepLessons();
      };
      player.onerror = flashError;
      if (id > 3 && available()) void openMovie(player, id);
    }
    void stills(main).catch(() => {});
  }
  async function voiceBlob(id, explain = false) {
    const q = bank[id - 1];
    if (!q?.text_uz) throw Error('Question unavailable');
    const result = await request(
      explain ? '/api/explanation-audio' : '/api/question-voice',
      explain
        ? { question: id }
        : {
            questionId: q.source_global_id,
            questionText: q.text_uz,
            language: lang === 'uz_cyrl' ? 'uz_cyrl' : 'uz',
          },
      { raw: true, timeout: 20000 },
    );
    if (!result.type.startsWith('audio/')) throw Error('Audio missing');
    return result;
  }
  async function playVoice(id, explain = false) {
    if (voice) {
      stopVoice();
      render(false);
      return;
    }
    if (id > 20 && !available()) return go('pro');
    const player = (voice = new Audio());
    const el = document.querySelector(explain ? '.expVoice' : '.voice');
    if (el) el.innerHTML = I('pause', 18) + L('Остановить', 'To‘xtatish');
    const done = () => {
      if (player === voice) {
        stopVoice();
        render(false);
      }
    };
    try {
      const audio = await voiceBlob(id, explain);
      if (player !== voice) return;
      player.src = voiceObject = URL.createObjectURL(audio);
      player.onended = done;
      await player.play();
    } catch (e) {
      if (player === voice) {
        done();
        if (e.status === 403) go('pro');
        else flashError();
      }
    }
  }
  async function sampleVoice() {
    const player = modal.querySelector('audio');
    try {
      const clip = await voiceBlob(3);
      if (!player?.isConnected) return;
      const url = URL.createObjectURL(clip);
      modal.addEventListener('close', () => URL.revokeObjectURL(url), { once: true });
      player.src = url;
      player.play().catch(() => {});
    } catch {
      if (player?.isConnected) flashError();
    }
  }
  async function getGuide(n) {
    if (!n || guides[n] || !available()) return;
    const stamp = generation;
    const body = await request('/api/cheat-sheets', { topic: n + 1 });
    if (
      !available() ||
      stamp !== generation ||
      body.version !== 1 ||
      body.topic !== n + 1 ||
      !Array.isArray(body.content)
    )
      throw Error('Guide unavailable');
    const groups = [];
    for (const block of body.content) {
      if (block.paragraph) {
        if (groups.length) groups.at(-1).note = esc(block.paragraph);
        continue;
      }
      if (!Array.isArray(block.rows)) throw Error('Invalid guide');
      groups.push({
        title: esc(block.heading),
        rows: block.rows.map((r) => [esc(r.context), esc(r.answer)]),
      });
    }
    if (!groups.length) throw Error('Empty guide');
    guides[n] = { groups };
    guideRu[n] = groups.map((g) => [g.title, ...g.rows.map((r) => r[0]), g.note]);
  }

  function licenses() {
    return narrow(
      back('profile') +
        title(L('Лицензии', 'Litsenziyalar')) +
        box(
          '<h2>' +
            L('Озвучка', 'Ovoz') +
            '</h2><p>' +
            L(
              'Для узбекской озвучки TurboTest использует Gapiring v2 от Gapi (islomov), адаптацию Pocket TTS от Kyutai. Команда TurboTest создала и обработала аудиозаписи.',
              'TurboTest o‘zbekcha ovoz uchun Gapi (islomov) yaratgan Gapiring v2 modelidan foydalangan. U Kyutai Pocket TTS asosida ishlaydi. TurboTest audioyozuvlarni yaratgan va qayta ishlagan.',
              'TurboTest ўзбекча овоз учун Gapi (islomov) яратган Gapiring v2 моделидан фойдаланган. У Kyutai Pocket TTS асосида ишлайди. TurboTest аудиоёзувларни яратган ва қайта ишлаган.',
            ) +
            '</p><p>huggingface.co/islomov/gapi-uz-gapiring-v2<br>huggingface.co/kyutai/pocket-tts<br>Creative Commons Attribution 4.0<br>creativecommons.org/licenses/by/4.0/</p><h2>Manrope · Lucide</h2><p>SIL Open Font License 1.1 · ISC / MIT</p>',
        ),
    );
  }
  function autodrom() {
    return narrow(
      back('profile') +
        box(
          '<div class="medal">' +
            I('car-front', 42) +
            '</div>' +
            title(
              L('Автодром', 'Avtodrom'),
              L(
                'Скоро здесь появятся упражнения по вождению.',
                'Tez orada bu yerda haydash mashqlari paydo bo‘ladi.',
              ),
            ) +
            goBtn('tickets', c.ticket + arrow()),
          'center',
        ),
    );
  }
  const langNames = ['Русский', 'O‘zbekcha', 'Ўзбекча'];
  const views = {
    home,
    tickets,
    exam: () => setup('exam'),
    marathon: () => setup('marathon'),
    quiz: quizPage,
    result: results,
    lessons,
    blocks: lessons,
    saved: lessons,
    review: lessons,
    block: lessonList,
    topic: lessonList,
    lesson,
    guides: guideList,
    guide,
    profile,
    stats,
    errors,
    pro: proPage,
    payment: billing,
    receipt: billing,
    sent: billing,
    active: billing,
    invite,
    licenses,
    autodrom,
  };
  function stopVoice() {
    if (voiceObject) {
      URL.revokeObjectURL(voiceObject);
      voiceObject = null;
    }
    if (voice) {
      voice.pause();
      voice = null;
    }
  }
  function notify(s) {
    $('#notice').textContent = s;
    $('#notice').classList.add('show');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => $('#notice').classList.remove('show'), 2400);
  }
  function dialog(t, content) {
    modal.setAttribute('aria-label', t);
    modal.innerHTML =
      '<div class="between"><h2>' +
      t +
      '</h2>' +
      B('close', I('x'), 'square', L('Закрыть', 'Yopish')) +
      '</div>' +
      content;
    modal.showModal();
    telegramChrome();
  }
  const lessonPages = ['lessons', 'lesson', 'saved', 'review', 'blocks', 'block', 'topic'];
  let currentRender = 0,
    timer = null;

  function telegramChrome() {
    const backButton = tg.BackButton;
    try {
      if (tg.isVersionAtLeast?.('6.1')) {
        if (page === 'home' && !modal.open) backButton?.hide();
        else backButton?.show();
        tg.setHeaderColor?.(light ? '#ffffff' : '#080d17');
        tg.setBackgroundColor?.(light ? '#ffffff' : '#080d17');
      }
    } catch {}
  }
  function onBack() {
    if (driving || gate) return;
    if (modal.open) {
      modal.close();
      return;
    }
    if (page === 'quiz' && quiz && !quiz.finished) {
      handle('leave');
      return;
    }
    const target = {
      pro: previous || 'home',
      payment: 'pro',
      receipt: 'payment',
      sent: 'pro',
      lesson: fromLesson,
      topic: 'lessons',
      block: 'blocks',
      guide: 'guides',
      blocks: 'lessons',
      review: 'lessons',
      saved: 'lessons',
      invite: 'profile',
      licenses: 'profile',
      stats: 'profile',
    }[page];
    if (page !== 'home') go(target || 'home');
  }
  function showView(reset) {
    if (!available() && page === 'active') page = 'pro';
    if (page === 'sent' && status !== 'pending') page = 'pro';
    if (['payment', 'receipt'].includes(page) && (pro || checkout !== plan || status !== 'free'))
      page = 'pro';
    if (page === 'quiz' && !quiz) page = 'tickets';
    if (page === 'result' && !quiz?.finished && !last) page = 'profile';
    header();
    main.innerHTML = views[page]();
    if (page === 'home' && !launchSound.readyState) setTimeout(warmLaunch, 600);
    if (page === 'quiz' && quiz?.mode === 'exam' && !quiz.finished) timer = setInterval(tick, 400);
    wireMedia();
    document.title = 'TurboTest · ' + (main.querySelector('h1')?.textContent || c.nav[navIndex()]);
    telegramChrome();
    if (reset) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
    if (gate && !modal.open) gateDialog();
  }
  function render(reset = true) {
    const epoch = ++currentRender;
    activeIntent++;
    clearInterval(timer);
    stopVoice();
    clearMedia();
    if (!gate) modal.close();
    $('#notice').classList.remove('show');
    c = labels[lang];
    document.documentElement.lang = lang === 'uz_cyrl' ? 'uz-Cyrl' : lang;
    document.documentElement.classList.toggle('light', light);
    const [p, a] = location.hash.slice(1).split('/');
    page = Object.hasOwn(views, p) ? p : 'home';
    arg = Number(a) || 0;
    const max = { lesson: 550, topic: 11, block: 55, guide: 8 }[page];
    if (max && (!Number.isInteger(arg) || arg > max || arg < (['topic', 'guide'].includes(page) ? 0 : 1)))
      page = 'home';
    if (page === 'pro' && reset) track('pro');
    if (page !== 'receipt' && page !== 'payment' && !sending) {
      proof = null;
      contact = '';
      quote = null;
      checkout = null;
    }
    if (page === 'marathon' && !marathon && marStore.data.run && !marStore.data.run.done)
      marathon = { index: marStore.data.run.index, finished: false };
    let required;
    if (lessonPages.includes(page) && !road) required = prepareLessons();
    if (page === 'guide' && arg && available() && !guides[arg]) required = getGuide(arg);
    if (page === 'errors' && available() && [...missed].some((n) => !bank[n - 1]?.text))
      required = store.questions(true);
    if (page === 'result' && !quiz?.finished && last && last.ids.some((n) => !bank[n - 1].text))
      required = last.mode === 'block' ? loadPractice(last.n) : store.questions(false);
    if (!required) {
      showView(reset);
      return;
    }
    header();
    telegramChrome();
    main.innerHTML = narrow(box(L('Загрузка…', 'Yuklanmoqda…')));
    required
      .then(() => {
        if (epoch === currentRender) showView(reset);
      })
      .catch(() => {
        if (epoch !== currentRender) return;
        main.innerHTML = narrow(
          back('home') +
            box(B('reload', I('refresh-cw') + L('Попробовать снова', 'Qayta urinish'), 'primary wide')),
        );
      });
  }
  function warmLaunch() {
    if (
      page !== 'home' ||
      driving ||
      document.hidden ||
      launchSound.readyState ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    launchSound.preload = 'auto';
    launchSound.load();
  }
  async function prepareNextLaunch() {
    // Cache Storage is optional in embedded browsers. Never hold up Telegram.ready().
    try {
      if (!navigator.serviceWorker || !window.isSecureContext) return;
      const registration = await navigator.serviceWorker.register('./start-sw.js', { updateViaCache: 'none' });
      const warm = async () => {
        await document.fonts?.ready;
        const urls = performance
          .getEntriesByType('resource')
          .map((entry) => entry.name)
          .filter((url) => url.startsWith(registration.scope + 'assets/') && /\.(?:woff2|avif|webp|svg)$/.test(url));
        registration.active?.postMessage({ type: 'warm-home', urls });
      };
      if (registration.active) void warm().catch(() => {});
      navigator.serviceWorker.addEventListener('controllerchange', () => void warm().catch(() => {}));
    } catch {
      // The regular HTTPS startup path still works without a service worker.
    }
  }

  function setupBrowser() {
    const launch = qp.get('open');
    if (!Object.hasOwn(views, location.hash.slice(1).split('/')[0])) {
      const entry =
        launch === 'ticket'
          ? 'tickets'
          : ['pro', 'lessons', 'tickets', 'guides', 'profile'].includes(launch)
            ? launch
            : location.hash === '#view-lessons'
              ? 'lessons'
              : 'home';
      history.replaceState(null, '', location.pathname + location.search + '#' + entry);
    }
    window.addEventListener('hashchange', () => {
      if (page === 'quiz') checkpoint();
      render();
    });
    modal.addEventListener('cancel', (e) => {
      if (gate) e.preventDefault();
    });
    modal.addEventListener('close', () => {
      if (gate && !modal.open) gateDialog();
      telegramChrome();
    });
    window.addEventListener('pagehide', () => {
      checkpoint();
      void marStore.flush();
      stopVoice();
      stopLaunchSound();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        checkpoint();
        stopVoice();
        void marStore.flush();
      } else {
        tick();
        void refreshAccess();
      }
    });
    document.addEventListener('input', (e) => {
      if (e.target.id === 'contact') contact = e.target.value;
    });
    document.addEventListener('change', (e) => {
      if (e.target.id === 'proof' && e.target.files?.[0]) {
        proof = e.target.files[0];
        render(false);
      }
    });
    render();
    if (launch === 'ticket' && page === 'tickets' && /^[1-9]\d?$/.test(qp.get('ticket') || '')) {
      const btn = document.querySelector('[data-do="ticket:' + qp.get('ticket') + '"]');
      btn?.scrollIntoView({ block: 'center' });
      btn?.focus({ preventScroll: true });
    }
    try {
      tg.ready?.();
      tg.expand?.();
      tg.BackButton?.onClick?.(onBack);
    } catch {}
    void refreshAccess();
    if (document.readyState === 'complete') void prepareNextLaunch();
    else window.addEventListener('load', prepareNextLaunch, { once: true });
    void marStore.load().then(() => {
      if (page === 'marathon' && !marathon && marStore.data.run) render(false);
    });
  }

  function go(p) {
    if (p === 'pro' && !['pro', 'payment', 'receipt', 'sent', 'active'].includes(page))
      previous = location.hash.slice(1) || 'home';
    if (location.hash.slice(1) === p) render();
    else location.hash = p;
  }
  function questionList() {
    const { ids, answers, index, mode } = quiz;
    dialog(
      quizName(quiz),
      '<div class="gridnums">' +
        ids
          .map((id, i) =>
            B(
              'jump:' + i,
              i + 1,
              (i === index ? 'now ' : '') +
                (answers[id] == null
                  ? ''
                  : mode === 'exam'
                    ? 'selected'
                    : answers[id] === correct(id)
                      ? 'good'
                      : 'bad'),
            ),
          )
          .join('') +
        '</div>' +
        B('end', L('Завершить тест', 'Testni yakunlash'), 'secondary wide'),
    );
    modal.querySelector('.now')?.scrollIntoView({ block: 'center' });
  }
  function find(questions = false) {
    dialog(
      questions ? L('Поиск вопроса', 'Savol qidirish') : c.section[0],
      '<input type="search" aria-label="' +
        L('Поиск', 'Qidirish') +
        '" placeholder="' +
        (questions
          ? L('Номер или текст вопроса', 'Savol raqami yoki matni')
          : L('Номер или название урока', 'Dars raqami yoki nomi')) +
        '"><div id="hits"></div>',
    );
    const input = modal.querySelector('input');
    input.focus();
    input.oninput = () => {
      const term = input.value.trim().toLowerCase();
      const ids = range(questions ? bank.length : 550).filter(
        (n) =>
          String(n) === term ||
          (questions ? localized(bank[n - 1], 'text') : lessonName(n)).toLowerCase().includes(term),
      );
      $('#hits').innerHTML = ids.length
        ? ids
            .slice(0, questions ? 60 : 550)
            .map((n) =>
              questions ? row('single:' + n, '', qnum(n), esc(localized(bank[n - 1], 'text'))) : lessonRow(n),
            )
            .join('')
        : '<p>' + L('Ничего не найдено', 'Hech narsa topilmadi') + '</p>';
      if (!questions) void stills(modal).catch(() => {});
    };
    input.oninput();
  }
  function handle(action) {
    const [k, v] = action.split(':'),
      n = Number(v);
    switch (k) {
      case 'go':
        if (v === 'payment') void beginCheckout();
        else go(v);
        break;
      case 'close':
        modal.close();
        break;
      case 'lang':
        dialog(
          L('Язык', 'Til'),
          group(
            langNames
              .map((t, i) => row('language:' + i, '', t, '', i === langs.indexOf(lang) ? I('check') : ''))
              .join(''),
          ),
        );
        break;
      case 'language':
        lang = langs[n];
        put('pdd_uz_lang', lang);
        render(false);
        break;
      case 'theme':
        light = !light;
        put('pdd_uz_theme', light ? 'light' : 'dark');
        telegramChrome();
        document.documentElement.classList.toggle('light', light);
        header();
        if (page === 'profile') render(false);
        break;
      case 'ticket':
        void enterQuiz('ticket', n);
        break;
      case 'random':
        void enterQuiz('ticket', 1 + Math.floor(Math.random() * 65));
        break;
      case 'filter':
        filter = n;
        render(false);
        break;
      case 'catalog':
        go(['lessons', 'blocks', 'saved', 'review'][n]);
        break;
      case 'lesson':
        fromLesson = location.hash.slice(1) || 'lessons';
        go('lesson/' + n);
        break;
      case 'guide':
        go('guide/' + n);
        break;
      case 'bookmark':
        if (saved.has(n)) saved.delete(n);
        else saved.add(n);
        keepLessons();
        document.querySelector('[data-do="bookmark:' + n + '"]').outerHTML = B(
          action,
          I(saved.has(n) ? 'bookmark-check' : 'bookmark'),
          saved.has(n) ? 'square marked' : 'square',
          c.bookmarks,
        );
        notify(
          saved.has(n)
            ? L('Урок сохранён', 'Dars saqlandi')
            : L('Урок удалён из сохранённых', 'Dars saqlanganlardan olib tashlandi'),
        );
        break;
      case 'find':
        find();
        break;
      case 'qfind':
        void proceed(
          () => store.questions(available()),
          () => find(true),
        );
        break;
      case 'start':
        void enterQuiz(v);
        break;
      case 'test':
        void enterQuiz('block', n);
        break;
      case 'single':
        void enterQuiz('single', n, [n]);
        break;
      case 'restart':
        marathon = null;
        void enterQuiz('marathon', 1, null, true);
        break;
      case 'questions':
        questionList();
        break;
      case 'zoom':
        dialog(
          qnum(quiz.index + 1),
          '<img class="zoom" alt="" src="' + $('.photo img').getAttribute('src') + '">',
        );
        break;
      case 'voice':
      case 'expVoice':
        void playVoice(quiz.ids[quiz.index], k === 'expVoice');
        break;
      case 'answer': {
        const id = quiz.ids[quiz.index];
        if (quiz.answers[id] != null && quiz.mode !== 'exam') return;
        if (!Number.isInteger(n) || n < 0 || n >= localized(questionFor(quiz, id), 'options').length) return;
        quiz.answers[id] = n;
        quiz.languages[id] = languageCode();
        if (quiz.mode !== 'exam') markAnswers(quiz, [id]);
        checkpoint();
        if (quiz.mode !== 'exam' && tg.isVersionAtLeast?.('6.1'))
          try {
            tg.HapticFeedback?.notificationOccurred(n === correct(id) ? 'success' : 'error');
          } catch {}
        render(false);
        if ($('.feedback'))
          $('.feedback').scrollIntoView({
            block: 'nearest',
            behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
          });
        break;
      }
      case 'jump':
      case 'prev':
      case 'next':
        if (quiz.mode === 'marathon' && k === 'next' && quiz.answers[quiz.ids[quiz.index]] == null) {
          notify(L('Сначала выберите ответ', 'Avval javobni tanlang'));
          break;
        }
        const target = k === 'jump' ? n : quiz.index + (k === 'prev' ? -1 : 1);
        if (!quiz.ids[target] || (quiz.mode === 'marathon' && target > Object.keys(quiz.answers).length))
          break;
        quiz.index = target;
        checkpoint();
        render();
        break;
      case 'end': {
        if (quiz.mode === 'marathon' && Object.keys(quiz.answers).length < quiz.ids.length) {
          notify(L('Ответьте на все вопросы', 'Barcha savollarga javob bering'));
          break;
        }
        const remaining = quiz.ids.length - Object.keys(quiz.answers).length;
        if (!remaining) {
          finish();
          break;
        }
        dialog(
          L('Завершить тест?', 'Test tugatilsinmi?'),
          '<p>' +
            L(
              'Без ответа осталось ' + remaining + '. Пропущенные вопросы считаются ошибками.',
              'Javobsiz savollar soni ' + remaining + '. Ular xato hisoblanadi.',
            ) +
            '</p>' +
            B('finish', L('Завершить', 'Tugatish'), 'primary wide') +
            B('close', L('Продолжить', 'Davom etish'), 'secondary wide'),
        );
        break;
      }
      case 'finish':
        finish();
        break;
      case 'leave':
        dialog(
          L('Выйти из теста?', 'Testdan chiqasizmi?'),
          '<p>' +
            (quiz.mode === 'ticket' || quiz.mode === 'marathon'
              ? L('Можно продолжить с этого вопроса позже.', 'Shu savoldan keyinroq davom etishingiz mumkin.')
              : L('Текущая попытка прервётся.', 'Joriy urinish to‘xtaydi.')) +
            '</p>' +
            goBtn(
              quiz.mode === 'block' ? 'block/' + quiz.n : 'home',
              L('Выйти', 'Chiqish'),
              'secondary wide',
            ) +
            B('close', L('Продолжить', 'Davom etish'), 'primary wide'),
        );
        break;
      case 'last':
        if (!last) {
          notify(L('Пока нет результатов', 'Hozircha natijalar yo‘q'));
          break;
        }
        void proceed(
          () => (last.mode === 'block' ? loadPractice(last.n) : store.questions(available())),
          () => {
            quiz = last;
            go('result');
          },
        );
        break;
      case 'retry':
        {
          const attempt = quiz?.finished ? quiz : last;
          if (attempt)
            void enterQuiz(attempt.mode === 'block' ? 'block' : 'errors', attempt.n, wrong(attempt));
        }
        break;
      case 'again': {
        const q = quiz?.finished ? quiz : last;
        void enterQuiz(
          q.mode,
          q.n,
          ['errors', 'single'].includes(q.mode) ? q.ids : undefined,
          q.mode === 'marathon',
        );
        break;
      }
      case 'repeat':
        void enterQuiz('errors', 1, [...missed]);
        break;
      case 'plan':
        plan = n;
        checkout = null;
        quote = null;
        document
          .querySelectorAll('.proTerm')
          .forEach((el, i) => el.setAttribute('aria-pressed', String(i === n)));
        $('.proSelected').innerHTML = selectedPrice();
        break;
      case 'sample':
        void proceed(prepareLessons, () => sampleLesson(n));
        break;
      case 'proMistakes':
      case 'proGuide':
      case 'proExplain':
      case 'proListen':
        void proceed(
          async () => {
            await store.ticket(1);
            if (k === 'proMistakes' && missed.size) await store.questions(available());
          },
          () => featurePreview(k),
        );
        break;
      case 'copyCard':
        navigator.clipboard
          ?.writeText(String(CONFIG.CARD_NUMBER).replace(/\D/g, ''))
          .then(() => notify(L('Номер скопирован', 'Raqam nusxalandi')))
          .catch(flashError);
        break;
      case 'attach':
        $('#proof')?.click();
        break;
      case 'send':
        void sendReceipt();
        break;
      case 'share':
        share();
        break;
      case 'channel':
        openTelegram('https://t.me/turbotest_uz');
        break;
      case 'refresh':
        void refreshAccess().then((ok) => {
          if (ok) notify(L('Статус обновлён', 'Holat yangilandi'));
          else if (!gate) flashError();
        });
        break;
      case 'reload':
        render();
        break;
    }
  }
  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-do]');
    if (gate && !['channel', 'refresh'].includes(btn?.dataset.do)) {
      event.preventDefault();
      return;
    }
    if (driving) {
      event.preventDefault();
      return;
    }
    if (btn?.matches('.hero .primary')) {
      resumeWithMalibu(btn);
      return;
    }
    if (btn) handle(btn.dataset.do);
    if (event.target === modal) {
      const r = modal.getBoundingClientRect();
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      )
        modal.close();
    }
    const nav = event.target.closest('a[href^="#"]');
    if (nav && location.hash === nav.hash) {
      event.preventDefault();
      render();
    }
  });
  setupBrowser();
}

// Inline modules run before DOMContentLoaded. Preserve the export for older clients.
window.ttMount = mount;
