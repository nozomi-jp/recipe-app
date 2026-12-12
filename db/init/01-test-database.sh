#!/bin/bash
# MySQL を最初に作るときに1回だけ動く。
# 自動テスト用のデータベースを作り、アプリ用のユーザーが使えるようにする。
set -e
mysql -uroot -p"$MYSQL_ROOT_PASSWORD" <<SQL
CREATE DATABASE IF NOT EXISTS recipe_app_test CHARACTER SET utf8mb4;
GRANT ALL PRIVILEGES ON recipe_app_test.* TO '$MYSQL_USER'@'%';
SQL
