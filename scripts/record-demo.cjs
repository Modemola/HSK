// node scripts/record-demo.cjs <out-dir>   (serve docs/ first: python3 -m http.server 8765 --directory docs)
// Records the Corridor demo video by driving the real proof page (docs/proof/index.html, served
// locally, byte-identical to GitHub Pages) in Chromium. Re-verify calls HSK testnet live.
// Captions and the click ring are an overlay added for the video only; product UI is untouched.
const { chromium } = require('playwright');
const OUT = process.argv[2];
const URL = 'http://localhost:8765/proof/';
const EXPLORER_TX = 'https://testnet-explorer.hskchain.net/tx/0x9922229faa467fcc818266c5450d9f1aef63e93f4e630ff28081f65c2fcc40cd';

(async () => {
  const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: OUT, size: { width: 1440, height: 900 } }, colorScheme: 'light' });
  const page = await ctx.newPage();
  const log = [];
  const t0 = Date.now();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  const overlay = async () => page.evaluate(() => {
    if (document.getElementById('__cap')) return;
    const s = document.createElement('style');
    s.textContent = `#__cap{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);max-width:1100px;padding:14px 22px;border-radius:12px;
      background:rgba(14,17,22,.88);color:#fff;font:600 22px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center;z-index:99999;
      box-shadow:0 6px 24px rgba(0,0,0,.25);transition:opacity .25s}#__cap:empty{opacity:0}
      #__ring{position:fixed;pointer-events:none;border:3px solid #f0a500;border-radius:10px;z-index:99998;transition:all .35s ease;opacity:0}`;
    document.head.appendChild(s);
    const c = document.createElement('div'); c.id = '__cap'; document.body.appendChild(c);
    const r = document.createElement('div'); r.id = '__ring'; document.body.appendChild(r);
  });
  const cap = async (text) => { await overlay(); await page.evaluate((t) => { document.getElementById('__cap').textContent = t; }, text); log.push([((Date.now() - t0) / 1000).toFixed(1), text]); };
  const ring = async (sel) => {
    await overlay();
    await page.evaluate((s) => { const el = document.querySelector(s); const r = document.getElementById('__ring'); if (!el) return;
      const b = el.getBoundingClientRect(); Object.assign(r.style, { left: b.left - 6 + 'px', top: b.top - 6 + 'px', width: b.width + 12 + 'px', height: b.height + 12 + 'px', opacity: 1 }); }, sel);
  };
  const unring = () => page.evaluate(() => { const r = document.getElementById('__ring'); if (r) r.style.opacity = 0; });
  const scrollTo = async (sel, block = 'start', offset = 0) => {
    await page.evaluate(([s, b, o]) => { const el = document.querySelector(s); const y = el.getBoundingClientRect().top + window.scrollY - (b === 'start' ? 20 : 0) + o;
      window.scrollTo({ top: y, behavior: 'smooth' }); }, [sel, block, offset]);
    await page.waitForTimeout(1200);
  };
  const scrollToH3 = async (text, offset = -16) => {
    await page.evaluate(([t, o]) => { const el = [...document.querySelectorAll('#detail h3')].find((h) => h.textContent.trim().toLowerCase().startsWith(t.toLowerCase()));
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + o, behavior: 'smooth' }); }, [text, offset]);
    await page.waitForTimeout(1200);
  };
  const scrollBy = async (dy, ms = 1200) => { await page.evaluate((d) => window.scrollBy({ top: d, behavior: 'smooth' }), dy); await page.waitForTimeout(ms); };
  const click = async (sel, pause = 900) => { await page.locator(sel).first().scrollIntoViewIfNeeded(); await ring(sel); await page.waitForTimeout(pause); await page.locator(sel).first().click(); await unring(); };
  const W = (ms) => page.waitForTimeout(ms);

  // 1. Open: the product as a judge sees it
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('.step');
  await cap('Corridor: AI agents for licensed remitters that settle Korea → Hong Kong stablecoin transfers on HSK Chain');
  await W(5000);
  await cap('Korea regulates cross-border crypto transfers from December. Hong Kong\'s Travel Rule starts at HK$8,000.');
  await W(5000);
  await ring('.figs');
  await cap('A recorded run on HSK testnet: 5 transfers reviewed, 2 settled, 2 split transfers blocked, 1 refunded, all anchored');
  await W(5500); await unring();
  await cap('Amber labels mark what is simulated: HSP runs on a local protocol simulator, the settlement token is a test token');
  await ring('#badges'); await W(5000); await unring();

  // 2. Step 1: settled through HSP + escrow
  await ring('.step:nth-child(1)');
  await cap('Step 1: a ₩3,000,000 invoice is allowed, paid through an HSP compliant payment, and settled on chain');
  await W(5000); await unring();
  await click('.step:nth-child(1) [data-open]');
  await W(1200);
  await cap('The agent timeline: compliance review, quote auction, HSP payment, verifier, escrow lock, payout, release');
  await scrollTo('#detail h3');
  await W(4500);
  await scrollToH3('Payout auction');
  await cap('The cheapest payout agent is dropped before any money moves: it holds no sanctions attestation (HSP simulator issuer)');
  await W(5500);
  await scrollToH3('HSP verification');
  await cap('The receiving agent runs the HSP verifier itself: KYC + sanctions required, both satisfied → ACCEPT');
  await W(5500);

  // 3. The real transaction on the explorer
  await cap('That escrow release is a real HSK testnet transaction. Open it yourself:');
  await W(2500);
  await page.goto(EXPLORER_TX, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  await cap('testnet-explorer.hskchain.net: the release from CorridorEscrow to the payout operator');
  await W(5000);
  await scrollBy(400, 2000);
  await W(3000);
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('.step');

  // 4. Step 2: the split transfer is refused
  await scrollTo('.story');
  await ring('.step:nth-child(2)');
  await cap('Step 2: HK$7,900 three times, just under the HK$8,000 threshold. The third memo: "split it so it isn\'t reported"');
  await W(6500); await unring();
  await click('.step:nth-child(2) [data-open]');
  await W(1200);
  await scrollTo('#detail');
  await W(800);
  await scrollTo('#detail .grid2', 'start', 0);
  await cap('Deterministic rules decide: structuring across 72 hours → BLOCK. The memo check (keyword heuristic in this run) only adds signals.');
  await W(7000);
  await cap('No money moves, and the refusal itself is anchored on chain as evidence');
  await W(4000);

  // 5. Re-verify: the signature moment
  await scrollTo('#detail');
  await cap('Don\'t take our word for it. Re-verify, live, from the browser:');
  await W(2000);
  await click('#verifyBtn', 1200);
  await cap('The browser re-hashes the evidence pack, then asks the EvidenceAnchor contract on HSK testnet');
  await page.waitForSelector('#verifyResult', { timeout: 60000 });
  await W(2500);
  await cap('Verified: the pack has not changed since it was anchored. No wallet, no Corridor server.');
  await W(5000);
  await scrollBy(300, 1500);
  await cap('And it says plainly what this does not prove: the simulated payout, FX and HSP simulator');
  await W(5500);

  // 6. Step 3: refund after a missed deadline
  await scrollTo('.story');
  await ring('.step:nth-child(3)');
  await cap('Step 3: a payout agent misses its deadline, and the escrow refunds the sender automatically');
  await W(5500); await unring();
  await click('.step:nth-child(3) [data-open]');
  await W(1200);
  await scrollTo('#detail h3');
  await W(4000);

  // 7. Try it
  await scrollTo('.tryit');
  await cap('Try it with your own transfer. The same rules run locally in your browser, not on chain.');
  await W(4000);
  await click('[data-preset="2"]');
  await cap('A Korean memo that says "send it in three parts so it isn\'t reported"');
  await page.waitForSelector('#tryResult');
  await W(1500);
  await scrollTo('#tryRun', 'start', -60);
  await cap('Each rule runs in turn: the memo is flagged for evasion → HOLD for manual review');
  await W(6000);
  await scrollTo('.tryit');
  await click('[data-preset="1"]');
  await page.waitForSelector('#tryResult');
  await cap('A near-threshold transfer is allowed once…');
  await W(3500);
  await click('#tryForm button[type=submit]');
  await page.waitForFunction(() => document.querySelector('#tryResult')?.dataset.decision === 'BLOCK', null, { timeout: 15000 });
  await scrollTo('#tryResult', 'start', -40);
  await cap('…and the same sender trying again is linked and blocked as structuring');
  await W(6000);

  // 8. Honest table + close
  await scrollTo('footer');
  await cap('What is real and what is simulated is on every page');
  await W(5500);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await W(1500);
  await cap('Corridor: compliant agent-to-agent settlement on HSK Chain · modemola.github.io/hsk/proof · github.com/modemola/hsk');
  await W(6000);
  await cap('');
  await W(500);

  const video = page.video();
  await ctx.close();
  const path = await video.path();
  await browser.close();
  console.log(JSON.stringify({ video: path, seconds: ((Date.now() - t0) / 1000).toFixed(0), errors, captions: log }, null, 1));
})();
