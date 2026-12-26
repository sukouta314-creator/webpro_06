# 開発者向け仕様書：本（book）

対象：`app9.js` のうち本の管理システム（リソース名 `book`）
読者：自分，およびこのプログラムを改良しようとする人

## 概要
本の「タイトル」「著者」「発行部数」を管理する，一覧表示ベースのWebアプリ．
Express のサーバ（`app9.js`）が EJS のテンプレートで HTML を作って返す．追加・変更・削除はフォームまたはリンクでサーバに送り，処理後に一覧へリダイレクトする（授業の第10回 `keiyo2` と同じ方式）．
データはDBMSの代わりに変数 `book`（配列）に記録するため，サーバを再起動すると初期状態に戻る．

同じ `app9.js` に，本（`book`）・歌（`songs`）・VTuber（`vtuber`）の3システムと，各一覧へ移動するホーム（`/`）がある．この文書は `book` だけを説明する．3システムはリソース名と項目名が違うだけで，URL とページ遷移は同じ形にしてある．

## 1. データ構造

| 項目 | 型 | 必須 | 内容・制約 | 例 |
|---|---|---|---|---|
| id | 数値 | ○ | 表示用の番号．サーバが自動採番（現在の最大値+1．空なら1）．URLには使わない | 1 |
| title | 文字列 | ○ | 本のタイトル．入力欄は required（空のまま送信できない）．サーバ側では検査しない | 無職転生 |
| author | 文字列 | ○ | 著者名．入力欄は required．サーバ側では検査しない | 理不尽な孫の手 |
| circulation | 数値 | ○ | 発行部数．0以上の整数（半角数字のみ）．サーバ側で検査し，不正なら400 | 1000000 |

項目名の意味：`title`＝タイトル，`author`＝著者，`circulation`＝発行部数．

```js
let book = [
  { id:1, title:"無職転生", author:"理不尽な孫の手", circulation:1800000 },
  { id:2, title:"転生したらスライムだった件", author:"伏瀬＆みっつばー", circulation:62000000 },
  { id:3, title:"この素晴らしい世界に祝福を", author:"三嶋くろね", circulation:10000000 },
  { id:4, title:"Re:ゼロから始める異世界生活", author:"鼠色猫", circulation:16000000 },
  { id:5, title:"幼女戦記", author:"カルロ・ゼン", circulation:12000000 },
  { id:6, title:"オーバーロード", author:"丸山くがね", circulation:14000000 },
  { id:7, title:"魔法科高校の劣等生", author:"佐島勤", circulation:30000000 },
  { id:8, title:"ソードアート・オンライン(SAO)", author:"川原礫", circulation:30000000 },
  { id:9, title:"痛いのは嫌なので防御力に極振りしたいと思います。", author:"夕蜜柑", circulation:3000000 },
  { id:10, title:"ようこそ実力至上主義の教室へ", author:"衣笠彰梧", circulation:12100000 },
  { id:11, title:"くま クマ 熊 ベアー", author:"くまなの", circulation:3200000 },
  { id:12, title:"陰の実力者になりたくて！", author:"逢沢大介", circulation:8000000 },
  { id:13, title:"乙女ゲームの破滅フラグしかない悪役令嬢に転生してしまった…", author:"山口悟", circulation:6000000 },
  { id:14, title:"ありふれた職業で世界最強", author:"白米良", circulation:6000000 },
  { id:15, title:"ダンジョンに出会いを求めるのは間違っているだろうか", author:"大森藤ノ", circulation:20000000 },
  { id:16, title:"この勇者が俺TUEEEくせに慎重すぎる", author:"土日月", circulation:1000000 },
  { id:17, title:"転生した大聖女は、聖女であることをひた隠す", author:"十夜", circulation:5000000 },
  { id:18, title:"盾の勇者の成り上がり", author:"アネコユサギ", circulation:13000000 },
];
```

URL の `:number` は **配列番号（0始まり）** で，`id` とは別物．削除すると後ろの要素の配列番号が1つ前にずれる（`id` は変わらない）．

## 2. ページ構造とページ遷移

### 2.1 ページ構造
| ページ | ファイル | 内容 |
|---|---|---|
| 一覧 | `views/book.ejs` | 全件の表（ID・タイトル・著者・発行部数・操作）．タイトルは詳細へのリンク．各行に「削除」，表の下に「追加」 |
| 詳細 | `views/book_detail.ejs` | 1件の内容の表．「編集」「削除」「本の一覧に戻る」 |
| 編集フォーム | `views/book_edit.ejs` | 現在の値が入った入力欄3つと「登録」．「詳細に戻る」「本の一覧に戻る」 |
| 追加フォーム | `public/book_new.html` | 空の入力欄3つと「登録」．「本の一覧に戻る」（静的なHTML） |

