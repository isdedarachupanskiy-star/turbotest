// One free marathon, isolated from existing ticket, exam and lesson progress.
const key = 'turbotest_marathon_v1';
export const size = 1287;
export function validateMarathonBank(items) {
  if (!Array.isArray(items) || items.length !== size || items.some((q, i) =>
    q.number !== i + 1 || !Array.isArray(q.options) || q.options.length > 9 ||
    !Number.isInteger(q.correct_option) || q.correct_option < 1 || q.correct_option > q.options.length)) {
    throw new Error('Unexpected marathon question bank');
  }
  return items;
}
function read(raw) {
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return {};
    const {run, last} = data;
    const safeRun = run && Number.isSafeInteger(run.began) && Number.isSafeInteger(run.at)
      && typeof run.picks === 'string' && /^[1-9]*$/.test(run.picks) && run.picks.length <= size
      && Number.isInteger(run.index) && run.index >= 0 && run.index < size && run.index <= run.picks.length
      && (run.done === false || (run.done === true && run.picks.length === size)) ? run : null;
    const safeLast = last && Number.isSafeInteger(last.ended) && Number.isInteger(last.correct)
      && last.correct >= 0 && last.correct <= size ? last : null;
    return {run:safeRun, last:safeLast};
  } catch { return {}; }
}
function keepRun(a,b) {
  if (!a || !b) return a || b || null;
  if (a.began !== b.began) return a.began > b.began ? a : b;
  if (a.done !== b.done) return a.done ? a : b;
  if (a.picks.length !== b.picks.length) return a.picks.length > b.picks.length ? a : b;
  return a.at >= b.at ? a : b;
}
export function createMarathon({account, cloud, getLocal, setLocal, onChange}) {
  // CloudStorage is scoped by Telegram to the current user/bot. The fallback is account-keyed as well.
  const localKey = account ? key + '_' + account : null;
  let data = (localKey && read(getLocal(localKey))) || {};
  const saveLocal = () => { if (localKey) setLocal(localKey, JSON.stringify(data)); };
  let pending = false, busy = false, timer = 0, readWait;
  function call(method, ...args) {
    return new Promise(resolve => {
      const timeout = setTimeout(() => resolve(null), 1800);
      try { cloud[method](...args, (error, result) => {
        clearTimeout(timeout); resolve(error ? null : result);
      }); } catch { clearTimeout(timeout); resolve(null); }
    });
  }
  async function flush() {
    clearTimeout(timer);
    if (!cloud || !pending || busy) return;
    busy = true; pending = false;
    try { await call('setItem', key, JSON.stringify(data)); }
    finally {
      busy = false;
      if (pending) timer = setTimeout(flush, 240);
    }
  }
  function changed(immediate = false) {
    saveLocal(); onChange();
    if (!cloud) return;
    pending = true; clearTimeout(timer);
    if (immediate) void flush();
    else timer = setTimeout(flush, 520);
  }
  function load() {
    if (!cloud) return Promise.resolve();
    return readWait ??= call('getItem',key).then(raw => {
      const other = read(raw);
      data = {
        run: keepRun(data.run, other.run),
        last: Number(other.last?.ended || 0) > Number(data.last?.ended || 0) ? other.last : data.last || null,
      };
      saveLocal(); onChange();
    });
  }
  function begin(reset = false) {
    if (data.run && !reset) return data.run;
    const stamp = Math.max(Date.now(), (data.run?.began || 0) + 1);
    data.run = {began:stamp, at:stamp, index:0, picks:'', done:false};
    changed(true);
    return data.run;
  }
  function restore(questions, reset = false, fallback = 'r') {
    const run = begin(reset);
    const answers = Object.fromEntries(Array.from(run.picks, (digit, index) => [index, Number(digit) - 1]));
    const answerLangs = Object.fromEntries(Object.keys(answers).map(i => [i, /^[ruc]$/.test(run.langs?.[i] || '') ? run.langs[i] : fallback]));
    return {answers, answerLangs, revealed:{...Object.fromEntries(Object.keys(answers).map(k=>[k,true]))},
      index:run.index, startedAt:run.began, finished:run.done, questions};
  }
  function checkpoint(session) {
    const run = data.run;
    if (!run || run.done || session.startedAt !== run.began) return;
    const a = session.answers;
    let picks = run.picks;
    for (let i = picks.length; Number.isInteger(a[i]) && a[i] >= 0 && a[i] < 9; i++) picks += String(a[i]+1);
    const index = Math.min(session.index, picks.length, size - 1);
    const langs = Array.from(picks, (_, i) => session.answerLangs?.[i] || run.langs?.[i] || 'r').join('');
    if (picks === run.picks && index === run.index && langs === run.langs) return;
    data.run = {...run, picks, langs, index, at:Date.now()};
    changed();
  }
  function finish(session, correct) {
    const run = data.run;
    if (!run || run.done || run.picks.length !== size || session.startedAt !== run.began) return;
    data.run = {...run, done:true, at:Date.now()};
    data.last = {ended:data.run.at, correct};
    changed(true);
  }
  return {load, restore, checkpoint, finish, flush, get data(){ return data; }};
}
