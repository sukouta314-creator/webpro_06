# 開発者向け仕様書：VTuber（vtuber）

対象：`app9.js` のうちVTuberの管理システム（リソース名 `vtuber`）
読者：自分，およびこのプログラムを改良しようとする人

## 概要
VTuberの「VTuber名」「所属」「チャンネル登録者数」を管理する，一覧表示ベースのWebアプリ．
Express のサーバ（`app9.js`）が EJS のテンプレートで HTML を作って返す．追加・変更・削除はフォームまたはリンクでサーバに送り，処理後に一覧へリダイレクトする（授業の第10回 `keiyo2` と同じ方式）．
データはDBMSの代わりに変数 `vtuber`（配列）に記録するため，サーバを再起動すると初期状態に戻る．

同じ `app9.js` に，本（`book`）・歌（`songs`）・VTuber（`vtuber`）の3システムと，各一覧へ移動するホーム（`/`）がある．この文書は `vtuber` だけを説明する．3システムはリソース名と項目名が違うだけで，URL とページ遷移は同じ形にしてある．

## 1. データ構造

| 項目 | 型 | 必須 | 内容・制約 | 例 |
|---|---|---|---|---|
| id | 数値 | ○ | 表示用の番号．サーバが自動採番（現在の最大値+1．空なら1）．URLには使わない | 1 |
| name | 文字列 | ○ | VTuberの名前．入力欄は required（空のまま送信できない）．サーバ側では検査しない | 星乃ルナ |
| affiliation | 文字列 | ○ | 所属（事務所など）．入力欄は required．サーバ側では検査しない | サンプル事務所A |
| subscribers | 数値 | ○ | チャンネル登録者数．0以上の整数（半角数字のみ）．サーバ側で検査し，不正なら400 | 500000 |

項目名の意味：`name`＝VTuber名，`affiliation`＝所属，`subscribers`＝チャンネル登録者数．

```js
let vtuber = [
  { id: 1, name: "星乃ルナ", affiliation: "サンプル事務所A", subscribers: 500000 },
  { id: 2, name: "月城ミコ", affiliation: "サンプル事務所B", subscribers: 300000 },
  { id: 3, name: "夜桜アオイ", affiliation: "個人", subscribers: 100000 },
  // （初期データは3件．名前・所属・登録者数はすべて架空のサンプルの値）
];
```

URL の `:number` は **配列番号（0始まり）** で，`id` とは別物．削除すると後ろの要素の配列番号が1つ前にずれる（`id` は変わらない）．

## 2. ページ構造とページ遷移

### 2.1 ページ構造
| ページ | ファイル | 内容 |
|---|---|---|
| 一覧 | `views/vtuber.ejs` | 全件の表（ID・VTuber名・所属・チャンネル登録者数・操作）．VTuber名は詳細へのリンク．各行に「削除」，表の下に「追加」 |
| 詳細 | `views/vtuber_detail.ejs` | 1件の内容の表．「編集」「削除」「VTuberの一覧に戻る」 |
| 編集フォーム | `views/vtuber_edit.ejs` | 現在の値が入った入力欄3つと「登録」．「詳細に戻る」「VTuberの一覧に戻る」 |
| 追加フォーム | `public/vtuber_new.html` | 空の入力欄3つと「登録」．「VTuberの一覧に戻る」（静的なHTML） |

