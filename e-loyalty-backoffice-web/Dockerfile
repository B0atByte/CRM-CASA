FROM node:20

WORKDIR /app

COPY package*.json ./

RUN npm install --legacy-peer-deps

COPY . .

RUN npm run build

ENV HOST 0.0.0.0
ENV PORT 4504

EXPOSE 4504

CMD ["npm", "run", "start"]
