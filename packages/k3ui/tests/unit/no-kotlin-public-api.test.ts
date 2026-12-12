import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

/**
 * The web API speaks web: no Compose / Kotlin vocabulary (Modifier,
 * remember*, Dp / Sp units, Composable, MutableState…) in what consumers
 * touch — exports of the package entry and their members, public members of
 * every custom element, custom properties, events, CSS parts.
 *
 * KNOWN lists names already shipped; it may only shrink (deprecate, then
 * rename). Files ported from Compose (`@source androidx` in a header) are
 * held stricter: JSDoc on every exported function and public method, no `any`.
 * Playbook: skills/k3ui-compose-port/SKILL.md.
 */

const root = path.resolve(__dirname, '../..');
const src = path.join(root, 'src');

const KOTLIN: ReadonlyArray<readonly [RegExp, string]> = [
  [/(?<![kK]ey)Modifiers?(?!Keys?)/, 'Modifier'],
  [/^remember(?:[A-Z]|$)/, 'remember*'],
  [/(?:^|[a-z0-9])Dp(?:$|[A-Z0-9])|^DP_|_DP$|_DP_|^Dp$/, 'Dp unit'],
  [/(?:^|[a-z0-9])Sp(?:$|[A-Z0-9])|^SP_|_SP$|_SP_|^Sp$/, 'Sp unit'],
  [
    /Composable|CompositionLocal|LaunchedEffect|DisposableEffect|mutableStateOf|derivedStateOf|MutableState|SnapshotState/,
    'Compose runtime',
  ],
  [
    /InteractionSource|PaddingValues|WindowInsets|TextUnit|(?:Animation|Spring|Tween|Keyframes)Spec$/,
    'Compose type',
  ],
];

/** Shipped before the rule — rename behind a deprecation, then delete the entry. */
const KNOWN = new Set([
  'src/components/feedback/progress-draw.ts::GAP_DP',
  'src/components/feedback/progress-draw.ts::STOP_DP',
  'src/components/feedback/snackbar.ts::SNACKBAR_STACK_ACTION_DP',
  'src/core/drag.ts::M3_DISMISS_POSITION_DP',
]);

/** Kotlin words in an identifier, or `[]`. */
function kotlinWords(name: string): string[] {
  return KOTLIN.filter(([re]) => re.test(name)).map(([, why]) => why);
}

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.ts') && !e.name.endsWith('.d.ts')) out.push(p);
  }
  return out;
}

const rel = (file: string): string => path.relative(root, file).split(path.sep).join('/');

const program = ts.createProgram([path.join(src, 'index.ts')], {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  experimentalDecorators: true,
  skipLibCheck: true,
  noEmit: true,
});
const checker = program.getTypeChecker();

function isPublic(sym: ts.Symbol): boolean {
  const name = sym.getName();
  if (name.startsWith('_') || name.startsWith('#') || name.startsWith('__')) return false;
  const decl = sym.declarations?.[0];
  if (!decl) return true;
  return !(
    ts.getCombinedModifierFlags(decl) &
    (ts.ModifierFlags.Private | ts.ModifierFlags.Protected)
  );
}

function ownMembers(sym: ts.Symbol): string[] {
  const out = new Set<string>();
  const add = (t: ts.Type): void => {
    for (const p of t.getProperties()) {
      /* Inherited DOM / Lit API (HTMLElement, ReactiveElement) is not ours */
      const file = p.declarations?.[0]?.getSourceFile().fileName ?? '';
      if (!file.includes(`${path.sep}src${path.sep}`) && !file.includes('/src/')) continue;
      if (isPublic(p)) out.add(p.getName());
    }
  };
  if (sym.flags & ts.SymbolFlags.Class) add(checker.getDeclaredTypeOfSymbol(sym));
  if (sym.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias))
    add(checker.getDeclaredTypeOfSymbol(sym));
  if (sym.flags & (ts.SymbolFlags.Variable | ts.SymbolFlags.Enum)) {
    const decl = sym.declarations?.[0];
    if (decl) add(checker.getTypeOfSymbolAtLocation(sym, decl));
  }
  return [...out];
}

/** `file::name` (or `file::Owner.member`) for every Kotlin-flavoured public name. */
function publicApiHits(): string[] {
  const hits = new Set<string>();
  const visit = (raw: ts.Symbol): void => {
    const sym = raw.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(raw) : raw;
    const decl = sym.declarations?.[0];
    if (!decl) return;
    const file = rel(decl.getSourceFile().fileName);
    if (!file.startsWith('src/')) return;
    const name = sym.getName();
    if (kotlinWords(name).length) hits.add(`${file}::${name}`);
    for (const m of ownMembers(sym)) if (kotlinWords(m).length) hits.add(`${file}::${name}.${m}`);
  };
  const entry = checker.getSymbolAtLocation(program.getSourceFile(path.join(src, 'index.ts'))!);
  for (const s of checker.getExportsOfModule(entry!)) visit(s);
  /* Every custom element class (registered through the catalog, not all re-exported) */
  for (const sf of program.getSourceFiles()) {
    if (!rel(sf.fileName).startsWith('src/components/')) continue;
    const mod = checker.getSymbolAtLocation(sf);
    if (!mod) continue;
    for (const s of checker.getExportsOfModule(mod)) {
      if (s.flags & ts.SymbolFlags.Class && /^K3[A-Z]/.test(s.getName())) visit(s);
    }
  }
  return [...hits].sort();
}

function stripComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
}

/**
 * Strictness of a Compose port: exported functions, exported arrow consts and
 * public class methods need JSDoc; no `any`.
 */
