# 文字くらべ

https://mojikurabe.pages.dev/

原文と修正版を左右に並べ、削除した文字をオレンジ・取り消し線、追加した文字を緑・下線で表示する校正ツールです。左に原文を貼り、右で直すと、下の「差分」に変わった文字が出ます。修正版はテキストファイルで保存できます。差分の下には、原文と修正版それぞれの文字数・空白数・改行数・単語数が出ます。「モノクロ」のチェックで色を使わない印に、「English」で画面の言葉を英語に切り替えられます。

## 入力した文章の扱い

差分の計算はブラウザの中だけで行い、文章を外部に送信しません。閲覧数を数えるために Cloudflare Web Analytics のスクリプトを読み込んでいます。`site/index.html` の Content Security Policy で、外部への通信は `cloudflareinsights.com` だけに絞っています。

## ファイル

- `site/` 公開するファイル一式（`index.html` 1枚と、ファビコン・OGP 画像）
- `test/lines.test.cjs` 差分の表示の回帰テスト（`node test/lines.test.cjs`）
- `brand/` OGP 画像とアイコンの元データ。`node brand/render.cjs` で `site/` の画像を作り直す（Playwright と ImageMagick が必要）

## 公開

Cloudflare Pages のプロジェクト `mojikurabe` をこのリポジトリにつないでいます。main に push すると `site/` がそのまま https://mojikurabe.pages.dev/ に出ます（ビルドはありません）。

## ライセンス

MIT License（`LICENSE`）。`site/index.html` に同梱している [jsdiff](https://github.com/kpdecker/jsdiff) は BSD 3-Clause License で、著作権表示を同じファイルに残しています。
