FROM node:20
ENV NODE_ENV=develop


WORKDIR /app

RUN mkdir -p /app/logs
RUN chown node /app/logs


COPY ["package.json", "package-lock.json*", "./"]

RUN npm install pm2 -g


RUN npm install


COPY . .

CMD [ "pm2-runtime", "--json", "index.js","-i max"]
