import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { resolveHeadlessBrowser } from './browser-helper.ts';

const browser = resolveHeadlessBrowser() ?? '';
const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('preset.css prevents SPreset and third-party prompt-section banners from stretching vertically', () => {
  const css = read('../src/preset.css');
  assert.match(
    css,
    /\.th-modern-preset-pm-section\s*>\s*:not\(\.th-modern-pm\)\s*\{[^}]*flex:\s*0\s+0\s+auto\s*!important/s,
  );
  assert.match(
    css,
    /:is\(#spreset-entry,\s*\.spreset-entry\)\s*\{[^}]*flex:\s*0\s+0\s+auto\s*!important/s,
  );
});

test('SPreset Editor banner sits compactly above prompt list with zero vertical whitespace in browser', { skip: !browser }, () => {
  const fixture = `<!doctype html><html><head><meta charset="utf-8"><style>
    :root { --SmartThemeBodyColor:#eee; --SmartThemeBlurTintColor:#252525; --SmartThemeBorderColor:#555; --SmartThemeQuoteColor:#6b8afd; --mainFontSize:14px; }
    html, body { margin: 0; height: 900px; }
    #left-nav-panel { display: flex; flex-direction: column; width: 960px; height: 900px; box-sizing: border-box; }
    #left-nav-panel > .scrollableInner { flex: 1 1 auto; min-height: 0; }
    .range-block { display: flex; flex-wrap: wrap; justify-content: space-between; }
    ${read('../src/style.css')}
    ${read('../src/preset.css')}
    /* Exact CSS injected dynamically by SPreset script (spreset-button-styles) */
    .spreset-entry { box-sizing: border-box; width: 100%; flex: 1 1 100%; margin: 10px 0 12px; }
    .spreset-entry-btn { width: 100%; height: 56px; display: flex; align-items: center; padding: 9px 14px; box-sizing: border-box; }
  </style></head><body class="th-modern-enabled th-modern-two-column">
    <div id="left-nav-panel" class="openDrawer th-modern-preset-enabled" data-th-preset-tab="prompts">
      <div class="scrollableInner">
        <div id="ai_response_configuration">
          <div class="th-modern-preset-toolbar" style="height: 92px;">Toolbar</div>
          <div id="advanced-ai-config-block">
            <div id="openai_settings">
              <div class="range-block th-modern-preset-pm-section">
                <div class="spreset-entry" id="spreset-entry">
                  <button type="button" class="spreset-entry-btn">SPreset Editor</button>
                </div>
                <div id="completion_prompt_manager"></div>
                <div class="th-modern-pm">
                  <div class="th-modern-pm-toolbar" style="height: 36px;">Search</div>
                  <div class="th-modern-pm-body">
                    <div class="th-modern-pm-list">List</div>
                    <section class="th-modern-pm-editor">Editor</section>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <pre id="result">PENDING</pre>
    <script>
      const entry = document.getElementById('spreset-entry').getBoundingClientRect();
      const btn = document.querySelector('.spreset-entry-btn').getBoundingClientRect();
      const pm = document.querySelector('.th-modern-pm').getBoundingClientRect();
      const toolbar = document.querySelector('.th-modern-pm-toolbar').getBoundingClientRect();
      const section = document.querySelector('.th-modern-preset-pm-section').getBoundingClientRect();
      document.getElementById('result').textContent = JSON.stringify({
        entryHeight: entry.height,
        btnHeight: btn.height,
        gapBelowBtn: pm.top - btn.bottom,
        pmHeight: pm.height,
        leftDelta: Math.abs(toolbar.left - section.left),
        rightDelta: Math.abs(toolbar.right - section.right),
      });
    </script>
  </body></html>`;

  const dir = mkdtempSync(join(tmpdir(), 'modern-ui-spreset-'));
  const file = join(dir, 'fixture.html');
  writeFileSync(file, fixture);
  try {
    const run = spawnSync(
      browser,
      ['--headless=new', '--disable-gpu', '--no-sandbox', '--window-size=1280,900', '--virtual-time-budget=2000', '--dump-dom', pathToFileURL(file).href],
      { encoding: 'utf8', timeout: 30000 },
    );
    assert.equal(run.status, 0, run.stderr);
    const match = run.stdout.match(/<pre id="result">([\s\S]*?)<\/pre>/);
    assert.ok(match, 'result element should be rendered');
    const metrics = JSON.parse(match[1]);
    assert.ok(
      Math.abs(metrics.entryHeight - metrics.btnHeight) <= 2,
      `spreset-entry should not stretch vertically (entry=${metrics.entryHeight}, btn=${metrics.btnHeight})`,
    );
    assert.ok(
      metrics.gapBelowBtn >= 4 && metrics.gapBelowBtn <= 16,
      `gap below SPreset button should be compact (got ${metrics.gapBelowBtn}px)`,
    );
    assert.ok(metrics.pmHeight > 600, `prompt manager should fill remaining height (got ${metrics.pmHeight}px)`);
    assert.ok(metrics.leftDelta < 1 && metrics.rightDelta < 1, `toolbar alignment should stay flush (left=${metrics.leftDelta}, right=${metrics.rightDelta})`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
