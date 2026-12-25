import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { resolveHeadlessBrowser } from './browser-helper.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const browser = resolveHeadlessBrowser() ?? '';

test('omnic-compat.css avoids :has(), never applies contain: layout to .mes, and covers Omnic v4 states', () => {
  const css = read('../src/omnic-compat.css');
  const cssWithoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const index = read('../src/index.ts');

  assert.match(index, /import\s+['"]\.\/omnic-compat\.css['"];/, 'index.ts must import omnic-compat.css');
  assert.equal(cssWithoutComments.includes(':has('), false, 'omnic-compat.css must not use :has() selectors');
  assert.equal(/\.mes\b[^}]*contain\s*:\s*[^;]*layout/i.test(cssWithoutComments), false, 'must not apply contain: layout to .mes');

  for (const token of [
    '.st-oce-tt-strip-blur',
    '.st-oce-static-blur',
    '.st-oce-tt-strip-shadow',
    '.st-oce-tt-reduce-motion',
    '.st-oce-streaming',
    '.st-oce-ime-shifting',
    '.st-oce-tt-vlists',
    '.st-oce-immersive-ready',
    '.st-oce-immersive-bars-hidden',
    '#omnic-entry-qr-slot',
    '#omnic-entry-qr-btn',
    '#omnic-qr-fallback-bar',
    '#omnic-api-fold-toggle',
    '[data-oce-api-hide="1"]',
    '#omnic-wi-fold-bar',
    '#omnic-wi-scope-bar',
    '#omnic-pm-fold-toggle',
    '#omnic-pm-search-bar',
    '#omnic-core-ext-settings',
  ]) {
    assert.ok(css.includes(token), `omnic-compat.css must cover ${token}`);
  }
});

test('runtime observers avoid streaming subtree storms and skip dirty polling during st-oce-streaming', () => {
  const failsafe = read('../src/failsafe-restore.ts');
  const index = read('../src/index.ts');
  const worldInfo = read('../src/world-info-module.ts');
  const mobileWorldSelect = read('../src/mobile-world-select-module.ts');
  const preset = read('../src/preset-module.ts');

  assert.match(
    failsafe,
    /welcome_observer\.observe\(chat,\s*\{\s*childList:\s*true\s*\}\)/,
    'failsafe-restore must observe #chat without subtree: true',
  );
  assert.match(
    index,
    /record\.target\.closest\(['"]#chat,\s*#toast-container['"]\)/,
    'mountQuickReplyController must skip #chat/#toast-container mutations',
  );
  assert.match(
    worldInfo,
    /closest\(['"]#chat,\s*#toast-container['"]\)\)\s*\{\s*continue;/,
    'world-info documentObserver must skip #chat/#toast-container mutations per record',
  );
  assert.match(
    mobileWorldSelect,
    /mutation\.target\.closest\(['"]#chat,\s*#toast-container['"]\)/,
    'mobile-world-select documentObserver must skip #chat/#toast-container mutations per record',
  );
  assert.match(
    preset,
    /classList\.contains\(['"]st-oce-streaming['"]\)/,
    'preset dirty polling must pause during st-oce-streaming',
  );
  assert.equal(
    /holder_observer\?\.observe\(holder!,\s*\{[^}]*subtree:\s*true/s.test(index),
    false,
    'mountSidebarNavSizer must not observe #top-settings-holder with subtree: true',
  );
});

test('omnic-compat.css strips blur/shadow/motion and aligns Omnic QR entry in browser', { skip: !browser }, () => {
  const fixture = `<!doctype html><html class="st-oce-tt-on st-oce-tt-strip-blur st-oce-tt-strip-shadow st-oce-tt-reduce-motion st-oce-tt-vlists"><head><meta charset="utf-8"><style>
    :root { --SmartThemeBodyColor:#eee; --SmartThemeBlurTintColor:#252525; --SmartThemeBorderColor:#555; }
    ${read('../src/style.css')}
    ${read('../src/omnic-compat.css')}
  </style></head><body class="th-modern-enabled th-modern-two-column">
    <div id="top-settings-holder"><div class="drawer"><div class="drawer-content openDrawer"></div></div></div>
    <aside id="th-modern-sidebar"></aside>
    <div id="form_sheld">
      <div id="qr--bar">
        <div id="omnic-entry-qr-slot"><div id="omnic-entry-qr-btn" class="menu_button">✦ 智械核芯</div></div>
        <div class="qr--buttons"><div class="qr--button">QR</div></div>
      </div>
      <form id="send_form"></form>
    </div>
    <pre id="result">PENDING</pre>
    <script>
      const cs = id => getComputedStyle(document.getElementById(id));
      const qrBtn = getComputedStyle(document.querySelector('#qr--bar .qr--button'));
      const oceBtn = cs('omnic-entry-qr-btn');
      const bodyStyle = getComputedStyle(document.body);
      const checks = {
        sidebarBlur: cs('th-modern-sidebar').backdropFilter,
        holderBlur: cs('top-settings-holder').backdropFilter,
        sendFormBlur: cs('send_form').backdropFilter,
        qrBtnBlur: qrBtn.backdropFilter,
        sidebarShadow: cs('th-modern-sidebar').boxShadow,
        sendFormShadow: cs('send_form').boxShadow,
        motionFast: bodyStyle.getPropertyValue('--th-modern-motion-fast').trim(),
        vlistChars: bodyStyle.getPropertyValue('--oce-vlist-chars').trim(),
        oceBtnDisplay: oceBtn.display,
        oceBtnWhiteSpace: oceBtn.whiteSpace,
      };
      document.getElementById('result').textContent = JSON.stringify(checks);
    </script>
  </body></html>`;

  const dir = mkdtempSync(join(tmpdir(), 'modern-ui-omnic-'));
  const file = join(dir, 'fixture.html');
  writeFileSync(file, fixture);
  try {
    const run = spawnSync(
      browser,
      ['--headless=new', '--disable-gpu', '--no-sandbox', '--virtual-time-budget=2000', '--dump-dom', pathToFileURL(file).href],
      { encoding: 'utf8', timeout: 30000 },
    );
    assert.equal(run.status, 0, run.stderr);
    const match = run.stdout.match(/<pre id="result">([\s\S]*?)<\/pre>/);
    assert.ok(match, 'result element should be rendered');
    const checks = JSON.parse(match[1]);
    assert.equal(checks.sidebarBlur, 'none');
    assert.equal(checks.holderBlur, 'none');
    assert.equal(checks.sendFormBlur, 'none');
    assert.equal(checks.qrBtnBlur, 'none');
    assert.equal(checks.sidebarShadow, 'none');
    assert.equal(checks.sendFormShadow, 'none');
    assert.equal(checks.motionFast, '1ms');
    assert.equal(checks.vlistChars, '184px');
    assert.equal(checks.oceBtnDisplay, 'inline-flex');
    assert.equal(checks.oceBtnWhiteSpace, 'nowrap');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
