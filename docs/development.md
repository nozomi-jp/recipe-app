# 自分のパソコンでの手順（開発）

このアプリを自分のパソコンで動かすときの手順。アプリの紹介は [README](../README.md)、本番（AWS）の手順は [production.md](production.md) にある。

## はじめての準備（1回だけ）

いるもの：Docker Desktop、Node.js（26）。Ruby は Docker の中で動くので、パソコンに入れなくてよい。

> 灰色の四角の中は、ターミナルに入力するもの（1つの四角に、コマンドは1つだけ。四角ごとにコピーして、ターミナルに貼りつけて Enter。GitHub で見ると、四角の右上にコピーのボタンがある）。【】でかこんだ文字は、表示されたらOKという見本なので、入力しない。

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
7. 画面の道具を入れる。まず、次のコマンドを入力して Enter を押す（画面のフォルダに移る）。

   ```powershell
   cd frontend
   ```

   行の頭が【PS C:\…\recipe-app\frontend>】に変わったら、次のコマンドを入力して Enter を押す。

   ```powershell
   npm install
   ```

   1〜2分待って、行の頭の【PS C:\…\recipe-app\frontend>】が戻ってきたらOK。

## 起動のしかた（毎回）

> **読み方**：灰色の四角の中は、ターミナルに入力するもの（1つの四角に、コマンドは1つだけ。四角ごとにコピーして、ターミナルに貼りつけて Enter。GitHub で見ると、四角の右上にコピーのボタンがある）。【】でかこんだ文字は、表示されたらOKという見本なので、入力しない。

前に使ったターミナルが、画面の右下の一覧に残っていたら、先に全部閉じる（閉じ方は「止め方」の③）。ターミナルが多いと、どれで何を動かしているか分からなくなるため。

アプリを使うには、2つのものを起動する。

| 起動するもの | 使うターミナル |
| --- | --- |
| 裏側（Rails）とデータベース（MySQL） | ターミナル1つ目 |
| 画面（Next.js） | ターミナル2つ目（動かしているあいだ、ずっと使う） |

### ① Docker Desktop が起動しているか確かめる

Docker Desktop は、パソコンにサインインすると自動で起動する設定になっていることが多い。そのときは、3. だけ確かめればよい。

1. 起動していないときは、Windows のスタートボタンを押し、「Docker Desktop」と入力して、出てきた Docker Desktop を押す。
2. Docker Desktop の画面が開くまで待つ（1分くらいかかることがある）。
3. Docker Desktop の画面の左下に、次のように表示されたらOK。

   【Engine running】

   Docker Desktop の画面は、閉じずに小さくしておいてよい。

### ② 裏側とデータベースを起動する（ターミナル1つ目）

1. Cursor で `recipe-app` フォルダを開く（もう開いていれば、とばす）。
2. Cursor の上のメニューから「ターミナル」→「新しいターミナル」を押す。画面の下にターミナルが開く。
3. ターミナルの行の頭が、次のようになっていることを確かめる。

   【PS C:\…\recipe-app>】

4. 次のコマンドを入力して、Enter を押す。

   ```powershell
   docker compose up -d
   ```

5. 10〜30秒ほど待つ（データベースの準備ができるのを待ってから、裏側が起動するため）。次のように表示されて、行の頭の【PS C:\…\recipe-app>】が戻ってきたらOK。

   【Container recipe-app-db-1  Healthy】  
   【Container recipe-app-api-1  Started】

   もう起動していたときは、【Started】のかわりに【Running】と表示される。それでもOK。

### ③ 画面を起動する（ターミナル2つ目）

画面は、起動しているあいだずっとターミナルを使うので、ターミナルをもう1つ開く。

1. Cursor の上のメニューから、もう一度「ターミナル」→「新しいターミナル」を押す。ターミナルの右側の一覧に、【powershell】が2つ並ぶ。
2. 次のコマンドを入力して、Enter を押す（画面のフォルダに移る）。

   ```powershell
   cd frontend
   ```

3. 行の頭が、次のように変わったらOK。

   【PS C:\…\recipe-app\frontend>】

4. 次のコマンドを入力して、Enter を押す。

   ```powershell
   npm run dev
   ```

5. 数秒待って、次のように表示されたらOK。

   【- Local:         http://localhost:3000】  
   【✓ Ready in ○○ms】

6. このターミナルは、**閉じない**。閉じると画面が止まる。右側の一覧の名前が【powershell】から【node】に変わる。
7. Cursor が、Cursor の中に画面のプレビューを自動で開くことがある。それは閉じてよい（確かめるのは、次の④の Firefox でする）。

### ④ Firefox で確かめる

1. Firefox を開く。
2. いちばん上のアドレス欄（住所を入れるところ）を押して、次のように入力し、Enter を押す。

   ```text
   localhost:3000
   ```

