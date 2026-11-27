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
  assert.equal(column.children.filter(n => n.tag === tag).map(n => n.textContent).join(''), expected.replaceAll('\n',''));
}
