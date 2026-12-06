// Ancient Light – renders the film on this computer (Windows: started by START.bat).
// Uses Microsoft Edge or Google Chrome (GPU) through playwright-core, and FFmpeg for encoding.
//   node render.js            -> 4K  (3840x2160, 30 fps)
//   node render.js --hd       -> Full HD (1920x1080, 30 fps)
//   options: --workers N  --frames A-B (test a range)  --cpu (force CPU encoder)  --keep (keep chunks)
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { spawn, spawnSync } = require('child_process');

const KIT = path.resolve(__dirname, '..');
const APP = path.join(KIT, 'app');
const WORK = path.join(KIT, 'work');
const AUDIO = path.join(KIT, 'audio', 'soundtrack.m4a');
const argv = process.argv.slice(2);
const has = f => argv.includes(f);
const val = (f, d) => { const i = argv.indexOf(f); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };

const HD = has('--hd');
const DPR = HD ? 1 : 2;
const FPS = 30;
const RES = HD ? '1080p' : '4K';
const OUT = path.join(KIT, `Ancient-Light-${RES}.mp4`);
const CHUNK = Math.max(10, parseInt(process.env.KIT_CHUNK || '450', 10) || 450); // frames per part file

const log = (...a) => console.log(...a);
const die = (msg, err) => { console.error('\n  FEHLER: ' + msg); if (err) console.error('  ' + String(err && err.stack || err).split('\n').slice(0, 6).join('\n  ')); process.exit(1); };

// ---------- ffmpeg ----------
function findFfmpeg() {
  const exe = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
  const local = path.join(KIT, 'tools', 'ffmpeg', 'bin', exe);
  if (fs.existsSync(local)) return local;
  const r = spawnSync(exe, ['-version'], { encoding: 'utf8' });
  if (r.status === 0) return exe;
  die('FFmpeg wurde nicht gefunden. Bitte START.bat verwenden (laedt FFmpeg automatisch).');
}
const FF = findFfmpeg();
function nvencWorks() {
  if (has('--cpu')) return false;
  const r = spawnSync(FF, ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=c=black:s=1920x1080:d=0.2', '-c:v', 'h264_nvenc', '-f', 'null', '-'], { encoding: 'utf8' });
  return r.status === 0;
}
const NVENC = nvencWorks();
// identical encoder settings for every chunk, so the chunks can simply be joined afterwards
const VENC = NVENC
  ? ['-c:v', 'h264_nvenc', '-preset', 'p6', '-tune', 'hq', '-rc', 'vbr', '-cq', HD ? '17' : '18', '-b:v', '0', '-maxrate', HD ? '40M' : '120M', '-bufsize', HD ? '80M' : '240M',
     '-spatial-aq', '1', '-profile:v', 'high', '-bf', '2', '-g', '60']
  : ['-c:v', 'libx264', '-preset', 'medium', '-crf', HD ? '16' : '17', '-x264-params', 'aq-mode=3:aq-strength=0.9', '-profile:v', 'high', '-g', '60', '-threads', '4'];
const COLOR = ['-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];

// ---------- browser ----------
let chromium;
try { ({ chromium } = require('playwright-core')); } catch (e) { die('Die Render-Komponente fehlt. Bitte START.bat verwenden.', e); }
const BROWSER_ARGS = ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text', '--hide-scrollbars', '--mute-audio',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--enable-unsafe-swiftshader',
  ...(process.env.KIT_EXTRA_ARGS ? process.env.KIT_EXTRA_ARGS.split(' ').filter(Boolean) : [])];
async function launch(headless, soft = false) {
  const tries = process.env.KIT_EXECUTABLE ? [{ executablePath: process.env.KIT_EXECUTABLE }] : [{ channel: 'msedge' }, { channel: 'chrome' }, {}];
  let last;
  for (const t of tries) {
    try { return await chromium.launch(Object.assign({ headless, args: BROWSER_ARGS, timeout: 120000 }, t)); } catch (e) { last = e; }
  }
  if (soft) return null;
  die('Weder Microsoft Edge noch Google Chrome konnte gestartet werden. Bitte Edge oder Chrome installieren/aktualisieren.', last);
}
async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: DPR });
  page.on('pageerror', e => console.error('\n  Seitenfehler:', e.message));
  await page.route('http://app/**', r => {
    const u = new URL(r.request().url()); const p = path.join(APP, decodeURIComponent(u.pathname));
    if (!p.startsWith(APP)) return r.abort();
    r.fulfill({ path: p }).catch(() => {});
  });
  await page.goto(`http://app/index.html?dpr=${DPR}`, { timeout: 300000 });
  await page.waitForFunction(() => window.READY || window.INITERR, null, { timeout: 900000, polling: 250 });
  const err = await page.evaluate(() => window.INITERR);
  if (err) die('Die Animation konnte nicht geladen werden.', err);
  // load every bundled font face before the first frame, so no frame is drawn with a fallback font
  await page.evaluate(async () => {
    const specs = [];
    for (const w of [100, 200, 300, 400, 500, 600]) specs.push(`${w} 20px "Inter"`, `${w} 20px "Inter Display"`);
    for (const w of [200, 300, 400, 500, 700]) specs.push(`${w} 20px "JetBrains Mono"`);
    specs.push('400 20px "DejaVu Serif"', 'italic 400 20px "DejaVu Serif"', '700 20px "DejaVu Serif"', '400 20px "DejaVu Sans"', '400 20px "FreeSerif"', '400 20px "Liberation Serif"', 'italic 400 20px "Liberation Serif"');
    await Promise.all(specs.map(s => document.fonts.load(s, 'Aa0\u00b7\u2013\u2248\u2032\u0627')));
    await document.fonts.ready;
  });
  return page;
}
async function gpuName(page) {
  return page.evaluate(() => { const c = document.createElement('canvas').getContext('webgl2'); if (!c) return 'kein WebGL2';
    const e = c.getExtension('WEBGL_debug_renderer_info'); return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : c.getParameter(c.RENDERER); });
}
const isSoftware = n => /swiftshader|llvmpipe|software|basic render|microsoft basic/i.test(n);

