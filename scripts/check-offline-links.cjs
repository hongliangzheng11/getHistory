/* User-facing navigation may only target a bundled app route.
   Source URL metadata is deliberately excluded; attribution and audit data stay intact. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const ts = require('typescript');
const root = path.resolve(__dirname, '../src');
let files = 0, routes = 0;
function safeRoute(node) {
  if (!node) return false;
  if (ts.isStringLiteral(node)) return /^\/(?!\/)/.test(node.text);
  if (ts.isObjectLiteralExpression(node)) {
    const pathname = node.properties.find(p => ts.isPropertyAssignment(p) && p.name.getText() === 'pathname');
    return pathname && safeRoute(pathname.initializer);
  }
  // A conditional destination is safe only when both branches are independently internal.
  if (ts.isConditionalExpression(node)) return safeRoute(node.whenTrue) && safeRoute(node.whenFalse);
  if (ts.isCallExpression(node)) {
    return ['unitHref','toItem','review'].includes(node.expression.getText());
  }
  return false;
}
function walkDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (entry.name !== 'data') walkDir(p); continue; }
    if (!/\.tsx?$/.test(entry.name)) continue;
    files++;
    const s=fs.readFileSync(p,'utf8');
    const source=ts.createSourceFile(p,s,ts.ScriptTarget.Latest,true,entry.name.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
    // Only the shared navigation implementation may forward a runtime-validated href.
    const shared = path.relative(root,p) === 'navigation.tsx';
    const sharedHref = n => shared && n && ts.isIdentifier(n) && n.text === 'href';
    function visit(n) {
      if(ts.isJsxAttribute(n) && n.name.getText() === 'href') {
        routes++;
        const x=n.initializer && (ts.isJsxExpression(n.initializer)?n.initializer.expression:n.initializer);
        assert.ok(safeRoute(x) || sharedHref(x),p+': external or unreviewed href '+n.getText());
      }
      if (ts.isCallExpression(n)) {
        const target=n.expression.getText();
        assert.ok(!/(?:\.openURL|\.openBrowserAsync|\.openAuthSessionAsync|window\.open|\.openExternal)$/.test(target), p+': external opener '+target);
        if (/^router\.(push|replace|navigate|dismissTo)$/.test(target)) {
          routes++;
          assert.ok(safeRoute(n.arguments[0]) || sharedHref(n.arguments[0]),p+': external or unreviewed router target '+n.getText());
        }
      }
      if (ts.isJsxOpeningElement(n)||ts.isJsxSelfClosingElement(n)) {
        assert.ok(!/^(WebView|ExternalLink)$/.test(n.tagName.getText()),p+': external UI component');
      }
      ts.forEachChild(n,visit);
    }
    visit(source);
  }
}
const expr = text => ts.createSourceFile('check.ts',text,ts.ScriptTarget.Latest,true).statements[0].expression;
assert(safeRoute(expr("condition ? '/detail' : unitHref(id)")));
assert(!safeRoute(expr("condition ? '/detail' : 'https://example.org'")));
assert(!safeRoute(expr("condition ? '//example.org' : '/detail'")));
walkDir(root);
console.log('Offline-only navigation checked:',files,'files,',routes,'internal route sites.');