### 2.2 ページ遷移図
```mermaid
flowchart LR
  L["一覧<br/>GET /book"]
  D["詳細<br/>GET /book/:number"]
  N["追加フォーム<br/>GET /book/create"]
  C["追加処理<br/>POST /book"]
  E["編集フォーム<br/>GET /book/edit/:number"]
  U["更新処理<br/>POST /book/update/:number"]
  X["削除処理<br/>GET /book/delete/:number"]

  L -->|タイトルリンク| D
  D -->|一覧に戻る| L
  L -->|追加| N
  N -->|登録| C
  N -->|一覧に戻る| L
  C -->|redirect| L
  D -->|編集| E
  E -->|登録| U
  E -->|詳細に戻る| D
  E -->|一覧に戻る| L
  U -->|redirect| L
  L -->|削除| X
  D -->|削除| X
  X -->|redirect| L
```

### 2.3 遷移の詳細
| 操作 | どうやって | HTTPメソッド | リソース名 | 処理後に表示する内容 |
|---|---|---|---|---|
| 一覧 | URLを開く／リンク | GET | `/book` | 全件を登録順に表で表示 |
| 詳細 | 一覧のタイトルリンク | GET | `/book/:number` | 1件の内容 |
| 追加の開始 | 一覧の「追加」リンク | GET | `/book/create` | `/public/book_new.html` へリダイレクトし，空のフォームを表示 |
| 追加 | フォームの「登録」 | POST | `/book` | 成功：`/book` へリダイレクト／発行部数が不正：400 と文言のみ |
| 編集の開始 | 詳細の「編集」 | GET | `/book/edit/:number` | 現在の値が入った編集フォーム |
| 更新 | 編集フォームの「登録」 | POST | `/book/update/:number` | 成功：`/book` へリダイレクト／発行部数が不正：400 と文言のみ（元のデータは変わらない） |
| 削除 | 「削除」リンク → 確認ダイアログで OK | GET | `/book/delete/:number` | `/book` へリダイレクト．キャンセルなら何もしない |
| 存在しない番号 | 上記の `:number` つきURL | － | － | 404 と `該当する本がありません`（文字列のみ） |

削除を GET にしているのは授業（`keiyo2`・`book`）に合わせたため．本来は POST／DELETE が望ましい．

## 3. HTTPメソッドとリソース名一覧

入力（追加・更新）は `application/x-www-form-urlencoded` の body，出力は HTML．

| 機能 | メソッド | リソース名 | 入力 | 成功時 | 失敗時 |
|---|---|---|---|---|---|
| 一覧 | GET | `/book` | なし | 200 / HTML | － |
| 詳細 | GET | `/book/:number` | パスパラメータ number | 200 / HTML | 404 |
| 追加フォーム | GET | `/book/create` | なし | 302 → `/public/book_new.html` | － |
| 追加 | POST | `/book` | body: title, author, circulation | 302 → `/book` | 400 |
| 編集フォーム | GET | `/book/edit/:number` | パスパラメータ number | 200 / HTML | 404 |
| 更新 | POST | `/book/update/:number` | body: title, author, circulation | 302 → `/book` | 404, 400 |
| 削除 | GET | `/book/delete/:number` | パスパラメータ number | 302 → `/book` | 404 |

※ `/book/create` は `/book/:number` より先に登録している（後だと `create` が number と解釈されるため）．`/book/edit/:number` などは階層が違うので順序の影響を受けないが，同じ並びで書いている．

## 4. リソースごとの機能の詳細

### 4.1 GET `/book`（一覧）
配列 `book` の全件を `book.ejs` に渡して表にする．並びは登録順．行ごとの「タイトル」リンクは配列番号（0始まり）で作る（例：1行目は `/book/0`）．

### 4.2 GET `/book/:number`（詳細）
- 配列番号が一致する1件を `book_detail.ejs` で表示する．
- 番号が整数でない・範囲外（`abc`，`99`，`-1` など）のときは 404 と `該当する本がありません`．

### 4.3 GET `/book/create`（追加フォーム）
`/public/book_new.html` へリダイレクトする．フォームの送信先は `POST /book`．

