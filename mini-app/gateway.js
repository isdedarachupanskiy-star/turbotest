// Public ticket shards and authenticated TurboTest services.
export function services(tg, config) {
  const endpoint = config.API_URL.replace(/\/$/, '');
  const initData = tg.initData;
  const tickets = new Map();
  const bank = Array.from({ length: 1287 }, (_, i) => ({
    number: i + 1,
    ticket_number: Math.floor(i / 20) + 1,
    ticket_order: (i % 20) + 1,
  }));
  const explanations = Object.create(null);
  let all = false,
    paid = false,
    pending,
    epoch = 0;
  const get = (key, fallback = '') => {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  };
  const put = (key, value) => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  };
  function read(key) {
    try {
      return JSON.parse(get(key, 'null'));
    } catch {
      return null;
    }
  }
  async function request(path, data = {}, { raw = false, timeout = 10000, publicGet = false } = {}) {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), timeout);
    try {
      const form = data instanceof FormData;
      const response = await fetch(endpoint + path, {
        method: publicGet ? 'GET' : 'POST',
        signal: abort.signal,
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
        ...(publicGet
          ? {}
          : form
            ? { body: data }
            : {
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...data, initData }),
              }),
      });
      if (!response.ok) {
        const detail = await response.json().catch(() => ({}));
        throw Object.assign(new Error('TurboTest request failed'), {
          status: response.status,
          reason: detail.error,
        });
      }
      if (raw) return await response.blob();
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }
  async function file(path) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const r = await fetch(path, { signal: controller.signal });
      if (!r.ok) throw Error('Data unavailable');
      return await r.json();
    } finally {
      clearTimeout(timer);
    }
  }
  function saveRows(rows, base, length, full) {
    if (!Array.isArray(rows) || rows.length !== length) throw Error('Incomplete question set');
    const sorted = rows.slice().sort((a, b) => a.number - b.number);
    if (
      sorted.some(
        (q, i) =>
          q.number !== base + i + 1 ||
          q.ticket_number !== Math.floor((base + i) / 20) + 1 ||
          !q.text ||
          !q.options?.[q.correct_option - 1],
      )
    )
      throw Error('Invalid question set');
    sorted.forEach((q, i) => {
      const id = q.number;
      if ((full || q.ticket_number === 1) && (q.explanation || q.explanation_uz)) {
        explanations[id] = [
          q.explanation || '',
          q.explanation_uz || q.explanation || '',
          q.explanation_uz_cyrl || q.explanation_uz || q.explanation || '',
        ];
      }
      const stem = String(q.image || '')
        .split('/')
        .pop()
        .split('.')[0];
      bank[base + i] = {
        ...q,
        image: /^[a-z0-9_-]+$/i.test(stem) ? 'question-media/' + stem + '.jpg' : null,
      };
    });
  }
  function ticket(n) {
    if (!Number.isInteger(n) || n < 1 || n > 65) return Promise.reject(Error('Invalid ticket'));
    if (paid || (bank[(n - 1) * 20]?.text && (n !== 1 || explanations[1]))) return Promise.resolve();
    if (!tickets.has(n)) {
      tickets.set(
        n,
        file('./question-tickets/open-1/' + n + '.json?v=442db38')
          .then((d) => {
            if (d.number !== n) throw Error('Wrong ticket');
            if (!paid) saveRows(d.questions, (n - 1) * 20, n === 65 ? 7 : 20, false);
          })
          .finally(() => tickets.delete(n)),
      );
    }
    return tickets.get(n);
  }
  async function questions(full = false) {
    if (paid || (!full && all)) return;
    if (pending) {
      await pending;
      if (!full || paid) return;
    }
    const version = epoch;
    pending = request('/api/questions?bank=open-1&edition=audit-r1', {}, { publicGet: !full, timeout: 18000 })
      .then((data) => {
        if (version !== epoch) throw Error('Access changed');
        saveRows(data.questions, 0, 1287, full);
        all = true;
        paid = full;
      })
      .finally(() => {
        pending = null;
      });
    return pending;
  }
  function clearPaid() {
    epoch++;
    paid = false;
    bank.forEach((q) => {
      if (q.ticket_number === 1) return;
      delete explanations[q.number];
      delete q.explanation;
      delete q.explanation_uz;
      delete q.explanation_uz_cyrl;
    });
  }
  return { request, file, bank, explanations, ticket, questions, get, put, read, clearPaid };
}
