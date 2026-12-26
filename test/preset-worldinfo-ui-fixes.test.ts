import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import ts from 'typescript';
import { resolveHeadlessBrowser } from './browser-helper.ts';

const browser = resolveHeadlessBrowser() ?? '';
const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const compile = (source: string) => ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

function runBrowserFixture(html: string): Record<string, any> {
  const dir = mkdtempSync(join(tmpdir(), 'modern-ui-fixes-'));
  const file = join(dir, 'fixture.html');
  writeFileSync(file, html);
  try {
    const run = spawnSync(
      browser,
      ['--headless=new', '--disable-gpu', '--no-sandbox', '--window-size=1280,900', '--virtual-time-budget=2000', '--dump-dom', pathToFileURL(file).href],
      { encoding: 'utf8', timeout: 30000 },
    );
    assert.equal(run.status, 0, run.stderr);
    const match = run.stdout.match(/<pre id="result">([\s\S]*?)<\/pre>/);
    assert.ok(match, 'result element should be rendered');
    return JSON.parse(match[1]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('preset.css aligns preset toolbar headings to flex-start and defines resizer layout', () => {
  const css = read('../src/preset.css');
  assert.match(
    css,
    /\.th-modern-preset-toolbar\s+:is\(h3,\s*h4,\s*\.standoutHeader\)\s*\{[^}]*justify-content:\s*flex-start\s*!important/s,
  );
  assert.match(css, /--th-modern-pm-list-width/);
  assert.match(css, /\.th-modern-pm-resizer\s*\{[^}]*cursor:\s*col-resize/s);
});

test('world-info.css does not override selection bar button width with square icon width', () => {
  const css = read('../src/world-info.css');
  const squareButtonMatches = css.match(/\.th-modern-wi-toolbar\s+\.menu_button\s*\{/g) ?? [];
  assert.equal(squareButtonMatches.length, 1, 'duplicate .th-modern-wi-toolbar .menu_button rule should be removed');
  assert.match(
    css,
    /\.th-modern-wi-toolbar\s+\.th-modern-wi-selection-bar\s+\.menu_button\s*\{[^}]*width:\s*auto/s,
  );
});

test('style.css suppresses vertical accent bars globally and avoids nested chat bubbles on .mes_block', () => {
  const css = read('../src/style.css');
  const extCss = read('../src/extension-settings.css');
  assert.doesNotMatch(css, /#chat\s+\.mes\[is_user='false'\]\s+\.mes_block\s*\{/);
  assert.doesNotMatch(css, /#rm_api_block\s+h4::before/);
  assert.doesNotMatch(extCss, /\.standoutHeader\)::before/);
  assert.match(
    css,
    /\.title_restorable[\s\S]*?:not\(\[class\*='fa-'\]\)[\s\S]*?::before\s*\{[^}]*content:\s*none\s*!important/s,
  );
});

test('preset header alignment, resizable prompt split, and worldbook multiselect buttons render cleanly in browser', { skip: !browser }, () => {
  const fixture = `<!doctype html><html><head><meta charset="utf-8"><style>
    :root { --SmartThemeBodyColor:#eee; --SmartThemeBlurTintColor:#252525; --SmartThemeBorderColor:#555; --SmartThemeQuoteColor:#6b8afd; --mainFontSize:14px; }
    html, body { margin: 0; font-family: sans-serif; font-size: 14px; }
    /* Native SillyTavern styles that caused the regressions */
    .standoutHeader { display: flex; justify-content: space-between; align-items: center; text-align: center; }
    .standoutHeader > span { flex: 1; text-align: center; }
    .menu_button { display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
    #left-nav-panel { display: flex; flex-direction: column; width: 960px; height: 600px; box-sizing: border-box; }
    #left-nav-panel > .scrollableInner { flex: 1 1 auto; min-height: 0; }
    #WorldInfo { width: 960px; height: 300px; box-sizing: border-box; }
    ${read('../src/style.css')}
    ${read('../src/preset.css')}
    ${read('../src/world-info.css')}
  </style></head><body class="th-modern-enabled">
    <div id="left-nav-panel" class="drawer-content openDrawer th-modern-preset-enabled" data-th-preset-tab="prompts">
      <div class="scrollableInner">
        <div id="ai_response_configuration">
          <div class="th-modern-preset-toolbar">
            <div id="respective-presets-block">
              <h4 id="preset-title" class="standoutHeader">
                <span id="preset-title-text">对话补全预设</span>
                <div class="flex-container" id="preset-title-actions" style="display:flex;gap:4px;">
                  <button class="menu_button" style="width:28px;height:28px;">U</button>
                  <button class="menu_button" style="width:28px;height:28px;">I</button>
                  <button class="menu_button" style="width:28px;height:28px;">E</button>
                  <button class="menu_button" style="width:28px;height:28px;">D</button>
                </div>
              </h4>
            </div>
          </div>
          <div id="advanced-ai-config-block">
            <div id="openai_settings">
              <div class="range-block th-modern-preset-pm-section">
                <div class="th-modern-pm">
                  <div class="th-modern-pm-body" id="pm-body">
                    <div class="th-modern-pm-list" id="pm-list">List</div>
                    <div class="th-modern-pm-resizer" id="pm-resizer" role="separator"></div>
                    <section class="th-modern-pm-editor" id="pm-editor">Editor</section>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div id="WorldInfo" class="openDrawer th-modern-wi-enabled th-modern-wi-multiselect">
      <div class="th-modern-wi-native-shell">
        <div class="th-modern-wi-worldbar"></div>
        <div class="th-modern-wi-toolbar" id="wi-toolbar">
          <input id="world_info_search" type="search" />
          <select id="world_info_sort_order"><option>默认排序</option></select>
          <button id="world_popup_new" class="menu_button">+</button>
          <button id="world_refresh" class="menu_button">R</button>
          <button class="menu_button th-modern-wi-multi-toggle active">M</button>
          <div class="th-modern-wi-selection-bar" id="wi-selection-bar">
            <button class="menu_button th-modern-wi-select-page" id="btn-select-page"><span>全选当前页</span></button>
            <button class="menu_button th-modern-wi-clear-selection" id="btn-clear"><span>清空选择</span></button>
            <button class="menu_button th-modern-wi-delete-selected danger" id="btn-delete"><span>删除选中 (3)</span></button>
          </div>
        </div>
      </div>
    </div>

    <pre id="result">PENDING</pre>
    <script>
      const titleRect = document.getElementById('preset-title').getBoundingClientRect();
      const titleTextRect = document.getElementById('preset-title-text').getBoundingClientRect();
      const titleActionsRect = document.getElementById('preset-title-actions').getBoundingClientRect();

      const pmBody = document.getElementById('pm-body');
      const pmList = document.getElementById('pm-list');
      const pmEditor = document.getElementById('pm-editor');
      const pmResizer = document.getElementById('pm-resizer');
      const defaultListWidth = pmList.getBoundingClientRect().width;
      pmBody.style.setProperty('--th-modern-pm-list-width', '420px');
      const resizedListWidth = pmList.getBoundingClientRect().width;
      const resizedEditorWidth = pmEditor.getBoundingClientRect().width;
      const resizerWidth = pmResizer.getBoundingClientRect().width;

      const btnSelect = document.getElementById('btn-select-page').getBoundingClientRect();
      const btnClear = document.getElementById('btn-clear').getBoundingClientRect();
      const btnDelete = document.getElementById('btn-delete').getBoundingClientRect();

      document.getElementById('result').textContent = JSON.stringify({
        titleTextOffset: titleTextRect.left - titleRect.left,
        titleActionsRightGap: titleRect.right - titleActionsRect.right,
        defaultListWidth,
        resizedListWidth,
        resizedEditorWidth,
        resizerWidth,
        btnSelectWidth: btnSelect.width,
        btnClearWidth: btnClear.width,
        btnDeleteWidth: btnDelete.width,
        gapSelectToClear: btnClear.left - btnSelect.right,
        gapClearToDelete: btnDelete.left - btnClear.right,
      });
    </script>
  </body></html>`;

  const metrics = runBrowserFixture(fixture);
  assert.ok(
    metrics.titleTextOffset >= 0 && metrics.titleTextOffset <= 12,
    `preset heading text should sit flush left with no ::before bar (got offset=${metrics.titleTextOffset}px)`,
  );
  assert.ok(
    metrics.titleActionsRightGap >= 0 && metrics.titleActionsRightGap <= 24,
    `preset action icons should stay at the far right edge (got rightGap=${metrics.titleActionsRightGap}px)`,
  );
  assert.ok(
    Math.abs(metrics.resizedListWidth - 420) <= 2,
    `list width should follow --th-modern-pm-list-width (got ${metrics.resizedListWidth}px)`,
  );
  assert.ok(metrics.resizerWidth >= 8, `resizer should be draggable (got ${metrics.resizerWidth}px)`);
  assert.ok(metrics.resizedEditorWidth > 400, `editor should fill remaining space (got ${metrics.resizedEditorWidth}px)`);
  assert.ok(metrics.btnSelectWidth >= 70, `select-page button should fit its label (got ${metrics.btnSelectWidth}px)`);
  assert.ok(metrics.btnClearWidth >= 60, `clear button should fit its label (got ${metrics.btnClearWidth}px)`);
  assert.ok(metrics.btnDeleteWidth >= 70, `delete button should fit its label (got ${metrics.btnDeleteWidth}px)`);
  assert.ok(metrics.gapSelectToClear >= 2, `selection buttons should not overlap (gap1=${metrics.gapSelectToClear}px)`);
  assert.ok(metrics.gapClearToDelete >= 2, `selection buttons should not overlap (gap2=${metrics.gapClearToDelete}px)`);
});

test('headings omit theme/plugin vertical bar icons, bubble chat avoids nested borders, and translucent surfaces have zero tint stacking', { skip: !browser }, () => {
  const fixture = `<!doctype html><html><head><meta charset="utf-8"><style>
    :root { --SmartThemeBodyColor:#eee; --SmartThemeBlurTintColor:rgba(24, 28, 38, 0.68); --SmartThemeChatTintColor:#1e1e1e; --SmartThemeBorderColor:#555; --SmartThemeQuoteColor:#6b8afd; --mainFontSize:14px; }
    html, body { margin: 0; font-family: sans-serif; font-size: 14px; }
    .bubblechat #chat .mes { border: 1px solid #555; border-radius: 10px; background: #222; padding: 10px; }
    /* Simulated third-party UI theme injecting vertical bars on headings and FontAwesome icon glyph */
    h3::before, h4::before, .standoutHeader::before { content: ''; display: inline-block; width: 4px; height: 16px; background: #7c8aff; }
    .fa-gear::before { content: 'G'; }
    ${read('../src/style.css')}
    ${read('../src/preset.css')}
    ${read('../src/world-info.css')}
    ${read('../src/management.css')}
    ${read('../src/extension-settings.css')}
  </style></head><body class="th-modern-enabled th-modern-two-column th-modern-persona-management bubblechat">
    <aside id="th-modern-sidebar"></aside>
    <div id="top-settings-holder">
      <div class="drawer">
        <div id="user-settings-block" class="drawer-content openDrawer">
          <div class="th-modern-drawer-titlebar" id="drawer-titlebar"><span class="th-modern-drawer-title">用户设置</span></div>
          <h3 id="us-h3">▼ UI主题</h3>
          <h4 id="us-h4" class="standoutHeader">▼ UI主题</h4>
          <h4 id="us-expandable" class="standoutHeader userSettingsInnerExpandable">▼ UI主题</h4>
        </div>
      </div>
      <div class="drawer">
        <div id="left-nav-panel" class="drawer-content openDrawer th-modern-preset-enabled" data-th-preset-tab="params">
          <div class="th-modern-preset-toolbar" id="preset-toolbar">
            <div id="respective-presets-block"><h4 id="pm-h4" class="standoutHeader"><span id="pm-h4-span">对话补全预设</span></h4></div>
          </div>
        </div>
      </div>
      <div class="drawer">
        <div id="rm_api_block" class="drawer-content openDrawer">
          <h4 id="api-h4"><i id="fa-icon" class="fa-solid fa-gear"></i><span>API</span></h4>
        </div>
      </div>
      <div class="drawer">
        <div id="WorldInfo" class="drawer-content openDrawer th-modern-wi-enabled">
          <div class="th-modern-wi-list-footer" id="wi-footer">Footer</div>
        </div>
      </div>
      <div class="drawer">
        <div class="drawer-content openDrawer">
          <div id="PersonaManagement">Persona</div>
        </div>
      </div>
    </div>
    <div id="chat">
      <div class="mes" is_user="false" is_system="false">
        <div class="mes_block" id="ai-mes-block">Assistant welcome</div>
      </div>
      <div class="mes" is_user="false" is_system="true">
        <div class="mes_block" id="sys-mes-block">Shortcut buttons</div>
      </div>
    </div>
    <pre id="result">PENDING</pre>
    <script>
      const h3Before = getComputedStyle(document.getElementById('us-h3'), '::before').content;
      const h4Before = getComputedStyle(document.getElementById('us-h4'), '::before').content;
      const pmH4Before = getComputedStyle(document.getElementById('pm-h4'), '::before').content;
      const apiH4Before = getComputedStyle(document.getElementById('api-h4'), '::before').content;
      const faBefore = getComputedStyle(document.getElementById('fa-icon'), '::before').content;
      const expEl = document.getElementById('us-expandable');
      const expBefore = getComputedStyle(expEl, '::before').content;
      const expBorderTop = getComputedStyle(expEl).borderTopWidth;
      const aiBlock = getComputedStyle(document.getElementById('ai-mes-block'));
      const sysBlock = getComputedStyle(document.getElementById('sys-mes-block'));
      const outerMes = getComputedStyle(document.querySelector('#chat .mes'));
      document.getElementById('result').textContent = JSON.stringify({
        h3Before,
        h4Before,
        pmH4Before,
        apiH4Before,
        faBefore,
        expBefore,
        expBorderTop,
        aiBorderTop: aiBlock.borderTopWidth,
        aiBackground: aiBlock.backgroundColor,
        sysBorderTop: sysBlock.borderTopWidth,
        sysBackground: sysBlock.backgroundColor,
        outerMesBorderTop: outerMes.borderTopWidth,
        presetToolbarBg: getComputedStyle(document.getElementById('preset-toolbar')).backgroundColor,
        titlebarBg: getComputedStyle(document.getElementById('drawer-titlebar')).backgroundColor,
        wiFooterBg: getComputedStyle(document.getElementById('wi-footer')).backgroundColor,
        personaBg: getComputedStyle(document.getElementById('PersonaManagement')).backgroundColor,
        sidebarBg: getComputedStyle(document.getElementById('th-modern-sidebar')).backgroundColor,
        drawerBg: getComputedStyle(document.getElementById('left-nav-panel')).backgroundColor,
      });
    </script>
  </body></html>`;

  const metrics = runBrowserFixture(fixture);
  assert.equal(metrics.h3Before, 'none', `user settings h3 should not render ::before bar (got ${metrics.h3Before})`);
  assert.equal(metrics.h4Before, 'none', `user settings h4 should not render ::before bar (got ${metrics.h4Before})`);
  assert.equal(metrics.pmH4Before, 'none', `preset heading h4 should not render ::before bar (got ${metrics.pmH4Before})`);
  assert.equal(metrics.apiH4Before, 'none', `API heading h4 should not render ::before bar (got ${metrics.apiH4Before})`);
  assert.notEqual(metrics.faBefore, 'none', `FontAwesome icon glyph must not be suppressed (got ${metrics.faBefore})`);
  assert.equal(metrics.expBefore, 'none', `user settings expandable h4 should not render ::before bar (got ${metrics.expBefore})`);
  assert.equal(metrics.expBorderTop, '1px', `userSettingsInnerExpandable should keep its 4-sided card border (got ${metrics.expBorderTop})`);
  assert.equal(metrics.outerMesBorderTop, '1px', `outer .mes bubble should retain its single border (got ${metrics.outerMesBorderTop})`);
  assert.equal(metrics.aiBorderTop, '0px', `inner .mes_block should not add a nested border (got ${metrics.aiBorderTop})`);
  assert.equal(metrics.aiBackground, 'rgba(0, 0, 0, 0)', `inner .mes_block should stay transparent (got ${metrics.aiBackground})`);
  assert.equal(metrics.sysBorderTop, '0px', `system .mes_block should not add a nested border (got ${metrics.sysBorderTop})`);
  assert.equal(metrics.sysBackground, 'rgba(0, 0, 0, 0)', `system .mes_block should stay transparent (got ${metrics.sysBackground})`);
  assert.equal(metrics.presetToolbarBg, 'rgba(0, 0, 0, 0)', `preset toolbar must be transparent to avoid tint stacking (got ${metrics.presetToolbarBg})`);
  assert.equal(metrics.titlebarBg, 'rgba(0, 0, 0, 0)', `drawer titlebar must be transparent to avoid tint stacking (got ${metrics.titlebarBg})`);
  assert.equal(metrics.wiFooterBg, 'rgba(0, 0, 0, 0)', `worldbook footer must be transparent to avoid tint stacking (got ${metrics.wiFooterBg})`);
  assert.equal(metrics.personaBg, 'rgba(0, 0, 0, 0)', `PersonaManagement wrapper must be transparent inside drawer (got ${metrics.personaBg})`);
  assert.equal(metrics.sidebarBg, metrics.drawerBg, `sidebar and drawer backgrounds should match (sidebar=${metrics.sidebarBg}, drawer=${metrics.drawerBg})`);
});

test('worldbook editor resizer and bottom-pinned pagination footer render cleanly in browser', { skip: !browser }, () => {
  const fixture = `<!doctype html><html><head><meta charset="utf-8"><style>
    :root { --SmartThemeBodyColor:#eee; --SmartThemeBlurTintColor:#252525; --SmartThemeBorderColor:#555; --SmartThemeQuoteColor:#6b8afd; --mainFontSize:14px; }
    html, body { margin: 0; font-family: sans-serif; font-size: 14px; }
    #WorldInfo { width: 1040px; height: 640px; box-sizing: border-box; display: flex; flex-direction: column; }
    ${read('../src/style.css')}
    ${read('../src/world-info.css')}
  </style></head><body class="th-modern-enabled">
    <div id="WorldInfo" class="openDrawer th-modern-wi-enabled">
      <div id="world_popup">
        <div class="th-modern-wi-native-shell">
          <div class="th-modern-wi-worldbar"><div class="flex-container"><button id="world_create_button">New</button></div></div>
          <div class="th-modern-wi-toolbar"><input id="world_info_search" /></div>
          <div class="th-modern-wi-native-main" id="wi-main">
            <div class="th-modern-wi-native-list" id="wi-list-pane">
              <!-- Intentionally place footer BEFORE entries list to verify CSS order + margin-top:auto keeps it at bottom -->
              <div class="th-modern-wi-list-footer" id="wi-footer">
                <div id="world_info_pagination"><div class="paginationjs"><div class="paginationjs-pages"><ul><li><a>1</a></li></ul></div></div></div>
              </div>
              <div id="world_popup_entries_list"></div>
            </div>
            <div class="th-modern-wi-native-resizer" id="wi-resizer" role="separator"></div>
            <div class="th-modern-wi-native-editor" id="wi-editor-pane">Editor</div>
          </div>
        </div>
      </div>
    </div>
    <pre id="result">PENDING</pre>
    <script>
      const main = document.getElementById('wi-main');
      const listPane = document.getElementById('wi-list-pane');
      const resizer = document.getElementById('wi-resizer');
      const editorPane = document.getElementById('wi-editor-pane');
      const footer = document.getElementById('wi-footer');
      const defaultListWidth = listPane.getBoundingClientRect().width;
      main.style.setProperty('--th-modern-wi-custom-list-width', '380px');
      const listRect = listPane.getBoundingClientRect();
      const resizerRect = resizer.getBoundingClientRect();
      const editorRect = editorPane.getBoundingClientRect();
      const footerRect = footer.getBoundingClientRect();
      document.getElementById('result').textContent = JSON.stringify({
        defaultListWidth,
        resizedListWidth: listRect.width,
        resizerWidth: resizerRect.width,
        editorWidth: editorRect.width,
        footerBottomDelta: Math.abs(listRect.bottom - footerRect.bottom),
        footerBelowTop: footerRect.top > listRect.top + 200,
      });
    </script>
  </body></html>`;

  const metrics = runBrowserFixture(fixture);
  assert.ok(
    Math.abs(metrics.resizedListWidth - 380) <= 2,
    `worldbook list width should follow --th-modern-wi-custom-list-width (got ${metrics.resizedListWidth}px)`,
  );
  assert.ok(metrics.resizerWidth >= 8, `worldbook resizer should be draggable (got ${metrics.resizerWidth}px)`);
  assert.ok(metrics.editorWidth > 500, `worldbook editor should fill remaining width (got ${metrics.editorWidth}px)`);
  assert.ok(
    metrics.footerBottomDelta <= 2 && metrics.footerBelowTop,
    `pagination footer should stay pinned to bottom of list pane (bottomDelta=${metrics.footerBottomDelta}px, belowTop=${metrics.footerBelowTop})`,
  );
});

test('teardown restores hijacked preset forms and worldbook entries even when drawers are stashed off-DOM', { skip: !browser }, () => {
  const fixture = `<!doctype html><html><head><meta charset="utf-8"></head><body>
    <div id="left-nav-panel">
      <div id="lm_button_panel_pin_div_parent"><div id="lm_button_panel_pin_div">Pin</div></div>
      <div id="ai_response_configuration">
        <div id="respective-presets-block"><select id="settings_preset_openai"><option value="A">A</option></select></div>
        <div id="completion_prompt_manager_popup">
          <div id="completion_prompt_manager_popup_inspect" style="display: none;">Inspect</div>
          <div id="completion_prompt_manager_popup_edit" style="display: none;">
            <div id="completion_prompt_manager_forbid_overrides_block">
              <input id="completion_prompt_manager_popup_entry_form_forbid_overrides" type="checkbox" />
            </div>
            <textarea id="completion_prompt_manager_popup_entry_form_prompt"></textarea>
          </div>
        </div>
      </div>
    </div>
    <div id="WorldInfo" class="openDrawer">
      <div id="world_popup">
        <div class="flex-container"><button id="world_create_button">New</button><select id="world_editor_select"><option value="0" selected>BookA</option></select></div>
        <div class="flex-container"><input id="world_info_search" /></div>
        <div id="world_info_pagination"><div class="paginationjs"><div class="paginationjs-pages"><ul><li class="paginationjs-prev" data-num="1"><a>&lt;</a></li><li class="active" data-num="1"><a>1</a></li><li data-num="2"><a>2</a></li><li class="paginationjs-next" data-num="2"><a>&gt;</a></li></ul></div></div></div>
        <div id="world_popup_entries_list">
          <div class="world_entry" uid="1">
            <form class="world_entry_form">
              <div class="inline-drawer">
                <div class="inline-drawer-header">
                  <div class="killSwitch"></div>
                  <textarea name="comment">Entry 1</textarea>
                  <select name="entryStateSelector"><option value="normal">Normal</option></select>
                </div>
                <div class="inline-drawer-content inline-drawer-outlet">
                  <div class="world_entry_form_control"><textarea name="content">Hello</textarea></div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
    <pre id="result">PENDING</pre>
    <script>
      const host = { getHostDocument: () => document, getHostWindow: () => window };
      const require = name => name === 'vue' ? { watch: () => () => {} }
        : name.includes('pointer-drag') ? pointerDrag
        : name.includes('code-mirror-deletion') ? { trackCodeMirrorDeletion: () => {} }
        : name.includes('native-save-feedback') ? { hasNewerPresetEdits: () => false, savePresetAndCheck: async () => true }
        : name.includes('preset-prompt-model') ? presetModel
        : name.includes('mobile-world-select-module') ? { mountMobileWorldSelects: () => ({ setEnabled() {}, destroy() {} }) }
        : name.includes('world-info-concurrency') ? concurrency
        : host;
      const load = code => { const exports = {}; new Function('exports', 'require', code)(exports, require); return exports; };
      const pointerDrag = load(${JSON.stringify(compile(read('../src/pointer-drag.ts')))});
      const presetModel = load(${JSON.stringify(compile(read('../src/preset-prompt-model.ts')))});
      const concurrency = load(${JSON.stringify(compile(read('../src/world-info-concurrency.ts')))});
      const presetMod = load(${JSON.stringify(compile(read('../src/preset-module.ts')))});
      const wiMod = load(${JSON.stringify(compile(read('../src/world-info-module.ts') + '\nexport { NativeWorldInfoEnhancer };'))});

      // 1. Test PresetEditor teardown when container is stashed off-DOM + inline !important cleanup
      const presetsBlock = document.getElementById('respective-presets-block');
      const editArea = document.getElementById('completion_prompt_manager_popup_edit');
      const forbidBlock = document.getElementById('completion_prompt_manager_forbid_overrides_block');
      const promptField = document.getElementById('completion_prompt_manager_popup_entry_form_prompt');
      const aiConfig = document.getElementById('ai_response_configuration');
      const toolbar = document.createElement('div');
      presetsBlock.before(toolbar);
      const presetMarker = document.createComment('th-modern-preset');
      presetsBlock.before(presetMarker);
      toolbar.append(presetsBlock);
      const editMarker = document.createComment('th-modern-preset');
      editArea.before(editMarker);
      const editorBody = document.createElement('div');
      editorBody.append(editArea);
      editArea.style.setProperty('display', 'flex', 'important');
      editArea.inert = true;
      forbidBlock.style.setProperty('display', 'inline-flex', 'important');
      promptField.disabled = true;

      // Simulate TauriTavern stashing #ai_response_configuration off-DOM in a DocumentFragment
      const stash = document.createDocumentFragment();
      stash.append(aiConfig);

      const fakePresetEditor = {
        document,
        window,
        toolbar,
        shell: editorBody,
        presetsMove: { marker: presetMarker, node: presetsBlock },
        editAreaMove: { marker: editMarker, node: editArea, originalDisplay: { value: 'none', priority: '' } },
        tabButtons: new Map(),
        renderedRows: new Map(),
        promptContents: [],
        cancelSaveFeedback() {},
        flushEditorApply() { return true; },
        stopDirtyPolling() {},
        cancelLongPress() {},
        resetRestoredPopupForms: presetMod.PresetEditor.prototype.resetRestoredPopupForms,
      };
      presetMod.PresetEditor.prototype.teardown.call(fakePresetEditor);
      // Native SillyTavern should be able to show editArea again without !important
      editArea.style.display = 'block';

      // 2. Test NativeWorldInfoEnhancer destroy restoring stashed off-DOM entries & pagination
      const wi = new wiMod.NativeWorldInfoEnhancer();
      wi.mount();
      const entry = document.querySelector('.world_entry');
      const worldPopup = document.getElementById('world_popup');
      const wiStash = document.createDocumentFragment();
      wiStash.append(worldPopup);
      const wiResult = wi.destroy();

      document.getElementById('result').textContent = JSON.stringify({
        presetsRestoredToAiConfig: presetsBlock.parentElement === aiConfig,
        editRestoredToPopup: editArea.parentElement === aiConfig.querySelector('#completion_prompt_manager_popup'),
        editDisplayAfterNativeShow: editArea.style.display,
        editDisplayPriority: editArea.style.getPropertyPriority('display'),
        editInert: editArea.inert,
        forbidDisplayCleared: forbidBlock.style.getPropertyValue('display'),
        promptDisabled: promptField.disabled,
        wiWorldName: wiResult.worldName,
        wiSurfaceCount: entry.querySelectorAll('.th-modern-wi-editor-surface').length,
        wiSummaryCount: entry.querySelectorAll('.th-modern-wi-row-summary').length,
        wiCommentBackInHeader: Boolean(entry.querySelector('.inline-drawer-header textarea[name="comment"]')),
        wiContentBackInOutlet: Boolean(entry.querySelector('.inline-drawer-outlet textarea[name="content"]')),
        wiStateLabelRestored: entry.querySelector('select[name="entryStateSelector"] option').textContent,
        wiPageJumpSlots: worldPopup.querySelectorAll('.th-modern-wi-page-jump-slot').length,
        wiPrevArrowRestored: worldPopup.querySelector('.paginationjs-prev a').textContent === '<',
      });
    </script>
  </body></html>`;

  const metrics = runBrowserFixture(fixture);
  assert.equal(metrics.presetsRestoredToAiConfig, true, 'presetsBlock must restore into stashed ai_response_configuration');
  assert.equal(metrics.editRestoredToPopup, true, 'editArea must restore into stashed popup');
  assert.equal(metrics.editDisplayAfterNativeShow, 'block', 'native style.display=block must work after teardown');
  assert.equal(metrics.editDisplayPriority, '', 'teardown must remove !important priority from editArea display');
  assert.equal(metrics.editInert, false, 'teardown must clear editArea.inert');
  assert.equal(metrics.forbidDisplayCleared, '', 'teardown must clear inline !important on forbidBlock');
  assert.equal(metrics.promptDisabled, false, 'teardown must clear promptField.disabled');
  assert.equal(metrics.wiWorldName, 'BookA', 'world info destroy should report last active world name');
  assert.equal(metrics.wiSurfaceCount, 0, 'teardown must remove .th-modern-wi-editor-surface even when stashed off-DOM');
  assert.equal(metrics.wiSummaryCount, 0, 'teardown must remove .th-modern-wi-row-summary even when stashed off-DOM');
  assert.equal(metrics.wiCommentBackInHeader, true, 'comment textarea must restore back into native .inline-drawer-header');
  assert.equal(metrics.wiContentBackInOutlet, true, 'content textarea must restore back into native .inline-drawer-outlet');
  assert.equal(metrics.wiStateLabelRestored, 'Normal', 'entryStateSelector option label must restore to original text');
  assert.equal(metrics.wiPageJumpSlots, 0, 'teardown must remove injected .th-modern-wi-page-jump-slot');
  assert.equal(metrics.wiPrevArrowRestored, true, 'teardown must restore original pagination arrow text');
});

test('preset params and advanced tabs stay aligned below toolbar without horizontal flex-wrap overflow', { skip: !browser }, () => {
  const fixture = `<!doctype html><html><head><meta charset="utf-8"><style>
    :root { --SmartThemeBodyColor:#eee; --SmartThemeBlurTintColor:#252525; --SmartThemeBorderColor:#555; --SmartThemeQuoteColor:#6b8afd; --mainFontSize:14px; }
    html, body { margin: 0; font-family: sans-serif; font-size: 14px; }
    #left-nav-panel { display: flex; flex-direction: column; width: 960px; height: 700px; box-sizing: border-box; padding: 10px 16px; }
    #left-nav-panel > .scrollableInner { flex: 1 1 auto; min-height: 0; }
    /* Native SillyTavern wrapping flex styles on #ai_response_configuration */
    #ai_response_configuration { display: flex; flex-wrap: wrap; }
    #respective-ranges-and-temps, #advanced-ai-config-block { width: 48%; height: 100%; }
    ${read('../src/style.css')}
    ${read('../src/preset.css')}
  </style></head><body class="th-modern-enabled">
    <div id="left-nav-panel" class="drawer-content openDrawer th-modern-preset-enabled" data-th-preset-tab="params">
      <div class="scrollableInner">
        <div id="ai_response_configuration">
          <div class="th-modern-preset-toolbar" id="toolbar" style="height: 96px;">Toolbar</div>
          <div id="respective-ranges-and-temps"><div style="height: 1200px;">Params Content</div></div>
          <div id="advanced-ai-config-block">
            <div id="openai_settings"><div style="height: 1200px;">Advanced Content</div></div>
          </div>
        </div>
      </div>
    </div>
    <pre id="result">PENDING</pre>
    <script>
      const panel = document.getElementById('left-nav-panel');
      const toolbar = document.getElementById('toolbar');
      const params = document.getElementById('respective-ranges-and-temps');
      const advanced = document.getElementById('advanced-ai-config-block');
      const tbRect = toolbar.getBoundingClientRect();
      const paramsRect = params.getBoundingClientRect();
      panel.setAttribute('data-th-preset-tab', 'advanced');
      const advRect = advanced.getBoundingClientRect();
      document.getElementById('result').textContent = JSON.stringify({
        paramsLeftDelta: Math.abs(paramsRect.left - tbRect.left),
        paramsWidthDelta: Math.abs(paramsRect.width - tbRect.width),
        paramsBelowToolbar: paramsRect.top >= tbRect.bottom - 1,
        paramsHeight: paramsRect.height,
        advLeftDelta: Math.abs(advRect.left - tbRect.left),
        advWidthDelta: Math.abs(advRect.width - tbRect.width),
        advBelowToolbar: advRect.top >= tbRect.bottom - 1,
        advHeight: advRect.height,
      });
    </script>
  </body></html>`;

  const metrics = runBrowserFixture(fixture);
  assert.ok(metrics.paramsLeftDelta <= 2, `params tab should align with toolbar left (delta=${metrics.paramsLeftDelta}px)`);
  assert.ok(metrics.paramsWidthDelta <= 2, `params tab should span full toolbar width (delta=${metrics.paramsWidthDelta}px)`);
  assert.equal(metrics.paramsBelowToolbar, true, 'params tab should sit directly below toolbar');
  assert.ok(metrics.paramsHeight > 400, `params tab should fill remaining height (got ${metrics.paramsHeight}px)`);
  assert.ok(metrics.advLeftDelta <= 2, `advanced tab should align with toolbar left (delta=${metrics.advLeftDelta}px)`);
  assert.ok(metrics.advWidthDelta <= 2, `advanced tab should span full toolbar width (delta=${metrics.advWidthDelta}px)`);
  assert.equal(metrics.advBelowToolbar, true, 'advanced tab should sit directly below toolbar');
  assert.ok(metrics.advHeight > 400, `advanced tab should fill remaining height (got ${metrics.advHeight}px)`);
});

test('collapsed sidebar nav icons align vertically with recent chat avatars', { skip: !browser }, () => {
  const fixture = `<!doctype html><html><head><meta charset="utf-8"><style>
    :root { --SmartThemeBodyColor:#eee; --SmartThemeBlurTintColor:#252525; --SmartThemeBorderColor:#555; --SmartThemeQuoteColor:#6b8afd; --mainFontSize:14px; }
    html, body { margin: 0; font-family: sans-serif; font-size: 14px; }
    ${read('../src/style.css')}
  </style></head><body class="th-modern-enabled th-modern-two-column th-modern-sidebar-collapsed">
    <div id="top-settings-holder">
      <div class="drawer"><div class="drawer-toggle"><div class="drawer-icon"></div><span class="th-modern-topbar-label">AI</span></div></div>
      <div class="drawer"><div class="drawer-toggle"><div class="drawer-icon"></div><span class="th-modern-topbar-label">API</span></div></div>
      <div class="drawer"><div class="drawer-toggle"><div class="drawer-icon"></div><span class="th-modern-topbar-label">WI</span></div></div>
      <div class="drawer"><div class="drawer-toggle"><div class="drawer-icon"></div><span class="th-modern-topbar-label">User</span></div></div>
      <div class="drawer"><div class="drawer-toggle"><div class="drawer-icon"></div><span class="th-modern-topbar-label">Ext</span></div></div>
      <div class="drawer"><div class="drawer-toggle"><div class="drawer-icon"></div><span class="th-modern-topbar-label">Persona</span></div></div>
      <div class="drawer"><div class="drawer-toggle"><div class="drawer-icon"></div><span class="th-modern-topbar-label">Char</span></div></div>
      <div class="drawer"><div class="drawer-toggle"><div class="drawer-icon"></div><span class="th-modern-topbar-label">Extra1</span></div></div>
      <div class="drawer"><div class="drawer-toggle"><div class="drawer-icon"></div><span class="th-modern-topbar-label">Extra2</span></div></div>
      <div class="drawer"><div class="drawer-toggle"><div class="drawer-icon"></div><span class="th-modern-topbar-label">Extra3</span></div></div>
      <div class="drawer"><div class="drawer-toggle"><div class="drawer-icon"></div><span class="th-modern-topbar-label">Extra4</span></div></div>
    </div>
    <div id="th-modern-sidebar" class="th-modern-sidebar recentChat">
      <div class="th-modern-sidebar-brand"></div>
      <div class="th-modern-recent-section">
        <div class="th-modern-recent-list">
          <div class="th-modern-recent-chat"><div class="th-modern-recent-avatar"></div></div>
        </div>
      </div>
    </div>
    <pre id="result">PENDING</pre>
    <script>
      const iconRect = document.querySelector('#top-settings-holder .drawer-icon').getBoundingClientRect();
      const avatarRect = document.querySelector('.th-modern-recent-avatar').getBoundingClientRect();
      const iconCenterX = iconRect.left + iconRect.width / 2;
      const avatarCenterX = avatarRect.left + avatarRect.width / 2;
      document.getElementById('result').textContent = JSON.stringify({
        iconCenterX,
        avatarCenterX,
        centerDelta: Math.abs(iconCenterX - avatarCenterX),
        avatarWidth: avatarRect.width,
        avatarHeight: avatarRect.height,
      });
    </script>
  </body></html>`;

  const metrics = runBrowserFixture(fixture);
  assert.ok(metrics.centerDelta <= 1, `collapsed nav icon center (${metrics.iconCenterX}) should align with avatar center (${metrics.avatarCenterX}), delta=${metrics.centerDelta}`);
  assert.ok(Math.abs(metrics.avatarWidth - metrics.avatarHeight) <= 1, `collapsed avatar should remain square (${metrics.avatarWidth}x${metrics.avatarHeight})`);
});
