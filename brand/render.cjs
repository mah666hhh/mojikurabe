// brand/og.html と brand/icon32.svg・site/favicon.svg から site/ の画像を作り直す（要 playwright・ImageMagick）
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const brand = __dirname, site = path.join(__dirname, '../site');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('file://' + path.join(brand, 'og.html'));
  await p.screenshot({ path: path.join(site, 'og.png') });
  const icons = [[path.join(site, 'favicon.svg'), 16, path.join(brand, 'fav16.png')], [path.join(brand, 'icon32.svg'), 32, path.join(brand, 'fav32.png')], [path.join(brand, 'icon32.svg'), 180, path.join(site, 'apple-touch-icon.png')]];
  for (const [file, size, out] of icons) {
    const q = await b.newPage({ viewport: { width: size, height: size } });
    await q.setContent(`<style>body{margin:0}img{width:${size}px;height:${size}px;display:block}</style><img src="data:image/svg+xml;base64,${fs.readFileSync(file).toString('base64')}">`);
    await q.screenshot({ path: out, omitBackground: true });
  }
  await b.close();
  execFileSync('magick', [icons[0][2], icons[1][2], path.join(site, 'favicon.ico')]);
})();
