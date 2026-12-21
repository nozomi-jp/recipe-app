# 本番（AWS の EC2）で画面（Next.js）を動かすための Docker の設定
# 開発中は Docker を使わず、自分のパソコンの Node.js で npm run dev を動かす
FROM node:26.13.1-slim

# Next.js が使い方の情報を外に送らないようにする
ENV NEXT_TELEMETRY_DISABLED=1

WORKDIR /app

# 使う道具を入れる（package-lock.json に書いてある版のとおりに入れる）
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# 裏側（Rails）の住所。compose.prod.yaml の中では、サービス名 api で呼べる
ARG API_URL=http://api:3000
ENV API_URL=$API_URL

# 本番用に組み立てる（ここで API_URL が転送先として書きこまれる）
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "run", "start"]