// ---------- keep Windows awake while rendering (released automatically when this program ends) ----------
function keepAwake() {
  if (process.platform !== 'win32') return;
  const ps = `$d='[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'; ` +
    `$k=Add-Type -MemberDefinition $d -Name KeepAwake -Namespace AncientLight -PassThru; [void]$k::SetThreadExecutionState([uint32]2147483649); ` +
    `while (Get-Process -Id ${process.pid} -ErrorAction SilentlyContinue) { Start-Sleep -Seconds 20 }`;
  try { const c = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { stdio: 'ignore', windowsHide: true }); c.on('error', () => {}); c.unref(); } catch (e) {}
}

// ---------- helpers ----------
const fmtT = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return h ? `${h} h ${m} min` : m ? `${m} min ${x} s` : `${x} s`; };
const segName = f0 => path.join(WORK, `${RES}_${String(f0).padStart(6, '0')}.mp4`);
function chunkOk(file, frames) {
  if (!fs.existsSync(file)) return false;
  const r = spawnSync(FF.replace(/ffmpeg(\.exe)?$/i, m => m.replace('ffmpeg', 'ffprobe')), ['-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  return r.status === 0 && parseInt(r.stdout, 10) === frames;
}

(async () => {
  const TL = JSON.parse(fs.readFileSync(path.join(APP, 'data', 'timeline.json'), 'utf8'));
  const TOTAL = Math.ceil(TL.dur * FPS);
  let F0 = 0, F1 = TOTAL;
  const fr = val('--frames', null); if (fr) { const [a, b] = fr.split('-').map(Number); F0 = Math.max(0, a); F1 = Math.min(TOTAL, b); }
  const cpus = os.cpus().length;
  const WORKERS = Math.max(1, Math.min(8, parseInt(val('--workers', String(Math.min(3, Math.max(1, Math.floor(cpus / 4))))), 10)));
  fs.mkdirSync(WORK, { recursive: true });
  log(`  Aufloesung : ${RES} (${1920 * DPR} x ${1080 * DPR}), ${FPS} Bilder/s, ${F1 - F0} Bilder (${fmtT((F1 - F0) / FPS)} Film)`);
  log(`  Encoder    : ${NVENC ? 'NVIDIA NVENC (Grafikkarte)' : 'x264 (Prozessor)'}   |   parallele Renderer: ${WORKERS}`);

  // chunk list; finished chunks from an earlier (interrupted) run are reused
  const chunks = []; for (let f = F0; f < F1; f += CHUNK) chunks.push([f, Math.min(F1, f + CHUNK)]);
  const todo = chunks.filter(([a, b]) => !chunkOk(segName(a), b - a));
  if (todo.length < chunks.length) log(`  Fortsetzen: ${chunks.length - todo.length} von ${chunks.length} Teilen sind schon fertig.`);

  // first browser: check that the graphics card is used; fall back to a visible window if not
  keepAwake();
  let headless = !has('--window');
  let browser = await launch(headless); let page0 = await openPage(browser); let gpu = await gpuName(page0);
  if (isSoftware(gpu) && headless) { // no GPU in the invisible mode: try again with a visible browser window
    const b2 = await launch(false, true);
    if (b2) { const p2 = await openPage(b2); const g2 = await gpuName(p2);
      if (!isSoftware(g2)) { await browser.close(); browser = b2; page0 = p2; gpu = g2; headless = false; } else await b2.close(); } }
  if (!headless) log('  Hinweis    : Es ist ein Browserfenster offen. Bitte offen lassen und nicht minimieren (es darf im Hintergrund sein).');
  log(`  Grafik     : ${gpu}${isSoftware(gpu) ? '   (ACHTUNG: keine Grafikkarte erkannt - das Rendern wird sehr langsam)' : ''}`);
  log('');

  let done = chunks.length - todo.length ? (chunks.filter(c => !todo.includes(c)).reduce((s, [a, b]) => s + b - a, 0)) : 0;
  const t0 = Date.now(), done0 = done; let next = 0, failed = null;
  const tick = setInterval(() => {
    const el = (Date.now() - t0) / 1000, rate = (done - done0) / Math.max(el, 1e-3), left = (F1 - F0 - done) / Math.max(rate, 1e-3);
    process.stdout.write(`\r  Fortschritt: ${done} / ${F1 - F0} Bilder  (${((done / (F1 - F0)) * 100).toFixed(1)} %)   ${rate.toFixed(1)} Bilder/s   noch ca. ${rate > 0 ? fmtT(left) : '...'}        `);
  }, 1000);

  async function renderChunk(page, [a, b]) {
    const file = segName(a), part = file + '.part.mp4';
    const ff = spawn(FF, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...VENC, ...COLOR, '-an', part], { stdio: ['pipe', 'ignore', 'pipe'] });
    let ffErr = ''; ff.stderr.on('data', d => { ffErr += d; });
    const closed = new Promise(r => ff.on('close', r));
    for (let i = a; i < b; i++) {
      const lost = await page.evaluate(t => { seek(t); const g = document.getElementById('gl').getContext('webgl2'); return !g || g.isContextLost(); }, i / FPS);
      if (lost) throw new Error('Die Grafikkarte hat den Bildspeicher verloren (z. B. nach Energiesparmodus oder Treiber-Neustart).');
      const buf = await page.screenshot({ type: 'jpeg', quality: 96 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      done++;
    }
    ff.stdin.end(); const code = await closed;
    if (code !== 0) throw new Error('FFmpeg: ' + ffErr.slice(0, 600));
    fs.renameSync(part, file);
  }
  async function worker(k) {
    const br = k === 0 ? browser : await launch(headless); const page = k === 0 ? page0 : await openPage(br);
    while (!failed) { const c = todo[next++]; if (!c) break;
      try { await renderChunk(page, c); } catch (e) { failed = e; } }
    if (k !== 0) await br.close();
  }
  await Promise.all(Array.from({ length: Math.min(WORKERS, todo.length) }, (_, k) => worker(k)));
  clearInterval(tick); await browser.close();
  if (failed) { log(''); die('Beim Rendern ist ein Fehler aufgetreten. START.bat einfach nochmals starten - fertige Teile werden weiterverwendet.', failed); }
  process.stdout.write(`\r  Fortschritt: ${F1 - F0} / ${F1 - F0} Bilder  (100 %)   Rendern fertig nach ${fmtT((Date.now() - t0) / 1000)}.                    \n`);

  // join the chunks and add the soundtrack (no re-encoding, no quality loss)
  log('  Fuege Bild und Ton zusammen ...');
  const list = path.join(WORK, `${RES}_list.txt`);
  fs.writeFileSync(list, chunks.map(([a]) => `file '${segName(a).replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n') + '\n');
  const ss = F0 / FPS, dur = (F1 - F0) / FPS;
  const mux = spawnSync(FF, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-ss', ss.toFixed(3), '-t', dur.toFixed(3), '-i', AUDIO,
    '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', OUT], { encoding: 'utf8' });
  if (mux.status !== 0) die('Bild und Ton konnten nicht zusammengefuegt werden.', mux.stderr);
  if (!has('--keep') && !fr) { for (const [a] of chunks) try { fs.unlinkSync(segName(a)); } catch (e) {} try { fs.unlinkSync(list); } catch (e) {} }
  const mb = fs.statSync(OUT).size / 1048576;
  log(`  Gespeichert: ${OUT}  (${mb >= 1024 ? (mb / 1024).toFixed(2) + ' GB' : mb.toFixed(0) + ' MB'})`);
  process.exit(0);
})().catch(e => die('Unerwarteter Fehler.', e));
