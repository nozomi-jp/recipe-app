# 本番（AWS）の手順

作ったアプリを、AWSのEC2（AWSで借りているサーバー）とRDS（AWSのデータベースのサービス）に置いて動かす。家のネットからだけ開ける（要件定義書のP-05）。

アプリの紹介は [README](../README.md)、自分のパソコンでの手順は [development.md](development.md) にある。

> **読み方**：[development.md](development.md) の「起動のしかた」と同じ。灰色の四角の中は入力するもの（1つの四角に、コマンドは1つだけ）。【】でかこんだ文字は、表示されたらOKという見本なので、入力しない。`<`と`>`でかこんだところは、自分の値に置きかえる（`<`と`>`も消す）。

## 本番のしくみ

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

## 作業の始めに起動する（毎回）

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

## 作業の終わりに止める（毎回）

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

## EC2に入る（SSH）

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

## 新しいコードを本番に反映する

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

## 家のIPアドレスが変わって開けなくなったとき（NFR-24）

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

## 本番で困ったとき

| こんなとき | 見るところ・すること |
| --- | --- |
| Firefoxで開けない | `https://`ではなく`http://`で開いているか。EC2のパブリックIPアドレスは今日のものか（起動するたびに変わる）。RDSは【利用可能】か。それでもだめなら、家のIPアドレスが変わったかもしれない（上の手順） |
| `ps`で`api`が【Restarting】になる | ログ（プログラムが動いた様子やエラーを書き出したもの）を見る：`docker compose -f compose.prod.yaml logs api \| grep -v "/app/vendor" \| tail -15`。【bin/rails aborted!】の次の行がエラーの理由 |
| ログに【Access denied for user 'recipe_app'】と出る | RDSのアプリ用ユーザーのパスワードと、`.env.production`のパスワードが合っていない。「本番の準備（1回だけ）」の④をやり直す（パスワードを作り直して2か所に入れる） |
| ログに【Can't connect to MySQL server】と出る | RDSが【利用可能】になっているか確かめる。起動したばかりなら、数分待つ |
| 【compose build requires buildx 0.17.0 or later】と出る | buildxが入っていない・古い。「本番の準備（1回だけ）」の②をする |
| `ps`で、`STATUS`に【Restarting (126)】と出る | 動かすファイルに実行権限（そのファイルをプログラムとして動かしてよいという許可）がない。Windowsで作ったファイルで起きやすい。Gitの記録に実行権限をつける（`git update-index --chmod=+x <ファイル>`）PRを出す |
| 本当に再起動したかを確かめたい | `docker compose -f compose.prod.yaml ps`の「CREATED」（コンテナを作ってからの時間）と「STATUS」（今回動き出してからの時間）を比べる。STATUSだけが短ければ、再起動のあとに自動で動き出している |

## 本番の準備（1回だけ・2026-12-22に済み）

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
