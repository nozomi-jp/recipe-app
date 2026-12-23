# レシピ管理アプリ（recipe-app）

料理のレシピを登録・管理する Web アプリ。初級編の最終課題として作る。

- 何を作るか・決まりごと：[要件定義書](docs/requirements/README.md)
- 見た目の見本（プロトタイプ）：`prototype/index.html` を Firefox で開く
- 開発のルール（イシュー → ブランチ → PR）：[CLAUDE.md](CLAUDE.md)
- 本番（AWS）の起動・停止・反映のしかた：このREADMEの[本番（AWS）](#本番aws)

## このアプリについて

| 項目 | 内容 |
| --- | --- |
| 何をするアプリか | 料理のレシピを、カードにして管理する。横に並ぶ列（リスト）＝「主食」「主菜」「副菜」「汁物」など。カード1枚＝レシピ1つ |
| だれが使うか | 自分ひとり。パソコンの Firefox で使う。ログインや共有はしない |
| どこで動いているか | AWS（EC2 と RDS）。自分の家のネットからだけ開ける |
| 便利なところ | 人数を変えると、材料の分量を計算して表示する |
| 作らなかったもの | ログイン、複数人での利用、スマートフォン表示、だれでも開ける公開、ファイルへの書き出し・読み込み、自動の並び替え（調理時間の順など） |
| 自動の並び替えを作らなかった理由 | レシピは「よく作る順」「今週作りたい順」のように、人によって並べたい順番がちがう。決まった基準で並べるより、カードをドラッグして自由に並べられるほうが使いやすいので、その形にした（F-08）。並べた順番はデータベースに保存され、Ctrl＋Z で戻せる（F-16）。調理時間の順の並び替えは、要件定義書の「[13. 今後の拡張案](docs/requirements/README.md#13-今後の拡張案)」に入れてある |
| 状態 | 完成（2026-12-22）。受入テスト 44件すべて合格 |

### 画面

動いている様子（35秒・音なし）：カードの移動、リストの並び替え、Ctrl＋Z で戻す、検索、人数を変えると分量が変わるところ。

https://github.com/user-attachments/assets/fd2fc149-b6b6-49c1-a016-7d2249d2d3c5

ボード：リストを横に並べ、カード1枚にレシピ1つ。ラベル（和風・洋風・中華）、目印の絵文字、調理時間、何人分が出る。

![ボードの画面。主食・主菜・副菜・汁物の4つのリストに、レシピのカードが並んでいる](docs/images/board.png)

見る画面：人数を4人分から2人分に変えると、材料の分量を計算して、色つきで表示する（「少々」はそのまま）。

![肉じゃがの見る画面。2人分にして、じゃがいもが「1と1/2個」と表示されている](docs/images/view.png)

## できること（機能）

くわしくは、要件定義書の「[5. 機能要件](docs/requirements/README.md#5-機能要件)」と「[6. レシピの項目](docs/requirements/README.md#6-レシピの項目)」にある（番号は要件定義書と同じ）。

### リスト

- リストを横に並べ、それぞれの色で表示する。初めて開いたときは「主食（黄）」「主菜（赤）」「副菜（緑）」「汁物（水色）」の4つがある（F-01）
- リストを追加できる。名前と、7色から色を選ぶ（F-02）
- リストの名前と色を変えられる（F-03）
- リストを削除できる。中にレシピがあるときは、件数を出して確かめてから、中のレシピもいっしょに消す（F-04）
- リストの名前の左のつまみ（⠿）をドラッグして、リストの順番を入れ替えられる。例：主菜を右端に移す（F-17）

### レシピ

- レシピを追加できる。新しいレシピは、リストのいちばん下に入る（F-05）
- カードを押すと、すべての項目を見る画面が開く。「編集する」から直せる（F-06）
- レシピを削除できる。消す前に確かめる（F-07）
- カードをドラッグして、別のリストに移したり、順番を入れ替えたりできる（F-08）
- 「和風」「洋風」「中華」のラベルを、カードに色つきでつけられる（F-09）
- 参考にしたページの URL を1つ入れられる。押すと新しいタブで開く（F-12）
- 目印の絵文字を1つ選べる。カードと見る画面で、料理名の左に出る（F-13）

レシピの項目：料理名（必須）・ジャンル・何人分・調理時間・材料（食材・分量・単位、50行まで）・作り方・メモ・参考リンク・目印の絵文字。

### 探す

- 料理名か食材の名前で検索できる。ひらがなとカタカナ（じゃがいも／ジャガイモ）、全角と半角は、同じとみなす（F-10）
- 「和風」「洋風」「中華」で絞り込める。検索といっしょに使える（F-11）

### 便利な機能

- 見る画面で人数を変えると、材料の分量を計算して表示する。例：4人分の「じゃがいも 3個」を2人分にすると「1と1/2個」。「少々」などはそのまま（F-15）
- 分量に全角の数字や「／」を入れると、自動で半角に直す（6.1）
- Ctrl＋Z で、カードの移動・並べ替えと、リストの名前・色の変更・並び替えを、1つ前に戻せる（10回まで）（F-16）
- 追加・変更・削除・移動をしたら、すぐデータベースに保存する。開き直しても、ほかのブラウザで開いても残っている（F-14）

## 非機能要件（守っていること）

機能（何ができるか）以外で、守っていることの要点。くわしくは、要件定義書の「[8. 非機能要件](docs/requirements/README.md#8-非機能要件)」にある。

| 種類 | 守っていること | 番号 |
| --- | --- | --- |
| 速さ・容量 | レシピ 300 件の状態でも、開いてから 2秒以内に表示し、追加・移動などがすぐ反映される（試した結果：0.6〜0.75秒） | NFR-01〜03 |
| 動作環境 | パソコンの Firefox（最新版）で動く。ライブラリをインターネット（CDN）から読み込まない | NFR-04・05 |
| 安全 | 入力した文字は HTML として読ませない（XSS 対策）。SQL に入力をそのままつなげない（SQL インジェクション対策）。入力のチェックは画面と裏側の両方で行う。参考リンクは `http://` か `https://` だけ | NFR-06〜09 |
| 安全（AWS） | EC2 は家の IP アドレスからだけ入れる。RDS は EC2 からだけ使える。パスワードなどの秘密の値は Git に入れない。HTTPS は使わない（家のネットからだけ開け、ログインもないため） | NFR-10・11・28 |
| 使いやすさ・まちがい防止 | 説明書を読まなくても使える。消す前に確かめる。保存に失敗したらメッセージを出し、入力中の内容を消さない | NFR-12〜15 |
| データを守る | データベースの決まりで、まちがったデータを入れない。並び順はまとめて1回で保存する（トランザクション）。RDS の自動バックアップを毎日とる | NFR-16〜18 |
| 作りやすさ | 分量の計算と API を自動テストで確かめる。作業はイシュー → ブランチ → PR で行う。ライブラリの版を固定する | NFR-19〜22 |
| 料金・運用 | AWS の料金が 1か月 500 円をこえそうなら、メールで知らせる。作業しないときは EC2 と RDS を止める。EC2 を再起動しても自動でアプリが動き出す。起動・停止・入れかえ・困ったときの手順を、この README に書いている | NFR-23〜27 |

## 使っている技術

くわしくは、要件定義書の「[10. 技術](docs/requirements/README.md#10-技術)」にある。

| 役割 | 技術 | 版 |
| --- | --- | --- |
| 画面（フロントエンド） | Next.js ＋ React ＋ TypeScript | Next.js 16.4.6、React 19.3.1、TypeScript 6.0.3 |
| ドラッグ&ドロップ | @hello-pangea/dnd | 18.0.1 |
| 裏側（バックエンド、API） | Ruby on Rails | Ruby 4.0.10、Rails 8.1.4.1 |
| データベース | MySQL | 8.4.13 |
| 開発中の動かし方 | Docker（Rails と MySQL）、Node.js（Next.js） | Node.js 26.13.1 |
| 本番 | AWS の EC2（画面と裏側を Docker で動かす）と RDS（MySQL） | リージョンはシドニー |
| 自動テスト | Vitest（画面）、Minitest（裏側。Rails に入っている） | Vitest 5.1.2 |

## テストの結果

| テスト | 結果 |
| --- | --- |
| 受入テスト（要件定義書の「[9. 受入テスト](docs/requirements/README.md#9-受入テスト)」、AT-01〜AT-44） | 本番（AWS）で試し、**44件すべて合格**（必須 29件・任意 15件）。結果の表：[docs/acceptance-test.md](docs/acceptance-test.md) |
| 画面の自動テスト（分量の計算・検索・カードの移動など） | 42件すべて合格 |
| 裏側の自動テスト（リスト・レシピの API、まちがったデータを入れないこと） | 38件すべて合格 |

自動テストの動かし方は、下の「[自動テストの動かし方](#自動テストの動かし方)」にある。

## しくみ

```
[画面] Next.js  ⇄  [裏側] Rails  ⇄  [データ] MySQL
 自分のパソコン       Docker の中        Docker の中
```

くわしい図は、要件定義書の「10. 技術」の「しくみの図」にある。本番（AWS）のしくみは、下の「[本番（AWS）](#本番aws)」の章にある。

## フォルダの中身

| フォルダ・ファイル | 中身 |
| --- | --- |
| `frontend/` | 画面（Next.js ＋ TypeScript） |
| `backend/` | 裏側（Ruby on Rails） |
| `db/init/` | MySQL を最初に作るときの準備 |
| `compose.yaml` | Docker で Rails と MySQL を動かす設定 |
| `.env.example` | パスワードなどの見本（本物は `.env` に書く。`.env` は Git に入れない） |
| `compose.prod.yaml` | 本番（EC2）でフロントエンドとバックエンドを動かす設定。データベースはRDSを使う |
| `backend/Dockerfile`・`frontend/Dockerfile` | 本番用のイメージ（コンテナのひな形）の作り方。開発用は`backend/Dockerfile.dev` |
| `.env.production.example` | 本番の秘密の値の見本（本物はEC2の中の`.env.production`に書く。Gitに入れない） |
| `docs/requirements/` | 要件定義書 |
| `docs/acceptance-test.md` | 受入テストの結果 |
| `docs/images/` | この README に入れた画面の画像 |
| `backend/test/` | 裏側（Rails）の自動テスト |
| `prototype/` | 見た目の見本（HTML・CSS・JavaScript だけ） |

## 番号（ポート）の一覧

| 番号 | 動いているもの | 開く住所 |
| --- | --- | --- |
| 3000 | 画面（Next.js） | http://localhost:3000 |
| 3001 | 裏側（Rails）。Docker の中では 3000 番 | http://localhost:3001/up |
| 3306 | データベース（MySQL） | （ブラウザでは開かない） |

- 番号は `compose.yaml` と `frontend/next.config.ts` に書いてある。変えるときは、両方とこの表をいっしょに直す。
- どれも自分のパソコンからだけ開ける（`127.0.0.1`）。
- 本番（EC2）では、80番でフロントエンドを開く（`http://<EC2のパブリックIPv4アドレス>/`）。番号は`compose.prod.yaml`に書いてある。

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
| `port is already allocated` と出る | その番号を、ほかのものが使っている。上の「番号の一覧」と、ほかに起動しているアプリを確かめる |
| /status に「裏側（Rails）：つながりません」と出る | `docker compose ps` で、`recipe-app-api-1` が `running` になっているか確かめる。止まっていたら `docker compose up -d` |
| /status に「データベース（MySQL）：つながりません」と出る | `docker compose ps` で、`recipe-app-db-1` が `running` になっているか確かめる |
| Rails のエラーの中身を見たい | `docker compose logs api`（記録帳＝ログが出る） |
| `docker` のコマンドが動かない | Docker Desktop が起動しているか確かめる |
| npm で「このシステムではスクリプトの実行が無効になっているため…」と出る | 「はじめての準備」の 6.（`Set-ExecutionPolicy`）をする |

## 本番（AWS）

作ったアプリを、AWSのEC2（AWSで借りているサーバー）とRDS（AWSのデータベースのサービス）に置いて動かす。家のネットからだけ開ける（要件定義書のP-05）。

> **読み方**：上の「起動のしかた」と同じ。灰色の四角の中は入力するもの（1つの四角に、コマンドは1つだけ）。【】でかこんだ文字は、表示されたらOKという見本なので、入力しない。`<`と`>`でかこんだところは、自分の値に置きかえる（`<`と`>`も消す）。

### 本番のしくみ

```
家の Firefox ──80番──▶ EC2 recipe-app-web ──3306番──▶ RDS recipe-app-db
                       ├ web コンテナ（Next.js）
                       └ api コンテナ（Rails）
```

- EC2の中では、`compose.prod.yaml`で2つのコンテナ（アプリ1つ分を動かしている、小さな実行環境）を動かす。
  - `web`：フロントエンド（画面、Next.js）。ブラウザからの80番を受けて、`/api/...`は`api`に転送する。
  - `api`：バックエンド（裏側、Rails）。外からは直接入れない。起動するたびに、データベースの表を最新の形にし（`db:prepare`）、リストが1つもないときだけ最初の4つのリストを入れる（`db:seed`）。
- 2つとも`restart: unless-stopped`なので、EC2を起動・再起動すると自動で動き出す（NFR-25）。
- 秘密の値（RDSのエンドポイント・パスワードなど）は、EC2の中の`~/recipe-app/.env.production`にだけ書く。Gitには入れない（NFR-11）。見本は`.env.production.example`。

| 名前 | 何か |
| --- | --- |
| `recipe-app-web` | EC2のインスタンス（サーバー1台）。Amazon Linux 2023、t3.micro（メモリ1GiB） |
| `recipe-app-db` | RDSのDBインスタンス（データベースのサーバー1台）。MySQL 8.4.13 |
| `recipe-app-web-sg` | EC2のセキュリティグループ（どこからの通信を通すかを決めるAWSの設定）。SSH（22番）とHTTP（80番）を、家のIPアドレスからだけ通す |
| `recipe-app-db-sg` | RDSのセキュリティグループ。MySQL（3306番）を、`recipe-app-web-sg`からだけ通す |
| `recipe-app-key.pem` | EC2にSSH（ほかのコンピューターに入って操作するしくみ）で入るための鍵のファイル。自分のパソコンの`C:\Users\<ユーザー名>\.ssh\`に置く。Gitに入れない、人に送らない |

### 作業の始めに起動する（毎回）

料金をおさえるため、作業しないときはEC2とRDSを止めておく（NFR-23）。作業を始めるときに、RDS → EC2の順に起動する。RDSは起動に数分かかるので、先に起動する。

**① RDSを起動する**

1. Firefoxで次のURLを開く。

   ```text
   https://ap-southeast-2.console.aws.amazon.com/rds/home?region=ap-southeast-2#databases:
   ```

   ダッシュボード（RDS全体のまとめの画面）が開いたら、左のメニューの「データベース」を押す。
2. `recipe-app-db`の左の丸を選ぶ。
3. 右上の「アクション」→「開始」を押す。
4. 「ステータス」が【起動中】になる。【利用可能】になるのを待たずに、次へ進んでよい。

**② EC2を起動する**

1. Firefoxで次のURLを開く。

   ```text
   https://ap-southeast-2.console.aws.amazon.com/ec2/home?region=ap-southeast-2#Instances:
   ```

2. `recipe-app-web`の左のチェックボックスを選ぶ。
3. 上の「インスタンスの状態」→「インスタンスを開始」を押す。
4. 「インスタンスの状態」が【実行中】になったら、`recipe-app-web`を押す。
5. 「パブリック IPv4 アドレス」（インターネットからEC2を見分ける番号）を、横の四角が2つ重なった印でコピーしてメモする。**EC2を起動するたびに変わる**ので、毎回ここで確かめる。

**③ Firefoxで開く**

1. RDSの「ステータス」が【利用可能】になるまで待つ（ブラウザの再読み込みはF5キー）。
2. Firefoxのアドレス欄に、次のように入力してEnterを押す。`<パブリックIPv4アドレス>`は②でメモしたものに置きかえる。

   ```text
   http://<パブリックIPv4アドレス>/
   ```

   `https://`ではなく`http://`で開く（HTTPSは使っていない）。
3. 【主食】【主菜】【副菜】【汁物】のリストと、保存したレシピが出たらOK。

開けないときは、1〜2分待ってから再読み込みする。RDSが【利用可能】になるまでは、`api`コンテナが起動に失敗してやり直しをくり返すため、少し時間がかかる。それでも開けないときは、下の「本番で困ったとき」を見る。

### 作業の終わりに止める（毎回）

起動したときと逆に、EC2 → RDSの順に止める。止めても、データは消えない。

**① EC2を止める**

1. 「作業の始めに起動する」の②の1.のURLを開く。
2. `recipe-app-web`の左のチェックボックスを選ぶ。
3. 上の「インスタンスの状態」→「インスタンスを停止」→「停止」を押す。
4. 「インスタンスの状態」が【停止中】→【停止済み】になったらOK。

**② RDSを止める**

1. 「作業の始めに起動する」の①の1.のURLを開く。
2. `recipe-app-db`の左の丸を選ぶ。
3. 右上の「アクション」→「一時的に停止」を押す。
4. 確認の画面で、「スナップショットを作成」はチェックを入れずに、「今すぐ停止」を押す。
5. 「ステータス」が【停止中】→【一時的に停止済み】になったらOK。【停止中】のまま画面を閉じてもよい。

> **止めたRDSは、7日たつと自動で起動する**（AWSの決まり）。7日以上作業しないときは、7日ごとに②をくり返す。自動で起動したまま気づかないと、料金がかかり続ける。

### EC2に入る（SSH）

EC2の中でコマンドを動かすときは、自分のパソコンのターミナルから、SSHでEC2に入る。

1. Windowsのスタートボタンを右クリックして、「ターミナル」を押す。
2. 次のコマンドを入力して、Enterを押す。`<パブリックIPv4アドレス>`は、「作業の始めに起動する」の②でメモしたものに置きかえる。

   ```powershell
   ssh -i "$HOME\.ssh\recipe-app-key.pem" ec2-user@<パブリックIPv4アドレス>
   ```

3. 次のように聞かれたら、`yes`と入力してEnterを押す。EC2のパブリックIPアドレスが変わるたびに聞かれる。

   【Are you sure you want to continue connecting (yes/no/[fingerprint])?】

4. 行の頭が次のようになったら、EC2の中に入っている。

   【[ec2-user@ip-…  ~]$】

5. アプリのフォルダに移る。

   ```bash
   cd ~/recipe-app
   ```

   行の頭の最後が【recipe-app]$】に変わったらOK。

- 行の頭が【PS C:\…>】なら自分のパソコン、【[ec2-user@…]$】ならEC2の中。コマンドを入力する前に、どちらにいるかを確かめる。
- EC2から出るときは`exit`と入力する。しばらく何もしないと、つながりが自動で切れることがある（【Connection reset】）。そのときは2.からやり直す。
- 【Connection timed out】と出て入れないときは、家のIPアドレスが変わったかもしれない。下の「家のIPアドレスが変わって開けなくなったとき」を見る。

### 新しいコードを本番に反映する

PRをmainにマージしたあと、その変更を本番に反映するときの手順。EC2に入り、`recipe-app`フォルダにいる状態から始める（「EC2に入る（SSH）」の5.まで）。

1. mainの変更を取りこむ。
   1. 今いるブランチを確かめる。

      ```bash
      git status
      ```

      1行目が【On branch main】で、【nothing to commit, working tree clean】と出たらOK。1行目が【On branch main】でないときは、mainに切りかえる。【nothing to commit】と出ないとき（EC2の中でファイルを書きかえてしまったとき）は、先に進まず、何が変わっているかを調べる。

      ```bash
      git switch main
      ```

      作業用のブランチのままだと、`git pull`をしても新しいコードが取りこまれず、古いアプリが組み立てられてしまう。
   2. 取りこむ。

      ```bash
      git pull
      ```

   3. 取りこめたかを確かめる。

      ```bash
      git log --oneline -1
      ```

      マージしたPRの題名と番号（例：【(#80)】）が出たらOK。

2. バックエンドのイメージ（コンテナのひな形）を組み立てる（数分かかる）。

   ```bash
   docker compose -f compose.prod.yaml build api
   ```

   【Image recipe-app-prod-api Built】と出たらOK。
3. フロントエンドのイメージを組み立てる（数分〜20分かかる）。EC2はメモリが小さいので、2.と3.は同時にせず、1つずつする。

   ```bash
   docker compose -f compose.prod.yaml build web
   ```

   【Image recipe-app-prod-web Built】と出たらOK。
4. 新しいイメージでコンテナを作り直して起動する。

   ```bash
   docker compose -f compose.prod.yaml up -d
   ```

5. 1分くらい待ってから、コンテナの様子を見る。

   ```bash
   docker compose -f compose.prod.yaml ps
   ```

   `api`と`web`の両方の「STATUS」が【Up …】（動き続けている時間）になっていたらOK。【Restarting】のときは、下の「本番で困ったとき」を見る。
6. Firefoxで開き直して、変更が反映されたことを確かめる。

### 家のIPアドレスが変わって開けなくなったとき（NFR-24）

家のネットのIPアドレスは、ルーターの再起動・停電・ネットの会社の都合などで変わることがある。変わると、セキュリティグループが新しいIPアドレスを通さないので、Firefoxで開けなくなる・SSHで【Connection timed out】と出る。そのときは、セキュリティグループに新しいIPアドレスを登録し直す。

1. Firefoxで次のURLを開く。

   ```text
   https://ap-southeast-2.console.aws.amazon.com/ec2/home?region=ap-southeast-2#SecurityGroups:
   ```

2. 一覧から`recipe-app-web-sg`を押す。
3. 下の「インバウンドルール」（外から入ってくる通信の決まり）タブを押し、「インバウンドルールを編集」を押す。
4. 「SSH」（22番）の行の「ソース」（通信を通す相手）を【マイ IP】に選び直す。今の家のIPアドレスが自動で入る。
5. 「HTTP」（80番）の行も、同じように【マイ IP】に選び直す。
6. 「ルールを保存」を押す。
7. Firefoxで開き直す・SSHで入り直して、つながったらOK。

`recipe-app-db-sg`（RDSのセキュリティグループ）は、EC2からの通信だけを通す設定なので、家のIPアドレスが変わっても直さなくてよい。

### 本番で困ったとき

| こんなとき | 見るところ・すること |
| --- | --- |
| Firefoxで開けない | `https://`ではなく`http://`で開いているか。EC2のパブリックIPアドレスは今日のものか（起動するたびに変わる）。RDSは【利用可能】か。それでもだめなら、家のIPアドレスが変わったかもしれない（上の手順） |
| `ps`で`api`が【Restarting】になる | ログ（プログラムが動いた様子やエラーを書き出したもの）を見る：`docker compose -f compose.prod.yaml logs api \| grep -v "/app/vendor" \| tail -15`。【bin/rails aborted!】の次の行がエラーの理由 |
| ログに【Access denied for user 'recipe_app'】と出る | RDSのアプリ用ユーザーのパスワードと、`.env.production`のパスワードが合っていない。「本番の準備（1回だけ）」の④をやり直す（パスワードを作り直して2か所に入れる） |
| ログに【Can't connect to MySQL server】と出る | RDSが【利用可能】になっているか確かめる。起動したばかりなら、数分待つ |
| 【compose build requires buildx 0.17.0 or later】と出る | buildxが入っていない・古い。「本番の準備（1回だけ）」の②をする |
| `ps`で、`STATUS`に【Restarting (126)】と出る | 動かすファイルに実行権限（そのファイルをプログラムとして動かしてよいという許可）がない。Windowsで作ったファイルで起きやすい。Gitの記録に実行権限をつける（`git update-index --chmod=+x <ファイル>`）PRを出す |
| 本当に再起動したかを確かめたい | `docker compose -f compose.prod.yaml ps`の「CREATED」（コンテナを作ってからの時間）と「STATUS」（今回動き出してからの時間）を比べる。STATUSだけが短ければ、再起動のあとに自動で動き出している |

### 本番の準備（1回だけ・2026-12-22に済み）

EC2とRDSを作り直したときなど、最初から準備し直すときの手順。EC2とRDSの設定は、要件定義書の10章「AWSの使い方」にある。①〜⑤は、EC2に入った状態（「EC2に入る（SSH）」の4.まで）でする。

**① EC2にDocker・Git・Docker Composeを入れ、スワップを作る**

> **この①は、この形のままでは、まだ試していない。** 2026年12月15〜21日に行った作業を、記録（入れた版と場所）をもとに書き直したもの。作り直すときは、1つずつ結果を確かめながら進め、ちがっていたら直す。②〜⑤は、2026年12月22日に実際に行った手順（④の7.のコマンドは、開発用の MySQL で、1回目と2回目の両方で正しく動くことを確かめた）。

1. DockerとGitを入れる。

   ```bash
   sudo dnf install -y docker git
   ```

2. Dockerを起動し、EC2を起動したときにも自動で起動するようにする。

   ```bash
   sudo systemctl enable --now docker
   ```

3. `ec2-user`が、`sudo`なしでDockerを使えるようにする。

   ```bash
   sudo usermod -aG docker ec2-user
   ```

   このあと`exit`でいったん出て、SSHで入り直す（入り直すと反映される）。
4. Docker Compose（複数のコンテナをまとめて動かす道具）を入れる場所を作り、そこに移る。

   ```bash
   sudo mkdir -p /usr/local/lib/docker/cli-plugins
   ```

   ```bash
   cd /tmp
   ```

5. Docker Composeと、ファイルが正しいかを確かめるための一覧をダウンロードする。

   ```bash
   curl -fLO https://github.com/docker/compose/releases/download/v5.8.1/docker-compose-linux-x86_64
   ```

   ```bash
   curl -fLO https://github.com/docker/compose/releases/download/v5.8.1/checksums.txt
   ```

6. ダウンロードしたファイルが、壊れていない・すり替えられていないことを確かめる。

   ```bash
   sha256sum -c checksums.txt --ignore-missing
   ```

   【docker-compose-linux-x86_64: OK】と出たらOK。【FAILED】と出たら、先に進まない。
7. 入れる。

   ```bash
   sudo install -m 755 docker-compose-linux-x86_64 /usr/local/lib/docker/cli-plugins/docker-compose
   ```

8. スワップ（メモリが足りないときに、ディスクを代わりに使うしくみ）を2GiB作る。t3.microはメモリが1GiBしかなく、イメージを組み立てるときに足りなくなるため。次の5つを1つずつ入力する。

   ```bash
   sudo dd if=/dev/zero of=/swapfile bs=1M count=2048
   ```

   ```bash
   sudo chmod 600 /swapfile
   ```

   ```bash
   sudo mkswap /swapfile
   ```

   ```bash
   sudo swapon /swapfile
   ```

   ```bash
   echo '/swapfile swap swap defaults 0 0' | sudo tee -a /etc/fstab
   ```

   最後の1行は、EC2を再起動してもスワップを使うようにする設定。

**② buildxを入れる**

buildx（Dockerでイメージを組み立てる道具）。Docker Composeでイメージを組み立てるには、0.17.0以上が必要。

1. 一時置き場に移り、buildxと、確かめるための一覧をダウンロードする。

   ```bash
   cd /tmp
   ```

   ```bash
   curl -fLO https://github.com/docker/buildx/releases/download/v0.39.1/buildx-v0.39.1.linux-amd64
   ```

   ```bash
   curl -fLO https://github.com/docker/buildx/releases/download/v0.39.1/checksums.txt
   ```

2. 確かめる。【buildx-v0.39.1.linux-amd64: OK】と出たらOK。

   ```bash
   sha256sum -c checksums.txt --ignore-missing
   ```

3. 入れて、入ったかを確かめる。【github.com/docker/buildx v0.39.1】と出たらOK。

   ```bash
   sudo install -m 755 buildx-v0.39.1.linux-amd64 /usr/local/lib/docker/cli-plugins/docker-buildx
   ```

   ```bash
   docker buildx version
   ```

**③ コードをEC2に持ってくる**

```bash
cd ~
```

```bash
git clone https://github.com/nozomi-jp/recipe-app.git
```

```bash
cd ~/recipe-app
```

**④ RDSにアプリ専用のユーザーを作り、`.env.production`を作る**

アプリ（Rails）には、何でもできる管理者の`admin`ではなく、`recipe_app_production`だけを使えるユーザー`recipe_app`を使わせる。問題が起きても、影響の範囲を小さくするため。

`recipe_app`のパスワードは、人が打たずにEC2に作らせて、RDSと`.env.production`の2か所に同じものを入れる（打ち間違えると、アプリがRDSに入れなくなるため）。このパスワードは覚えなくてよい。忘れても、この④をやり直せば作り直せる。

1. RDSのエンドポイント（アプリがRDSにつなぐときに使う、名前の形のアドレス）を調べる。「作業の始めに起動する」の①の1.のURLを開き、`recipe-app-db`を押す。「接続とセキュリティ」タブの「エンドポイント」を、横の印でコピーする（ポートの`3306`とは別のもの）。
2. 見本をコピーして`.env.production`を作る（もうあれば、とばす）。

   ```bash
   cp .env.production.example .env.production
   ```

3. RDSのエンドポイントを書きこむ。`<エンドポイント>`は1.でコピーしたものに置きかえる。

   ```bash
   sed -i "s/^DB_HOST=.*/DB_HOST=<エンドポイント>/" .env.production
   ```

4. `SECRET_KEY_BASE`（Railsが暗号化などに使う秘密の値）を作って書きこむ。

   ```bash
   sed -i "s/^SECRET_KEY_BASE=.*/SECRET_KEY_BASE=$(openssl rand -hex 64)/" .env.production
   ```

5. `recipe_app`のパスワードを作る（画面には何も出ない）。

   ```bash
   P=$(openssl rand -hex 16)
   ```

6. そのパスワードを`.env.production`に書きこむ。

   ```bash
   sed -i "s/^MYSQL_PASSWORD=.*/MYSQL_PASSWORD=$P/" .env.production
   ```

7. RDSに`admin`で入り、`recipe_app`を作る（もうあれば、パスワードだけ変える）。`<エンドポイント>`は1.でコピーしたものに置きかえる。初めてのときは、MySQLのイメージのダウンロードに1〜2分かかる。

   ```bash
   docker run -it --rm mysql:8.4.13 mysql -h <エンドポイント> -u admin -p -e "CREATE USER IF NOT EXISTS 'recipe_app'@'%'; ALTER USER 'recipe_app'@'%' IDENTIFIED BY '$P'; GRANT ALL PRIVILEGES ON recipe_app_production.* TO 'recipe_app'@'%';"
   ```

   【Enter password:】と出たら、`admin`のパスワード（RDSを作ったときに自分で決めたもの）を入力してEnterを押す。入力しても画面には何も出ない。エラーが出ずに行の頭に戻ったらOK。【Access denied for user 'admin'】と出たら、`admin`のパスワードの打ち間違い。上の矢印キーでこのコマンドを呼び出して、やり直す。
8. 作ったパスワードを、ターミナルから消す。

   ```bash
   unset P
   ```

9. `.env.production`を、自分（`ec2-user`）だけが読めるようにする。

   ```bash
   chmod 600 .env.production
   ```

10. 中身を確かめる（パスワードと`SECRET_KEY_BASE`は隠して表示する）。

    ```bash
    sed -E '/=ここに/!s/^(MYSQL_PASSWORD|SECRET_KEY_BASE)=.+/\1=（書いてある）/' .env.production
    ```

    `DB_HOST=`の後ろにエンドポイントがあり、`MYSQL_PASSWORD`と`SECRET_KEY_BASE`が【（書いてある）】になっていたらOK。【ここに】で始まる文字が残っていたら、その行の書きこみをやり直す。

すでにアプリを動かしているときにこの④をやり直したら、最後に次のコマンドで`api`コンテナを作り直す（新しいパスワードを読みこませるため）。

```bash
docker compose -f compose.prod.yaml up -d --force-recreate api
```

**⑤ 組み立てて起動する**

「新しいコードを本番に反映する」の2.〜6.をする（1.の`git pull`はとばしてよい）。
