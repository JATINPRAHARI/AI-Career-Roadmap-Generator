FROM node:20-alpine

WORKDIR /usr/src/compiler-proxy

COPY package*.json ./
RUN npm install --omit=dev

COPY server.js ./server.js

ENV PORT=3000
ENV PISTON_ENDPOINT=http://piston:2000/api/v2/execute

EXPOSE 3000

CMD ["npm", "start"]
