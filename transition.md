# ページ遷移図（第10回 やってみよう(2)）

keiyo2（京葉線の駅）と book（本）は同じリソース名・同じページ遷移に統一している。
`:number` は配列番号。実線＝リンク／フォーム送信、処理系（post / delete / update）は処理後に一覧へリダイレクトする。

## keiyo2

```mermaid
flowchart LR
  L["一覧<br/>GET /keiyo2"]
  D["詳細表示<br/>GET /keiyo2/:number"]
  E["編集フォーム<br/>GET /keiyo2/edit/:number"]
  U["更新処理<br/>POST /keiyo2/update/:number"]
  N["新規登録フォーム<br/>GET /keiyo2/create"]
  C["新規登録処理<br/>POST /keiyo2"]
  X["削除処理<br/>GET /keiyo2/delete/:number"]

  L -->|駅名リンク| D
  D -->|編集| E
  E -->|登録| U
  U -->|redirect| L
  D -->|一覧に戻る| L
  E -->|一覧に戻る| L
  L -->|追加| N
  N -->|登録| C
  C -->|redirect| L
  N -->|一覧に戻る| L
  L -->|削除リンク| X
  D -->|削除リンク| X
  X -->|redirect| L
```

## book

```mermaid
flowchart LR
  L["一覧<br/>GET /book"]
  D["詳細表示<br/>GET /book/:number"]
  E["編集フォーム<br/>GET /book/edit/:number"]
  U["更新処理<br/>POST /book/update/:number"]
  N["新規登録フォーム<br/>GET /book/create"]
  C["新規登録処理<br/>POST /book"]
  X["削除処理<br/>GET /book/delete/:number"]

  L -->|タイトルリンク| D
  D -->|編集| E
  E -->|登録| U
  U -->|redirect| L
  D -->|一覧に戻る| L
  L -->|追加| N
  N -->|登録| C
  C -->|redirect| L
  L -->|削除リンク| X
  D -->|削除リンク| X
  X -->|redirect| L
```

## 削除を実行するページ
一覧ページ（各行の「削除」）と詳細ページの2か所に置き、`confirm()` で確認ダイアログを出す。
スライドでは削除は GET `/keiyo2/delete/:number` と定義されているためそれに従った（本来は POST/DELETE が望ましい）。