3. 【レシピ帳】の見出しの下に、次の4つのリストが色つきで横に並んだらOK。

   【主食】【主菜】【副菜】【汁物】

4. 赤い字で【リストを読みこめませんでした】と表示されたときは、3つがつながっているかを確かめる。アドレス欄に次のように入力して、Enter を押す。

   ```text
   localhost:3000/status
   ```

   次の3行が表示されたら、3つともつながっている。「つながりません」と出たものがあれば、下の「困ったとき」を見る。

   【画面（Next.js）：OK】  
   【裏側（Rails）：OK】  
   【データベース（MySQL）：OK（版 8.4.13）】

## 止め方

> 使い終わったら、起動したときと逆の順番で止める。止めても、データは消えない。

### ① 画面を止める（ターミナル2つ目）

1. ターミナルの右側の一覧から、【node】を押す。
2. ターミナルの中を1回押してから、`Ctrl` を押しながら `C` を押す。
3. 次のように聞かれたら、`Y` を入力して Enter を押す。

   【バッチ ジョブを終了しますか (Y/N)?】

   聞かれないこともある。そのときは、そのまま次へ。
4. 一覧の名前が【node】から【powershell】に戻ったらOK。

### ② 裏側とデータベースを止める（ターミナル1つ目）

1. ターミナルの右側の一覧から、もう1つの【powershell】を押す。
2. 次のコマンドを入力して、Enter を押す。

   ```powershell
   docker compose stop
   ```

3. 次のように表示されたらOK。

   【Container recipe-app-api-1  Stopped】  
   【Container recipe-app-db-1  Stopped】

### ③ ターミナルを全部閉じる

ターミナルは、閉じないかぎり、画面の右下の一覧にたまっていく。使い終わったら、全部閉じる。

1. ターミナルの右側の一覧で、名前（【powershell】など）の上にマウスを乗せる。
2. 右に出る、ごみ箱のマークを押す。そのターミナルが閉じる。
3. 一覧の全部のターミナルで、1. と 2. をくり返す。一覧が空になり、ターミナルの場所が消えたらOK。

【node】のターミナルが残っていたら、まだ画面が動いている。先に「① 画面を止める」をする。

## 自動テストの動かし方

> 読み方は「起動のしかた」と同じ。コードを変えたら、PR を出す前に両方を動かして、すべて合格することを確かめる（NFR-20）。

### 画面（Next.js）の自動テスト

分量の計算・検索・カードの移動などを確かめる。`frontend` フォルダのターミナルで、次のコマンドを入力して Enter を押す。

```powershell
npm test
```

次のように、`failed` が出ずに `passed` だけが表示されたらOK（数は、テストを足すと増える）。

【Tests  36 passed (36)】

### 裏側（Rails）の自動テスト

リスト・レシピの API（追加・変更・削除・移動）と、まちがった値を送ったときにデータベースに入らないことを確かめる。テストは `backend/test/` にある。

1. 「起動のしかた」の②で、裏側とデータベースを起動しておく。
2. `recipe-app` フォルダのターミナルで、次のコマンドを入力して Enter を押す。

   ```powershell
   docker compose exec api bin/rails test
   ```

3. 次のように、`0 failures, 0 errors` と表示されたらOK（数は、テストを足すと増える）。

   【32 runs, 181 assertions, 0 failures, 0 errors, 0 skips】

- テストは、開発用のデータベースとは別の、テスト用のデータベース（`recipe_app_test`）を使う。テストのたびに中身を元に戻すので、開発用のデータは変わらない。
- テスト用のデータベースに、テストで作ったのではないデータが残っていると、テストが失敗することがある。そのときは、次のコマンドでテスト用のデータベースを作り直してから、もう一度動かす。

  ```powershell
  docker compose exec api bin/rails db:test:prepare
  ```

## 困ったとき

| こんなとき | 見るところ・すること |
| --- | --- |
| `port is already allocated` と出る | その番号を、ほかのものが使っている。README の「[番号（ポート）の一覧](../README.md#番号ポートの一覧)」と、ほかに起動しているアプリを確かめる |
| /status に「裏側（Rails）：つながりません」と出る | `docker compose ps` で、`recipe-app-api-1` が `running` になっているか確かめる。止まっていたら `docker compose up -d` |
| /status に「データベース（MySQL）：つながりません」と出る | `docker compose ps` で、`recipe-app-db-1` が `running` になっているか確かめる |
| Rails のエラーの中身を見たい | `docker compose logs api`（記録帳＝ログが出る） |
| `docker` のコマンドが動かない | Docker Desktop が起動しているか確かめる |
| npm で「このシステムではスクリプトの実行が無効になっているため…」と出る | 「はじめての準備」の 6.（`Set-ExecutionPolicy`）をする |