### 2.2 ページ遷移図
```mermaid
flowchart LR
  L["一覧<br/>GET /vtuber"]
  D["詳細<br/>GET /vtuber/:number"]
  N["追加フォーム<br/>GET /vtuber/create"]
  C["追加処理<br/>POST /vtuber"]
  E["編集フォーム<br/>GET /vtuber/edit/:number"]
  U["更新処理<br/>POST /vtuber/update/:number"]
  X["削除処理<br/>GET /vtuber/delete/:number"]

  L -->|VTuber名リンク| D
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
| 一覧 | URLを開く／リンク | GET | `/vtuber` | 全件を登録順に表で表示 |
| 詳細 | 一覧のVTuber名リンク | GET | `/vtuber/:number` | 1件の内容 |
| 追加の開始 | 一覧の「追加」リンク | GET | `/vtuber/create` | `/public/vtuber_new.html` へリダイレクトし，空のフォームを表示 |
| 追加 | フォームの「登録」 | POST | `/vtuber` | 成功：`/vtuber` へリダイレクト／チャンネル登録者数が不正：400 と文言のみ |
| 編集の開始 | 詳細の「編集」 | GET | `/vtuber/edit/:number` | 現在の値が入った編集フォーム |
| 更新 | 編集フォームの「登録」 | POST | `/vtuber/update/:number` | 成功：`/vtuber` へリダイレクト／チャンネル登録者数が不正：400 と文言のみ（元のデータは変わらない） |
| 削除 | 「削除」リンク → 確認ダイアログで OK | GET | `/vtuber/delete/:number` | `/vtuber` へリダイレクト．キャンセルなら何もしない |
| 存在しない番号 | 上記の `:number` つきURL | － | － | 404 と `該当するVTuberがありません`（文字列のみ） |

削除を GET にしているのは授業（`keiyo2`・`book`）に合わせたため．本来は POST／DELETE が望ましい．

## 3. HTTPメソッドとリソース名一覧

入力（追加・更新）は `application/x-www-form-urlencoded` の body，出力は HTML．

| 機能 | メソッド | リソース名 | 入力 | 成功時 | 失敗時 |
|---|---|---|---|---|---|
| 一覧 | GET | `/vtuber` | なし | 200 / HTML | － |
| 詳細 | GET | `/vtuber/:number` | パスパラメータ number | 200 / HTML | 404 |
| 追加フォーム | GET | `/vtuber/create` | なし | 302 → `/public/vtuber_new.html` | － |
| 追加 | POST | `/vtuber` | body: name, affiliation, subscribers | 302 → `/vtuber` | 400 |
| 編集フォーム | GET | `/vtuber/edit/:number` | パスパラメータ number | 200 / HTML | 404 |
| 更新 | POST | `/vtuber/update/:number` | body: name, affiliation, subscribers | 302 → `/vtuber` | 404, 400 |
| 削除 | GET | `/vtuber/delete/:number` | パスパラメータ number | 302 → `/vtuber` | 404 |

※ `/vtuber/create` は `/vtuber/:number` より先に登録している（後だと `create` が number と解釈されるため）．`/vtuber/edit/:number` などは階層が違うので順序の影響を受けないが，同じ並びで書いている．

## 4. リソースごとの機能の詳細

### 4.1 GET `/vtuber`（一覧）
配列 `vtuber` の全件を `vtuber.ejs` に渡して表にする．並びは登録順．行ごとの「VTuber名」リンクは配列番号（0始まり）で作る（例：1行目は `/vtuber/0`）．

### 4.2 GET `/vtuber/:number`（詳細）
- 配列番号が一致する1件を `vtuber_detail.ejs` で表示する．
- 番号が整数でない・範囲外（`abc`，`99`，`-1` など）のときは 404 と `該当するVTuberがありません`．

### 4.3 GET `/vtuber/create`（追加フォーム）
`/public/vtuber_new.html` へリダイレクトする．フォームの送信先は `POST /vtuber`．

### 4.4 POST `/vtuber`（追加）
1. `subscribers` を検査する（4.8）．不正なら 400 と `チャンネル登録者数は0以上の整数で入力してください`．データは変わらない．
2. `id` を「現在の最大値+1」で決め（配列が空なら1），配列の末尾に追加する．
3. `/vtuber` へリダイレクトする．

### 4.5 GET `/vtuber/edit/:number`（編集フォーム）
配列番号のデータの現在の値を入れた `vtuber_edit.ejs` を表示する．送信先は `POST /vtuber/update/:number`．なければ 404．

### 4.6 POST `/vtuber/update/:number`（更新）
1. 配列番号のデータがなければ 404．
2. `subscribers` を検査する．不正なら 400（このとき元のデータは変わらない）．
3. `name`，`affiliation`，`subscribers` を書き換える．`id` は変わらない．
4. `/vtuber` へリダイレクトする．

### 4.7 GET `/vtuber/delete/:number`（削除）
- 該当の要素を配列から取り除き（`splice`），`/vtuber` へリダイレクトする．
- 該当がなければ 404．
- 削除しても他の要素の `id` は変わらない（詰めない）．後ろの要素の配列番号は1つ前にずれる．
- 一覧・詳細の「削除」リンクには `onclick="return confirm('削除しますか？');"` をつけ，OK のときだけ移動する．

### 4.8 入力チェック（`parseCount()`）
| 項目 | チェック | エラー |
|---|---|---|
| subscribers | 文字列で，前後の空白を除いて半角数字だけ（`/^\d+$/`）．負の数・小数・文字・未送信は不正．合格したら `Number` に変換して保存する | 400 と `チャンネル登録者数は0以上の整数で入力してください` |
| name, affiliation | サーバ側では検査しない（入力欄の `required` に任せる） | － |

`parseCount()` は book・songs・vtuber で共用している．

## 5. 実装

| ファイル | 役割 |
|---|---|
| `app9.js` | 変数 `vtuber`，`parseCount()`，`find…()`（配列番号のチェック），`vtuber` の各ルート |
| `views/vtuber.ejs` | 一覧ページ |
| `views/vtuber_detail.ejs` | 詳細ページ |
| `views/vtuber_edit.ejs` | 編集ページ |
| `public/vtuber_new.html` | 追加フォーム |

- 表示は EJS の `<%= %>` を使い，入力値は HTML エスケープされる（`<%- %>` は使わない）．
- `app.use(express.urlencoded({ extended: true }))` で `req.body` を使えるようにしている．
- `app.use("/public", express.static(...))` で `public/` を配信している．

## 6. 動作確認
`node app9.js` で起動し，curl で次を確認した（すべて期待どおり）．

| No. | 操作 | 期待する結果 | 結果 |
|---|---|---|---|
| 1 | GET `/vtuber` | 200．全件の表 | ○ |
| 2 | GET `/vtuber/0` | 200．1件目（星乃ルナ）の詳細．チャンネル登録者数は 500000 | ○ |
| 3 | GET `/vtuber/99`，`/vtuber/abc` | 404 | ○ |
| 4 | GET `/vtuber/create` | 302 → `/public/vtuber_new.html` | ○ |
| 5 | POST `/vtuber`（正しい値） | 302 → `/vtuber`．末尾に追加される | ○ |
| 6 | POST `/vtuber`（subscribers=`x`，`-5`，未送信） | 400．追加されない | ○ |
| 7 | GET `/vtuber/edit/0` | 200．現在の値が入った入力欄 | ○ |
| 8 | POST `/vtuber/update/最後の番号`（正しい値） | 302．値が書き換わる | ○ |
| 9 | POST `/vtuber/update/最後の番号`（subscribers=`x`） | 400．元のデータのまま | ○ |
| 10 | GET `/vtuber/delete/最後の番号` を2回続ける | 1回目は302，2回目は404 | ○ |

## 7. 既知の問題と今後の課題
- データは変数に入れているので，サーバを再起動すると初期データに戻る．
- 削除が GET なので，リンクを開くだけで削除できてしまう（授業に合わせた作り）．
- VTuber名・所属はサーバ側で空かどうかを検査していない（入力欄の `required` だけ）．curl などで直接送ると空文字も保存できる．
- 配列番号のチェックに `Number()` を使うため，`0x1` や `1.0` も `1` として扱われる．
- 追加・更新で400になったとき，画面には文言だけが出て，入力値や戻るリンクはない（ブラウザの「戻る」で戻る）．
- 一覧にソート・検索・ページ分けはない．
- 課題の条件にある「REST API（PUT・DELETE）での実装」ではなく，授業の `keiyo2` と同じフォーム送信＋リダイレクト方式で作っている．
