"use strict";
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));  // リクエストボディ(req.body)を使うために必要

// ===== ホーム：各システムの一覧ページへのリンク =====
app.get("/", (req, res) => {
  res.render('home');
});

// ===== 本（book）の CRUD =====
// URLの :number は配列番号（0始まり）。表示用の id とは別物。
// ※ "/book/create" は "/book/:number" より先に書くこと（逆だと create が number と解釈される）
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

// 0以上の整数のチェック（発行部数・再生回数・チャンネル登録者数用）。不正なら null
function parseCount(str) {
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
  const circulation = parseCount(req.body.circulation);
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
  const circulation = parseCount(req.body.circulation);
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

// ===== 歌（songs）の CRUD：book と同じリソース名・ページ遷移 =====
// title=曲名, composer=作曲者, plays=再生回数（サンプルの値）
let songs = [
  { id:1, title:"メルト", composer:"ryo", plays:34550000 },
  { id:2, title:"KING", composer:"Kanaria", plays:100000000 },
  { id:3, title:"アスノヨゾラ哨戒班", composer:"Orengestar", plays:72060000 },
];

function findSong(numberStr) {
  const n = Number(numberStr);
  if (!Number.isInteger(n) || n < 0 || n >= songs.length) return null;
  return n;
}

// 一覧 (Read)
app.get("/songs", (req, res) => {
  res.render('songs', { data: songs });
});

// 新規登録フォーム (Create)
app.get("/songs/create", (req, res) => {
  res.redirect('/public/songs_new.html');
});

// 新規登録処理 (Create)
app.post("/songs", (req, res) => {
  const id = songs.length > 0 ? Math.max(...songs.map(s => s.id)) + 1 : 1;
  const plays = parseCount(req.body.plays);
  if (plays === null) return res.status(400).send('再生回数は0以上の整数で入力してください');
  songs.push({ id: id, title: req.body.title, composer: req.body.composer, plays: plays });
  res.redirect('/songs');
});

// 削除処理 (Delete)
app.get("/songs/delete/:number", (req, res) => {
  const n = findSong(req.params.number);
  if (n === null) return res.status(404).send('該当する曲がありません');
  songs.splice(n, 1);
  res.redirect('/songs');
});

// 編集フォーム (Update)
app.get("/songs/edit/:number", (req, res) => {
  const n = findSong(req.params.number);
  if (n === null) return res.status(404).send('該当する曲がありません');
  res.render('songs_edit', { number: n, data: songs[n] });
});

// 更新処理 (Update)
app.post("/songs/update/:number", (req, res) => {
  const n = findSong(req.params.number);
  if (n === null) return res.status(404).send('該当する曲がありません');
  const plays = parseCount(req.body.plays);
  if (plays === null) return res.status(400).send('再生回数は0以上の整数で入力してください');
  songs[n].title = req.body.title;
  songs[n].composer = req.body.composer;
  songs[n].plays = plays;
  res.redirect('/songs');
});

// 詳細表示 (Read)
app.get("/songs/:number", (req, res) => {
  const n = findSong(req.params.number);
  if (n === null) return res.status(404).send('該当する曲がありません');
  res.render('songs_detail', { number: n, data: songs[n] });
});

// ===== VTuber（vtuber）の CRUD：book・songs と同じリソース名・ページ遷移 =====
// name=VTuberの名前, affiliation=所属, subscribers=チャンネル登録者数（架空のサンプル）
let vtuber = [
  { id:1, name:"月ノ美兎", affiliation:"にじさんじ", subscribers:1530000 },
  { id:2, name:"星街すいせい", affiliation:"ホロライブ", subscribers:2940000 },
  { id:3, name:"花芽すみれ", affiliation:"ぶいすぽっ!", subscribers:755000 },
];

function findVtuber(numberStr) {
  const n = Number(numberStr);
  if (!Number.isInteger(n) || n < 0 || n >= vtuber.length) return null;
  return n;
}

// 一覧 (Read)
app.get("/vtuber", (req, res) => {
  res.render('vtuber', { data: vtuber });
});

// 新規登録フォーム (Create)
app.get("/vtuber/create", (req, res) => {
  res.redirect('/public/vtuber_new.html');
});

// 新規登録処理 (Create)
app.post("/vtuber", (req, res) => {
  const id = vtuber.length > 0 ? Math.max(...vtuber.map(s => s.id)) + 1 : 1;
  const subscribers = parseCount(req.body.subscribers);
  if (subscribers === null) return res.status(400).send('チャンネル登録者数は0以上の整数で入力してください');
  vtuber.push({ id: id, name: req.body.name, affiliation: req.body.affiliation, subscribers: subscribers });
  res.redirect('/vtuber');
});

// 削除処理 (Delete)
app.get("/vtuber/delete/:number", (req, res) => {
  const n = findVtuber(req.params.number);
  if (n === null) return res.status(404).send('該当するVTuberがありません');
  vtuber.splice(n, 1);
  res.redirect('/vtuber');
});

// 編集フォーム (Update)
app.get("/vtuber/edit/:number", (req, res) => {
  const n = findVtuber(req.params.number);
  if (n === null) return res.status(404).send('該当するVTuberがありません');
  res.render('vtuber_edit', { number: n, data: vtuber[n] });
});

// 更新処理 (Update)
app.post("/vtuber/update/:number", (req, res) => {
  const n = findVtuber(req.params.number);
  if (n === null) return res.status(404).send('該当するVTuberがありません');
  const subscribers = parseCount(req.body.subscribers);
  if (subscribers === null) return res.status(400).send('チャンネル登録者数は0以上の整数で入力してください');
  vtuber[n].name = req.body.name;
  vtuber[n].affiliation = req.body.affiliation;
  vtuber[n].subscribers = subscribers;
  res.redirect('/vtuber');
});

// 詳細表示 (Read)
app.get("/vtuber/:number", (req, res) => {
  const n = findVtuber(req.params.number);
  if (n === null) return res.status(404).send('該当するVTuberがありません');
  res.render('vtuber_detail', { number: n, data: vtuber[n] });
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
