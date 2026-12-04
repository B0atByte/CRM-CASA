# syntax=docker/dockerfile:1

FROM node:20-bookworm

ENV NODE_ENV=production
WORKDIR /app

# OS deps (เช่น p7zip)
RUN apt-get update \
  && apt-get install -y --no-install-recommends p7zip-full \
  && rm -rf /var/lib/apt/lists/*

# เตรียมโฟลเดอร์ logs และสิทธิ์
RUN mkdir -p /app/logs && chown -R node:node /app

# ติดตั้ง dependencies
COPY package.json package-lock.json* ./
RUN npm install -g pm2 \
  && npm install --omit=dev

# คัดลอกซอร์ส
COPY . .

# รันด้วย non-root user
USER node

CMD ["pm2-runtime", "index.js"]