### 4.4 POST `/book`（追加）
1. `circulation` を検査する（4.8）．不正なら 400 と `発行部数は0以上の整数で入力してください`．データは変わらない．
2. `id` を「現在の最大値+1」で決め（配列が空なら1），配列の末尾に追加する．
3. `/book` へリダイレクトする．

### 4.5 GET `/book/edit/:number`（編集フォーム）
配列番号のデータの現在の値を入れた `book_edit.ejs` を表示する．送信先は `POST /book/update/:number`．なければ 404．

### 4.6 POST `/book/update/:number`（更新）
1. 配列番号のデータがなければ 404．
2. `circulation` を検査する．不正なら 400（このとき元のデータは変わらない）．
3. `title`，`author`，`circulation` を書き換える．`id` は変わらない．
4. `/book` へリダイレクトする．

### 4.7 GET `/book/delete/:number`（削除）
- 該当の要素を配列から取り除き（`splice`），`/book` へリダイレクトする．
- 該当がなければ 404．
- 削除しても他の要素の `id` は変わらない（詰めない）．後ろの要素の配列番号は1つ前にずれる．
- 一覧・詳細の「削除」リンクには `onclick="return confirm('削除しますか？');"` をつけ，OK のときだけ移動する．

### 4.8 入力チェック（`parseCount()`）
| 項目 | チェック | エラー |
|---|---|---|
| circulation | 文字列で，前後の空白を除いて半角数字だけ（`/^\d+$/`）．負の数・小数・文字・未送信は不正．合格したら `Number` に変換して保存する | 400 と `発行部数は0以上の整数で入力してください` |
| title, author | サーバ側では検査しない（入力欄の `required` に任せる） | － |

`parseCount()` は book・songs・vtuber で共用している．

## 5. 実装

| ファイル | 役割 |
|---|---|
| `app9.js` | 変数 `book`，`parseCount()`，`find…()`（配列番号のチェック），`book` の各ルート |
| `views/book.ejs` | 一覧ページ |
| `views/book_detail.ejs` | 詳細ページ |
| `views/book_edit.ejs` | 編集ページ |
| `public/book_new.html` | 追加フォーム |

- 表示は EJS の `<%= %>` を使い，入力値は HTML エスケープされる（`<%- %>` は使わない）．
- `app.use(express.urlencoded({ extended: true }))` で `req.body` を使えるようにしている．
- `app.use("/public", express.static(...))` で `public/` を配信している．

## 6. 動作確認
`node app9.js` で起動し，curl で次を確認した（すべて期待どおり）．

| No. | 操作 | 期待する結果 | 結果 |
|---|---|---|---|
| 1 | GET `/book` | 200．全件の表 | ○ |
| 2 | GET `/book/0` | 200．1件目（無職転生）の詳細．発行部数は 1000000 | ○ |
| 3 | GET `/book/99`，`/book/abc` | 404 | ○ |
| 4 | GET `/book/create` | 302 → `/public/book_new.html` | ○ |
| 5 | POST `/book`（正しい値） | 302 → `/book`．末尾に追加される | ○ |
| 6 | POST `/book`（circulation=`x`，`-5`，未送信） | 400．追加されない | ○ |
| 7 | GET `/book/edit/0` | 200．現在の値が入った入力欄 | ○ |
| 8 | POST `/book/update/最後の番号`（正しい値） | 302．値が書き換わる | ○ |
| 9 | POST `/book/update/最後の番号`（circulation=`x`） | 400．元のデータのまま | ○ |
| 10 | GET `/book/delete/最後の番号` を2回続ける | 1回目は302，2回目は404 | ○ |

## 7. 既知の問題と今後の課題
- データは変数に入れているので，サーバを再起動すると初期データに戻る．
- 削除が GET なので，リンクを開くだけで削除できてしまう（授業に合わせた作り）．
- タイトル・著者はサーバ側で空かどうかを検査していない（入力欄の `required` だけ）．curl などで直接送ると空文字も保存できる．
- 配列番号のチェックに `Number()` を使うため，`0x1` や `1.0` も `1` として扱われる．
- 追加・更新で400になったとき，画面には文言だけが出て，入力値や戻るリンクはない（ブラウザの「戻る」で戻る）．
- 一覧にソート・検索・ページ分けはない．
- 課題の条件にある「REST API（PUT・DELETE）での実装」ではなく，授業の `keiyo2` と同じフォーム送信＋リダイレクト方式で作っている．
