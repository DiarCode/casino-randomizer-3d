#!/usr/bin/env node
/**
 * Measure the cost of one complete draw animation.
 *
 * Window: click → lever/reels → card eject → 1.2 s settle tail.
 * Captures renderer/GPU/browser CPU, JS heap, DOM nodes, Chrome RSS,
 * main-thread tasks, Long Animation Frames and rAF frame pacing.
 *
 * Usage:
 *   node scripts/measure-animation.mjs --runs 8
 *   node scripts/measure-animation.mjs --runs 5 --mobile
 *   node scripts/measure-animation.mjs --runs 3 --headed
 *
 * The page must be served, e.g. `python3 scripts/serve.py 8080`.
 */
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const option = (name, fallback) => {
  const index = argv.indexOf('--' + name);
  if (index === -1) return fallback;
  const value = argv[index + 1];
  return value && !value.startsWith('--') ? value : fallback;
};
const flag = name => argv.includes('--' + name);

const RUNS = Number(option('runs', '8'));
const WARMUP = Number(option('warmup', '1'));
const URL = option('url', 'http://localhost:8080/');
const MOBILE = flag('mobile');
const HEADED = flag('headed');
const DPR = Number(option('dpr', '2'));
const TAIL_MS = Number(option('tail', '1200'));
const VIEWPORT = MOBILE ? { width: 390, height: 844 } : { width: 1440, height: 900 };
const LABEL = `${HEADED ? 'headed' : 'headless'}-${MOBILE ? 'mobile' : 'desktop'}-dpr${DPR}`;
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const sleep = ms => new Promise(resolvePromise => setTimeout(resolvePromise, ms));

