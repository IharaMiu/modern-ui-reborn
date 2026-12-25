import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('world-info.css avoids per-entry :has() and enables content-visibility for non-dormant entries', () => {
  const css = read('../src/world-info.css').replace(/\/\*[\s\S]*?\*\//g, '');

  assert.equal(
    css.includes(':has(> .th-modern-wi-row-summary)'),
    false,
    'world-info.css should use .th-modern-wi-has-summary instead of per-entry :has()',
  );
  assert.match(
    css,
    /\.inline-drawer-header\.th-modern-wi-has-summary\s*>\s*:not\(\.drag-handle\):not\(\.th-modern-wi-row-summary\)/,
    'header class should hide native controls only when summary is attached',
  );
  assert.match(
    css,
    /#world_popup_entries_list\s*>\s*\.world_entry:not\(\.dormant\):not\(\.th-modern-wi-selected\)\s*\{[^}]*content-visibility:\s*auto/s,
    'non-dormant unselected world entries should use content-visibility: auto',
  );
});

test('world-info-module uses incremental chunked enhancement, template cloning, and delayed title recheck', () => {
  const source = read('../src/world-info-module.ts');
  const ast = ts.createSourceFile('world-info-module.ts', source, ts.ScriptTarget.Latest, true);
  assert.equal(ast.parseDiagnostics.length, 0, 'world-info-module.ts must parse cleanly');

  assert.match(source, /function createSummaryNode\(/, 'should clone cached summary template instead of repeated innerHTML');
  assert.match(source, /ENHANCE_BUDGET_MS/, 'should time-slice large world book enhancement');
  assert.match(source, /dirtyEntries\s*=\s*new Set/, 'should track dirty entries incrementally');
  assert.match(source, /unresolvedTitleEntries\s*=\s*new Set/, 'should track unresolved titles for post-load recheck');
  assert.match(source, /attributeFilter:\s*\['class'\]/, 'should detect .dormant hydration via class attribute mutations');
  assert.match(source, /entry\.classList\.contains\('dormant'\)/, 'should skip dormant placeholder entries until hydrated');
});

test('getEntryTitle preserves cached title on non-selected entries when host temporarily clears comment', () => {
  const source = read('../src/world-info-module.ts');
  const ast = ts.createSourceFile('world-info-module.ts', source, ts.ScriptTarget.Latest, true);
  const parseEntryUidFn = ast.statements.find(
    (n): n is ts.FunctionDeclaration => ts.isFunctionDeclaration(n) && n.name?.text === 'parseEntryUid',
  );
  const getEntryUidFn = ast.statements.find(
    (n): n is ts.FunctionDeclaration => ts.isFunctionDeclaration(n) && n.name?.text === 'getEntryUid',
  );
  const getEntryTitleFn = ast.statements.find(
    (n): n is ts.FunctionDeclaration => ts.isFunctionDeclaration(n) && n.name?.text === 'getEntryTitle',
  );
  assert.ok(parseEntryUidFn && getEntryUidFn && getEntryTitleFn, 'helper functions must exist');

  const code = ts.transpileModule(
    `const SELECTED_ENTRY_CLASS = 'th-modern-wi-selected';\n${parseEntryUidFn.getText(ast)}\n${getEntryUidFn.getText(ast)}\n${getEntryTitleFn.getText(ast)}\nreturn { getEntryTitle };`,
    { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } },
  ).outputText;
  const { getEntryTitle } = new Function(code)() as {
    getEntryTitle: (entry: unknown, source?: unknown) => { text: string; resolved: boolean };
  };

  const makeEntry = (uid: string, commentValue: string | null, selected = false) => {
    const classes = new Set<string>(selected ? ['th-modern-wi-selected'] : []);
    const textarea = commentValue === null ? null : { value: commentValue };
    return {
      dataset: {} as Record<string, string>,
      classList: { contains: (c: string) => classes.has(c) },
      getAttribute: (attr: string) => (attr === 'uid' ? uid : null),
      ownerDocument: { querySelector: () => null },
      querySelector: (sel: string) => (sel === 'textarea[name="comment"]' ? textarea : null),
      _textarea: textarea,
    };
  };

  // 1. Entry inserted before host sets textarea.value -> unresolved UID fallback
  const entry = makeEntry('42', '');
  assert.deepEqual(getEntryTitle(entry), { text: 'UID 42', resolved: false });

  // 2. Host populates textarea.value -> resolves and caches title
  entry._textarea!.value = '龙族设定集';
  assert.deepEqual(getEntryTitle(entry), { text: '龙族设定集', resolved: true });
  assert.equal(entry.dataset.thModernTitle, '龙族设定集');

  // 3. Host temporarily redraws non-selected entry with empty textarea -> preserves cached title
  entry._textarea!.value = '';
  assert.deepEqual(getEntryTitle(entry), { text: '龙族设定集', resolved: true });

  // 4. User actively clears comment on selected entry -> clears cached title
  const selectedEntry = makeEntry('7', '旧标题', true);
  assert.deepEqual(getEntryTitle(selectedEntry), { text: '旧标题', resolved: true });
  selectedEntry._textarea!.value = '';
  assert.deepEqual(getEntryTitle(selectedEntry), { text: 'UID 7', resolved: false });
  assert.equal(selectedEntry.dataset.thModernTitle, '');
});