function portViolations(fileName: string, code: string): string[] {
  const out: string[] = [];
  if (/(:\s*any\b|\bas\s+any\b|<any>)/.test(stripComments(code))) out.push(`${fileName}: uses any`);
  const sf = ts.createSourceFile(fileName, code, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
  const hasDoc = (node: ts.Node): boolean => ts.getJSDocCommentsAndTags(node).length > 0;
  const exported = (node: ts.Node): boolean =>
    !!(ts.getCombinedModifierFlags(node as ts.Declaration) & ts.ModifierFlags.Export);
  sf.forEachChild((node) => {
    if (ts.isFunctionDeclaration(node) && exported(node) && !hasDoc(node)) {
      out.push(`${fileName}: function ${node.name?.text ?? '?'} needs JSDoc`);
    }
    if (ts.isVariableStatement(node) && exported(node)) {
      for (const d of node.declarationList.declarations) {
        const init = d.initializer;
        if (init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) && !hasDoc(node)) {
          out.push(`${fileName}: function ${d.name.getText(sf)} needs JSDoc`);
        }
      }
    }
    if (ts.isClassDeclaration(node) && exported(node)) {
      for (const m of node.members) {
        const isMethod =
          ts.isMethodDeclaration(m) ||
          ts.isGetAccessorDeclaration(m) ||
          ts.isSetAccessorDeclaration(m);
        if (!isMethod) continue;
        const flags = ts.getCombinedModifierFlags(m);
        const name = m.name?.getText(sf) ?? '';
        if (flags & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected) || name.startsWith('#'))
          continue;
        /* Lit lifecycle hooks are documented by Lit */
        if (
          /^(render|updated|firstUpdated|willUpdate|connectedCallback|disconnectedCallback|attributeChangedCallback|shouldUpdate|update|createRenderRoot)$/.test(
            name,
          )
        ) {
          continue;
        }
        if (!hasDoc(m))
          out.push(`${fileName}: method ${node.name?.text ?? '?'}.${name} needs JSDoc`);
      }
    }
  });
  return out;
}

describe('public web API — no Kotlin vocabulary', () => {
  const hits = publicApiHits();

  it('no new Compose / Kotlin names (Modifier, remember*, Dp, Sp, Composable…)', () => {
    const fresh = hits.filter((h) => !KNOWN.has(h));
    expect(
      fresh,
      `rename these (web vocabulary: px / rem, events, attributes): ${fresh.join(', ')}`,
    ).toEqual([]);
  });

  it('KNOWN only lists names that still ship (ratchet)', () => {
    const stale = [...KNOWN].filter((k) => !hits.includes(k));
    expect(stale, 'already renamed — drop them from KNOWN').toEqual([]);
  });

  it('detector sanity', () => {
    expect(kotlinWords('heightDp')).toEqual(['Dp unit']);
    expect(kotlinWords('GAP_DP')).toEqual(['Dp unit']);
    expect(kotlinWords('rememberScrollState')).toContain('remember*');
    expect(kotlinWords('TabsModifier')).toEqual(['Modifier']);
    expect(kotlinWords('springSpec')).toEqual([]);
    expect(kotlinWords('SpringSpec')).toEqual(['Compose type']);
    for (const ok of [
      'keyModifiers',
      'SPRING_MAX_SETTLE_MS',
      'DEFAULT_COLOR_SPEC',
      'spacing',
      'remembered',
      'display',
    ]) {
      expect(kotlinWords(ok), ok).toEqual([]);
    }
  });
});

describe('CSS custom properties, events and parts', () => {
  const files = walk(src);
  const text = files.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

  it('custom properties never end in a Kotlin unit or carry Compose words', () => {
    const vars = [...new Set(text.match(/--k3-[a-z0-9-]+/g) ?? [])];
    const bad = vars.filter(
      (v) => /-(dp|sp)$/.test(v) || /-(modifier|remember|composable)(-|$)/.test(v),
    );
    expect(bad).toEqual([]);
  });

  it('event and part names stay web-flavoured', () => {
    const events = [...text.matchAll(/new CustomEvent(?:<[^>]*>)?\(\s*['"`](k3-[a-z0-9-]+)/g)].map(
      (m) => m[1]!,
    );
    const parts = [...text.matchAll(/part="([^"$]+)"/g)].flatMap((m) => m[1]!.split(/\s+/));
    const bad = [...events, ...parts].filter((n) =>
      /(^|-)(dp|sp|modifier|remember|composable)(-|$)/.test(n),
    );
    expect(bad).toEqual([]);
  });
});

describe('Compose ports (@source androidx) are strict', () => {
  it('every ported file: JSDoc on exported functions / public methods, no any', () => {
    const ported = walk(src).filter((f) => /@source\s+androidx/.test(fs.readFileSync(f, 'utf8')));
    const problems = ported.flatMap((f) => portViolations(rel(f), fs.readFileSync(f, 'utf8')));
    expect(problems).toEqual([]);
  });

  it('checker flags missing JSDoc and any, accepts a documented port', () => {
    const bad = `/** @source androidx Tooltip.kt */
import { tokens } from './tokens.js';
export function placeTip(a: any) { return a; }
export const clamp = (v: number) => v;
export class K3Demo { open(): void {} }`;
    expect(portViolations('demo.ts', bad)).toEqual([
      'demo.ts: uses any',
      'demo.ts: function placeTip needs JSDoc',
      'demo.ts: function clamp needs JSDoc',
      'demo.ts: method K3Demo.open needs JSDoc',
    ]);
    const good = `/** @source androidx Tooltip.kt */
import { tokens } from './tokens.js';
/** Place the tip. @param a - anchor */
export function placeTip(a: number): number { return a; }
/** Clamp. */
export const clamp = (v: number): number => v;
export class K3Demo {
  /** Opens the tip. */
  open(): void {}
  render(): void {}
}`;
    expect(portViolations('demo.ts', good)).toEqual([]);
  });
});