function sysctl(name) {
  try {
    return execFileSync('sysctl', ['-n', name], { encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

function processTotals(info) {
  const totals = { browser: 0, renderer: 0, gpu: 0, other: 0, total: 0 };
  for (const process of info?.processInfo || []) {
    const type = process.type === 'browser'
      ? 'browser'
      : process.type === 'renderer'
        ? 'renderer'
        : process.type === 'GPU'
          ? 'gpu'
          : 'other';
    const cpu = Number(process.cpuTime) || 0;
    totals[type] += cpu;
    totals.total += cpu;
  }
  return totals;
}

function rssMB(info) {
  const pids = (info?.processInfo || []).map(process => process.id).filter(Boolean);
  if (!pids.length) return null;
  try {
    const output = execFileSync('ps', ['-o', 'rss=', '-p', pids.join(',')], { encoding: 'utf8' });
    const kb = output
      .split(/\s+/)
      .filter(Boolean)
      .reduce((sum, value) => sum + Number(value), 0);
    return kb / 1024;
  } catch {
    return null;
  }
}

function percentile(values, fraction) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(fraction * sorted.length) - 1));
  return sorted[index];
}

function stats(values) {
  const clean = values.filter(value => Number.isFinite(value));
  if (!clean.length) return { count: 0, mean: null, median: null, p95: null, min: null, max: null };
  const sum = clean.reduce((a, b) => a + b, 0);
  return {
    count: clean.length,
    mean: sum / clean.length,
    median: percentile(clean, 0.5),
    p95: percentile(clean, 0.95),
    min: Math.min(...clean),
    max: Math.max(...clean)
  };
}

function frameStats(frames) {
  const intervals = [];
  for (let i = 1; i < frames.length; i += 1) intervals.push(frames[i] - frames[i - 1]);
  const clean = intervals.filter(value => Number.isFinite(value) && value > 0);
  const total = frames.length > 1 ? (frames[frames.length - 1] - frames[0]) / 1000 : 0;
  return {
    count: frames.length,
    fps: total > 0 ? (frames.length - 1) / total : null,
    meanMs: clean.length ? clean.reduce((a, b) => a + b, 0) / clean.length : null,
    p50Ms: percentile(clean, 0.5),
    p95Ms: percentile(clean, 0.95),
    maxMs: clean.length ? Math.max(...clean) : null,
    over33: clean.filter(value => value > 33.4).length,
    over50: clean.filter(value => value > 50).length,
    over100: clean.filter(value => value > 100).length
  };
}

async function main() {
  const browser = await chromium.launch({
    headless: !HEADED,
    executablePath: CHROME,
    args: [
      '--no-first-run',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows'
    ]
  });

  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: DPR,
    isMobile: MOBILE,
    hasTouch: MOBILE,
    reducedMotion: 'no-preference'
  });
  const page = await context.newPage();
  const pageCdp = await context.newCDPSession(page);
  const browserCdp = await browser.newBrowserCDPSession();
  await pageCdp.send('Performance.enable');

  const gpuInfo = await browserCdp.send('SystemInfo.getInfo').catch(() => null);
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForSelector('body[data-ready="true"]', { timeout: 10000 });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.waitForTimeout(700);

  await page.evaluate(({ postMs }) => {
    const overlay = document.querySelector('#overlay');
    const jewel = document.querySelector('#jewelButton');
    if (!overlay || !jewel) throw new Error('question machine is not ready');

    const perf = window.__perf = {
      active: false,
      start: 0,
      open: 0,
      settled: 0,
      done: 0,
      frames: [],
      heapSamples: [],
      longtasks: [],
      loaf: [],
      resourcesStart: 0,
      resourcesEnd: 0,
      rafId: 0,
      doneTimer: 0
    };

    const longTaskObserver = new PerformanceObserver(list => {
      if (!perf.active) return;
      for (const entry of list.getEntries()) {
        if (entry.startTime >= perf.start - 5) {
          perf.longtasks.push({ start: entry.startTime, duration: entry.duration });
        }
      }
    });
    longTaskObserver.observe({ type: 'longtask' });

    if (PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')) {
      const loafObserver = new PerformanceObserver(list => {
        if (!perf.active) return;
        for (const entry of list.getEntries()) {
          if (entry.startTime < perf.start - 5) continue;
          perf.loaf.push({
            start: entry.startTime,
            duration: entry.duration,
            blockingDuration: entry.blockingDuration,
            renderStart: entry.renderStart,
            styleAndLayoutStart: entry.styleAndLayoutStart,
            scripts: (entry.scripts || []).map(script => ({
              duration: script.duration,
              invoker: script.invoker,
              sourceFunctionName: script.sourceFunctionName,
              sourceURL: script.sourceURL,
              forcedStyleAndLayoutDuration: script.forcedStyleAndLayoutDuration
            }))
          });
        }
      });
      loafObserver.observe({ type: 'long-animation-frame' });
    }

    const startLoop = () => {
      if (perf.rafId) return;
      const loop = now => {
        perf.rafId = 0;
        if (!perf.active) return;
        if (perf.start && now >= perf.start) perf.frames.push(now);
        perf.rafId = requestAnimationFrame(loop);
      };
      perf.rafId = requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      perf.active = false;
      if (perf.rafId) cancelAnimationFrame(perf.rafId);
      perf.rafId = 0;
      if (window.__perfHeapTimer) {
        clearInterval(window.__perfHeapTimer);
        window.__perfHeapTimer = 0;
      }
    };

    const finish = () => {
      if (!perf.active) return;
      perf.done = performance.now();
      stopLoop();
    };

    new MutationObserver(() => {
      if (!perf.active) return;
      if (!perf.open && overlay.classList.contains('is-open')) {
        perf.open = performance.now();
      }
      if (!perf.settled && overlay.classList.contains('is-settled')) {
        perf.settled = performance.now();
        clearTimeout(perf.doneTimer);
        perf.doneTimer = setTimeout(finish, postMs);
      }
    }).observe(overlay, { attributes: true, attributeFilter: ['class'] });

    jewel.addEventListener('click', () => {
      clearTimeout(perf.doneTimer);
      perf.active = true;
      perf.start = performance.now();
      perf.open = 0;
      perf.settled = 0;
      perf.done = 0;
      perf.frames = [];
      perf.heapSamples = [];
      perf.longtasks = [];
      perf.loaf = [];
      perf.resourcesStart = performance.getEntriesByType('resource').length;
      perf.resourcesEnd = perf.resourcesStart;

      if (window.__perfHeapTimer) clearInterval(window.__perfHeapTimer);
      window.__perfHeapTimer = setInterval(() => {
        if (!perf.active || !performance.memory) return;
        perf.heapSamples.push({
          t: performance.now(),
          used: performance.memory.usedJSHeapSize,
          total: performance.memory.totalJSHeapSize
        });
      }, 100);

      startLoop();
    }, { capture: true });

    window.__resetPerf = () => {
      clearTimeout(perf.doneTimer);
      perf.active = false;
      perf.start = 0;
      perf.open = 0;
      perf.settled = 0;
      perf.done = 0;
      perf.frames = [];
      perf.heapSamples = [];
      perf.longtasks = [];
      perf.loaf = [];
      perf.resourcesStart = 0;
      perf.resourcesEnd = 0;
      if (perf.rafId) cancelAnimationFrame(perf.rafId);
      perf.rafId = 0;
      if (window.__perfHeapTimer) {
        clearInterval(window.__perfHeapTimer);
        window.__perfHeapTimer = 0;
      }
    };

    window.__readPerf = () => {
      perf.resourcesEnd = performance.getEntriesByType('resource').length;
      return JSON.parse(JSON.stringify(perf));
    };
  }, { postMs: TAIL_MS });

  const metricsOf = async () => {
    const { metrics } = await pageCdp.send('Performance.getMetrics');
    return Object.fromEntries(metrics.map(metric => [metric.name, metric.value]));
  };

  const snapshot = async tag => {
    const metrics = await metricsOf();
    const dom = await pageCdp.send('Memory.getDOMCounters');
    const processes = await browserCdp.send('SystemInfo.getProcessInfo');
    return {
      tag,
      metrics,
      dom,
      processes,
      rssMB: rssMB(processes),
      resources: await page.evaluate(() => performance.getEntriesByType('resource').length)
    };
  };

  const closeOverlay = async () => {
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('#overlay').classList.contains('is-open'), { timeout: 5000 });
    await page.waitForTimeout(500);
  };

  const runOnce = async (runNumber, record = true) => {
    await page.evaluate(() => window.__resetPerf());
    const before = await snapshot('before');
    const t0 = Date.now();
    let sampling = true;
    const samples = [];
    const sampleLoop = (async () => {
      while (sampling) {
        await sleep(250);
        if (!sampling) break;
        try {
          samples.push({
            t: Date.now() - t0,
            processes: await browserCdp.send('SystemInfo.getProcessInfo')
          });
        } catch {
          // Page is closing; stop silently.
        }
      }
    })();

    await page.locator('#jewelButton').click();
    await page.waitForFunction(() => window.__perf && window.__perf.done > 0, { timeout: 20000 });
    const wallMs = Date.now() - t0;
    sampling = false;
    await sampleLoop;

    const after = await snapshot('open');
    const perf = await page.evaluate(() => window.__readPerf());
    const cardId = await page.locator('#overlay').getAttribute('data-card');
    const deckCount = Number((await page.locator('#deckCount').textContent()).trim());
    await closeOverlay();
    const closed = await snapshot('closed');

    const beforeTotals = processTotals(before.processes);
    const afterTotals = processTotals(after.processes);
    const closedTotals = processTotals(closed.processes);
    const cpuDelta = {
      browser: afterTotals.browser - beforeTotals.browser,
      renderer: afterTotals.renderer - beforeTotals.renderer,
      gpu: afterTotals.gpu - beforeTotals.gpu,
      other: afterTotals.other - beforeTotals.other
    };
    cpuDelta.total = cpuDelta.browser + cpuDelta.renderer + cpuDelta.gpu + cpuDelta.other;

    const timeline = [
      { t: 0, totals: beforeTotals },
      ...samples.map(sample => ({ t: sample.t, totals: processTotals(sample.processes) })),
      { t: wallMs, totals: afterTotals }
    ].sort((a, b) => a.t - b.t);
    const cpuRates = [];
    for (let i = 1; i < timeline.length; i += 1) {
      const dt = (timeline[i].t - timeline[i - 1].t) / 1000;
      if (dt < 0.05) continue;
      const delta = timeline[i].totals.total - timeline[i - 1].totals.total;
      const renderer = timeline[i].totals.renderer - timeline[i - 1].totals.renderer;
      const gpu = timeline[i].totals.gpu - timeline[i - 1].totals.gpu;
      if (delta < 0) continue;
      cpuRates.push({
        t: timeline[i].t,
        total: delta / dt,
        renderer: Math.max(0, renderer) / dt,
        gpu: Math.max(0, gpu) / dt
      });
    }

    const wallSeconds = wallMs / 1000;
    const frames = frameStats(perf.frames);
    frames.firstFrameDelayMs = perf.frames.length && perf.start ? perf.frames[0] - perf.start : null;
    const longTasks = perf.longtasks || [];
    const loaf = perf.loaf || [];
    const totalBlockingMs = longTasks.reduce((sum, entry) => sum + Math.max(0, entry.duration - 50), 0);
    const longTaskEntries = longTasks.map(entry => ({
      start: entry.start,
      relativeStartMs: perf.start ? entry.start - perf.start : null,
      duration: entry.duration
    }));
    const initialClickTasks = longTaskEntries.filter(entry =>
      entry.relativeStartMs != null && entry.relativeStartMs >= -5 && entry.relativeStartMs < 300
    );
    const initialClickBlockMs = initialClickTasks.length
      ? Math.max(...initialClickTasks.map(entry => entry.duration))
      : 0;
    const heapPeak = perf.heapSamples.length
      ? Math.max(...perf.heapSamples.map(sample => sample.used))
      : after.metrics.JSHeapUsedSize;
    const metricDelta = name => (after.metrics[name] ?? 0) - (before.metrics[name] ?? 0);
    const biggestLoafScript = loaf
      .flatMap(entry => entry.scripts || [])
      .sort((a, b) => (b.duration || 0) - (a.duration || 0))[0] || null;

    const result = {
      run: runNumber,
      record,
      cardId,
      deckCount,
      startPerfMs: perf.start,
      wallMs,
      phases: {
        startToOpenMs: perf.open && perf.start ? perf.open - perf.start : null,
        openToSettledMs: perf.settled && perf.open ? perf.settled - perf.open : null,
        settledToDoneMs: perf.done && perf.settled ? perf.done - perf.settled : null,
        startToSettledMs: perf.settled && perf.start ? perf.settled - perf.start : null,
        windowMs: perf.done && perf.start ? perf.done - perf.start : null
      },
      cpu: {
        totalS: cpuDelta.total,
        rendererS: cpuDelta.renderer,
        gpuS: cpuDelta.gpu,
        browserS: cpuDelta.browser,
        otherS: cpuDelta.other,
        averageCores: cpuDelta.total / wallSeconds,
        rendererAverageCores: cpuDelta.renderer / wallSeconds,
        peakTotalCores: cpuRates.length ? Math.max(...cpuRates.map(rate => rate.total)) : null,
        peakRendererCores: cpuRates.length ? Math.max(...cpuRates.map(rate => rate.renderer)) : null,
        peakGpuCores: cpuRates.length ? Math.max(...cpuRates.map(rate => rate.gpu)) : null,
        samples: cpuRates
      },
      mainThread: {
        taskMs: metricDelta('TaskDuration') * 1000,
        scriptMs: metricDelta('ScriptDuration') * 1000,
        layoutMs: metricDelta('LayoutDuration') * 1000,
        recalcStyleMs: metricDelta('RecalcStyleDuration') * 1000,
        layoutCount: metricDelta('LayoutCount'),
        recalcStyleCount: metricDelta('RecalcStyleCount'),
        devtoolsCommandMs: metricDelta('DevToolsCommandDuration') * 1000
      },
      frames,
      longTasks: {
        count: longTasks.length,
        totalBlockingMs,
        maxMs: longTasks.length ? Math.max(...longTasks.map(entry => entry.duration)) : 0,
        initialClickBlockMs,
        initialClickTaskCount: initialClickTasks.length,
        entries: longTaskEntries
      },
      longAnimationFrames: {
        count: loaf.length,
        maxBlockingMs: loaf.length ? Math.max(...loaf.map(entry => entry.blockingDuration || 0)) : 0,
        totalBlockingMs: loaf.reduce((sum, entry) => sum + (entry.blockingDuration || 0), 0),
        biggestScript: biggestLoafScript
          ? {
              durationMs: biggestLoafScript.duration,
              invoker: biggestLoafScript.invoker,
              functionName: biggestLoafScript.sourceFunctionName,
              sourceURL: biggestLoafScript.sourceURL
            }
          : null,
        entries: loaf
      },
      memory: {
        heapBeforeMB: before.metrics.JSHeapUsedSize / 1048576,
        heapAfterMB: after.metrics.JSHeapUsedSize / 1048576,
        heapClosedMB: closed.metrics.JSHeapUsedSize / 1048576,
        heapPeakMB: heapPeak / 1048576,
        heapPeakDeltaMB: (heapPeak - before.metrics.JSHeapUsedSize) / 1048576,
        nodesBefore: before.dom.nodes,
        nodesPeak: after.dom.nodes,
        nodesClosed: closed.dom.nodes,
        nodesPeakDelta: after.dom.nodes - before.dom.nodes,
        listenersBefore: before.dom.jsEventListeners,
        listenersPeak: after.dom.jsEventListeners,
        documentsBefore: before.dom.documents,
        documentsPeak: after.dom.documents,
        rssBeforeMB: before.rssMB,
        rssPeakMB: after.rssMB,
        rssClosedMB: closed.rssMB,
        rssPeakDeltaMB: before.rssMB != null && after.rssMB != null ? after.rssMB - before.rssMB : null
      },
      resources: {
        before: before.resources,
        during: perf.resourcesEnd,
        newDuringAnimation: perf.resourcesEnd - perf.resourcesStart,
        afterClose: closed.resources
      }
    };

    if (record) console.log(
      `Run ${runNumber}: ${cardId} · wall ${(wallMs / 1000).toFixed(2)}s · ` +
      `CPU ${cpuDelta.total.toFixed(3)}s (${(cpuDelta.total / wallSeconds).toFixed(2)} avg, ` +
      `${(result.cpu.peakTotalCores || 0).toFixed(2)} peak cores) · GPU ${cpuDelta.gpu.toFixed(3)}s · ` +
      `${frames.fps ? frames.fps.toFixed(1) : '?'} fps · p95 ${frames.p95Ms ? frames.p95Ms.toFixed(1) : '?'}ms · ` +
      `heap +${result.memory.heapPeakDeltaMB.toFixed(1)}MB · ` +
      `${longTasks.length} long tasks (${initialClickBlockMs.toFixed(0)}ms initial)`
    );

    return result;
  };

  console.log('\nEnvironment');
  console.log(`  Chrome: ${browser.version()} (${HEADED ? 'headed' : 'headless'})`);
  console.log(`  Viewport: ${VIEWPORT.width} × ${VIEWPORT.height} CSS · DPR ${DPR}`);
  console.log(`  CPU: ${sysctl('machdep.cpu.brand_string') || os.cpus()[0]?.model || 'unknown'}`);
  console.log(`  GPU: ${gpuInfo?.gpu?.devices?.[0]?.deviceString || 'unknown'}`);
  console.log(`  System: ${os.type()} ${os.release()} · ${(os.totalmem() / 1024 ** 3).toFixed(1)} GB RAM`);
  console.log(`  Page: ${URL}`);

  const warmups = [];
  for (let i = 0; i < WARMUP; i += 1) {
    warmups.push(await runOnce(0, false));
  }

  await page.waitForTimeout(1000);
  const idleBefore = await browserCdp.send('SystemInfo.getProcessInfo');
  const idleAt = Date.now();
  await sleep(3000);
  const idleAfter = await browserCdp.send('SystemInfo.getProcessInfo');
  const idleSeconds = (Date.now() - idleAt) / 1000;
  const idleBeforeTotals = processTotals(idleBefore);
  const idleAfterTotals = processTotals(idleAfter);
  const idleCpu = (idleAfterTotals.total - idleBeforeTotals.total) / idleSeconds;
  const idleRendererCpu = (idleAfterTotals.renderer - idleBeforeTotals.renderer) / idleSeconds;
  const idleGpuCpu = (idleAfterTotals.gpu - idleBeforeTotals.gpu) / idleSeconds;
  console.log(`\nIdle baseline after warm-up (3 s, no draw): ${idleCpu.toFixed(3)} cores total ` +
    `(${idleRendererCpu.toFixed(3)} renderer, ${idleGpuCpu.toFixed(3)} GPU-process)`);

  const runs = [];
  for (let i = 1; i <= RUNS; i += 1) {
    runs.push(await runOnce(i, true));
  }

  const fields = {
    wallMs: run => run.wallMs,
    spinMs: run => run.phases.startToOpenMs,
    ejectMs: run => run.phases.openToSettledMs,
    startToSettledMs: run => run.phases.startToSettledMs,
    cpuTotalS: run => run.cpu.totalS,
    rendererCpuS: run => run.cpu.rendererS,
    gpuCpuS: run => run.cpu.gpuS,
    averageCores: run => run.cpu.averageCores,
    peakTotalCores: run => run.cpu.peakTotalCores,
    peakRendererCores: run => run.cpu.peakRendererCores,
    taskMs: run => run.mainThread.taskMs,
    scriptMs: run => run.mainThread.scriptMs,
    layoutMs: run => run.mainThread.layoutMs,
    recalcStyleMs: run => run.mainThread.recalcStyleMs,
    fps: run => run.frames.fps,
    firstFrameDelayMs: run => run.frames.firstFrameDelayMs,
    p95FrameMs: run => run.frames.p95Ms,
    maxFrameMs: run => run.frames.maxMs,
    longFrames50: run => run.frames.over50,
    longTaskCount: run => run.longTasks.count,
    initialClickBlockMs: run => run.longTasks.initialClickBlockMs,
    tbtMs: run => run.longTasks.totalBlockingMs,
    loafCount: run => run.longAnimationFrames.count,
    loafMaxBlockingMs: run => run.longAnimationFrames.maxBlockingMs,
    heapPeakMB: run => run.memory.heapPeakMB,
    heapPeakDeltaMB: run => run.memory.heapPeakDeltaMB,
    nodesPeakDelta: run => run.memory.nodesPeakDelta,
    rssPeakMB: run => run.memory.rssPeakMB,
    rssPeakDeltaMB: run => run.memory.rssPeakDeltaMB,
    newResources: run => run.resources.newDuringAnimation
  };

  const summary = {};
  for (const [name, getter] of Object.entries(fields)) {
    summary[name] = stats(runs.map(getter));
  }

  const report = {
    label: LABEL,
    generatedAt: new Date().toISOString(),
    environment: {
      url: URL,
      chrome: browser.version(),
      headed: HEADED,
      mobile: MOBILE,
      viewport: VIEWPORT,
      dpr: DPR,
      cpu: sysctl('machdep.cpu.brand_string') || os.cpus()[0]?.model,
      gpu: gpuInfo?.gpu?.devices?.[0]?.deviceString,
      gpuFeatureStatus: gpuInfo?.gpu?.featureStatus,
      memoryGB: os.totalmem() / 1024 ** 3,
      os: `${os.type()} ${os.release()}`,
      node: process.version,
      hardwareConcurrency: await page.evaluate(() => navigator.hardwareConcurrency),
      userAgent: await page.evaluate(() => navigator.userAgent),
      tailMs: TAIL_MS
    },
    method: {
      window: 'click on the jewel → lever/reels → card eject → 1.2 s settle tail',
      idleBaseline: {
        seconds: idleSeconds,
        cores: idleCpu,
        rendererCores: idleRendererCpu,
        gpuCores: idleGpuCpu
      },
      warmups,
      runs,
      summary
    }
  };

  await mkdir(join(ROOT, '.artifacts'), { recursive: true });
  const jsonPath = join(ROOT, '.artifacts', `performance-${LABEL}.json`);
  const markdownPath = join(ROOT, '.artifacts', `performance-${LABEL}.md`);
  await writeFile(jsonPath, JSON.stringify(report, null, 2));

  const format = value => value == null || Number.isNaN(value) ? '—' : Number(value).toFixed(2);
  const lines = [];
  lines.push(`# Animation resource report — ${LABEL}`);
  lines.push('');
  lines.push(`Generated: ${report.generatedAt}`);
  lines.push('');
  lines.push('## Environment');
  lines.push('');
  lines.push(`- URL: \`${URL}\``);
  lines.push(`- Chrome: ${report.environment.chrome} · ${HEADED ? 'headed' : 'headless'}`);
  lines.push(`- Viewport: ${VIEWPORT.width} × ${VIEWPORT.height} CSS px at DPR ${DPR} (${VIEWPORT.width * DPR} × ${VIEWPORT.height * DPR} backing pixels)`);
  lines.push(`- CPU: ${report.environment.cpu}`);
  lines.push(`- GPU: ${report.environment.gpu}`);
  lines.push(`- OS: ${report.environment.os}; RAM: ${report.environment.memoryGB.toFixed(1)} GB; Node: ${report.environment.node}`);
  lines.push(`- Idle baseline after warm-up (${idleSeconds.toFixed(0)} s): ${idleCpu.toFixed(3)} CPU cores total (renderer ${idleRendererCpu.toFixed(3)}, GPU-process ${idleGpuCpu.toFixed(3)})`);
  lines.push('');
  lines.push('## Method');
  lines.push('');
  lines.push(`One run = click → lever/reel spin → card eject → ${TAIL_MS} ms settle tail. The page is idle before the click.`);
  lines.push('CPU is Chrome process CPU time from CDP `SystemInfo.getProcessInfo`; main-thread metrics come from `Performance.getMetrics`; frame pacing from `requestAnimationFrame`; heap peak from 100 ms `performance.memory` samples; DOM from `Memory.getDOMCounters`; RSS is the sum of the Chrome processes in this profile. Warm-up runs are excluded from the summary.');
  lines.push('');
  lines.push('Caveats: CPU includes the measurement instrumentation (a rAF monitor, a 100 ms heap timer and a 250 ms process sampler); GPU utilisation is not directly measurable here, so `GPU CPU s` is GPU-process CPU time rather than GPU load. Headless Chrome used the Apple Metal GPU reported above. Card text changes between runs. RSS includes Chrome machinery and is not immediately returned after closing the card.');
  lines.push('');
  lines.push('## Summary');
  lines.push('');
  lines.push('| Metric | Mean | Median | p95 | Min | Max |');
  lines.push('| --- | ---: | ---: | ---: | ---: | ---: |');
  const labels = {
    wallMs: 'Wall time (ms)',
    spinMs: 'Lever + reels + card setup (ms)',
    ejectMs: 'Card eject (ms)',
    startToSettledMs: 'Click → settled (ms)',
    cpuTotalS: 'Chrome CPU total (s)',
    rendererCpuS: 'Renderer CPU (s)',
    gpuCpuS: 'GPU-process CPU (s)',
    averageCores: 'Average CPU (cores)',
    peakTotalCores: 'Peak CPU, 250 ms samples (cores)',
    peakRendererCores: 'Peak renderer CPU (cores)',
    taskMs: 'Main-thread task time (ms)',
    scriptMs: 'Script time (ms)',
    layoutMs: 'Layout time (ms)',
    recalcStyleMs: 'Style recalc time (ms)',
    fps: 'rAF FPS',
    firstFrameDelayMs: 'Click → first frame (ms)',
    p95FrameMs: 'p95 frame interval (ms)',
    maxFrameMs: 'Max frame interval (ms)',
    longFrames50: 'Frames > 50 ms',
    longTaskCount: 'Long tasks (>50 ms)',
    initialClickBlockMs: 'Initial click long task (ms)',
    tbtMs: 'Total blocking time (ms)',
    loafCount: 'Long animation frames',
    loafMaxBlockingMs: 'Max LoAF blocking (ms)',
    heapPeakMB: 'JS heap peak (MB)',
    heapPeakDeltaMB: 'JS heap peak delta (MB)',
    nodesPeakDelta: 'DOM nodes added at peak',
    rssPeakMB: 'Chrome RSS peak (MB)',
    rssPeakDeltaMB: 'Chrome RSS peak delta (MB)',
    newResources: 'New network resources during animation'
  };
  for (const [name, label] of Object.entries(labels)) {
    const value = summary[name];
    if (!value) continue;
    lines.push(`| ${label} | ${format(value.mean)} | ${format(value.median)} | ${format(value.p95)} | ${format(value.min)} | ${format(value.max)} |`);
  }
  lines.push('');
  lines.push('## Per run');
  lines.push('');
  lines.push('| # | Card | Wall s | Spin ms | Eject ms | CPU s | Avg cores | Peak cores | Renderer s | GPU s | First frame ms | FPS | p95 frame ms | >50 ms | LT | Initial block ms | TBT ms | Heap peak MB | Heap Δ MB | Nodes Δ | RSS peak MB | New req. |');
  lines.push('| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
  for (const run of runs) {
    lines.push([
      run.run,
      run.cardId,
      (run.wallMs / 1000).toFixed(2),
      format(run.phases.startToOpenMs),
      format(run.phases.openToSettledMs),
      run.cpu.totalS.toFixed(3),
      run.cpu.averageCores.toFixed(2),
      format(run.cpu.peakTotalCores),
      run.cpu.rendererS.toFixed(3),
      run.cpu.gpuS.toFixed(3),
      format(run.frames.firstFrameDelayMs),
      format(run.frames.fps),
      format(run.frames.p95Ms),
      run.frames.over50,
      run.longTasks.count,
      format(run.longTasks.initialClickBlockMs),
      format(run.longTasks.totalBlockingMs),
      format(run.memory.heapPeakMB),
      format(run.memory.heapPeakDeltaMB),
      run.memory.nodesPeakDelta,
      format(run.memory.rssPeakMB),
      run.resources.newDuringAnimation
    ].join(' | ').replace(/^/, '| ') + ' |');
  }
  if (warmups.length) {
    lines.push('');
    lines.push('### Warm-up (excluded from summary)');
    lines.push('');
    for (const run of warmups) {
      lines.push(`- Card ${run.cardId}: wall ${(run.wallMs / 1000).toFixed(2)} s, CPU ${run.cpu.totalS.toFixed(3)} s, FPS ${format(run.frames.fps)}, heap peak +${run.memory.heapPeakDeltaMB.toFixed(1)} MB, long tasks ${run.longTasks.count}`);
    }
  }
  lines.push('');
  lines.push('Raw measurements: `' + jsonPath.replace(ROOT + '/', '') + '`');
  lines.push('');

  await writeFile(markdownPath, lines.join('\n'));

  console.log('\nSummary');
  for (const [name, label] of Object.entries(labels)) {
    const value = summary[name];
    if (!value) continue;
    console.log(`  ${label}: mean ${format(value.mean)}, median ${format(value.median)}, p95 ${format(value.p95)}, min ${format(value.min)}, max ${format(value.max)}`);
  }
  console.log(`\nReport: ${markdownPath}`);
  console.log(`Raw:    ${jsonPath}`);

  await browser.close();
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
