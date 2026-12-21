# 本番（AWS の EC2）で Rails を動かすための Docker の設定
# 開発中は Dockerfile.dev を使う
FROM ruby:4.0.10-slim

# Rails と MySQL をつなぐのに必要な道具を入れる
RUN apt-get update -qq && \
    apt-get install -y --no-install-recommends build-essential default-libmysqlclient-dev pkg-config libyaml-dev && \
    rm -rf /var/lib/apt/lists/*

# 本番として動かす。開発とテストにだけ使う道具（gem）は入れない
ENV RAILS_ENV=production \
    BUNDLE_DEPLOYMENT=1 \
    BUNDLE_WITHOUT=development:test

WORKDIR /app

# 使う道具（gem）を入れる
COPY Gemfile Gemfile.lock ./
RUN bundle install

COPY . .

EXPOSE 3000

# 起動するたびに、次の順に動かす
# 1. データベースの表を最新の形にする（db:prepare）
# 2. リストが1つもないときだけ、最初の4つのリストを入れる（db:seed）
# 3. Rails を起動する
CMD ["bash", "-c", "rm -f tmp/pids/server.pid && bin/rails db:prepare && bin/rails db:seed && bin/rails server -b 0.0.0.0 -p 3000"]
