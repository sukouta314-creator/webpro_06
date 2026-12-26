# 管理者向け仕様書：本・歌・VTuber 管理システム

対象：`app9.js`（本 `book`・歌 `songs`・VTuber `vtuber` の3システムとホーム）
読者：このシステムをパソコンにインストールして，起動・停止する人

## 1. システムの概要
- ブラウザで使う一覧表示ベースのWebアプリ．1つのプログラム（`app9.js`）で，本・歌・VTuber の3つを管理する．
- データはパソコンのメモリ（変数）に入れる．データベースは使わない．
- 利用者向けの使い方は `user_book.md`，作りの詳細は `spec_book.md`・`spec_songs.md`・`spec_vtuber.md` を見る．

## 2. 動作環境
| 項目 | 内容 |
|---|---|
| Node.js | 動作確認は v22 系（v22.23.5）．ほかの新しいバージョンでも動く可能性が高いが，未確認 |
| パッケージ | `express`（^4.21.2），`ejs`（^3.1.10）．`package.json` に書いてあり，`npm install` で入る |
| ブラウザ | Google Chrome で確認した |
| ネットワーク | `npm install` のときだけインターネットが必要．起動後は不要 |
| ポート | 8080（`app9.js` の最後の行 `app.listen(8080, ...)`） |

## 3. インストールと起動

### 3.1 ファイルを用意する
次のどちらか．
- GitHub から取得する：
  ```
  git clone https://github.com/sukouta314-creator/webpro_06.git
  cd webpro_06
  ```
  （`app9.js` などが GitHub に上がっていることが前提）
- zip を受け取った場合：展開してできた `webpro_06` フォルダに移動する．

### 3.2 パッケージを入れる（最初の1回だけ）
```
npm install
```
`node_modules` フォルダができる．zip に `node_modules` が入っていないときは必ず実行する．

### 3.3 起動する
`webpro_06` フォルダの中で次を実行する．
```
node app9.js
```
次の1行が出れば起動できている．
```
Example app listening on port 8080!
```
この画面（ターミナル）は閉じずにそのままにしておく．

### 3.4 動作を確かめる
ブラウザで `http://localhost:8080/` を開く．「ホーム」が出て，「本の一覧」「歌の一覧」「VTuberの一覧」のリンクがあれば成功．

| 画面 | URL |
|---|---|
| ホーム | `http://localhost:8080/` |
| 本の一覧 | `http://localhost:8080/book` |
| 歌の一覧 | `http://localhost:8080/songs` |
| VTuberの一覧 | `http://localhost:8080/vtuber` |

※ `npm start` は使わない．`package.json` の `start` が `node app4.js` のままで，`app9.js` は起動しない（5. 参照）．

## 4. 起動できない場合

| 症状 | 原因 | 対処 |
|---|---|---|
| `node: command not found` | Node.js が入っていない | Node.js をインストールする．`node --version` で確認 |
| `Cannot find module 'express'`（または `'ejs'`） | `npm install` をしていない | `webpro_06` フォルダで `npm install` を実行する |
| `Cannot find module '.../app9.js'` | 違うフォルダで実行している | `cd webpro_06` で `app9.js` のあるフォルダに移動する．`ls` で `app9.js` が見えるか確認 |
| `Error: listen EADDRINUSE: address already in use :::8080` | すでに別のプログラム（前に起動した `app9.js` など）が8080番を使っている | 前のターミナルで Ctrl+C して止める．見つからないときは `lsof -i :8080`（Mac／Linux）で探し，`kill <PID>` で止める |
| ブラウザで「このサイトにアクセスできません」 | サーバが起動していない，またはURLが違う | ターミナルに `listening on port 8080!` が出ているか確認．URLが `http://localhost:8080/` か確認 |
| `Failed to lookup view "..."` と出て画面が真っ白 | `views` フォルダがない／違うフォルダで起動している | `webpro_06` 直下で起動し，`views/` の中に `.ejs` ファイルがあるか確認 |
| ページに `Cannot GET /...` と出る | URLの打ち間違い | 3.4 の表のURLを使う |

## 5. 終了方法
`node app9.js` を実行しているターミナルで **Ctrl+C**（Control キーを押しながら C）を押す．ターミナルに入力できる状態に戻れば終了している．

終了すると，追加・変更・削除したデータはすべて消える（6. 参照）．

## 6. 運用上の注意
- **初期データの場所**：`app9.js` の変数 `book`（18冊），`songs`（3曲），`vtuber`（3件）．初期データを変えるときはここを書き換えて，サーバを再起動する．
  - 発行部数・再生回数・登録者数は動作確認用の仮の（架空の）値．
- **データの保存**：メモリ上だけ．サーバを止める・再起動する・パソコンを閉じて終了すると，初期データに戻る．
- **バックアップ**：変数内記録のためできない．残したいデータは別に控えておく．
- **同時利用**：同じサーバにつないだ全員が同じデータを見る．誰かが削除すると全員の画面から消える（ログインや権限の仕組みはない）．
- **障害時の対応**：画面が出なくなったら，Ctrl+C で止めて `node app9.js` で再起動する（データは初期状態に戻る）．
- **他のパソコンから使う場合**：このプログラムは認証がないので，インターネットに公開しない．

## 7. ファイル構成
```
webpro_06/
├─ app9.js            このシステムの本体（ルーティングとデータ）
├─ package.json       使うパッケージの一覧
├─ package-lock.json
├─ node_modules/      npm install で作られる（配布物には含めなくてよい）
├─ views/             EJS（サーバ側で作る画面）
│   ├─ home.ejs
│   ├─ book.ejs  book_detail.ejs  book_edit.ejs
│   ├─ songs.ejs  songs_detail.ejs  songs_edit.ejs
│   └─ vtuber.ejs  vtuber_detail.ejs  vtuber_edit.ejs
├─ public/            そのまま配信する静的ファイル
│   ├─ book_new.html
│   ├─ songs_new.html
│   └─ vtuber_new.html
├─ images/            利用者向け仕様書のスクリーンショット
├─ user_book.md       利用者向け仕様書（本）
├─ spec_book.md  spec_songs.md  spec_vtuber.md   開発者向け仕様書
└─ administrator.md   この文書
```
※ 授業用の `app.js`〜`app8.js` など，ほかのファイルも同じフォルダにあるが，このシステムでは使わない．

## 8. 分かっている不具合
- `npm start` は `app4.js` を起動する（`package.json` の `start` が `node app4.js` のまま）．必ず `node app9.js` で起動する．
- 再起動するとデータが初期状態に戻る（仕様）．
- 削除がリンク（GET）なので，確認ダイアログで OK を押すとすぐ消える．元に戻せない．
- 発行部数・再生回数・登録者数に0以上の整数以外を入れて「登録」すると，エラーの文字だけの画面になる．ブラウザの「戻る」で戻って直す．
- 各一覧ページに「ホームに戻る」リンクはない．ホームに戻るにはブラウザの「戻る」か，`http://localhost:8080/` を直接開く．
- 課題の条件にある REST API（PUT・DELETE）ではなく，フォーム送信＋リダイレクト方式で作っている．
