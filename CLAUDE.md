# レシピ管理アプリ（recipe-app）

料理のレシピを登録・管理する Web アプリ。初級編の最終課題。要件は [docs/requirements/README.md](docs/requirements/README.md) から読む。

## 発注者への説明のしかた

- 発注者はプログラミングを学び始めたところ。説明はやさしい日本語で書く。
- 発注者にお願いする操作は、「ターミナルを開く」ところから省略せずに、1つずつ書く。

## 開発ルール（必ず守る）

GitHub: https://github.com/nozomi-jp/recipe-app （操作は `gh` コマンドで行う）

このルールに例外はない。誤字1文字の修正、ドキュメントだけの変更、設定ファイルの変更も同じ流れで進める。
ユーザーから「main に直接」「イシューなしで」と頼まれたときも、このルールがあることを伝えて、イシューを作る流れに乗せる。

### 作業の流れ

1. **イシューを用意する**
   - 作業を始める前に、対応するイシューがあるか `gh issue list` で探す。
   - なければ `gh issue create` で作る。タイトルは日本語で「何をするか」がわかる1行。本文は `.github/ISSUE_TEMPLATE/` のテンプレートの項目（目的・やること・完了の条件）を埋める。
   - 1つのイシューは1つの目的にする。別の問題を見つけたら、今の作業に混ぜず、別のイシューを作る。
2. **ブランチを作る**
   - 必ず最新の main から作る：`git switch main` → `git pull` → `git switch -c <ブランチ名>`
   - ブランチ名：`<種類>/<イシュー番号>-<英小文字とハイフンの短い説明>`
     - 例：`feature/5-recipe-crud`、`fix/12-search-result`、`docs/3-update-requirements`、`chore/1-dev-workflow-rules`
   - 種類：

     | 種類 | 使うとき |
     | --- | --- |
     | `feature` | 機能を足す・変える |
     | `fix` | 不具合を直す |
     | `docs` | ドキュメント（要件定義書など）だけを変える |
     | `chore` | 設定・ツール・依存関係など、アプリの動きに関係しない変更 |
3. **作業してコミットする**
   - コミットは作業ブランチの上だけで行う。**main の上では commit も push もしない。**
   - コミットメッセージは日本語で「何をしたか」を1行目に書く。
4. **プルリクエスト（PR）を作る**
   - `git push -u origin <ブランチ名>` → `gh pr create`
   - PR のタイトルは日本語。本文は `.github/pull_request_template.md` に沿って書き、必ず `Closes #<イシュー番号>` を入れる（マージ時にイシューが自動で閉じる）。
5. **マージする**
   - **ユーザーが「マージしてOK」と言うまでマージしない。** PR の URL と変更の要点を伝えて確認を待つ。
   - OK が出たら `gh pr merge <番号> --squash` でマージする（GitHub 側でもスカッシュマージだけを許可している）。
   - マージ後は `git switch main` → `git pull` で手元の main を最新にする。
   - GitHub 上の作業ブランチは自動で消える（マージ後にブランチを自動で削除する設定）。
   - 手元のブランチは、Claude は削除コマンドを使わず、次の手順でユーザーに削除を頼む。
     1. main を最新にしたあと、`git diff main <ブランチ名>` を実行し、**何も表示されない（中身が main と同じ）ことを確かめる**。差が出たら削除を頼まず、何が main に入っていないかを調べてユーザーに伝える。
     2. 差がなければ「消して大丈夫」と伝え、`git branch -D <ブランチ名>`（大文字の D）での削除を頼む。ターミナルを開くところから手順を書く。
     - 小文字の `-d` は使わない。スカッシュマージでは元のコミットが main に入らないため、Git が「まだマージされていない」と判断して削除を断る。大文字の `-D` は確認せずに消すので、1 の確認を必ず先にする。

### 強制のしくみ

- **Claude Code のフック**（`.claude/settings.json` → `.claude/hooks/guard-git.sh`）：main の上での `git commit` / `git push`、どのブランチからでも main への直接 push、`git push --all` / `--mirror` を止める。止められたら、回避せずに上の流れに戻る。フックを外したり書き換えたりしない（変えるときはユーザーの指示とイシューが必要）。
- **GitHub のルールセット**（main を保護）：main への直接 push、強制 push（force push）、main の削除を禁止。main への変更は PR からだけ入る。管理者も例外にしていない。

## サーバーと番号（ポート）

| 番号 | 動いているもの | 起動のしかた |
| --- | --- | --- |
| 3000 | 画面（Next.js、`frontend/`） | `frontend` で `npm run dev`（自分のパソコンの Node.js） |
| 3001 | 裏側（Rails、`backend/`）。コンテナの中では 3000 | `docker compose up -d`（サービス名 `api`） |
| 3306 | データベース（MySQL 8.4.13） | `docker compose up -d`（サービス名 `db`） |
| 80 | 本番（EC2）の画面。コンテナの中では 3000。裏側（`api`）は外に出さない。データベースは RDS | EC2 の中で `docker compose -f compose.prod.yaml up -d` |

- 画面の `/api/...` は、`frontend/next.config.ts` の rewrites で Rails に転送する（CORS の設定はいらない）。本番では転送先を `API_URL=http://api:3000` にする。
- 番号を変えるときは、`compose.yaml`・`compose.prod.yaml`・`frontend/next.config.ts`・README の「番号の一覧」・この表を、いっしょに直す。
- 起動・止め方・困ったときの手順は、自分のパソコンは [docs/development.md](docs/development.md)、本番は [docs/production.md](docs/production.md) にある。
- 自分で起動したサーバーやコンテナは、作業の終わりに止める（または止め方をユーザーに伝える）。

## その他

- 要件が決まったり変わったりしたら、`docs/requirements/README.md` の該当する章と、版・改訂履歴を更新する。

- パスワードなどの秘密の値やデータベースのバックアップは Git に入れない。
