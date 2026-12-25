"use strict";
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));  // リクエストボディ(req.body)を使うために必要

// ===== 本（book）の CRUD（第10回） =====
// URLの :number は配列番号（0始まり）。表示用の id とは別物。
// ※ "/book/create" は "/book/:number" より先に書くこと（逆だと create が number と解釈される）
let book = [
  { id:1, title:"無職転生", author:"理不尽な孫の手", circulation:1000000 },
  { id:2, title:"転生したらスライムだった件", author:"伏瀬＆みっつばー", circulation:2000000 },
  { id:3, title:"この素晴らしい世界に祝福を", author:"三嶋くろね", circulation:1500000 },
  { id:4, title:"Re:ゼロから始める異世界生活", author:"鼠色猫", circulation:1200000 },
  { id:5, title:"幼女戦記", author:"カルロ・ゼン", circulation:800000 },
  { id:6, title:"オーバーロード", author:"丸山くがね", circulation:900000 },
  { id:7, title:"魔法科高校の劣等生", author:"佐島勤", circulation:1100000 },
  { id:8, title:"ソードアート・オンライン(SAO)", author:"川原礫", circulation:2500000 },
  { id:9, title:"痛いのは嫌なので防御力に極振りしたいと思います。", author:"夕蜜柑", circulation:600000 },
  { id:10, title:"ようこそ実力至上主義の教室へ", author:"衣笠彰梧", circulation:700000 },
  { id:11, title:"くま クマ 熊 ベアー", author:"くまなの", circulation:500000 },
  { id:12, title:"陰の実力者になりたくて！", author:"逢沢大介", circulation:400000 },
  { id:13, title:"乙女ゲームの破滅フラグしかない悪役令嬢に転生してしまった…", author:"山口悟", circulation:300000 },
  { id:14, title:"ありふれた職業で世界最強", author:"白米良", circulation:450000 },
  { id:15, title:"ダンジョンに出会いを求めるのは間違っているだろうか", author:"大森藤ノ", circulation:1300000 },
  { id:16, title:"この勇者が俺TUEEEくせに慎重すぎる", author:"土日月", circulation:350000 },
  { id:17, title:"転生した大聖女は、聖女であることをひた隠す", author:"十夜", circulation:250000 },
  { id:18, title:"盾の勇者の成り上がり", author:"アネコユサギ", circulation:550000 },
];

// 発行部数のチェック（0以上の整数のみ）。不正なら null
function parseCirculation(str) {
  if (typeof str !== "string" || !/^\d+$/.test(str.trim())) return null;
  return Number(str.trim());
}

function findBook(numberStr) {
  const n = Number(numberStr);
  if (!Number.isInteger(n) || n < 0 || n >= book.length) return null;
  return n;
}

// 一覧 (Read)
app.get("/book", (req, res) => {
  res.render('book', { data: book });
});

// 新規登録フォーム (Create)
app.get("/book/create", (req, res) => {
  res.redirect('/public/book_new.html');
});

// 新規登録処理 (Create)
app.post("/book", (req, res) => {
  const id = book.length > 0 ? Math.max(...book.map(b => b.id)) + 1 : 1;
  const circulation = parseCirculation(req.body.circulation);
  if (circulation === null) return res.status(400).send('発行部数は0以上の整数で入力してください');
  book.push({ id: id, title: req.body.title, author: req.body.author, circulation: circulation });
  res.redirect('/book');
});

// 削除処理 (Delete)
app.get("/book/delete/:number", (req, res) => {
  const n = findBook(req.params.number);
  if (n === null) return res.status(404).send('該当する本がありません');
  book.splice(n, 1);
  res.redirect('/book');
});

// 編集フォーム (Update)
app.get("/book/edit/:number", (req, res) => {
  const n = findBook(req.params.number);
  if (n === null) return res.status(404).send('該当する本がありません');
  res.render('book_edit', { number: n, data: book[n] });
});

// 更新処理 (Update)
app.post("/book/update/:number", (req, res) => {
  const n = findBook(req.params.number);
  if (n === null) return res.status(404).send('該当する本がありません');
  const circulation = parseCirculation(req.body.circulation);
  if (circulation === null) return res.status(400).send('発行部数は0以上の整数で入力してください');
  book[n].title = req.body.title;
  book[n].author = req.body.author;
  book[n].circulation = circulation;
  res.redirect('/book');
});

// 詳細表示 (Read)
app.get("/book/:number", (req, res) => {
  const n = findBook(req.params.number);
  if (n === null) return res.status(404).send('該当する本がありません');
  res.render('book_detail', { number: n, data: book[n] });
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
