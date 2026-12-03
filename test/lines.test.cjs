// Exercise the standalone page's actual diff renderer without a browser dependency.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.value = ''; }
  append(value) { this.children.push(value); }
  replaceChildren(...nodes) { this.children = nodes; }
  set textContent(text) { this.children = [text]; }
  get textContent() { return this.children.map(n => typeof n === 'string' ? n : n.textContent).join(''); }
  setAttribute() {}
  get style() { return this._style ??= { setProperty() {} }; }
}
const fields = new Map();
const document = {
  createElement: tag => new Element(tag),
  getElementById(id) {
    if (!fields.has(id)) fields.set(id, new Element('div'));
    return fields.get(id);
  }
};
const context = vm.createContext({document});
context.self = context;
const page = fs.readFileSync(path.join(__dirname, '../site/index.html'), 'utf8');
for (const script of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInContext(script[1], context);
const left = 'えええええ\neeeeee', right = 'ddddddd\nkこうおういおう\n\nkkでええっこええ';
fields.get('original').value = left;
fields.get('revision').value = right;
vm.runInContext('render()', context);
const [before, after] = fields.get('result').children;
for (const [column, expected, tag] of [[before,left,'del'],[after,right,'ins']]) {
  assert.equal(column.textContent, expected);
  const marks = column.children.flatMap(line => line.children.filter(n => n.tag === tag));
  assert.equal(marks.map(n => n.textContent).join(''), expected.replaceAll('\n',''));
}
// 左と右は同じ数の段を持つ（行の頭が左右でそろう）。短い側の余りの段は空で、改行も入らない
assert.equal(before.children.length, 4);
assert.equal(after.children.length, 4);
assert.deepEqual(before.children.slice(2).map(line => line.textContent), ['', '']);
// 変わらない行と空行は、左右の同じ段に入る
fields.get('original').value = 'あ\n\nい';
fields.get('revision').value = 'あ\n\nいう';
vm.runInContext('render()', context);
const [b2, a2] = fields.get('result').children;
assert.equal(b2.textContent, 'あ\n\nい');
assert.equal(a2.textContent, 'あ\n\nいう');
assert.deepEqual(b2.children.map(line => line.textContent), ['あ\n', '\n', 'い']);
assert.equal(a2.children.length, 3);
