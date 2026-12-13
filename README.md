# レシピ管理アプリ（recipe-app）

料理のレシピを登録・管理する Web アプリ。初級編の最終課題として作る。

- 何を作るか・決まりごと：[要件定義書](docs/requirements/README.md)
- 見た目の見本（プロトタイプ）：`prototype/index.html` を Firefox で開く
- 開発のルール（イシュー → ブランチ → PR）：[CLAUDE.md](CLAUDE.md)

## しくみ

```
[画面] Next.js  ⇄  [裏側] Rails  ⇄  [データ] MySQL
 自分のパソコン       Docker の中        Docker の中
```

くわしい図は、要件定義書の「10. 技術」の「しくみの図」にある。

## フォルダの中身

| フォルダ・ファイル | 中身 |
| --- | --- |
| `frontend/` | 画面（Next.js ＋ TypeScript） |
| `backend/` | 裏側（Ruby on Rails） |
| `db/init/` | MySQL を最初に作るときの準備 |
| `compose.yaml` | Docker で Rails と MySQL を動かす設定 |
| `.env.example` | パスワードなどの見本（本物は `.env` に書く。`.env` は Git に入れない） |
| `docs/requirements/` | 要件定義書 |
| `prototype/` | 見た目の見本（HTML・CSS・JavaScript だけ） |

## 番号（ポート）の一覧

| 番号 | 動いているもの | 開く住所 |
| --- | --- | --- |
| 3000 | 画面（Next.js） | http://localhost:3000 |
| 3001 | 裏側（Rails）。Docker の中では 3000 番 | http://localhost:3001/up |
| 3306 | データベース（MySQL） | （ブラウザでは開かない） |

- 番号は `compose.yaml` と `frontend/next.config.ts` に書いてある。変えるときは、両方とこの表をいっしょに直す。
- どれも自分のパソコンからだけ開ける（`127.0.0.1`）。

## はじめての準備（1回だけ）

いるもの：Docker Desktop、Node.js（26）。Ruby は Docker の中で動くので、パソコンに入れなくてよい。

> 灰色の四角の中は、ターミナルに入力するもの（1行ずつ入力して Enter）。【】でかこんだ文字は、表示されたらOKという見本なので、入力しない。

1. Cursor の上のメニューから「ターミナル」→「新しいターミナル」を選んで、ターミナルを開く。
2. ターミナルが `recipe-app` フォルダにいることを確かめる。Cursor で `recipe-app` フォルダを開いていれば、ターミナルははじめからそこにいる（行の頭に【…\recipe-app>】と表示される）。
3. パスワードのファイル `.env` を作る（もうあれば、とばす）。
   ```powershell
   Copy-Item .env.example .env
   ```
   できた `.env` を Cursor で開き、「ここに〜のパスワード」の2か所を、自分で決めた長い文字に書きかえて保存する。
4. Docker Desktop を起動してから、Rails と MySQL を作って起動する（数分かかる）。
   ```powershell
   docker compose up -d --build
   ```
   次のように表示されて、入力できる状態に戻ったらOK。次へ進む：

   【Container recipe-app-api-1  Started】

5. データベースを準備する。
   ```powershell
   docker compose exec api bin/rails db:prepare
   ```
6. PowerShell で npm を動かせるようにする（自分のユーザーだけ）。Windows の PowerShell は、はじめはスクリプトを動かさない設定なので、このままだと npm のコマンドがエラーになる。
   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   ```
   「実行ポリシーを変更しますか？」と聞かれたら `Y` を打って Enter。確かめるときは `Get-ExecutionPolicy -Scope CurrentUser` と入力して、【RemoteSigned】と表示されれば変わっている。
7. 画面の道具を入れる。
   ```powershell
   cd frontend
   npm install
   ```

## 起動のしかた（毎回）

> 灰色の四角の中は、入力するもの。【】でかこんだ文字は、表示されたらOKという見本（入力しない）。

1. Docker Desktop を起動する。
2. Cursor の上のメニューから「ターミナル」→「新しいターミナル」を選んで、ターミナルを開く（`recipe-app` フォルダにいる）。
3. Rails と MySQL を起動する。
   ```powershell
   docker compose up -d
   ```
   MySQL の準備ができるのを待ってから Rails が起動するので、10〜30秒ほどかかる。次のように表示されて、入力できる状態（【…\recipe-app>】）に戻ったらOK。次へ進む：

   【Container recipe-app-db-1  Healthy】  
   【Container recipe-app-api-1  Started】

   もう動いていたときは、【Started】のかわりに【Running】と表示される。
4. 画面を起動する。
   ```powershell
   cd frontend
   npm run dev
   ```
   【Ready】と表示されたら起動できている。このターミナルは、画面を動かしているあいだ開いたままにする。
5. Firefox で http://localhost:3000 を開く。

## 動いているかの確かめ方

http://localhost:3000 を開く。

ブラウザに次の3行が表示されたらOK（3つともつながっている）：

【画面（Next.js）：OK】  
【裏側（Rails）：OK】  
【データベース（MySQL）：OK（版 8.4.13）】

## 止め方

1. 画面を動かしているターミナルで、`Ctrl` を押しながら `C` を押す（画面が止まる）。
2. 新しいターミナルを開き（`recipe-app` フォルダにいる）、Rails と MySQL を止める。
   ```powershell
   docker compose stop
   ```
   次のように表示されたらOK：

   【Container recipe-app-api-1  Stopped】  
   【Container recipe-app-db-1  Stopped】

   止めても、データは消えない。

## 困ったとき

| こんなとき | 見るところ・すること |
| --- | --- |
| `port is already allocated` と出る | その番号を、ほかのものが使っている。上の「番号の一覧」と、ほかに起動しているアプリを確かめる |
| 画面に「裏側（Rails）：つながりません」と出る | `docker compose ps` で、`recipe-app-api-1` が `running` になっているか確かめる。止まっていたら `docker compose up -d` |
| 画面に「データベース（MySQL）：つながりません」と出る | `docker compose ps` で、`recipe-app-db-1` が `running` になっているか確かめる |
| Rails のエラーの中身を見たい | `docker compose logs api`（記録帳＝ログが出る） |
| `docker` のコマンドが動かない | Docker Desktop が起動しているか確かめる |
| npm で「このシステムではスクリプトの実行が無効になっているため…」と出る | 「はじめての準備」の 6.（`Set-ExecutionPolicy`）をする |
