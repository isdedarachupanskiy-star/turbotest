
'use strict';
// Run with: node tests/ticket-on-demand.cjs PATH_TO_PACKAGE_OUTPUT
// Requires Playwright already installed. TURBOTEST_PLAYWRIGHT may point to it.
// All content is localhost or mocked; no production calls or customer data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { createServer } = require('node:http');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { gzipSync } = require('node:zlib');
const { chromium } = require(process.env.TURBOTEST_PLAYWRIGHT || 'playwright');

const root = path.resolve(process.argv[2]);
const read = f => fs.readFileSync(path.join(root, f));
const open = read('r2/questions/public.json');
const full = read('r2/questions/full.json');
const publicBank = JSON.parse(open);
const fullBank = JSON.parse(full);
const ticket = n => read('site/question-tickets/open-1/' + n + '.json');
const versions = Object.fromEntries(['app.js', 'index.html'].map(name => [name,
  execFileSync('git', ['show', '2d981f5230c80199aaaadeaebc208c92e51ccecd:' + name])]));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const estimate = bytes => 55 + bytes / 125; // Simulated 55 ms latency and 1 Mbps transfer.
const dataBytes = body => gzipSync(body).length;

assert.equal(publicBank.tickets.length, 65);
assert.equal(publicBank.questions.length, 1287);
const numberToQuestion = new Map(publicBank.questions.map(q => [q.number, q]));
for (const t of publicBank.tickets) {
  const chunk = JSON.parse(ticket(t.number));
  assert.equal(chunk.number, t.number);
  const hasExplanation = ([key]) => key.startsWith('explanation');
  assert.deepEqual(chunk.questions.map(q => Object.fromEntries(Object.entries(q).filter(entry => !hasExplanation(entry)))),
    t.question_numbers.map(n => numberToQuestion.get(n)));
  for (const q of chunk.questions) {
    const details = Object.fromEntries(Object.entries(q).filter(hasExplanation));
    if (t.number !== 1) assert.deepEqual(details, {});
    else {
      assert.deepEqual(details, Object.fromEntries(Object.entries(fullBank.questions.find(item => item.number === q.number)).filter(hasExplanation)));
      for (const key of ['explanation', 'explanation_uz', 'explanation_uz_cyrl']) assert(details[key]?.trim());
    }
  }
}
assert(!fs.existsSync(path.join(root,'site/r2/questions/full.json')));
assert(fullBank.questions.some(q => q.explanation));
const active = new Map();
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    const [, mode, ...segments] = url.pathname.split('/');
    assert(['old','new','fallback'].includes(mode));
    const name = segments.join('/') || 'index.html';
    if (name.startsWith('__mock/')) {
      const fixture = active.get(mode);
      if (name === '__mock/api/questions') {
        fixture.banks.push(req.method);
        const data = gzipSync(req.method === 'POST' ? full : open);
        await delay(estimate(data.length));
        res.writeHead(200, {'Content-Type':'application/json','Content-Encoding':'gzip','Content-Length':data.length});
        res.end(data); return;
      }
      const result = name !== '__mock/access' ? {ok:true} : fixture.telegram === 'pro'
        ? {status:'pro',active:true,until:'2099-01-01T00:00:00Z'} : {status:'free',active:false};
      res.writeHead(200, {'Content-Type':'application/json'}); res.end(JSON.stringify(result)); return;
    }
    const asset = path.resolve(root, 'site', name);
    assert(asset.startsWith(path.join(root, 'site') + path.sep));
    if (mode === 'fallback' && name.startsWith('question-tickets/')) { res.writeHead(404); res.end(); return; }
    let body = mode === 'old' && versions[name] ? versions[name] : fs.readFileSync(asset);
    if (name === 'config.js') {
      body = Buffer.from(body.toString().replace(/(API_URL:\s*)['"][^'"]+['"]/, '$1"/' + mode + '/__mock"'));
    }
    const payload = name.startsWith('question-tickets/') ? gzipSync(body) : body;
    if (payload !== body) await delay(estimate(payload.length));
    res.writeHead(200, { 'Content-Type': mime[path.extname(name)] || 'application/octet-stream',
      'Content-Length': payload.length, ...(payload === body ? {} : {'Content-Encoding':'gzip'}) });
    res.end(payload);
  } catch { res.writeHead(404); res.end(); }
});
function question(n) {
  return publicBank.questions.find(q => q.number === n).text.replace(/\s+/g, ' ').trim();
}
const first = '#freeTicketsGrid .ticket-card';
const last = '#ticketsGrid .ticket-card:last-child';
async function exactQuestion(page,n) {
  await page.waitForFunction(text => {
    const node = document.querySelector('#qText');
    return node && node.getClientRects().length && node.textContent.replace(/\s+/g,' ').trim() === text;
  }, question(n));
}
async function test() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true, ...(process.env.TURBOTEST_BROWSER ? {executablePath: process.env.TURBOTEST_BROWSER} : {}) });
  try {
    const base = 'http://127.0.0.1:' + server.address().port;
    async function openPage(mode, telegram) {
      const context = await browser.newContext({ viewport: {width:390,height:844}, isMobile:true,
        reducedMotion:'reduce' });
      const p = await context.newPage(), banks = [], chunks = [], errors = [], unexpected = [];
      p.setDefaultTimeout(12000);
      active.set(mode, {telegram,banks});
      p.on('pageerror', e => errors.push(e.message));
      p.on('request', req => {
        const match = /^\/(?:new|fallback)\/question-tickets\/open-1\/(\d+)\.json$/.exec(new URL(req.url()).pathname);
        if (match) chunks.push(Number(match[1]));
      });
      await p.route(/^(?!http:\/\/127\.0\.0\.1:).+/, async route => {
        const {hostname,pathname} = new URL(route.request().url());
        if (hostname === 'telegram.org' && pathname === '/js/telegram-web-app.js') {
          return route.fulfill({contentType:'text/javascript', body: telegram
            ? 'window.Telegram = {WebApp:{initData:"test-only",initDataUnsafe:{user:{id:1}},platform:"android",ready(){},expand(){}}};'
            : ''});
        }
        unexpected.push(reqLabel(route.request())); await route.abort();
      });
      await p.goto(base + '/' + mode + '/?lang=ru', {waitUntil:'domcontentloaded'});
      await p.locator(first).first().waitFor({state:'attached'});
      if(telegram) await p.waitForFunction(() => document.documentElement.hasAttribute('data-mini-app'));
      return {p, context, banks, chunks, errors, unexpected};
    }
    const reqLabel = req => req.method() + ' ' + new URL(req.url()).pathname;
    const free = await openPage('new',null);
    await delay(1500); assert.deepEqual(free.banks, []); assert.deepEqual(free.chunks, []);
    assert.equal(await free.p.locator('#freeTicketsGrid .ticket-card,#ticketsGrid .ticket-card').count(), 65);
    await free.p.locator(first).first().click(); await exactQuestion(free.p,1);
    await free.p.locator('.option-btn').first().click();
    await free.p.locator('#explanationText').waitFor({state:'visible'});
    assert.equal(await free.p.locator('#explanationText').textContent(), fullBank.questions[0].explanation);
    assert.equal(await free.p.locator('#btnExplanationPro').isVisible(), false);
    await free.p.locator('#quizBack').click();
    await free.p.locator(first).first().click(); await exactQuestion(free.p,1);
    assert.deepEqual(free.chunks,[1]); assert.deepEqual(free.banks,[]);
    await free.p.locator('#quizBack').click();
    await free.p.locator(last).click(); await exactQuestion(free.p,1281);
    assert.deepEqual(free.chunks,[1,65]); assert.deepEqual(free.banks,[]);
    for(let i=0;i<7;i++) {
      await exactQuestion(free.p,1281+i);
      await free.p.locator('.option-btn').first().click();
      assert.equal(await free.p.locator('#explanationText').isVisible(), false);
      assert.equal(await free.p.locator('#btnExplanationPro').isVisible(), true);
      await free.p.locator('#nextQ').click();
    }
    await free.p.locator('#resultScore').waitFor();
    const completed = await free.p.evaluate(() => JSON.parse(localStorage.getItem('pdd_uz_progress_v2')).tickets['64']);
    assert.equal(completed?.answeredCount, 7);
    await free.p.locator('#btnResultHome').click();
    await free.p.locator('#searchInput').fill('1287');
    try { await free.p.locator('#searchResults [data-qnum="1287"]').waitFor(); } catch(e) { console.error('search',free.banks,free.errors,free.unexpected,await free.p.locator('#searchResults').innerText()); throw e; }
    assert.deepEqual(free.banks,['GET']);
    await free.p.locator('#searchResults [data-qnum="1287"]').click(); await exactQuestion(free.p,1287);
    assert.deepEqual(free.chunks,[1,65]); assert.deepEqual(free.errors, []);
    assert.deepEqual(free.unexpected, []);
    console.log('PASS free web, first/last and search');
    await free.context.close();

    const mini = await openPage('new','free');
    await mini.p.locator('#miniPractice').click(); await exactQuestion(mini.p,1);
    await mini.p.locator('.option-btn').first().click();
    await mini.p.locator('#explanationText').waitFor({state:'visible'});
    assert.equal(await mini.p.locator('#explanationText').textContent(), fullBank.questions[0].explanation);
    assert.equal(await mini.p.locator('#btnExplanationPro').isVisible(), false);
    await mini.p.locator('#nextQ').click(); await exactQuestion(mini.p,2);
    await mini.p.reload({waitUntil:'domcontentloaded'});
    await mini.p.locator('#miniPractice').click(); await exactQuestion(mini.p,2);
    await mini.p.locator('#quizBack').click();
    assert.deepEqual(mini.banks,[]); assert.deepEqual(mini.chunks,[1,1]); assert.deepEqual(mini.errors,[]);
    console.log('PASS free Mini App draft and return');
    await mini.context.close();

    const pro = await openPage('new','pro');
    await delay(1500); assert.deepEqual(pro.banks,[]);
    await pro.p.locator('#miniPractice').click(); await exactQuestion(pro.p,1);
    assert.deepEqual(pro.banks,[]); assert.deepEqual(pro.chunks,[1]);
    await pro.p.locator('.option-btn').first().click();
    await pro.p.waitForFunction(() => document.querySelector('#explanationText')?.textContent.trim().length > 0);
    assert.deepEqual(pro.banks,['POST']);
    await pro.p.locator('#quizBack').click();
    await pro.p.locator('#btnExam').evaluate(b => b.click());
    await pro.p.locator('#timerBox').waitFor();
    assert.deepEqual(pro.banks,['POST']); assert.deepEqual(pro.errors,[]);
    console.log('PASS PRO explanation and reused exam bank');
    await pro.context.close();

    const proExam = await openPage('new','pro');
    await delay(300);
    await proExam.p.locator('#btnExam').evaluate(b => b.click());
    await proExam.p.locator('#timerBox').waitFor();
    assert.deepEqual(proExam.banks,['POST']); assert.deepEqual(proExam.chunks,[]); assert.deepEqual(proExam.errors,[]);
    console.log('PASS PRO exam from a cold visit');
    await proExam.context.close();

    const fallback = await openPage('fallback',null);
    await fallback.p.locator(first).first().click(); await exactQuestion(fallback.p,1);
    assert.deepEqual(fallback.chunks,[1]); assert.deepEqual(fallback.banks,['GET']); assert.deepEqual(fallback.errors,[]);
    console.log('PASS missing ticket asset falls back to public bank');
    await fallback.context.close();

    const times = {old:[],new:[]};
    for(let i=0;i<3;i++) {
      for (const mode of ['old','new']) {
        const r = await openPage(mode,null);
        const start = performance.now();
        await r.p.locator(first).first().click(); await exactQuestion(r.p,1);
        times[mode].push(Math.round(performance.now()-start));
        assert.deepEqual(r.banks, mode === 'old' ? ['GET'] : []);
        assert.deepEqual(r.chunks, mode === 'old' ? [] : [1]);
        assert.deepEqual(r.errors,[]);
        await r.context.close();
      }
    }
    console.log(JSON.stringify({checks:'65 tickets and 1287 records, web, Mini App, draft across reload, search, paid explanation, exam both orders, rollback fallback',
      publicBank:{raw:open.length,gzip:dataBytes(open)}, initialTicket:{raw:ticket(1).length,gzip:dataBytes(ticket(1))},
      lastTicket:{raw:ticket(65).length,gzip:dataBytes(ticket(65))},
      simulatedFirstQuestionMs:times, conditions:'3 fresh contexts per variant; mobile viewport in local headless desktop Chromium; 55 ms + gzip bytes at 1 Mbps; click-to-visible text, not phone/Telegram or image timing'}, null,2));
  } finally { await browser.close(); }
}
test().catch(e => { console.error(e); process.exitCode=1; }).finally(() => server.close());
