import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, devices } from '@playwright/test';

const BASE = process.env['BASE_URL'] ?? 'http://localhost:3100';
const RUNS = Number(process.env['RUNS'] ?? 5);
const PAGES = ['/en-de', '/en-de/collections/all', '/de-de/products/washed-linen-duvet-cover'];

type Sample = { ttfb: number; fcp: number; lcp: number; cls: number; tbt: number; jsKb: number; totalKb: number };

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
};

async function sample(path: string): Promise<Sample> {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices['Pixel 7'] });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    const state = { lcp: 0, cls: 0, tbt: 0 };
    (window as unknown as { __vitals: typeof state }).__vitals = state;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) state.lcp = entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as Array<PerformanceEntry & { value: number; hadRecentInput: boolean }>) {
        if (!entry.hadRecentInput) state.cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) state.tbt += Math.max(0, entry.duration - 50);
    }).observe({ type: 'longtask', buffered: true });
  });

  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const result = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0;
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const js = resources.filter((entry) => entry.initiatorType === 'script' || entry.name.endsWith('.js'));
    const vitals = (window as unknown as { __vitals: { lcp: number; cls: number; tbt: number } }).__vitals;
    return {
      ttfb: nav.responseStart,
      fcp,
      lcp: vitals.lcp,
      cls: vitals.cls,
      tbt: vitals.tbt,
      jsKb: js.reduce((sum, entry) => sum + entry.transferSize, 0) / 1024,
      totalKb: (nav.transferSize + resources.reduce((sum, entry) => sum + entry.transferSize, 0)) / 1024,
    };
  });
  await browser.close();
  return result;
}

const rows: Array<{ path: string } & Sample> = [];
for (const path of PAGES) {
  const samples: Sample[] = [];
  for (let run = 0; run < RUNS; run++) samples.push(await sample(path));
  const pick = (key: keyof Sample) => median(samples.map((entry) => entry[key]));
  rows.push({
    path,
    ttfb: pick('ttfb'),
    fcp: pick('fcp'),
    lcp: pick('lcp'),
    cls: pick('cls'),
    tbt: pick('tbt'),
    jsKb: pick('jsKb'),
    totalKb: pick('totalKb'),
  });
}

const report = {
  measuredAt: new Date().toISOString(),
  method: `Playwright ${String(RUNS)} runs per page (median), Pixel 7 emulation, 4x CPU slowdown, 150 ms RTT, 1.6 Mbps down, cache disabled, production build on localhost`,
  rows,
};
await mkdir('docs', { recursive: true });
if (!process.env['CI']) await writeFile('docs/performance.json', `${JSON.stringify(report, null, 2)}\n`);
console.table(
  rows.map((row) => ({
    page: row.path,
    'TTFB ms': Math.round(row.ttfb),
    'FCP ms': Math.round(row.fcp),
    'LCP ms': Math.round(row.lcp),
    CLS: row.cls.toFixed(3),
    'TBT ms': Math.round(row.tbt),
    'JS KB': Math.round(row.jsKb),
    'Total KB': Math.round(row.totalKb),
  })),
);

const BUDGET = { lcp: 2500, cls: 0.1, jsKb: 200 };
const overBudget = rows.flatMap((row) =>
  [
    row.lcp > BUDGET.lcp ? `${row.path}: LCP ${Math.round(row.lcp)} ms > ${String(BUDGET.lcp)} ms` : null,
    row.cls > BUDGET.cls ? `${row.path}: CLS ${row.cls.toFixed(3)} > ${String(BUDGET.cls)}` : null,
    row.jsKb > BUDGET.jsKb ? `${row.path}: JS ${Math.round(row.jsKb)} KB > ${String(BUDGET.jsKb)} KB` : null,
  ].filter((entry): entry is string => entry !== null),
);
if (overBudget.length > 0) {
  console.error(`Over budget:\n${overBudget.join('\n')}`);
  process.exitCode = 1;
}
